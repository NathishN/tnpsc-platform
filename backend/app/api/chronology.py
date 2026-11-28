"""
API Endpoints for Historical Year Master & Chronology Module
Supports interactive timeline, chronology challenges, match-the-following, and MCQ quizzes.
"""
from typing import List, Optional
import random
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, asc, desc

from app.core.database import get_db
from app.models.models import HistoricalEvent, Question, Subject
from pydantic import BaseModel, ConfigDict

router = APIRouter()

class HistoricalEventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    year_display: str
    year_numeric: float
    era: str
    event_en: str
    event_ta: str
    category: str
    importance: str
    associated_persons: List[str] = []
    description_en: Optional[str] = None
    description_ta: Optional[str] = None
    tags: List[str] = []

class ChronologyStats(BaseModel):
    total_events: int
    total_questions: int
    categories: dict
    eras: dict

class OrderVerificationRequest(BaseModel):
    event_ids: List[str]

class OrderVerificationResponse(BaseModel):
    is_correct: bool
    score: int
    total: int
    correct_order: List[HistoricalEventOut]
    explanation: str

@router.get("/stats", response_model=ChronologyStats)
def get_chronology_stats(db: Session = Depends(get_db)):
    """Get overview statistics for historical chronology events and questions."""
    total_events = db.query(HistoricalEvent).count()
    total_questions = db.query(Question).filter(Question.question_source == "practice_chronology").count()
    
    # Category counts
    cat_counts = (
        db.query(HistoricalEvent.category, func.count(HistoricalEvent.id))
        .group_by(HistoricalEvent.category)
        .all()
    )
    categories = {cat: count for cat, count in cat_counts}
    
    # Era counts
    era_counts = (
        db.query(HistoricalEvent.era, func.count(HistoricalEvent.id))
        .group_by(HistoricalEvent.era)
        .all()
    )
    eras = {era: count for era, count in era_counts}
    
    return ChronologyStats(
        total_events=total_events,
        total_questions=total_questions,
        categories=categories,
        eras=eras
    )

@router.get("/timeline", response_model=List[HistoricalEventOut])
def get_timeline_events(
    category: Optional[str] = None,
    importance: Optional[str] = None,
    era: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(200, ge=1, le=1000),
    sort_dir: str = Query("asc", pattern="^(asc|desc)$"),
    db: Session = Depends(get_db)
):
    """Retrieve historical events in chronological order with flexible filtering."""
    query = db.query(HistoricalEvent)
    
    if category and category != "all":
        query = query.filter(HistoricalEvent.category == category)
    if importance and importance != "all":
        query = query.filter(HistoricalEvent.importance == importance)
    if era and era != "all":
        query = query.filter(HistoricalEvent.era == era)
    if search:
        search_fmt = f"%{search}%"
        query = query.filter(
            (HistoricalEvent.event_en.ilike(search_fmt)) |
            (HistoricalEvent.event_ta.ilike(search_fmt)) |
            (HistoricalEvent.year_display.ilike(search_fmt))
        )
        
    order_col = asc(HistoricalEvent.year_numeric) if sort_dir == "asc" else desc(HistoricalEvent.year_numeric)
    events = query.order_by(order_col).offset(skip).limit(limit).all()
    return events

@router.get("/challenge")
def get_chronology_challenge(
    category: Optional[str] = None,
    count: int = Query(4, ge=3, le=6),
    db: Session = Depends(get_db)
):
    """
    Generate a dynamic Chronology Challenge.
    Returns 4-5 events in randomized order for the student to arrange chronologically.
    """
    query = db.query(HistoricalEvent)
    if category and category != "all":
        query = query.filter(HistoricalEvent.category == category)
        
    candidates = query.all()
    if len(candidates) < count:
        candidates = db.query(HistoricalEvent).all()
        
    selected = random.sample(candidates, min(len(candidates), count))
    
    # Sort correctly to establish ground truth (deterministic by year_numeric, then id)
    correct_order = sorted(selected, key=lambda x: (x.year_numeric, x.id))
    
    # Shuffle for presentation to student
    shuffled = list(selected)
    random.shuffle(shuffled)
    
    return {
        "challenge_id": random.randint(1000, 9999),
        "items": [
            {
                "id": ev.id,
                "event_en": ev.event_en,
                "event_ta": ev.event_ta,
                "category": ev.category,
                "associated_persons": ev.associated_persons
            }
            for ev in shuffled
        ],
        "correct_order_ids": [ev.id for ev in correct_order],
        "events_details": [
            {
                "id": ev.id,
                "year_display": ev.year_display,
                "year_numeric": ev.year_numeric,
                "event_en": ev.event_en,
                "event_ta": ev.event_ta
            }
            for ev in correct_order
        ]
    }

@router.post("/verify-order", response_model=OrderVerificationResponse)
def verify_chronology_order(
    payload: OrderVerificationRequest,
    db: Session = Depends(get_db)
):
    """Verify student's submitted sequence of historical event IDs."""
    if not payload.event_ids:
        raise HTTPException(status_code=400, detail="event_ids cannot be empty")
        
    events = db.query(HistoricalEvent).filter(HistoricalEvent.id.in_(payload.event_ids)).all()
    if len(events) != len(payload.event_ids):
        raise HTTPException(status_code=404, detail="One or more events not found")
        
    # Correct order sorted by year_numeric and id for deterministic ordering
    correct_order = sorted(events, key=lambda x: (x.year_numeric, x.id))
    correct_ids = [ev.id for ev in correct_order]
    
    is_correct = payload.event_ids == correct_ids
    score = sum(1 for a, b in zip(payload.event_ids, correct_ids) if a == b)
    
    explanation_parts = [
        f"{idx+1}. {ev.year_display} – {ev.event_en}"
        for idx, ev in enumerate(correct_order)
    ]
    explanation = " -> ".join(explanation_parts)
    
    return OrderVerificationResponse(
        is_correct=is_correct,
        score=score,
        total=len(correct_ids),
        correct_order=[HistoricalEventOut.model_validate(ev) for ev in correct_order],
        explanation=f"Correct chronological order:\n" + "\n".join(explanation_parts)
    )

@router.get("/questions")
def get_chronology_questions(
    category: Optional[str] = None,
    difficulty: Optional[str] = None,
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Retrieve practice questions from the chronology bank."""
    query = db.query(Question).filter(Question.question_source == "practice_chronology")
    
    if difficulty and difficulty != "all":
        query = query.filter(Question.difficulty == difficulty)
        
    all_qs = query.all()
    
    # Filter by category tag in python if requested
    if category and category != "all":
        all_qs = [q for q in all_qs if q.tags and category in q.tags]
        
    selected = random.sample(all_qs, min(len(all_qs), limit)) if all_qs else []
    
    return [
        {
            "id": q.id,
            "question_text_en": q.question_text_en,
            "question_text_ta": q.question_text_ta,
            "option_a_en": q.option_a_en,
            "option_a_ta": q.option_a_ta,
            "option_b_en": q.option_b_en,
            "option_b_ta": q.option_b_ta,
            "option_c_en": q.option_c_en,
            "option_c_ta": q.option_c_ta,
            "option_d_en": q.option_d_en,
            "option_d_ta": q.option_d_ta,
            "option_e_en": q.option_e_en,
            "option_e_ta": q.option_e_ta,
            "correct_option": q.correct_option,
            "explanation_en": q.explanation_en,
            "explanation_ta": q.explanation_ta,
            "difficulty": q.difficulty,
            "tags": q.tags,
            "exam_name": q.exam_name
        }
        for q in selected
    ]
