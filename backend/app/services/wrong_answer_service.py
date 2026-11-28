"""
Wrong Answer Notebook & Revision Synchronization Service (Sprint 4)
Records every genuinely incorrect answer, tracks repeated mistakes,
resolves mistakes based on configurable consecutive-correct mastery rules,
and synchronizes directly with the SM-2 Spaced Repetition engine.
"""
from datetime import timedelta
from typing import Optional
from sqlalchemy.orm import Session
from app.models.models import (
    Question,
    RevisionHistory,
    RevisionSchedule,
    WrongAnswerEntry,
    utc_now,
)

DEFAULT_MASTERY_CONSECUTIVE_CORRECT = 2


def compute_sm2_step(repetition: int, interval: int, ease_factor: float, rating: int):
    """SuperMemo SM-2 calculation shared between Revision API and Wrong Answer Notebook."""
    new_ef = ease_factor + (0.1 - (5 - rating) * (0.08 + (5 - rating) * 0.02))
    new_ef = max(1.3, new_ef)

    if rating < 3:
        new_repetition = 1
        new_interval = 1
        mastery = max(10.0, 20.0 * rating)
    else:
        new_repetition = repetition + 1
        if repetition == 1:
            new_interval = 1
        elif repetition == 2:
            new_interval = 3
        elif repetition == 3:
            new_interval = 7
        elif repetition == 4:
            new_interval = 15
        elif repetition >= 5:
            new_interval = 30
        else:
            new_interval = int(interval * new_ef)
        mastery = min(100.0, 30.0 + (new_repetition * 14.0))

    return new_repetition, new_interval, round(new_ef, 2), round(mastery, 1)


