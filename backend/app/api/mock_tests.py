from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import (
    MockTest, MockTestQuestion, TestAttempt, StudentResponse, Question, User, Subject
)
from app.schemas.schemas import (
    MockTestListItem, StartAttemptResponse, SaveResponseItem, SubmitExamRequest,
    ExamResultResponse, SubjectBreakdown, ExamResultQuestionReview, QuestionItem,
    CustomMockGenerateRequest, MockComparisonItem
)
from app.services.exam_service import ExamEngineService, ExamError
from app.api.deps import get_current_user, get_current_user_optional

router = APIRouter()

@router.get("", response_model=List[MockTestListItem])
def list_mock_tests(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    tests = db.query(MockTest).filter(MockTest.is_published == True).order_by(MockTest.created_at.desc()).all()
    user_id = current_user.id if current_user else None

    result = []
    for t in tests:
        last_score = None
        last_date = None
        attempts_cnt = 0

        if user_id:
            attempts = (
                db.query(TestAttempt)
                .filter(TestAttempt.mock_test_id == t.id, TestAttempt.user_id == user_id, TestAttempt.status == "completed")
                .order_by(TestAttempt.completed_at.desc())
                .all()
            )
            attempts_cnt = len(attempts)
            if attempts:
                last_score = attempts[0].score
                last_date = attempts[0].completed_at.strftime("%Y-%m-%d %H:%M") if attempts[0].completed_at else None

        result.append(MockTestListItem(
            id=t.id,
            title_en=t.title_en,
            title_ta=t.title_ta,
            description_en=t.description_en,
            description_ta=t.description_ta,
            exam_type=t.exam_type,
            duration_minutes=t.duration_minutes,
            total_questions=t.total_questions,
            total_marks=t.total_marks,
            pass_marks=t.pass_marks,
            negative_marking=t.negative_marking,
            marks_per_question=t.marks_per_question,
            is_free=t.is_free,
            last_attempt_score=last_score,
            last_attempt_date=last_date,
            attempts_count=attempts_cnt
        ))
    return result

@router.post("/{test_id}/start", response_model=StartAttemptResponse)
def start_exam(
    test_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Support resuming an already-generated custom/mode TestAttempt when test_id == attempt.id
    direct_attempt = (
        db.query(TestAttempt)
        .filter(
            TestAttempt.id == test_id,
            TestAttempt.user_id == current_user.id,
        )
        .first()
    )
    if direct_attempt:
        if direct_attempt.status != "in_progress":
            raise HTTPException(status_code=409, detail=f"Attempt is already {direct_attempt.status}.")
        if ExamEngineService._is_expired(direct_attempt, grace_seconds=0):
            direct_attempt.status = "expired"
            db.commit()
            raise HTTPException(status_code=409, detail="Examination duration has expired.")
        attempt = direct_attempt
        saved_resps = db.query(StudentResponse).filter(StudentResponse.attempt_id == attempt.id).all()
        question_ids = [r.question_id for r in saved_resps]
    else:
        # Standard MockTest lookup / resume
        existing_attempt = (
            db.query(TestAttempt)
            .filter(
                TestAttempt.user_id == current_user.id,
                TestAttempt.mock_test_id == test_id,
                TestAttempt.status == "in_progress"
            )
            .order_by(TestAttempt.started_at.desc())
            .first()
        )

        if existing_attempt and not ExamEngineService._is_expired(existing_attempt, grace_seconds=0):
            attempt = existing_attempt
        else:
            if existing_attempt:
                existing_attempt.status = "expired"
                db.commit()
            try:
                attempt = ExamEngineService.start_mock_test(db, current_user.id, test_id)
            except ExamError as e:
                raise HTTPException(status_code=e.status_code, detail=e.message)
            except Exception as e:
                raise HTTPException(status_code=400, detail=str(e))

        mock_q_records = (
            db.query(MockTestQuestion)
            .filter(MockTestQuestion.mock_test_id == test_id)
            .order_by(MockTestQuestion.order.asc())
            .all()
        )
        saved_resps = db.query(StudentResponse).filter(StudentResponse.attempt_id == attempt.id).all()
        question_ids = [mq.question_id for mq in mock_q_records]

    saved_map = {
        r.question_id: {
            "selected_option": r.selected_option,
            "is_marked_for_review": r.is_marked_for_review,
            "status": r.status,
            "time_spent_seconds": r.time_spent_seconds
        }
        for r in saved_resps
    }

    q_items = []
    for q_id in question_ids:
        q = db.query(Question).filter(Question.id == q_id).first()
        if not q:
            continue
        # NOTE: Hide correct_option and explanation during active exam to maintain strict integrity!
        q_items.append(QuestionItem(
            id=q.id,
            subject_id=q.subject_id,
            subject_name_en=q.subject.title_en if q.subject else None,
            subject_name_ta=q.subject.title_ta if q.subject else None,
            chapter_id=q.chapter_id,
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
            correct_option=None,
            explanation_en=None,
            explanation_ta=None,
            difficulty=q.difficulty,
            question_source=q.question_source,
            exam_year=q.exam_year,
            exam_name=q.exam_name,
            tags=q.tags or []
        ))

    return StartAttemptResponse(
        attempt_id=attempt.id,
        mock_test_id=attempt.mock_test_id,
        title=attempt.title,
        duration_minutes=attempt.duration_allowed_minutes,
        total_questions=len(q_items),
        started_at=attempt.started_at,
        questions=q_items,
        saved_responses=saved_map
    )

@router.post("/generate-custom", response_model=StartAttemptResponse)
def generate_custom_mock_test(
    config: CustomMockGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        attempt = ExamEngineService.generate_custom_mock_test(db, current_user.id, config)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

    resps = db.query(StudentResponse).filter(StudentResponse.attempt_id == attempt.id).all()
    q_items = []
    for r in resps:
        q = db.query(Question).filter(Question.id == r.question_id).first()
        if not q:
            continue
        q_items.append(QuestionItem(
            id=q.id,
            subject_id=q.subject_id,
            subject_name_en=q.subject.title_en if q.subject else None,
            subject_name_ta=q.subject.title_ta if q.subject else None,
            chapter_id=q.chapter_id,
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
            correct_option=None,
            explanation_en=None,
            explanation_ta=None,
            difficulty=q.difficulty,
            question_source=q.question_source,
            exam_year=q.exam_year,
            exam_name=q.exam_name,
            tags=q.tags or []
        ))

    return StartAttemptResponse(
        attempt_id=attempt.id,
        mock_test_id=attempt.mock_test_id,
        title=attempt.title,
        duration_minutes=attempt.duration_allowed_minutes,
        total_questions=len(q_items),
        started_at=attempt.started_at,
        questions=q_items,
        saved_responses={}
    )

@router.post("/attempts/{attempt_id}/save-response")
def save_single_response(
    attempt_id: str,
    item: SaveResponseItem,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        resp = ExamEngineService.save_response(db, attempt_id, current_user.id, item)
        return {"status": "saved", "question_id": item.question_id, "saved_status": resp.status}
    except ExamError as e:
        raise HTTPException(status_code=e.status_code, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

def _build_exam_result_response(db: Session, attempt: TestAttempt) -> ExamResultResponse:
    responses = db.query(StudentResponse).filter(StudentResponse.attempt_id == attempt.id).all()
    review_items = []
    chapter_stats: Dict[str, Dict[str, Any]] = {}

    for r in responses:
        q = db.query(Question).filter(Question.id == r.question_id).first()
        if not q:
            continue
        if q.chapter_id:
            if q.chapter_id not in chapter_stats:
                chapter_stats[q.chapter_id] = {
                    "chapter_id": q.chapter_id,
                    "title_en": q.chapter.title_en if q.chapter else "Chapter",
                    "title_ta": q.chapter.title_ta if q.chapter else "பாடம்",
                    "total": 0,
                    "correct": 0,
                }
            chapter_stats[q.chapter_id]["total"] += 1
            if r.is_correct:
                chapter_stats[q.chapter_id]["correct"] += 1

        q_item = QuestionItem(
            id=q.id,
            subject_id=q.subject_id,
            subject_name_en=q.subject.title_en if q.subject else None,
            subject_name_ta=q.subject.title_ta if q.subject else None,
            chapter_id=q.chapter_id,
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
            correct_option=q.correct_option,
            explanation_en=q.explanation_en,
            explanation_ta=q.explanation_ta,
            difficulty=q.difficulty,
            question_source=q.question_source,
            exam_year=q.exam_year,
            exam_name=q.exam_name,
            tags=q.tags or []
        )
        review_items.append(ExamResultQuestionReview(
            question=q_item,
            selected_option=r.selected_option,
            correct_option=q.correct_option,
            is_correct=r.is_correct or False,
            status=r.status,
            time_spent_seconds=r.time_spent_seconds or 0
        ))

    chapter_breakdown = [
        {
            **c,
            "accuracy": round((c["correct"] / c["total"] * 100.0), 1) if c["total"] > 0 else 0.0,
        }
        for c in chapter_stats.values()
    ]

    sb_list = []
    if attempt.subject_performance_json:
        for s in attempt.subject_performance_json:
            sb_list.append(SubjectBreakdown(
                subject_title_en=s.get("title_en", "Subject"),
                subject_title_ta=s.get("title_ta", "பாடம்"),
                total=s.get("total", 0),
                correct=s.get("correct", 0),
                incorrect=s.get("incorrect", 0),
                unattempted=s.get("unattempted", 0),
                accuracy=s.get("accuracy", 0.0),
                score=s.get("score", 0.0)
            ))

    # Previous completed mock comparison
    prev_attempt = (
        db.query(TestAttempt)
        .filter(
            TestAttempt.user_id == attempt.user_id,
            TestAttempt.status == "completed",
            TestAttempt.id != attempt.id,
        )
        .order_by(TestAttempt.completed_at.desc())
        .first()
    )
    prev_score = prev_attempt.score if prev_attempt else None
    score_delta = round((attempt.score - prev_score), 2) if prev_score is not None else None

    recommendations: List[Dict[str, str]] = []
    for wt in (attempt.weak_topics_json or [])[:3]:
        recommendations.append({
            "title": f"Revise {wt}",
            "action": "Practice topic MCQs and review your Wrong Answer Notebook.",
            "link": "/wrong-answers",
        })
    if (attempt.incorrect_answers or 0) > 0:
        recommendations.append({
            "title": f"Review {attempt.incorrect_answers} Incorrect Answers",
            "action": "Retry logged mistakes until mastered (2 consecutive correct answers).",
            "link": "/wrong-answers",
        })

    return ExamResultResponse(
        attempt_id=attempt.id,
        mock_test_id=attempt.mock_test_id,
        test_title=attempt.title,
        total_questions=attempt.total_questions,
        attempted_questions=attempt.attempted_questions,
        correct_answers=attempt.correct_answers,
        incorrect_answers=attempt.incorrect_answers,
        option_e_count=attempt.option_e_count or 0,
        unattempted=attempt.unattempted,
        score=attempt.score,
        total_marks=attempt.total_marks,
        accuracy_percentage=attempt.accuracy_percentage,
        time_spent_seconds=attempt.time_spent_seconds,
        duration_allowed_minutes=attempt.duration_allowed_minutes,
        is_qualified=attempt.is_overall_qualified,
        part_a_tamil_score=attempt.part_a_tamil_score or 0.0,
        part_a_tamil_qualified=attempt.part_a_tamil_qualified or False,
        evaluation_remarks=attempt.evaluation_remarks,
        subject_breakdown=sb_list,
        chapter_breakdown=chapter_breakdown,
        weak_topics=attempt.weak_topics_json or [],
        strong_topics=attempt.strong_topics_json or [],
        previous_attempt_score=prev_score,
        score_delta=score_delta,
        recommendations=recommendations,
        xp_earned=250 if attempt.is_overall_qualified else 200,
        questions_review=review_items
    )


@router.get("/attempts/{attempt_id}", response_model=ExamResultResponse)
def get_exam_attempt_result(
    attempt_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve evaluation results for a student's own completed exam attempt."""
    attempt = db.query(TestAttempt).filter(
        TestAttempt.id == attempt_id,
        TestAttempt.user_id == current_user.id,
    ).first()
    if not attempt:
        raise HTTPException(status_code=404, detail="Examination attempt not found")
    if attempt.status != "completed":
        raise HTTPException(status_code=400, detail="Examination attempt has not been completed yet")
    return _build_exam_result_response(db, attempt)


@router.post("/attempts/{attempt_id}/submit", response_model=ExamResultResponse)
def submit_exam_attempt(
    attempt_id: str,
    submit_data: SubmitExamRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        attempt = ExamEngineService.evaluate_and_submit_exam(db, attempt_id, current_user.id, submit_data)
    except ExamError as e:
        raise HTTPException(status_code=e.status_code, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

    return _build_exam_result_response(db, attempt)

@router.get("/compare", response_model=List[MockComparisonItem])
def compare_mock_performance(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    attempts = (
        db.query(TestAttempt)
        .filter(
            TestAttempt.user_id == current_user.id,
            TestAttempt.status == "completed",
            TestAttempt.test_type.in_(["mock", "custom_mock"])
        )
        .order_by(TestAttempt.completed_at.desc())
        .limit(10)
        .all()
    )

    return [
        MockComparisonItem(
            attempt_id=a.id,
            test_title=a.title,
            date=a.completed_at.strftime("%Y-%m-%d %H:%M") if a.completed_at else "",
            score=a.score,
            total_marks=a.total_marks,
            accuracy_percentage=a.accuracy_percentage,
            time_spent_seconds=a.time_spent_seconds,
            part_a_tamil_score=a.part_a_tamil_score or 0.0,
            is_qualified=a.is_overall_qualified
        )
        for a in attempts
    ]
