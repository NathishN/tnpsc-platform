"""
Centralized Educational Content Management API (Sprint 3)
- Public/Student endpoints serve ONLY published & verified chapters.
- Admin/Editor CMS endpoints manage creation, editing with version history,
  explicit verification, publish/unpublish workflow, and bulk question import.
"""
from datetime import datetime
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import EducationalChapter, ContentVersion, Question, User, AuditLog
from app.schemas.schemas import QuestionCreate
from app.api.deps import get_current_admin, require_roles
from app.services.content_service import ContentService, ContentGovernanceError

router = APIRouter()


class EducationalChapterCreate(BaseModel):
    slug: Optional[str] = Field(default=None, max_length=120)
    subject_id: Optional[str] = None
    syllabus_unit_id: Optional[str] = None
    chapter_id: Optional[str] = None
    subject_code: str = Field(..., min_length=2, max_length=60)
    unit_code: Optional[str] = None
    chapter_number: int = Field(default=1, ge=1)
    topic: Optional[str] = None
    subtopic: Optional[str] = None
    title_en: str = Field(..., min_length=3, max_length=255)
    title_ta: str = Field(..., min_length=2, max_length=255)
    learning_objectives: List[str] = []
    beginner_explanation_en: Optional[str] = None
    beginner_explanation_ta: Optional[str] = None
    detailed_notes_en: Optional[str] = None
    detailed_notes_ta: Optional[str] = None
    important_facts: List[str] = []
    examples: List[str] = []
    tables: List[Dict[str, Any]] = []
    memory_techniques: List[str] = []
    pyq_ids: List[str] = []
    practice_mcq_ids: List[str] = []
    references: List[str] = []
    difficulty: str = "beginner"
    learning_duration_minutes: int = Field(default=30, ge=5, le=300)
    revision_summary_en: Optional[str] = None
    revision_summary_ta: Optional[str] = None
    source_origin: str = "editorial"
    change_summary: Optional[str] = "Initial chapter draft created"


class EducationalChapterUpdate(BaseModel):
    subject_id: Optional[str] = None
    syllabus_unit_id: Optional[str] = None
    chapter_id: Optional[str] = None
    subject_code: Optional[str] = None
    unit_code: Optional[str] = None
    chapter_number: Optional[int] = Field(default=None, ge=1)
    topic: Optional[str] = None
    subtopic: Optional[str] = None
    title_en: Optional[str] = None
    title_ta: Optional[str] = None
    learning_objectives: Optional[List[str]] = None
    beginner_explanation_en: Optional[str] = None
    beginner_explanation_ta: Optional[str] = None
    detailed_notes_en: Optional[str] = None
    detailed_notes_ta: Optional[str] = None
    important_facts: Optional[List[str]] = None
    examples: Optional[List[str]] = None
    tables: Optional[List[Dict[str, Any]]] = None
    memory_techniques: Optional[List[str]] = None
    pyq_ids: Optional[List[str]] = None
    practice_mcq_ids: Optional[List[str]] = None
    references: Optional[List[str]] = None
    difficulty: Optional[str] = None
    learning_duration_minutes: Optional[int] = Field(default=None, ge=5, le=300)
    revision_summary_en: Optional[str] = None
    revision_summary_ta: Optional[str] = None
    change_summary: str = Field(default="Chapter content updated", min_length=2, max_length=500)


class EducationalChapterOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    slug: str
    subject_id: Optional[str] = None
    syllabus_unit_id: Optional[str] = None
    chapter_id: Optional[str] = None
    subject_code: str
    unit_code: Optional[str] = None
    chapter_number: int
    topic: Optional[str] = None
    subtopic: Optional[str] = None
    title_en: str
    title_ta: str
    learning_objectives: List[str] = []
    beginner_explanation_en: Optional[str] = None
    beginner_explanation_ta: Optional[str] = None
    detailed_notes_en: Optional[str] = None
    detailed_notes_ta: Optional[str] = None
    important_facts: List[str] = []
    examples: List[str] = []
    tables: List[Dict[str, Any]] = []
    memory_techniques: List[str] = []
    pyq_ids: List[str] = []
    practice_mcq_ids: List[str] = []
    references: List[str] = []
    difficulty: str
    learning_duration_minutes: int
    revision_summary_en: Optional[str] = None
    revision_summary_ta: Optional[str] = None
    status: str
    verification_status: str
    source_origin: str
    current_version: int
    verified_at: Optional[datetime] = None
    published_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime


class ContentVersionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    chapter_id: str
    version_number: int
    change_summary: str
    edited_by: Optional[str] = None
    snapshot_json: Dict[str, Any] = {}
    created_at: datetime


class BulkQuestionImportRequest(BaseModel):
    questions: List[QuestionCreate] = Field(..., min_length=1, max_length=200)
    mark_verified: bool = False


# ==============================================================================
# PUBLIC / STUDENT CONTENT ENDPOINTS (ONLY PUBLISHED & VERIFIED)
# ==============================================================================

@router.get("/chapters", response_model=List[EducationalChapterOut])
def list_published_chapters(
    subject_code: Optional[str] = None,
    unit_code: Optional[str] = None,
    difficulty: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    query = db.query(EducationalChapter).filter(
        EducationalChapter.status == "published",
        EducationalChapter.verification_status == "verified",
    )
    if subject_code and subject_code.lower() != "all":
        query = query.filter(EducationalChapter.subject_code == subject_code.strip().upper())
    if unit_code and unit_code.lower() != "all":
        query = query.filter(EducationalChapter.unit_code == unit_code.strip())
    if difficulty and difficulty.lower() != "all":
        query = query.filter(EducationalChapter.difficulty == difficulty.strip().lower())
    if search and search.strip():
        fmt = f"%{search.strip()}%"
        query = query.filter(
            (EducationalChapter.title_en.ilike(fmt))
            | (EducationalChapter.title_ta.ilike(fmt))
            | (EducationalChapter.topic.ilike(fmt))
        )

    return (
        query.order_by(EducationalChapter.subject_code.asc(), EducationalChapter.chapter_number.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.get("/chapters/{slug_or_id}", response_model=EducationalChapterOut)
def get_published_chapter(slug_or_id: str, db: Session = Depends(get_db)):
    chapter = (
        db.query(EducationalChapter)
        .filter(
            (EducationalChapter.slug == slug_or_id) | (EducationalChapter.id == slug_or_id),
            EducationalChapter.status == "published",
            EducationalChapter.verification_status == "verified",
        )
        .first()
    )
    if not chapter:
        raise HTTPException(status_code=404, detail="Published educational chapter not found")
    return chapter


# ==============================================================================
# ADMIN / EDITOR CONTENT MANAGEMENT ENDPOINTS
# ==============================================================================

@router.get("/admin/chapters", response_model=List[EducationalChapterOut])
def admin_list_chapters(
    subject_code: Optional[str] = None,
    status_filter: Optional[str] = Query(default=None, alias="status"),
    verification_status: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles("admin", "editor")),
):
    query = db.query(EducationalChapter)
    if subject_code and subject_code.lower() != "all":
        query = query.filter(EducationalChapter.subject_code == subject_code.strip().upper())
    if status_filter and status_filter.lower() != "all":
        query = query.filter(EducationalChapter.status == status_filter.strip().lower())
    if verification_status and verification_status.lower() != "all":
        query = query.filter(EducationalChapter.verification_status == verification_status.strip().lower())
    if search and search.strip():
        fmt = f"%{search.strip()}%"
        query = query.filter(
            (EducationalChapter.title_en.ilike(fmt))
            | (EducationalChapter.title_ta.ilike(fmt))
            | (EducationalChapter.slug.ilike(fmt))
        )

    return (
        query.order_by(EducationalChapter.updated_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.post("/admin/chapters", response_model=EducationalChapterOut)
def admin_create_chapter(
    payload: EducationalChapterCreate,
    request: Request,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles("admin", "editor")),
):
    try:
        return ContentService.create_chapter(
            db,
            payload.model_dump(),
            actor_id=actor.id,
            ip_address=request.client.host if request.client else None,
        )
    except ContentGovernanceError as e:
        raise HTTPException(status_code=e.status_code, detail=e.message)


@router.put("/admin/chapters/{chapter_id}", response_model=EducationalChapterOut)
def admin_update_chapter(
    chapter_id: str,
    payload: EducationalChapterUpdate,
    request: Request,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles("admin", "editor")),
):
    try:
        updates = payload.model_dump(exclude={"change_summary"}, exclude_none=True)
        return ContentService.update_chapter(
            db,
            chapter_id=chapter_id,
            updates=updates,
            actor_id=actor.id,
            change_summary=payload.change_summary,
            ip_address=request.client.host if request.client else None,
        )
    except ContentGovernanceError as e:
        raise HTTPException(status_code=e.status_code, detail=e.message)


@router.get("/admin/chapters/{chapter_id}/versions", response_model=List[ContentVersionOut])
def admin_get_chapter_versions(
    chapter_id: str,
    db: Session = Depends(get_db),
    actor: User = Depends(require_roles("admin", "editor")),
):
    chapter = db.query(EducationalChapter).filter(EducationalChapter.id == chapter_id).first()
    if not chapter:
        raise HTTPException(status_code=404, detail="Educational chapter not found")
    return (
        db.query(ContentVersion)
        .filter(ContentVersion.chapter_id == chapter_id)
        .order_by(ContentVersion.version_number.desc())
        .all()
    )


@router.post("/admin/chapters/{chapter_id}/verify", response_model=EducationalChapterOut)
def admin_verify_chapter(
    chapter_id: str,
    request: Request,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    try:
        return ContentService.verify_chapter(
            db,
            chapter_id=chapter_id,
            admin_id=admin.id,
            ip_address=request.client.host if request.client else None,
        )
    except ContentGovernanceError as e:
        raise HTTPException(status_code=e.status_code, detail=e.message)


@router.post("/admin/chapters/{chapter_id}/publish", response_model=EducationalChapterOut)
def admin_publish_chapter(
    chapter_id: str,
    request: Request,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    try:
        return ContentService.publish_chapter(
            db,
            chapter_id=chapter_id,
            admin_id=admin.id,
            ip_address=request.client.host if request.client else None,
        )
    except ContentGovernanceError as e:
        raise HTTPException(status_code=e.status_code, detail=e.message)


@router.post("/admin/chapters/{chapter_id}/unpublish", response_model=EducationalChapterOut)
def admin_unpublish_chapter(
    chapter_id: str,
    request: Request,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    try:
        return ContentService.unpublish_chapter(
            db,
            chapter_id=chapter_id,
            admin_id=admin.id,
            ip_address=request.client.host if request.client else None,
        )
    except ContentGovernanceError as e:
        raise HTTPException(status_code=e.status_code, detail=e.message)


@router.post("/admin/import-questions")
def admin_bulk_import_questions(
    payload: BulkQuestionImportRequest,
    request: Request,
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    """Bulk import questions. AI-generated questions are never auto-verified."""
    created_ids: List[str] = []
    for q_in in payload.questions:
        is_ai = (q_in.question_source or "").lower() == "ai_generated" or (q_in.verification_status or "").lower() == "ai_generated"
        verified_flag = bool(payload.mark_verified and not is_ai)
        ver_status = "ai_generated" if is_ai else ("verified" if verified_flag else "unverified")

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
            correct_option=q_in.correct_option.strip().upper(),
            explanation_en=q_in.explanation_en,
            explanation_ta=q_in.explanation_ta,
            difficulty=q_in.difficulty,
            question_source=q_in.question_source,
            verification_status=ver_status,
            official_key_ref=q_in.official_key_ref,
            exam_year=q_in.exam_year,
            exam_name=q_in.exam_name,
            tags=q_in.tags,
            is_verified=verified_flag,
        )
        db.add(q)
        db.flush()
        created_ids.append(q.id)

    db.add(AuditLog(
        user_id=admin.id,
        action="BULK_IMPORT_QUESTIONS",
        entity_type="question",
        details={"imported_count": len(created_ids), "mark_verified_requested": payload.mark_verified},
        ip_address=request.client.host if request.client else None,
    ))
    db.commit()
    return {"imported_count": len(created_ids), "question_ids": created_ids}
