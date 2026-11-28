"""
Connected Learning Management System (LMS) API (Sprint 4)
Connects Subject -> Unit -> Chapter -> Topic -> Lesson -> Practice -> Chapter Test -> Revision.
Enforces meaningful completion criteria (never marks a chapter complete merely because a student opened it),
tracks study time and resume-where-stopped state, and auto-schedules completed chapters for SM-2 revision.
"""
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import (
    Chapter,
    EducationalChapter,
    Question,
    RevisionSchedule,
    StudyMaterial,
    StudyProgress,
    Subject,
    Topic,
    User,
    utc_now,
)
from app.api.deps import get_current_user
from app.api.questions import build_question_item
from app.services.wrong_answer_service import WrongAnswerService

router = APIRouter()

MIN_MEANINGFUL_STUDY_SECONDS = 60
MIN_MEANINGFUL_QUESTIONS = 3
MIN_CHAPTER_TEST_PASS_PCT = 60.0


class ChapterProgressUpdate(BaseModel):
    time_spent_seconds: int = Field(default=0, ge=0, le=7200)
    lessons_completed_delta: int = Field(default=0, ge=0, le=20)
    questions_attempted_delta: int = Field(default=0, ge=0, le=200)
    last_topic_id: Optional[str] = None


class ChapterTestSubmitItem(BaseModel):
    question_id: str
    selected_option: str

    @field_validator("selected_option")
    @classmethod
    def check_opt(cls, v: str) -> str:
        cleaned = (v or "").strip().upper()
        if cleaned not in {"A", "B", "C", "D", "E"}:
            raise ValueError("selected_option must be A, B, C, D, or E.")
        return cleaned


class ChapterTestSubmitRequest(BaseModel):
    time_spent_seconds: int = Field(default=60, ge=0, le=7200)
    answers: List[ChapterTestSubmitItem] = Field(..., min_length=1)


def _meets_completion_criteria(prog: StudyProgress) -> bool:
    """Meaningful completion: student must engage with lessons/time OR pass chapter practice/test."""
    has_lesson_engagement = (prog.lessons_completed or 0) >= 1 and (prog.time_spent_seconds or 0) >= MIN_MEANINGFUL_STUDY_SECONDS
    has_practice_mastery = (prog.questions_attempted or 0) >= MIN_MEANINGFUL_QUESTIONS and (
        prog.chapter_test_score is None or prog.chapter_test_score >= MIN_CHAPTER_TEST_PASS_PCT
    )
    has_passed_test = prog.chapter_test_score is not None and prog.chapter_test_score >= MIN_CHAPTER_TEST_PASS_PCT
    return bool(has_lesson_engagement or has_practice_mastery or has_passed_test)


def _get_or_create_chapter_progress(db: Session, user_id: str, chapter: Chapter) -> StudyProgress:
    prog = (
        db.query(StudyProgress)
        .filter(StudyProgress.user_id == user_id, StudyProgress.chapter_id == chapter.id)
        .first()
    )
    if not prog:
        prog = StudyProgress(
            user_id=user_id,
            subject_id=chapter.subject_id,
            chapter_id=chapter.id,
            status="started",
            progress_percentage=10.0,
            lessons_completed=0,
            questions_attempted=0,
            time_spent_seconds=0,
            is_completed=False,
            last_accessed=utc_now(),
        )
        db.add(prog)
        db.flush()
    return prog


