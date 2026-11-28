"""
API Endpoints for Tamil Grammar Mastery Hub (TNPSC பொதுத்தமிழ் இலக்கணம்).
Serves chapter-wise structured Tamil grammar lessons, revision tables, and practice MCQs from SQLite/PostgreSQL.
"""
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import asc
from pydantic import BaseModel, ConfigDict

from app.core.database import get_db
from app.models.models import GrammarChapter, Question

router = APIRouter()


class TamilGrammarChapterSummaryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    chapter_code: str
    chapter_number: int
    slug: str
    title_en: str
    title_ta: Optional[str] = None
    level: int
    difficulty: str
    estimated_minutes: int
    summary: Optional[str] = None
    question_count: int
    status: str


class TamilGrammarChapterDetailOut(TamilGrammarChapterSummaryOut):
    official_links_json: List[Dict[str, Any]] = []
    learning_objectives_json: List[str] = []
    lessons_json: List[Dict[str, Any]] = []
    quick_revision_json: List[Dict[str, Any]] = []
    common_errors_json: List[Dict[str, Any]] = []
    checklist_json: List[str] = []
    extra_resources_json: Dict[str, Any] = {}
    metadata_json: Dict[str, Any] = {}


@router.get("/stats")
def get_tamil_grammar_stats(db: Session = Depends(get_db)):
    chapters = (
        db.query(GrammarChapter)
        .filter(GrammarChapter.chapter_code.like("TAM-GRAM-%"))
        .order_by(asc(GrammarChapter.chapter_number))
        .all()
    )
    total_questions = (
        db.query(Question)
        .filter(Question.question_source == "practice_tamil_grammar")
        .count()
    )
    return {
        "total_chapters": len(chapters),
        "total_questions": total_questions,
        "chapters": [
            {
                "chapter_number": ch.chapter_number,
                "chapter_code": ch.chapter_code,
                "slug": ch.slug,
                "title_en": ch.title_en,
                "title_ta": ch.title_ta,
                "question_count": ch.question_count,
            }
            for ch in chapters
        ],
    }


@router.get("/chapters", response_model=List[TamilGrammarChapterSummaryOut])
def list_tamil_grammar_chapters(db: Session = Depends(get_db)):
    return (
        db.query(GrammarChapter)
        .filter(GrammarChapter.chapter_code.like("TAM-GRAM-%"))
        .order_by(asc(GrammarChapter.chapter_number))
        .all()
    )


@router.get("/chapters/{slug}", response_model=TamilGrammarChapterDetailOut)
def get_tamil_grammar_chapter(slug: str, db: Session = Depends(get_db)):
    chapter = (
        db.query(GrammarChapter)
        .filter(
            GrammarChapter.slug == slug,
            GrammarChapter.chapter_code.like("TAM-GRAM-%"),
        )
        .first()
    )
    if not chapter:
        raise HTTPException(status_code=404, detail=f"Tamil grammar chapter '{slug}' not found")
    return chapter


@router.get("/questions")
def get_tamil_grammar_questions(
    chapter_slug: Optional[str] = None,
    chapter_code: Optional[str] = None,
    difficulty: Optional[str] = None,
    limit: int = Query(500, ge=1, le=1000),
    db: Session = Depends(get_db),
):
    query = db.query(Question).filter(Question.question_source == "practice_tamil_grammar")
    if difficulty and difficulty.lower() != "all":
        query = query.filter(Question.difficulty == difficulty.lower())

    rows = query.order_by(asc(Question.created_at), asc(Question.id)).all()

    filtered = []
    for q in rows:
        tags = q.tags or []
        if chapter_slug and f"slug:{chapter_slug}" not in tags:
            continue
        if chapter_code and f"code:{chapter_code}" not in tags:
            continue
        q_num = 0
        level_label = "Beginner"
        for tag in tags:
            if isinstance(tag, str) and tag.startswith("qno:"):
                try:
                    q_num = int(tag.split(":")[1])
                except ValueError:
                    pass
            elif isinstance(tag, str) and tag.startswith("level:"):
                level_label = tag.split(":")[1]

        filtered.append({
            "id": q_num or len(filtered) + 1,
            "db_id": q.id,
            "level": level_label,
            "question": q.question_text_ta or q.question_text_en,
            "options": [
                {"key": "A", "text": q.option_a_ta or q.option_a_en},
                {"key": "B", "text": q.option_b_ta or q.option_b_en},
                {"key": "C", "text": q.option_c_ta or q.option_c_en},
                {"key": "D", "text": q.option_d_ta or q.option_d_en},
            ],
            "correctAnswer": q.correct_option,
            "explanation": q.explanation_ta or q.explanation_en,
            "tags": tags,
        })

    filtered.sort(key=lambda item: item["id"])
    return filtered[:limit]
