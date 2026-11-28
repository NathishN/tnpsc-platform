"""
Previous Year Question (PYQ) Intelligence API (Sprint 5)
Strictly uses verified DB records — never invents historical counts or patterns.
Distinguishes official PYQs from generated/practice questions.
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.models.models import (
    Question, Bookmark, User, Subject, Chapter, Topic, StudentResponse, TestAttempt
)
from app.schemas.schemas import QuestionItem
from app.api.deps import get_current_user_optional
from app.api.questions import build_question_item

router = APIRouter()


@router.get("", response_model=List[QuestionItem])
def get_previous_year_questions(
    year: Optional[int] = None,
    subject_id: Optional[str] = None,
    chapter_id: Optional[str] = None,
    topic_id: Optional[str] = None,
    difficulty: Optional[str] = None,
    exam_name: Optional[str] = None,
    question_type: Optional[str] = None,
    only_bookmarked: bool = False,
    only_incorrect: bool = False,
    only_unattempted: bool = False,
    search: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(500, ge=1, le=1000),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
):
    query = db.query(Question).filter(
        Question.question_source == "official_pyq",
        Question.is_verified == True,
    )

    if year:
        query = query.filter(Question.exam_year == year)
    if subject_id and subject_id != "all":
        query = query.filter(Question.subject_id == subject_id)
    if chapter_id and chapter_id != "all":
        query = query.filter(Question.chapter_id == chapter_id)
    if topic_id and topic_id != "all":
        query = query.filter(Question.topic_id == topic_id)
    if difficulty and difficulty != "all":
        query = query.filter(Question.difficulty == difficulty)
    if exam_name and exam_name != "all":
        query = query.filter(Question.exam_name == exam_name)
    if question_type and question_type != "all":
        query = query.filter(Question.question_type == question_type)
    if search and search.strip():
        fmt = f"%{search.strip()}%"
        query = query.filter(
            (Question.question_text_en.ilike(fmt)) |
            (Question.question_text_ta.ilike(fmt))
        )

    bookmarked_ids = set()
    if current_user:
        bms = db.query(Bookmark).filter(
            Bookmark.user_id == current_user.id,
            Bookmark.item_type == "question",
        ).all()
        bookmarked_ids = {b.item_id for b in bms}

        if only_bookmarked:
            query = query.filter(Question.id.in_(list(bookmarked_ids))) if bookmarked_ids else query.filter(False)

        if only_incorrect:
            wrong_ids = [
                r[0]
                for r in db.query(StudentResponse.question_id)
                .join(TestAttempt, StudentResponse.attempt_id == TestAttempt.id)
                .filter(
                    TestAttempt.user_id == current_user.id,
                    StudentResponse.is_correct == False,
                    StudentResponse.selected_option.isnot(None),
                    StudentResponse.selected_option != "E",
                )
                .distinct()
                .all()
            ]
            query = query.filter(Question.id.in_(wrong_ids)) if wrong_ids else query.filter(False)

        if only_unattempted:
            attempted_ids = [
                r[0]
                for r in db.query(StudentResponse.question_id)
                .join(TestAttempt, StudentResponse.attempt_id == TestAttempt.id)
                .filter(
                    TestAttempt.user_id == current_user.id,
                    StudentResponse.selected_option.isnot(None),
                )
                .distinct()
                .all()
            ]
            if attempted_ids:
                query = query.filter(~Question.id.in_(attempted_ids))

    questions = (
        query.order_by(Question.exam_year.desc(), Question.id.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    result = []
    for q in questions:
        item = build_question_item(q, q.id in bookmarked_ids, hide_answer=False)
        item.official_key_ref = q.official_key_ref or f"TNPSC Official Key {q.exam_year or ''}".strip()
        result.append(item)
    return result


@router.get("/years")
def get_pyq_years(db: Session = Depends(get_db)):
    years = (
        db.query(Question.exam_year)
        .filter(
            Question.question_source == "official_pyq",
            Question.is_verified == True,
            Question.exam_year.isnot(None),
        )
        .distinct()
        .order_by(Question.exam_year.desc())
        .all()
    )
    return [y[0] for y in years if y[0]]


@router.get("/years/summary")
def get_pyq_years_summary(db: Session = Depends(get_db)):
    raw_stats = (
        db.query(Question.exam_year, func.count(Question.id))
        .filter(
            Question.question_source == "official_pyq",
            Question.is_verified == True,
            Question.exam_year.isnot(None),
        )
        .group_by(Question.exam_year)
        .order_by(Question.exam_year.desc())
        .all()
    )
    return [
        {"year": yr, "question_count": cnt, "official_verified": True}
        for yr, cnt in raw_stats if yr
    ]


@router.get("/analytics")
def get_pyq_analytics(
    exam_name: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """
    Calculate topic-wise, year-wise, subject-wise, and difficulty distributions
    strictly from actual verified official PYQ records in the database.
    """
    query = db.query(Question).filter(
        Question.question_source == "official_pyq",
        Question.is_verified == True,
    )
    if exam_name and exam_name != "all":
        query = query.filter(Question.exam_name == exam_name)

    pyqs = query.all()

    by_year: Dict[int, int] = {}
    by_subject: Dict[str, Dict[str, Any]] = {}
    by_difficulty: Dict[str, int] = {"easy": 0, "medium": 0, "hard": 0}
    by_topic: Dict[str, Dict[str, Any]] = {}
    by_exam: Dict[str, int] = {}

    for q in pyqs:
        if q.exam_year:
            by_year[q.exam_year] = by_year.get(q.exam_year, 0) + 1
        ex = q.exam_name or "TNPSC"
        by_exam[ex] = by_exam.get(ex, 0) + 1

        diff = (q.difficulty or "medium").lower()
        by_difficulty[diff] = by_difficulty.get(diff, 0) + 1

        sub_key = q.subject_id or "uncategorized"
        if sub_key not in by_subject:
            by_subject[sub_key] = {
                "subject_id": q.subject_id,
                "title_en": q.subject.title_en if q.subject else "General",
                "title_ta": q.subject.title_ta if q.subject else "பொது",
                "count": 0,
            }
        by_subject[sub_key]["count"] += 1

        # Topic / Chapter frequency
        topic_key = q.topic_id or q.chapter_id
        if topic_key:
            if topic_key not in by_topic:
                label_en = (
                    q.topic.title_en if q.topic else (q.chapter.title_en if q.chapter else "General")
                )
                label_ta = (
                    q.topic.title_ta if q.topic else (q.chapter.title_ta if q.chapter else "பொது")
                )
                by_topic[topic_key] = {
                    "id": topic_key,
                    "title_en": label_en,
                    "title_ta": label_ta,
                    "count": 0,
                }
            by_topic[topic_key]["count"] += 1

    sorted_years = [
        {"year": y, "count": c}
        for y, c in sorted(by_year.items(), key=lambda x: x[0], reverse=True)
    ]
    sorted_subjects = sorted(by_subject.values(), key=lambda x: x["count"], reverse=True)
    sorted_topics = sorted(by_topic.values(), key=lambda x: x["count"], reverse=True)[:15]
    sorted_exams = [{"exam_name": k, "count": v} for k, v in sorted(by_exam.items(), key=lambda x: x[1], reverse=True)]

    return {
        "total_verified_pyqs": len(pyqs),
        "year_distribution": sorted_years,
        "subject_distribution": sorted_subjects,
        "difficulty_distribution": by_difficulty,
        "frequently_tested_topics": sorted_topics,
        "exam_distribution": sorted_exams,
    }


@router.get("/{question_id}/related")
def get_related_questions(
    question_id: str,
    limit: int = Query(5, ge=1, le=20),
    db: Session = Depends(get_db),
):
    """
    Return related verified questions for the same topic/chapter/subject,
    explicitly distinguishing official PYQs from practice questions.
    """
    q = db.query(Question).filter(Question.id == question_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")

    base = db.query(Question).filter(Question.id != q.id, Question.is_verified == True)
    candidates = []
    if q.topic_id:
        candidates = base.filter(Question.topic_id == q.topic_id).limit(limit).all()
    if len(candidates) < limit and q.chapter_id:
        existing_ids = {c.id for c in candidates}
        more = (
            base.filter(Question.chapter_id == q.chapter_id, ~Question.id.in_(existing_ids))
            .limit(limit - len(candidates))
            .all()
        )
        candidates.extend(more)
    if len(candidates) < limit and q.subject_id:
        existing_ids = {c.id for c in candidates}
        more = (
            base.filter(Question.subject_id == q.subject_id, ~Question.id.in_(existing_ids))
            .limit(limit - len(candidates))
            .all()
        )
        candidates.extend(more)

    return {
        "source_question_id": q.id,
        "official_pyqs": [
            build_question_item(c, False, hide_answer=False)
            for c in candidates
            if c.question_source == "official_pyq"
        ],
        "practice_questions": [
            build_question_item(c, False, hide_answer=False)
            for c in candidates
            if c.question_source != "official_pyq"
        ],
    }
