"""
API Endpoints for Aptitude & Mental Ability Module
Supports Formula Roadmap & Timeline, Concept Shortcuts, Practice Bank (400 MCQs), and Speed Sprint Challenges.
"""
from typing import List, Optional, Dict
import random
import re
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, asc, desc
from pydantic import BaseModel, ConfigDict

from app.core.database import get_db
from app.models.models import AptitudeFormula, Question, Subject

router = APIRouter()

class AptitudeFormulaOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    stage: int
    topic_key: str
    title_en: str
    title_ta: str
    formula: str
    explanation_en: str
    explanation_ta: str
    shortcut_tip_en: Optional[str] = None
    shortcut_tip_ta: Optional[str] = None
    example_problem_en: Optional[str] = None
    example_problem_ta: Optional[str] = None
    importance: str
    order: int
    tags: List[str] = []

class AptitudeStats(BaseModel):
    total_questions: int
    total_formulas: int
    topics: Dict[str, int]
    difficulties: Dict[str, int]
    sets: Dict[str, int]

class ChallengeSubmission(BaseModel):
    answers: Dict[str, str]  # question_id -> selected_option

class ChallengeEvaluation(BaseModel):
    score: int
    total: int
    percentage: float
    results: List[dict]

@router.get("/stats", response_model=AptitudeStats)
def get_aptitude_stats(db: Session = Depends(get_db)):
    """Get statistics for Aptitude & Mental Ability questions and formulas."""
    total_q = db.query(Question).filter(Question.question_source == "practice_aptitude").count()
    total_f = db.query(AptitudeFormula).count()

    # Topic breakdown using tags in Python
    all_qs = db.query(Question).filter(Question.question_source == "practice_aptitude").all()
    topic_counts: Dict[str, int] = {}
    difficulty_counts: Dict[str, int] = {}
    set_counts: Dict[str, int] = {}

    for q in all_qs:
        diff = q.difficulty or "medium"
        difficulty_counts[diff] = difficulty_counts.get(diff, 0) + 1

        if q.tags:
            for tag in q.tags:
                if tag.startswith("Set_") or tag.startswith("Probable_"):
                    set_counts[tag] = set_counts.get(tag, 0) + 1
                elif tag != "Aptitude":
                    topic_counts[tag] = topic_counts.get(tag, 0) + 1

    return AptitudeStats(
        total_questions=total_q,
        total_formulas=total_f,
        topics=topic_counts,
        difficulties=difficulty_counts,
        sets=set_counts
    )

