"""
Wrong Answer Notebook API (Sprint 4)
Tracks incorrect answers, repeated mistakes, filtering by subject/chapter/status,
and retry mastery resolution connected to the Smart Revision engine.
"""
from datetime import datetime
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import Question, Subject, Chapter, User, WrongAnswerEntry
from app.schemas.schemas import QuestionItem
from app.api.deps import get_current_user
from app.api.questions import build_question_item
from app.services.wrong_answer_service import (
    DEFAULT_MASTERY_CONSECUTIVE_CORRECT,
    WrongAnswerService,
)

router = APIRouter()


class WrongAnswerRetryRequest(BaseModel):
    selected_option: str
    time_spent_seconds: int = Field(default=0, ge=0)
    mastery_threshold: int = Field(default=DEFAULT_MASTERY_CONSECUTIVE_CORRECT, ge=1, le=5)

    @field_validator("selected_option")
    @classmethod
    def check_option(cls, v: str) -> str:
        cleaned = (v or "").strip().upper()
        if cleaned not in {"A", "B", "C", "D", "E"}:
            raise ValueError("selected_option must be A, B, C, D, or E.")
        return cleaned


class WrongAnswerEntryOut(BaseModel):
    id: str
    question_id: str
    selected_option: Optional[str] = None
    correct_option: str
    source_type: str
    source_attempt_id: Optional[str] = None
    mistake_count: int
    consecutive_correct_count: int
    is_resolved: bool
    first_wrong_at: datetime
    last_wrong_at: datetime
    last_retried_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None
    question: QuestionItem


@router.get("", response_model=List[WrongAnswerEntryOut])
def list_wrong_answers(
    status: str = Query("unresolved", pattern="^(unresolved|resolved|all)$"),
    subject_id: Optional[str] = None,
    chapter_id: Optional[str] = None,
    repeated_only: bool = False,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(WrongAnswerEntry).filter(WrongAnswerEntry.user_id == current_user.id)

    if status == "unresolved":
        query = query.filter(WrongAnswerEntry.is_resolved == False)
    elif status == "resolved":
        query = query.filter(WrongAnswerEntry.is_resolved == True)

    if subject_id and subject_id != "all":
        query = query.filter(WrongAnswerEntry.subject_id == subject_id)
    if chapter_id and chapter_id != "all":
        query = query.filter(WrongAnswerEntry.chapter_id == chapter_id)
    if repeated_only:
        query = query.filter(WrongAnswerEntry.mistake_count > 1)

    entries = (
        query.order_by(WrongAnswerEntry.mistake_count.desc(), WrongAnswerEntry.last_wrong_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    result: List[WrongAnswerEntryOut] = []
    for e in entries:
        q = db.query(Question).filter(Question.id == e.question_id).first()
        if not q:
            continue
        result.append(
            WrongAnswerEntryOut(
                id=e.id,
                question_id=e.question_id,
                selected_option=e.selected_option,
                correct_option=e.correct_option,
                source_type=e.source_type,
                source_attempt_id=e.source_attempt_id,
                mistake_count=e.mistake_count,
                consecutive_correct_count=e.consecutive_correct_count,
                is_resolved=e.is_resolved,
                first_wrong_at=e.first_wrong_at,
                last_wrong_at=e.last_wrong_at,
                last_retried_at=e.last_retried_at,
                resolved_at=e.resolved_at,
                question=build_question_item(q, False, hide_answer=False),
            )
        )
    return result


@router.get("/stats")
def get_wrong_answer_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    entries = db.query(WrongAnswerEntry).filter(WrongAnswerEntry.user_id == current_user.id).all()
    total = len(entries)
    resolved = sum(1 for e in entries if e.is_resolved)
    unresolved = total - resolved
    repeated = sum(1 for e in entries if (e.mistake_count or 1) > 1)

    subject_map: Dict[str, Dict[str, Any]] = {}
    chapter_map: Dict[str, Dict[str, Any]] = {}
    for e in entries:
        if e.subject_id:
            if e.subject_id not in subject_map:
                sub = db.query(Subject).filter(Subject.id == e.subject_id).first()
                subject_map[e.subject_id] = {
                    "subject_id": e.subject_id,
                    "title_en": sub.title_en if sub else "General Studies",
                    "title_ta": sub.title_ta if sub else "பொது அறிவு",
                    "unresolved": 0,
                    "resolved": 0,
                }
            key = "resolved" if e.is_resolved else "unresolved"
            subject_map[e.subject_id][key] += 1

        if e.chapter_id:
            if e.chapter_id not in chapter_map:
                ch = db.query(Chapter).filter(Chapter.id == e.chapter_id).first()
                chapter_map[e.chapter_id] = {
                    "chapter_id": e.chapter_id,
                    "title_en": ch.title_en if ch else "Chapter",
                    "title_ta": ch.title_ta if ch else "பாடம்",
                    "unresolved": 0,
                    "resolved": 0,
                }
            key = "resolved" if e.is_resolved else "unresolved"
            chapter_map[e.chapter_id][key] += 1

    return {
        "total": total,
        "unresolved": unresolved,
        "resolved": resolved,
        "repeated_mistakes": repeated,
        "mastery_threshold": DEFAULT_MASTERY_CONSECUTIVE_CORRECT,
        "by_subject": list(subject_map.values()),
        "by_chapter": list(chapter_map.values()),
    }


@router.post("/{entry_id}/retry")
def retry_wrong_answer(
    entry_id: str,
    payload: WrongAnswerRetryRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return WrongAnswerService.retry_wrong_answer(
            db,
            user_id=current_user.id,
            entry_id=entry_id,
            selected_option=payload.selected_option,
            time_spent_seconds=payload.time_spent_seconds,
            mastery_threshold=payload.mastery_threshold,
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
