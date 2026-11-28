from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import (
    Examination, ExaminationPattern, SyllabusVersion, SyllabusUnit,
    Subject, Chapter, Topic, StudyProgress, User
)
from app.schemas.schemas import (
    SubjectItem, ChapterItem, TopicItem, ExaminationItem,
    ExaminationPatternItem, SyllabusUnitItem, SyllabusVersionItem
)
from app.api.deps import get_current_user_optional, get_current_user

router = APIRouter()

# ==============================================================================
# 1. EXAMINATIONS & SYLLABUS VERSIONS
# ==============================================================================

@router.get("/examinations", response_model=List[ExaminationItem])
def list_examinations(db: Session = Depends(get_db)):
    exams = db.query(Examination).filter(Examination.is_active == True).all()
    result = []
    for e in exams:
        curr_ver = (
            db.query(SyllabusVersion)
            .filter(SyllabusVersion.examination_id == e.id, SyllabusVersion.is_current == True)
            .first()
        )
        ver_item = None
        if curr_ver:
            units = db.query(SyllabusUnit).filter(
                SyllabusUnit.syllabus_version_id == curr_ver.id,
                SyllabusUnit.is_active == True
            ).order_by(SyllabusUnit.order.asc()).all()
            
            ver_item = SyllabusVersionItem(
                id=curr_ver.id,
                version_code=curr_ver.version_code,
                publication_date=curr_ver.publication_date,
                effective_date=curr_ver.effective_date,
                official_source_url=curr_ver.official_source_url,
                is_current=curr_ver.is_current,
                units=[
                    SyllabusUnitItem(
                        id=u.id,
                        unit_number=u.unit_number,
                        unit_code=u.unit_code,
                        title_en=u.title_en,
                        title_ta=u.title_ta,
                        description_en=u.description_en,
                        description_ta=u.description_ta,
                        allocated_questions=u.allocated_questions or 10,
                        order=u.order
                    ) for u in units
                ]
            )

        patterns = db.query(ExaminationPattern).filter(ExaminationPattern.examination_id == e.id).all()
        result.append(ExaminationItem(
            id=e.id,
            code=e.code,
            syllabus_code=e.syllabus_code,
            title_en=e.title_en,
            title_ta=e.title_ta,
            standard=e.standard,
            description_en=e.description_en,
            description_ta=e.description_ta,
            patterns=[ExaminationPatternItem.model_validate(p) for p in patterns],
            current_version=ver_item
        ))
    return result

@router.get("/units", response_model=List[SyllabusUnitItem])
def list_syllabus_units(
    exam_code: Optional[str] = "GROUP_4",
    db: Session = Depends(get_db)
):
    exam = db.query(Examination).filter(Examination.code == exam_code).first()
    if not exam:
        # Fallback to all active units
        units = db.query(SyllabusUnit).filter(SyllabusUnit.is_active == True).order_by(SyllabusUnit.order.asc()).all()
        return [SyllabusUnitItem.model_validate(u) for u in units]

    curr_ver = db.query(SyllabusVersion).filter(
        SyllabusVersion.examination_id == exam.id, SyllabusVersion.is_current == True
    ).first()
    
    if not curr_ver:
        return []

    units = db.query(SyllabusUnit).filter(
        SyllabusUnit.syllabus_version_id == curr_ver.id,
        SyllabusUnit.is_active == True
    ).order_by(SyllabusUnit.order.asc()).all()
    
    return [SyllabusUnitItem.model_validate(u) for u in units]

# ==============================================================================
# 2. SUBJECTS, CHAPTERS & TOPICS (FULL SYLLABUS TREE)
# ==============================================================================

@router.get("", response_model=List[SubjectItem])
def get_syllabus(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    subjects = db.query(Subject).filter(Subject.is_active == True).order_by(Subject.order.asc()).all()
    user_id = current_user.id if current_user else None

    # Track completed chapters for the current user
    completed_chapters_set = set()
    if user_id:
        progress_records = db.query(StudyProgress).filter(
            StudyProgress.user_id == user_id,
            StudyProgress.is_completed == True
        ).all()
        completed_chapters_set = {p.chapter_id for p in progress_records if p.chapter_id}

    result = []
    for sub in subjects:
        chapters = db.query(Chapter).filter(
            Chapter.subject_id == sub.id,
            Chapter.is_active == True
        ).order_by(Chapter.order.asc()).all()

        chap_items = []
        completed_count = 0
        for chap in chapters:
            is_comp = chap.id in completed_chapters_set
            if is_comp:
                completed_count += 1

            topics = db.query(Topic).filter(
                Topic.chapter_id == chap.id,
                Topic.is_active == True
            ).order_by(Topic.order.asc()).all()

            chap_items.append(ChapterItem(
                id=chap.id,
                title_en=chap.title_en,
                title_ta=chap.title_ta,
                description_en=chap.description_en,
                description_ta=chap.description_ta,
                important_points=chap.important_points or [],
                samacheer_book_ref=chap.samacheer_book_ref,
                order=chap.order,
                is_completed=is_comp,
                materials_count=len(chap.materials),
                questions_count=len(chap.questions),
                topics=[
                    TopicItem(
                        id=t.id,
                        chapter_id=t.chapter_id,
                        title_en=t.title_en,
                        title_ta=t.title_ta,
                        description_en=t.description_en,
                        description_ta=t.description_ta,
                        order=t.order
                    ) for t in topics
                ]
            ))

        total_chaps = len(chap_items)
        progress = (completed_count / total_chaps * 100.0) if total_chaps > 0 else 0.0

        result.append(SubjectItem(
            id=sub.id,
            code=sub.code,
            title_en=sub.title_en,
            title_ta=sub.title_ta,
            description_en=sub.description_en,
            description_ta=sub.description_ta,
            category=sub.category,
            icon=sub.icon or "BookOpen",
            order=sub.order,
            completed_chapters=completed_count,
            total_chapters=total_chaps,
            progress_percentage=round(progress, 1),
            chapters=chap_items
        ))

    return result

@router.post("/chapters/{chapter_id}/toggle-complete")
def toggle_chapter_complete(
    chapter_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    chap = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not chap:
        raise HTTPException(status_code=404, detail="Chapter not found")

    prog = db.query(StudyProgress).filter(
        StudyProgress.user_id == current_user.id,
        StudyProgress.chapter_id == chapter_id
    ).first()

    if not prog:
        prog = StudyProgress(
            user_id=current_user.id,
            subject_id=chap.subject_id,
            chapter_id=chapter_id,
            is_completed=True,
            progress_percentage=100.0
        )
        db.add(prog)
        is_completed = True
        
        # Award +25 XP for completing a chapter!
        if current_user.profile:
            current_user.profile.xp_points = (current_user.profile.xp_points or 0) + 25
    else:
        prog.is_completed = not prog.is_completed
        prog.progress_percentage = 100.0 if prog.is_completed else 0.0
        is_completed = prog.is_completed

    db.commit()
    return {"chapter_id": chapter_id, "is_completed": is_completed}