class WrongAnswerService:
    @staticmethod
    def ensure_revision_item(
        db: Session,
        user_id: str,
        item_type: str,
        item_id: str,
        topic_name: str,
        subject_name: str = "General Studies",
        due_now: bool = False,
    ) -> RevisionSchedule:
        now = utc_now()
        sched = (
            db.query(RevisionSchedule)
            .filter(
                RevisionSchedule.user_id == user_id,
                RevisionSchedule.item_type == item_type,
                RevisionSchedule.item_id == item_id,
            )
            .first()
        )
        if not sched:
            sched = RevisionSchedule(
                user_id=user_id,
                item_type=item_type,
                item_id=item_id,
                topic_name=topic_name,
                subject_name=subject_name,
                interval_days=1,
                repetition_number=1,
                ease_factor=2.5,
                next_revision_date=now if due_now else now + timedelta(days=1),
                mastery_score=20.0,
                is_active=True,
            )
            db.add(sched)
            db.flush()
        elif due_now:
            sched.is_active = True
            sched.repetition_number = 1
            sched.interval_days = 1
            sched.next_revision_date = now
            sched.mastery_score = min(sched.mastery_score or 20.0, 30.0)
        return sched

    @staticmethod
    def record_wrong_answer(
        db: Session,
        user_id: str,
        question: Question,
        selected_option: Optional[str],
        source_type: str = "practice",
        source_attempt_id: Optional[str] = None,
    ) -> WrongAnswerEntry:
        now = utc_now()
        sel_clean = selected_option.strip().upper() if selected_option else None
        corr_clean = question.correct_option.strip().upper()

        entry = (
            db.query(WrongAnswerEntry)
            .filter(
                WrongAnswerEntry.user_id == user_id,
                WrongAnswerEntry.question_id == question.id,
            )
            .first()
        )
        if not entry:
            entry = WrongAnswerEntry(
                user_id=user_id,
                question_id=question.id,
                subject_id=question.subject_id,
                chapter_id=question.chapter_id,
                selected_option=sel_clean,
                correct_option=corr_clean,
                source_type=source_type,
                source_attempt_id=source_attempt_id,
                mistake_count=1,
                consecutive_correct_count=0,
                is_resolved=False,
                first_wrong_at=now,
                last_wrong_at=now,
            )
            db.add(entry)
        else:
            entry.selected_option = sel_clean
            entry.correct_option = corr_clean
            entry.source_type = source_type
            entry.source_attempt_id = source_attempt_id
            entry.mistake_count = (entry.mistake_count or 1) + 1
            entry.consecutive_correct_count = 0
            entry.is_resolved = False
            entry.resolved_at = None
            entry.last_wrong_at = now

        # Synchronize with Smart Revision Engine
        topic_title = (
            question.chapter.title_en
            if question.chapter
            else (question.subject.title_en if question.subject else "General Studies")
        )
        subject_title = question.subject.title_en if question.subject else "General Studies"
        WrongAnswerService.ensure_revision_item(
            db,
            user_id=user_id,
            item_type="question",
            item_id=question.id,
            topic_name=topic_title,
            subject_name=subject_title,
            due_now=False,
        )
        return entry

    @staticmethod
    def retry_wrong_answer(
        db: Session,
        user_id: str,
        entry_id: str,
        selected_option: str,
        time_spent_seconds: int = 0,
        mastery_threshold: int = DEFAULT_MASTERY_CONSECUTIVE_CORRECT,
    ) -> dict:
        entry = (
            db.query(WrongAnswerEntry)
            .filter(WrongAnswerEntry.id == entry_id, WrongAnswerEntry.user_id == user_id)
            .first()
        )
        if not entry:
            raise ValueError("Wrong answer notebook entry not found")

        question = db.query(Question).filter(Question.id == entry.question_id).first()
        if not question:
            raise ValueError("Associated question not found")

        now = utc_now()
        sel_clean = selected_option.strip().upper()
        corr_clean = question.correct_option.strip().upper()
        is_correct = sel_clean == corr_clean

        entry.last_retried_at = now
        if is_correct:
            entry.consecutive_correct_count = (entry.consecutive_correct_count or 0) + 1
            if entry.consecutive_correct_count >= mastery_threshold:
                entry.is_resolved = True
                entry.resolved_at = now
        else:
            entry.selected_option = sel_clean
            entry.mistake_count = (entry.mistake_count or 1) + 1
            entry.consecutive_correct_count = 0
            entry.is_resolved = False
            entry.resolved_at = None
            entry.last_wrong_at = now

        # Update linked SM-2 Revision Schedule
        topic_title = (
            question.chapter.title_en
            if question.chapter
            else (question.subject.title_en if question.subject else "General Studies")
        )
        subject_title = question.subject.title_en if question.subject else "General Studies"
        sched = WrongAnswerService.ensure_revision_item(
            db,
            user_id=user_id,
            item_type="question",
            item_id=question.id,
            topic_name=topic_title,
            subject_name=subject_title,
            due_now=False,
        )
        rating = 5 if (is_correct and entry.is_resolved) else (4 if is_correct else 1)
        new_rep, new_int, new_ef, new_mastery = compute_sm2_step(
            sched.repetition_number,
            sched.interval_days,
            sched.ease_factor,
            rating,
        )
        sched.repetition_number = new_rep
        sched.interval_days = new_int
        sched.ease_factor = new_ef
        sched.mastery_score = new_mastery
        sched.last_revision_date = now
        sched.next_revision_date = now + timedelta(days=new_int)

        db.add(RevisionHistory(
            schedule_id=sched.id,
            user_id=user_id,
            revised_at=now,
            performance_rating=rating,
            time_spent_seconds=max(0, time_spent_seconds),
            notes="Wrong Answer Notebook retry",
        ))
        db.commit()
        db.refresh(entry)

        return {
            "entry_id": entry.id,
            "question_id": question.id,
            "selected_option": sel_clean,
            "correct_option": corr_clean,
            "is_correct": is_correct,
            "mistake_count": entry.mistake_count,
            "consecutive_correct_count": entry.consecutive_correct_count,
            "mastery_threshold": mastery_threshold,
            "is_resolved": entry.is_resolved,
            "explanation_en": question.explanation_en,
            "explanation_ta": question.explanation_ta,
            "next_revision_date": sched.next_revision_date.strftime("%Y-%m-%d"),
        }
