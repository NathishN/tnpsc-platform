import random
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, Query, HTTPException
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.models.models import (
    Question, Bookmark, TestAttempt, StudentResponse, User, ReportedQuestion,
    Subject, Chapter, RevisionSchedule
)
from app.schemas.schemas import (
    QuestionItem, PracticeSessionRequest, PracticeSubmitRequest,
    PracticeResultResponse, PracticeResultItem
)
from app.api.deps import get_current_user_optional, get_current_user
from app.services.wrong_answer_service import WrongAnswerService

router = APIRouter()

def build_question_item(q: Question, is_bookmarked: bool = False, hide_answer: bool = False) -> QuestionItem:
    return QuestionItem(
        id=q.id,
        subject_id=q.subject_id,
        subject_name_en=q.subject.title_en if q.subject else None,
        subject_name_ta=q.subject.title_ta if q.subject else None,
        chapter_id=q.chapter_id,
        chapter_name_en=q.chapter.title_en if q.chapter else None,
        chapter_name_ta=q.chapter.title_ta if q.chapter else None,
        syllabus_unit_id=q.syllabus_unit_id,
        topic_id=q.topic_id,
        question_text_en=q.question_text_en,
        question_text_ta=q.question_text_ta,
        option_a_en=q.option_a_en,
        option_a_ta=q.option_a_ta,
        option_b_en=q.option_b_en,
        option_b_ta=q.option_b_ta,
        option_c_en=q.option_c_en,
        option_c_ta=q.option_c_ta,
        option_d_en=q.option_d_en,
        option_d_ta=q.option_d_ta,
        option_e_en=q.option_e_en or "Answer not known",
        option_e_ta=q.option_e_ta or "விடை தெரியவில்லை",
        correct_option=None if hide_answer else q.correct_option,
        explanation_en=None if hide_answer else q.explanation_en,
        explanation_ta=None if hide_answer else q.explanation_ta,
        difficulty=q.difficulty,
        question_source=q.question_source,
        verification_status=q.verification_status or "verified",
        official_key_ref=q.official_key_ref,
        exam_year=q.exam_year,
        exam_name=q.exam_name,
        question_type=q.question_type or "mcq",
        tags=q.tags or [],
        is_bookmarked=is_bookmarked
    )