@router.get("/formulas", response_model=List[AptitudeFormulaOut])
def get_aptitude_formulas(
    stage: Optional[int] = None,
    topic_key: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Retrieve formulas and concept shortcuts for the Aptitude Roadmap / Timeline."""
    query = db.query(AptitudeFormula)

    if stage:
        query = query.filter(AptitudeFormula.stage == stage)
    if topic_key and topic_key != "all":
        query = query.filter(AptitudeFormula.topic_key == topic_key)
    if search:
        search_fmt = f"%{search}%"
        query = query.filter(
            (AptitudeFormula.title_en.ilike(search_fmt)) |
            (AptitudeFormula.title_ta.ilike(search_fmt)) |
            (AptitudeFormula.formula.ilike(search_fmt)) |
            (AptitudeFormula.explanation_en.ilike(search_fmt))
        )

    formulas = query.order_by(asc(AptitudeFormula.stage), asc(AptitudeFormula.order)).all()
    return formulas

@router.get("/questions")
def get_aptitude_questions(
    topic: Optional[str] = None,
    difficulty: Optional[str] = None,
    set_name: Optional[str] = None,
    limit: int = Query(400, ge=1, le=1000),
    randomize: bool = Query(False),
    db: Session = Depends(get_db)
):
    """Retrieve filtered practice questions from the 400-question Aptitude Bank."""
    query = db.query(Question).filter(Question.question_source == "practice_aptitude")

    if difficulty and difficulty != "all":
        query = query.filter(Question.difficulty == difficulty)

    all_qs = query.all()

    # Filter by topic / set tag in python
    filtered = all_qs
    if topic and topic != "all":
        filtered = [q for q in filtered if q.tags and topic in q.tags]
    if set_name and set_name != "all":
        filtered = [q for q in filtered if q.tags and set_name in q.tags]

    if randomize:
        selected = random.sample(filtered, min(len(filtered), limit)) if filtered else []
    else:
        # Sort sequentially by set and question number
        def sort_key(q):
            ref = q.official_key_ref or ""
            set_idx = 1 if "Probable" in ref else 2 if "Set 1" in ref else 3 if "Set 3" in ref else 4 if "Set 5" in ref else 5
            m = re.search(r"Q#(\d+)", ref)
            num = int(m.group(1)) if m else 0
            return (set_idx, num)
        
        sorted_qs = sorted(filtered, key=sort_key)
        selected = sorted_qs[:limit]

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
            "option_e_en": q.option_e_en or "Answer not known",
            "option_e_ta": q.option_e_ta or "விடை தெரியவில்லை",
            "correct_option": q.correct_option,
            "explanation_en": q.explanation_en,
            "explanation_ta": q.explanation_ta,
            "difficulty": q.difficulty,
            "tags": q.tags,
            "official_key_ref": q.official_key_ref
        }
        for q in selected
    ]

@router.get("/challenge")
def get_aptitude_sprint_challenge(
    count: int = Query(5, ge=3, le=10),
    db: Session = Depends(get_db)
):
    """
    Generate an Aptitude Speed Sprint Challenge.
    Returns 5 diverse randomized questions across various arithmetic and reasoning topics.
    """
    qs = db.query(Question).filter(Question.question_source == "practice_aptitude").all()
    if not qs:
        raise HTTPException(status_code=404, detail="No aptitude questions available")

    selected = random.sample(qs, min(len(qs), count))

    return {
        "challenge_id": random.randint(10000, 99999),
        "target_time_seconds": count * 60,  # 1 min per question
        "questions": [
            {
                "id": q.id,
                "question_text_en": q.question_text_en,
                "question_text_ta": q.question_text_ta,
                "option_a_en": q.option_a_en,
                "option_b_en": q.option_b_en,
                "option_c_en": q.option_c_en,
                "option_d_en": q.option_d_en,
                "option_e_en": q.option_e_en or "Answer not known",
                "difficulty": q.difficulty,
                "tags": q.tags
            }
            for q in selected
        ]
    }

@router.post("/verify-challenge", response_model=ChallengeEvaluation)
def verify_aptitude_challenge(
    payload: ChallengeSubmission,
    db: Session = Depends(get_db)
):
    """Verify student answers for the speed challenge and return detailed workings."""
    q_ids = list(payload.answers.keys())
    if not q_ids:
        raise HTTPException(status_code=400, detail="No answers submitted")

    questions = db.query(Question).filter(Question.id.in_(q_ids)).all()
    q_map = {q.id: q for q in questions}

    score = 0
    results = []

    for q_id, selected_opt in payload.answers.items():
        q = q_map.get(q_id)
        if not q:
            continue
        is_correct = selected_opt.upper() == q.correct_option.upper()
        if is_correct:
            score += 1
        results.append({
            "question_id": q.id,
            "question_text_en": q.question_text_en,
            "selected_option": selected_opt,
            "correct_option": q.correct_option,
            "is_correct": is_correct,
            "explanation_en": q.explanation_en,
            "explanation_ta": q.explanation_ta
        })

    total = len(payload.answers)
    percentage = (score / total * 100) if total > 0 else 0.0

    return ChallengeEvaluation(
        score=score,
        total=total,
        percentage=round(percentage, 1),
        results=results
    )
