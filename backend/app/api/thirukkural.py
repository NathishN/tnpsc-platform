"""
API Endpoints for Thirukkural Mastery Hub (TNPSC Unit VIII / General Studies).
Serves curated Kural couplets (with Tamil/English meanings, values, and PYQ tags)
and DB-backed Thirukkural practice MCQs.
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import asc
from pydantic import BaseModel, ConfigDict

from app.core.database import get_db
from app.models.models import ThirukkuralCouplet, Question

router = APIRouter()


class ThirukkuralCoupletOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    kural_number: int
    chapter_ta: str
    chapter_en: Optional[str] = None
    theme_key: str
    theme_label: str
    tamil_couplet: str
    simple_tamil_meaning: Optional[str] = None
    english_meaning: str
    main_value: str
    exam_connection: Optional[str] = None
    pyq_relevance: Optional[str] = None
    real_life_example: Optional[str] = None
    related_mcqs: List[str] = []


@router.get("/stats")
def get_thirukkural_stats(db: Session = Depends(get_db)):
    couplets = db.query(ThirukkuralCouplet).order_by(asc(ThirukkuralCouplet.kural_number)).all()
    total_mcqs = (
        db.query(Question)
        .filter(Question.question_source == "practice_thirukkural")
        .count()
    )
    themes = {}
    for c in couplets:
        themes[c.theme_key] = themes.get(c.theme_key, 0) + 1
    return {
        "total_couplets": len(couplets),
        "total_mcqs": total_mcqs,
        "themes": themes,
    }


@router.get("/couplets", response_model=List[ThirukkuralCoupletOut])
def list_thirukkural_couplets(
    theme: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
):
    query = db.query(ThirukkuralCouplet)
    if theme and theme.lower() != "all":
        query = query.filter(ThirukkuralCouplet.theme_key == theme.lower())
    rows = query.order_by(asc(ThirukkuralCouplet.kural_number)).all()

    if search and search.strip():
        q = search.strip().lower()
        rows = [
            r
            for r in rows
            if q in str(r.kural_number)
            or q in (r.chapter_ta or "").lower()
            or q in (r.chapter_en or "").lower()
            or q in (r.tamil_couplet or "").lower()
            or q in (r.english_meaning or "").lower()
            or q in (r.main_value or "").lower()
        ]
    return rows


@router.get("/questions")
def list_thirukkural_questions(
    difficulty: Optional[str] = None,
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    query = db.query(Question).filter(Question.question_source == "practice_thirukkural")
    if difficulty and difficulty.lower() != "all":
        query = query.filter(Question.difficulty == difficulty.lower())

    rows = query.order_by(asc(Question.created_at), asc(Question.id)).limit(limit).all()

    level_map = {"easy": "Beginner", "medium": "Intermediate", "hard": "Advanced"}
    result = []
    for idx, q in enumerate(rows, start=1):
        result.append(
            {
                "id": idx,
                "db_id": q.id,
                "level": level_map.get((q.difficulty or "medium").lower(), "Intermediate"),
                "question": q.question_text_en,
                "options": [
                    {"key": "A", "text": q.option_a_en},
                    {"key": "B", "text": q.option_b_en},
                    {"key": "C", "text": q.option_c_en},
                    {"key": "D", "text": q.option_d_en},
                ],
                "correctAnswer": q.correct_option,
                "explanation": q.explanation_en or "",
            }
        )
    return result
