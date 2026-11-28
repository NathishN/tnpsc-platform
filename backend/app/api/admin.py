from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import (
    User, Subject, Chapter, StudyMaterial, Question, MockTest, MockTestQuestion,
    TestAttempt, CurrentAffairs, ReportedQuestion, AuditLog, SyllabusUnit
)
from app.schemas.schemas import (
    AdminStatsOverview, QuestionCreate, QuestionItem, StudyMaterialCreate,
    CurrentAffairsCreate, MockTestCreate
)
from app.api.deps import get_current_admin
from app.api.questions import build_question_item

router = APIRouter()

@router.get("/overview", response_model=AdminStatsOverview)
def get_admin_overview(
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    total_students = db.query(User).filter(User.role == "student").count()
    total_questions = db.query(Question).count()
    total_mock_tests = db.query(MockTest).count()
    total_materials = db.query(StudyMaterial).count()
    total_attempts = db.query(TestAttempt).count()
    total_current_affairs = db.query(CurrentAffairs).count()
    unverified_count = db.query(Question).filter(Question.is_verified == False).count()

    recent_attempts = (
        db.query(TestAttempt)
        .order_by(TestAttempt.started_at.desc())
        .limit(6)
        .all()
    )
    attempts_list = []
    for a in recent_attempts:
        user_name = a.user.full_name if a.user else "Student"
        attempts_list.append({
            "id": a.id,
            "student_name": user_name,
            "test_title": a.title,
            "status": a.status,
            "score": a.score,
            "accuracy": a.accuracy_percentage,
            "date": a.started_at.strftime("%Y-%m-%d %H:%M") if a.started_at else ""
        })

    return AdminStatsOverview(
        total_students=total_students,
        total_questions=total_questions,
        total_mock_tests=total_mock_tests,
        total_materials=total_materials,
        total_attempts=total_attempts,
        total_current_affairs=total_current_affairs,
        unverified_questions_count=unverified_count,
        recent_attempts=attempts_list
    )

# --- Students Management ---
@router.get("/students")
def list_students(
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    query = db.query(User).filter(User.role == "student")
    if search and search.strip():
        fmt = f"%{search.strip()}%"
        query = query.filter((User.full_name.ilike(fmt)) | (User.email.ilike(fmt)))
    students = (
        query.order_by(User.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )
    result = []
    for s in students:
        attempts_count = len(s.test_attempts)
        result.append({
            "id": s.id,
            "full_name": s.full_name,
            "email": s.email,
            "mobile": s.mobile,
            "preferred_language": s.preferred_language,
            "preparation_level": s.preparation_level,
            "is_active": s.is_active,
            "created_at": s.created_at.strftime("%Y-%m-%d") if s.created_at else "",
            "attempts_count": attempts_count
        })
    return result

@router.post("/students/{student_id}/toggle-status")
def toggle_student_status(
    student_id: str,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    student = db.query(User).filter(User.id == student_id, User.role == "student").first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    student.is_active = not student.is_active
    
    # Audit log
    db.add(AuditLog(
        user_id=admin.id,
        action="TOGGLE_STUDENT_STATUS",
        entity_type="user",
        entity_id=student.id,
        details={"new_active_status": student.is_active}
    ))
    db.commit()
    return {"id": student.id, "is_active": student.is_active}

# --- Questions Management & Verification Workflow ---
@router.get("/questions")
def admin_list_questions(
    subject_id: Optional[str] = None,
    source: Optional[str] = None,
    verification_status: Optional[str] = None,
    page: int = 1,
    limit: int = 50,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    query = db.query(Question)
    if subject_id and subject_id != "all":
        query = query.filter(Question.subject_id == subject_id)
    if source and source != "all":
        query = query.filter(Question.question_source == source)
    if verification_status and verification_status != "all":
        query = query.filter(Question.verification_status == verification_status)

    total = query.count()
    items = query.order_by(Question.created_at.desc()).offset((page - 1) * limit).limit(limit).all()

    return {
        "total": total,
        "page": page,
        "limit": limit,
        "items": [build_question_item(q, False, hide_answer=False) for q in items]
    }

@router.post("/questions", response_model=QuestionItem)
def admin_add_question(
    q_in: QuestionCreate,
    request: Request,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    q = Question(
        subject_id=q_in.subject_id,
        chapter_id=q_in.chapter_id,
        syllabus_unit_id=q_in.syllabus_unit_id,
        topic_id=q_in.topic_id,
        question_text_en=q_in.question_text_en,
        question_text_ta=q_in.question_text_ta,
        option_a_en=q_in.option_a_en,
        option_a_ta=q_in.option_a_ta,
        option_b_en=q_in.option_b_en,
        option_b_ta=q_in.option_b_ta,
        option_c_en=q_in.option_c_en,
        option_c_ta=q_in.option_c_ta,
        option_d_en=q_in.option_d_en,
        option_d_ta=q_in.option_d_ta,
        option_e_en=q_in.option_e_en or "Answer not known",
        option_e_ta=q_in.option_e_ta or "விடை தெரியவில்லை",
        correct_option=q_in.correct_option,
        explanation_en=q_in.explanation_en,
        explanation_ta=q_in.explanation_ta,
        difficulty=q_in.difficulty,
        question_source=q_in.question_source,
        verification_status="verified",
        official_key_ref=q_in.official_key_ref,
        exam_year=q_in.exam_year,
        exam_name=q_in.exam_name,
        tags=q_in.tags,
        is_verified=True
    )
    db.add(q)
    db.flush()
    db.add(AuditLog(
        user_id=admin.id,
        action="CREATE_QUESTION",
        entity_type="question",
        entity_id=q.id,
        details={"question_source": q.question_source, "question_text": q.question_text_en[:60]},
        ip_address=request.client.host if request.client else None,
    ))
    db.commit()
    db.refresh(q)
    return build_question_item(q, False, hide_answer=False)

@router.post("/questions/{question_id}/approve")
def approve_question(
    question_id: str,
    request: Request,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    q = db.query(Question).filter(Question.id == question_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    q.is_verified = True
    q.verification_status = "verified"
    
    db.add(AuditLog(
        user_id=admin.id,
        action="APPROVE_QUESTION",
        entity_type="question",
        entity_id=q.id,
        details={"question_text": q.question_text_en[:60]},
        ip_address=request.client.host if request.client else None,
    ))
    db.commit()
    return {"status": "approved", "id": question_id}

@router.delete("/questions/{question_id}")
def admin_delete_question(
    question_id: str,
    request: Request,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    q = db.query(Question).filter(Question.id == question_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    q_preview = q.question_text_en[:60] if q.question_text_en else ""
    db.delete(q)
    db.add(AuditLog(
        user_id=admin.id,
        action="DELETE_QUESTION",
        entity_type="question",
        entity_id=question_id,
        details={"question_text": q_preview},
        ip_address=request.client.host if request.client else None,
    ))
    db.commit()
    return {"message": "Question deleted successfully"}

# --- Mock Tests Management ---
@router.post("/mock-tests")
def admin_create_mock_test(
    data: MockTestCreate,
    request: Request,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    mt = MockTest(
        title_en=data.title_en,
        title_ta=data.title_ta,
        description_en=data.description_en,
        description_ta=data.description_ta,
        exam_type=data.exam_type,
        duration_minutes=data.duration_minutes,
        total_questions=data.total_questions,
        total_marks=data.total_marks,
        pass_marks=data.pass_marks,
        negative_marking=data.negative_marking,
        marks_per_question=data.marks_per_question,
        is_free=data.is_free,
        is_published=True
    )
    db.add(mt)
    db.flush()
    for idx, q_id in enumerate(data.question_ids):
        db.add(MockTestQuestion(
            mock_test_id=mt.id,
            question_id=q_id,
            order=idx + 1
        ))
    db.add(AuditLog(
        user_id=admin.id,
        action="CREATE_MOCK_TEST",
        entity_type="mock_test",
        entity_id=mt.id,
        details={"title_en": mt.title_en, "question_count": len(data.question_ids)},
        ip_address=request.client.host if request.client else None,
    ))
    db.commit()
    db.refresh(mt)
    return {
        "id": mt.id,
        "title_en": mt.title_en,
        "title_ta": mt.title_ta,
        "duration_minutes": mt.duration_minutes,
        "total_questions": mt.total_questions,
        "total_marks": mt.total_marks
    }

# --- Audit Logs ---
@router.get("/audit-logs")
def get_audit_logs(
    action: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    query = db.query(AuditLog)
    if action and action.strip():
        query = query.filter(AuditLog.action == action.strip())
    logs = (
        query.order_by(AuditLog.created_at.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )
    return [
        {
            "id": l.id,
            "user_id": l.user_id,
            "action": l.action,
            "entity_type": l.entity_type,
            "entity_id": l.entity_id,
            "details": l.details,
            "timestamp": l.created_at.strftime("%Y-%m-%d %H:%M:%S")
        }
        for l in logs
    ]
