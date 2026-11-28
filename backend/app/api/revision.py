from datetime import datetime, timedelta, timezone
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import RevisionSchedule, RevisionHistory, Question, Chapter, Bookmark, User, utc_now
from app.schemas.schemas import (
    RevisionScheduleItem, RevisionRecordRequest, RevisionDashboardResponse,
    QuestionItem
)
from app.api.deps import get_current_user
from app.api.questions import build_question_item
from app.services.wrong_answer_service import compute_sm2_step, WrongAnswerService

router = APIRouter()

def calculate_sm2(repetition: int, interval: int, ease_factor: float, rating: int):
    """SuperMemo SM-2 Spaced-Repetition Calculation."""
    return compute_sm2_step(repetition, interval, ease_factor, rating)

@router.get("/dashboard", response_model=RevisionDashboardResponse)
def get_revision_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    schedules = db.query(RevisionSchedule).filter(
        RevisionSchedule.user_id == current_user.id,
        RevisionSchedule.is_active == True
    ).order_by(RevisionSchedule.next_revision_date.asc()).all()

    due_items = []
    upcoming_items = []
    overdue_count = 0
    due_today_count = 0
    mastered_count = 0

    today_end = now + timedelta(days=1)

    for s in schedules:
        is_due = (s.next_revision_date <= now)
        is_overdue = (s.next_revision_date < (now - timedelta(days=1)))
        
        if is_overdue:
            overdue_count += 1
        if is_due:
            due_today_count += 1
        if s.mastery_score >= 80.0:
            mastered_count += 1

        item = RevisionScheduleItem(
            id=s.id,
            item_type=s.item_type,
            item_id=s.item_id,
            topic_name=s.topic_name,
            subject_name=s.subject_name or "General Studies",
            interval_days=s.interval_days,
            repetition_number=s.repetition_number,
            ease_factor=s.ease_factor,
            next_revision_date=s.next_revision_date,
            last_revision_date=s.last_revision_date,
            mastery_score=s.mastery_score,
            is_due=is_due
        )

        if is_due:
            due_items.append(item)
        else:
            upcoming_items.append(item)

    # Fetch recent revision history
    history_records = (
        db.query(RevisionHistory)
        .filter(RevisionHistory.user_id == current_user.id)
        .order_by(RevisionHistory.revised_at.desc())
        .limit(5)
        .all()
    )
    hist_list = [
        {
            "id": h.id,
            "revised_at": h.revised_at.strftime("%Y-%m-%d %H:%M"),
            "performance_rating": h.performance_rating,
            "time_spent_seconds": h.time_spent_seconds
        }
        for h in history_records
    ]

    return RevisionDashboardResponse(
        total_scheduled=len(schedules),
        due_today_count=due_today_count,
        overdue_count=overdue_count,
        mastered_count=mastered_count,
        due_items=due_items,
        upcoming_items=upcoming_items[:10],
        recent_history=hist_list
    )

@router.post("/record")
def record_revision_completion(
    data: RevisionRecordRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    schedule = db.query(RevisionSchedule).filter(
        RevisionSchedule.id == data.schedule_id,
        RevisionSchedule.user_id == current_user.id
    ).first()

    if not schedule:
        raise HTTPException(status_code=404, detail="Revision schedule not found")

    new_rep, new_int, new_ef, new_mastery = calculate_sm2(
        schedule.repetition_number,
        schedule.interval_days,
        schedule.ease_factor,
        data.performance_rating
    )

    now = datetime.now(timezone.utc).replace(tzinfo=None)
    schedule.repetition_number = new_rep
    schedule.interval_days = new_int
    schedule.ease_factor = new_ef
    schedule.mastery_score = new_mastery
    schedule.last_revision_date = now
    schedule.next_revision_date = now + timedelta(days=new_int)

    # Log into history
    hist = RevisionHistory(
        schedule_id=schedule.id,
        user_id=current_user.id,
        revised_at=now,
        performance_rating=data.performance_rating,
        time_spent_seconds=data.time_spent_seconds
    )
    db.add(hist)

    # Award +15 XP for completing revision!
    if current_user.profile:
        current_user.profile.xp_points = (current_user.profile.xp_points or 0) + 15

    db.commit()

    return {
        "status": "success",
        "message": f"Revision recorded! Next revision in {new_int} day(s).",
        "next_revision_date": schedule.next_revision_date.strftime("%Y-%m-%d"),
        "mastery_score": new_mastery
    }

@router.get("/quiz", response_model=List[QuestionItem])
def get_revision_quiz(
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Fetch due schedules for this user
    due_schedules = db.query(RevisionSchedule).filter(
        RevisionSchedule.user_id == current_user.id,
        RevisionSchedule.item_type == "question",
        RevisionSchedule.is_active == True
    ).all()

    due_q_ids = [s.item_id for s in due_schedules]

    if due_q_ids:
        questions = db.query(Question).filter(Question.id.in_(due_q_ids)).limit(limit).all()
    else:
        # If no items due, sample 10 high-yield questions
        questions = db.query(Question).filter(Question.is_verified == True).limit(limit).all()

    return [build_question_item(q, False, hide_answer=False) for q in questions]


@router.post("/sync-bookmarks")
def sync_bookmarked_questions_to_revision(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Pull all bookmarked questions into the student's SM-2 revision schedule."""
    bookmarks = (
        db.query(Bookmark)
        .filter(Bookmark.user_id == current_user.id, Bookmark.item_type == "question")
        .all()
    )
    added = 0
    for bm in bookmarks:
        q = db.query(Question).filter(Question.id == bm.item_id).first()
        if not q:
            continue
        existing = (
            db.query(RevisionSchedule)
            .filter(
                RevisionSchedule.user_id == current_user.id,
                RevisionSchedule.item_type == "question",
                RevisionSchedule.item_id == q.id,
            )
            .first()
        )
        if not existing:
            topic_title = q.chapter.title_en if q.chapter else (q.subject.title_en if q.subject else "Bookmarked Question")
            subject_title = q.subject.title_en if q.subject else "General Studies"
            WrongAnswerService.ensure_revision_item(
                db,
                user_id=current_user.id,
                item_type="question",
                item_id=q.id,
                topic_name=topic_title,
                subject_name=subject_title,
                due_now=True,
            )
            added += 1
    db.commit()
    return {"synced_count": added, "total_bookmarks": len(bookmarks)}