@router.get("/dashboard")
def get_lms_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    subjects = db.query(Subject).filter(Subject.is_active == True).order_by(Subject.order.asc()).all()
    progress_rows = (
        db.query(StudyProgress)
        .filter(StudyProgress.user_id == current_user.id, StudyProgress.chapter_id.isnot(None))
        .all()
    )
    prog_by_chap = {p.chapter_id: p for p in progress_rows}

    rev_rows = (
        db.query(RevisionSchedule)
        .filter(
            RevisionSchedule.user_id == current_user.id,
            RevisionSchedule.item_type == "chapter",
            RevisionSchedule.is_active == True,
        )
        .all()
    )
    rev_by_chap = {r.item_id: r for r in rev_rows}

    total_chapters = 0
    chapters_started = 0
    chapters_completed = 0
    total_study_time = 0
    total_questions_attempted = 0
    test_scores: List[float] = []

    resume_candidate: Optional[StudyProgress] = None
    subject_summaries = []

    for sub in subjects:
        chaps = (
            db.query(Chapter)
            .filter(Chapter.subject_id == sub.id, Chapter.is_active == True)
            .order_by(Chapter.order.asc())
            .all()
        )
        sub_completed = 0
        chap_list = []
        for ch in chaps:
            total_chapters += 1
            p = prog_by_chap.get(ch.id)
            rev = rev_by_chap.get(ch.id)
            status_str = "not_started"
            pct = 0.0
            if p:
                total_study_time += p.time_spent_seconds or 0
                total_questions_attempted += p.questions_attempted or 0
                if p.chapter_test_score is not None:
                    test_scores.append(p.chapter_test_score)
                if p.is_completed:
                    status_str = "completed"
                    pct = 100.0
                    chapters_completed += 1
                    sub_completed += 1
                else:
                    status_str = p.status or "started"
                    pct = p.progress_percentage or 10.0
                    chapters_started += 1
                    if resume_candidate is None or (
                        p.last_accessed and (resume_candidate.last_accessed is None or p.last_accessed > resume_candidate.last_accessed)
                    ):
                        resume_candidate = p

            chap_list.append({
                "id": ch.id,
                "title_en": ch.title_en,
                "title_ta": ch.title_ta,
                "status": status_str,
                "progress_percentage": round(pct, 1),
                "is_completed": bool(p and p.is_completed),
                "lessons_completed": p.lessons_completed if p else 0,
                "questions_attempted": p.questions_attempted if p else 0,
                "chapter_test_score": p.chapter_test_score if p else None,
                "time_spent_seconds": p.time_spent_seconds if p else 0,
                "revision_scheduled": bool(rev),
                "revision_mastery": rev.mastery_score if rev else 0.0,
            })

        subject_summaries.append({
            "id": sub.id,
            "code": sub.code,
            "title_en": sub.title_en,
            "title_ta": sub.title_ta,
            "total_chapters": len(chaps),
            "completed_chapters": sub_completed,
            "progress_percentage": round((sub_completed / len(chaps) * 100.0), 1) if chaps else 0.0,
            "chapters": chap_list,
        })

    resume_data = None
    if resume_candidate and resume_candidate.chapter_id:
        rc = db.query(Chapter).filter(Chapter.id == resume_candidate.chapter_id).first()
        if rc:
            resume_data = {
                "chapter_id": rc.id,
                "subject_id": rc.subject_id,
                "title_en": rc.title_en,
                "title_ta": rc.title_ta,
                "last_topic_id": resume_candidate.last_topic_id,
                "progress_percentage": resume_candidate.progress_percentage,
                "last_accessed": resume_candidate.last_accessed,
            }

    overall_pct = round((chapters_completed / total_chapters * 100.0), 1) if total_chapters > 0 else 0.0
    avg_score = round(sum(test_scores) / len(test_scores), 1) if test_scores else 0.0

    return {
        "overall_progress_percentage": overall_pct,
        "total_chapters": total_chapters,
        "chapters_started": chapters_started,
        "chapters_completed": chapters_completed,
        "total_study_time_seconds": total_study_time,
        "questions_attempted": total_questions_attempted,
        "average_chapter_score": avg_score,
        "resume_chapter": resume_data,
        "subjects": subject_summaries,
    }