@router.post("/practice-session", response_model=List[QuestionItem])
def start_practice_session(
    req: PracticeSessionRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    query = db.query(Question).filter(Question.is_verified == True)

    bookmarked_ids = set()
    if current_user:
        bms = db.query(Bookmark).filter(Bookmark.user_id == current_user.id, Bookmark.item_type == "question").all()
        bookmarked_ids = {b.item_id for b in bms}

    if req.mode == "incorrect_retry" and current_user:
        wrong_responses = (
            db.query(StudentResponse.question_id)
            .join(TestAttempt, StudentResponse.attempt_id == TestAttempt.id)
            .filter(TestAttempt.user_id == current_user.id, StudentResponse.is_correct == False)
            .distinct()
            .all()
        )
        wrong_q_ids = [r[0] for r in wrong_responses]
        if wrong_q_ids:
            query = query.filter(Question.id.in_(wrong_q_ids))

    elif req.mode == "bookmarks" and current_user:
        if bookmarked_ids:
            query = query.filter(Question.id.in_(list(bookmarked_ids)))

    elif req.mode == "subject_practice" and req.subject_id:
        query = query.filter(Question.subject_id == req.subject_id)
        req.limit = max(req.limit, 25)

    elif req.mode == "chapter_practice" and req.chapter_id:
        query = query.filter(Question.chapter_id == req.chapter_id)

    elif req.mode == "pyq_year" and req.exam_year:
        query = query.filter(Question.question_source == "official_pyq", Question.exam_year == req.exam_year)

    if req.difficulty and req.difficulty != "all":
        query = query.filter(Question.difficulty == req.difficulty)

    all_matching = query.all()
    if not all_matching:
        all_matching = db.query(Question).filter(Question.is_verified == True).all()

    random.shuffle(all_matching)
    selected = all_matching[:req.limit]

    return [build_question_item(q, q.id in bookmarked_ids, hide_answer=False) for q in selected]

@router.post("/practice-session/submit", response_model=PracticeResultResponse)
def submit_practice_session(
    data: PracticeSubmitRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    total = len(data.answers)
    correct_count = 0
    incorrect_count = 0
    total_time = sum([a.time_spent_seconds for a in data.answers])

    user_id = current_user.id if current_user else None
    attempt = TestAttempt(
        user_id=user_id if current_user else None,
        test_type=data.test_type,
        title=f"Practice Session ({data.test_type.replace('_', ' ').title()})",
        status="completed",
        total_questions=total,
        attempted_questions=total,
        duration_allowed_minutes=30,
        time_spent_seconds=total_time
    )
    if current_user:
        db.add(attempt)
        db.flush()

    results = []
    xp_earned = 0

    for ans in data.answers:
        q = db.query(Question).filter(Question.id == ans.question_id).first()
        if not q:
            continue

        selected_opt = ans.selected_option.strip().upper() if ans.selected_option else ""
        is_corr = (selected_opt == q.correct_option.strip().upper())
        
        if is_corr:
            correct_count += 1
            xp_earned += 10
        else:
            incorrect_count += 1
            # Record in Wrong Answer Notebook & Spaced-Repetition Revision (for genuine wrong answers; Option E still schedules revision)
            if current_user:
                if selected_opt != "E":
                    WrongAnswerService.record_wrong_answer(
                        db,
                        user_id=current_user.id,
                        question=q,
                        selected_option=selected_opt,
                        source_type=data.test_type or "practice",
                        source_attempt_id=attempt.id,
                    )
                else:
                    topic_title = q.chapter.title_en if q.chapter else (q.subject.title_en if q.subject else "General Studies Topic")
                    WrongAnswerService.ensure_revision_item(
                        db,
                        user_id=current_user.id,
                        item_type="question",
                        item_id=q.id,
                        topic_name=topic_title,
                        subject_name=q.subject.title_en if q.subject else "General",
                        due_now=False,
                    )

        if current_user:
            resp = StudentResponse(
                attempt_id=attempt.id,
                question_id=q.id,
                selected_option=ans.selected_option,
                is_correct=is_corr,
                status="answered",
                time_spent_seconds=ans.time_spent_seconds
            )
            db.add(resp)

        results.append(PracticeResultItem(
            question_id=q.id,
            question=build_question_item(q, False, hide_answer=False),
            selected_option=ans.selected_option,
            correct_option=q.correct_option,
            is_correct=is_corr,
            explanation_en=q.explanation_en,
            explanation_ta=q.explanation_ta
        ))

    accuracy = round((correct_count / total * 100.0), 1) if total > 0 else 0.0

    if current_user:
        attempt.correct_answers = correct_count
        attempt.incorrect_answers = incorrect_count
        attempt.accuracy_percentage = accuracy
        attempt.score = correct_count * 1.5
        attempt.total_marks = total * 1.5
        
        # Award XP points to user profile
        if current_user.profile:
            current_user.profile.xp_points = (current_user.profile.xp_points or 0) + xp_earned
            # Level formula: Level = 1 + floor(XP / 500)
            current_user.profile.level = 1 + (current_user.profile.xp_points // 500)

        db.commit()

    return PracticeResultResponse(
        attempt_id=attempt.id if current_user else "guest",
        total_questions=total,
        attempted_questions=total,
        correct_answers=correct_count,
        incorrect_answers=incorrect_count,
        unattempted=0,
        accuracy_percentage=accuracy,
        time_spent_seconds=total_time,
        score=correct_count * 1.5,
        xp_earned=xp_earned,
        results=results
    )

@router.post("/{question_id}/bookmark")
def toggle_bookmark_question(
    question_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    q = db.query(Question).filter(Question.id == question_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")

    bm = db.query(Bookmark).filter(
        Bookmark.user_id == current_user.id,
        Bookmark.item_type == "question",
        Bookmark.item_id == question_id
    ).first()

    if bm:
        db.delete(bm)
        is_bookmarked = False
    else:
        bm = Bookmark(user_id=current_user.id, item_type="question", item_id=question_id)
        db.add(bm)
        is_bookmarked = True

    db.commit()
    return {"question_id": question_id, "is_bookmarked": is_bookmarked}

@router.post("/{question_id}/report")
def report_question(
    question_id: str,
    reason: str = Query(..., min_length=3, max_length=1000),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    q = db.query(Question).filter(Question.id == question_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    rep = ReportedQuestion(user_id=current_user.id, question_id=question_id, reason=reason.strip())
    db.add(rep)
    db.commit()
    return {"message": "Question reported for admin review. Thank you!"}