@router.get("/chapters/{chapter_id}")
def get_chapter_learning_bundle(
    chapter_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")

    topics = (
        db.query(Topic)
        .filter(Topic.chapter_id == chapter.id, Topic.is_active == True)
        .order_by(Topic.order.asc())
        .all()
    )
    materials = (
        db.query(StudyMaterial)
        .filter(StudyMaterial.chapter_id == chapter.id, StudyMaterial.is_published == True)
        .all()
    )
    cms_chapter = (
        db.query(EducationalChapter)
        .filter(
            EducationalChapter.chapter_id == chapter.id,
            EducationalChapter.status == "published",
            EducationalChapter.verification_status == "verified",
        )
        .first()
    )
    practice_questions = (
        db.query(Question)
        .filter(Question.chapter_id == chapter.id, Question.is_verified == True)
        .limit(20)
        .all()
    )
    pyq_count = (
        db.query(Question)
        .filter(
            Question.chapter_id == chapter.id,
            Question.question_source == "official_pyq",
            Question.is_verified == True,
        )
        .count()
    )
    prog = (
        db.query(StudyProgress)
        .filter(StudyProgress.user_id == current_user.id, StudyProgress.chapter_id == chapter.id)
        .first()
    )
    rev = (
        db.query(RevisionSchedule)
        .filter(
            RevisionSchedule.user_id == current_user.id,
            RevisionSchedule.item_type == "chapter",
            RevisionSchedule.item_id == chapter.id,
        )
        .first()
    )

    return {
        "chapter": {
            "id": chapter.id,
            "subject_id": chapter.subject_id,
            "subject_title_en": chapter.subject.title_en if chapter.subject else None,
            "subject_title_ta": chapter.subject.title_ta if chapter.subject else None,
            "title_en": chapter.title_en,
            "title_ta": chapter.title_ta,
            "description_en": chapter.description_en,
            "description_ta": chapter.description_ta,
            "important_points": chapter.important_points or [],
            "samacheer_book_ref": chapter.samacheer_book_ref,
        },
        "topics": [
            {
                "id": t.id,
                "title_en": t.title_en,
                "title_ta": t.title_ta,
                "description_en": t.description_en,
                "description_ta": t.description_ta,
                "order": t.order,
            }
            for t in topics
        ],
        "materials": [
            {
                "id": m.id,
                "title_en": m.title_en,
                "title_ta": m.title_ta,
                "content_text_en": m.content_text_en,
                "content_text_ta": m.content_text_ta,
                "estimated_read_minutes": m.estimated_read_minutes,
            }
            for m in materials
        ],
        "cms_content": {
            "beginner_explanation_en": cms_chapter.beginner_explanation_en,
            "beginner_explanation_ta": cms_chapter.beginner_explanation_ta,
            "detailed_notes_en": cms_chapter.detailed_notes_en,
            "detailed_notes_ta": cms_chapter.detailed_notes_ta,
            "important_facts": cms_chapter.important_facts or [],
            "examples": cms_chapter.examples or [],
            "revision_summary_en": cms_chapter.revision_summary_en,
            "revision_summary_ta": cms_chapter.revision_summary_ta,
        } if cms_chapter else None,
        "pyq_count": pyq_count,
        "practice_questions": [build_question_item(q, False, hide_answer=False) for q in practice_questions],
        "progress": {
            "status": "completed" if (prog and prog.is_completed) else (prog.status if prog else "not_started"),
            "progress_percentage": prog.progress_percentage if prog else 0.0,
            "lessons_completed": prog.lessons_completed if prog else 0,
            "questions_attempted": prog.questions_attempted if prog else 0,
            "chapter_test_score": prog.chapter_test_score if prog else None,
            "time_spent_seconds": prog.time_spent_seconds if prog else 0,
            "is_completed": bool(prog and prog.is_completed),
            "last_topic_id": prog.last_topic_id if prog else None,
        },
        "revision_status": {
            "scheduled": bool(rev),
            "mastery_score": rev.mastery_score if rev else 0.0,
            "next_revision_date": rev.next_revision_date if rev else None,
        },
    }


@router.post("/chapters/{chapter_id}/start")
def start_chapter(
    chapter_id: str,
    topic_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Record that a student opened/started a chapter.
    Explicitly NEVER marks a chapter as completed merely because it was opened.
    """
    chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")

    prog = _get_or_create_chapter_progress(db, current_user.id, chapter)
    if not prog.is_completed:
        prog.status = "started"
        prog.progress_percentage = max(prog.progress_percentage or 0.0, 10.0)
    if topic_id:
        prog.last_topic_id = topic_id
    prog.last_accessed = utc_now()
    db.commit()
    db.refresh(prog)

    return {
        "chapter_id": chapter.id,
        "status": prog.status,
        "is_completed": prog.is_completed,
        "progress_percentage": prog.progress_percentage,
    }


@router.post("/chapters/{chapter_id}/progress")
def update_chapter_progress(
    chapter_id: str,
    payload: ChapterProgressUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")

    prog = _get_or_create_chapter_progress(db, current_user.id, chapter)
    prog.time_spent_seconds = (prog.time_spent_seconds or 0) + payload.time_spent_seconds
    prog.lessons_completed = (prog.lessons_completed or 0) + payload.lessons_completed_delta
    prog.questions_attempted = (prog.questions_attempted or 0) + payload.questions_attempted_delta
    if payload.last_topic_id:
        prog.last_topic_id = payload.last_topic_id
    prog.last_accessed = utc_now()

    if not prog.is_completed:
        prog.status = "started"
        computed = min(
            85.0,
            10.0
            + min(40.0, (prog.lessons_completed or 0) * 20.0)
            + min(25.0, (prog.time_spent_seconds or 0) / 120.0 * 25.0)
            + min(10.0, (prog.questions_attempted or 0) * 2.0),
        )
        prog.progress_percentage = round(max(prog.progress_percentage or 10.0, computed), 1)

    db.commit()
    db.refresh(prog)
    return {
        "chapter_id": chapter.id,
        "status": prog.status,
        "progress_percentage": prog.progress_percentage,
        "lessons_completed": prog.lessons_completed,
        "questions_attempted": prog.questions_attempted,
        "time_spent_seconds": prog.time_spent_seconds,
        "is_completed": prog.is_completed,
        "eligible_for_completion": _meets_completion_criteria(prog),
    }


@router.post("/chapters/{chapter_id}/complete")
def complete_chapter(
    chapter_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Complete a chapter ONLY when meaningful learning criteria are met
    (at least 60s study + 1 lesson, OR >= 3 practice questions, OR passed chapter test >= 60%).
    """
    chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")

    prog = (
        db.query(StudyProgress)
        .filter(StudyProgress.user_id == current_user.id, StudyProgress.chapter_id == chapter.id)
        .first()
    )
    if not prog or not _meets_completion_criteria(prog):
        raise HTTPException(
            status_code=400,
            detail=(
                "Chapter completion criteria not yet met. Complete at least 1 lesson with 60s of study "
                "or attempt 3+ practice questions / score >= 60% on the chapter test."
            ),
        )

    if not prog.is_completed:
        prog.is_completed = True
        prog.status = "completed"
        prog.progress_percentage = 100.0
        prog.completed_at = utc_now()
        if current_user.profile:
            current_user.profile.xp_points = (current_user.profile.xp_points or 0) + 25
            current_user.profile.level = 1 + (current_user.profile.xp_points // 500)

    # Auto-schedule completed chapter in SM-2 Smart Revision Engine
    subject_title = chapter.subject.title_en if chapter.subject else "General Studies"
    WrongAnswerService.ensure_revision_item(
        db,
        user_id=current_user.id,
        item_type="chapter",
        item_id=chapter.id,
        topic_name=chapter.title_en,
        subject_name=subject_title,
        due_now=False,
    )
    db.commit()
    db.refresh(prog)

    return {
        "chapter_id": chapter.id,
        "status": prog.status,
        "is_completed": prog.is_completed,
        "progress_percentage": prog.progress_percentage,
    }


@router.post("/chapters/{chapter_id}/chapter-test/submit")
def submit_chapter_test(
    chapter_id: str,
    payload: ChapterTestSubmitRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")

    prog = _get_or_create_chapter_progress(db, current_user.id, chapter)
    total = len(payload.answers)
    correct = 0
    results = []

    for ans in payload.answers:
        q = db.query(Question).filter(Question.id == ans.question_id).first()
        if not q:
            continue
        sel = ans.selected_option.strip().upper()
        corr = q.correct_option.strip().upper()
        is_corr = sel == corr
        if is_corr:
            correct += 1
        elif sel != "E":
            WrongAnswerService.record_wrong_answer(
                db,
                user_id=current_user.id,
                question=q,
                selected_option=sel,
                source_type="chapter_test",
                source_attempt_id=chapter.id,
            )
        results.append({
            "question_id": q.id,
            "selected_option": sel,
            "correct_option": corr,
            "is_correct": is_corr,
            "explanation_en": q.explanation_en,
            "explanation_ta": q.explanation_ta,
        })

    score_pct = round((correct / total * 100.0), 1) if total > 0 else 0.0
    prog.questions_attempted = (prog.questions_attempted or 0) + total
    prog.time_spent_seconds = (prog.time_spent_seconds or 0) + payload.time_spent_seconds
    prog.chapter_test_score = max(prog.chapter_test_score or 0.0, score_pct)
    prog.last_accessed = utc_now()

    if score_pct >= MIN_CHAPTER_TEST_PASS_PCT:
        prog.is_completed = True
        prog.status = "completed"
        prog.progress_percentage = 100.0
        prog.completed_at = prog.completed_at or utc_now()
        subject_title = chapter.subject.title_en if chapter.subject else "General Studies"
        WrongAnswerService.ensure_revision_item(
            db,
            user_id=current_user.id,
            item_type="chapter",
            item_id=chapter.id,
            topic_name=chapter.title_en,
            subject_name=subject_title,
            due_now=False,
        )

    db.commit()
    return {
        "chapter_id": chapter.id,
        "total_questions": total,
        "correct_answers": correct,
        "score_percentage": score_pct,
        "passed": score_pct >= MIN_CHAPTER_TEST_PASS_PCT,
        "chapter_completed": prog.is_completed,
        "results": results,
    }
