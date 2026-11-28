from fastapi import APIRouter, Depends, Query, HTTPException
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.core.database import get_db
from app.models.models import StudyMaterial, Bookmark, StudyProgress, User, Subject, Chapter
from app.schemas.schemas import StudyMaterialItem
from app.api.deps import get_current_user_optional, get_current_user

router = APIRouter()

@router.get("", response_model=List[StudyMaterialItem])
def get_study_materials(
    subject_id: Optional[str] = None,
    chapter_id: Optional[str] = None,
    material_type: Optional[str] = None,
    search: Optional[str] = None,
    sort_by: str = Query("newest", pattern="^(newest|popular|title)$"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=200),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    query = db.query(StudyMaterial).filter(StudyMaterial.is_published == True)

    if subject_id:
        query = query.filter(StudyMaterial.subject_id == subject_id)
    if chapter_id:
        query = query.filter(StudyMaterial.chapter_id == chapter_id)
    if material_type and material_type != "all":
        query = query.filter(StudyMaterial.material_type == material_type)
    if search and search.strip():
        search_fmt = f"%{search.strip()}%"
        query = query.filter(
            or_(
                StudyMaterial.title_en.ilike(search_fmt),
                StudyMaterial.title_ta.ilike(search_fmt),
                StudyMaterial.description_en.ilike(search_fmt),
                StudyMaterial.description_ta.ilike(search_fmt)
            )
        )

    if sort_by == "popular":
        query = query.order_by(StudyMaterial.views_count.desc(), StudyMaterial.created_at.desc())
    elif sort_by == "title":
        query = query.order_by(StudyMaterial.title_en.asc())
    else:
        query = query.order_by(StudyMaterial.created_at.desc())

    materials = query.offset(skip).limit(limit).all()

    # User bookmark and progress status
    bookmarked_ids = set()
    completed_ids = set()
    if current_user:
        bms = db.query(Bookmark).filter(
            Bookmark.user_id == current_user.id,
            Bookmark.item_type == "material"
        ).all()
        bookmarked_ids = {b.item_id for b in bms}

        progs = db.query(StudyProgress).filter(
            StudyProgress.user_id == current_user.id,
            StudyProgress.is_completed == True
        ).all()
        completed_ids = {p.material_id for p in progs if p.material_id}

    items = []
    for m in materials:
        sub_name_en = m.subject.title_en if m.subject else None
        sub_name_ta = m.subject.title_ta if m.subject else None
        chap_name_en = m.chapter.title_en if m.chapter else None
        chap_name_ta = m.chapter.title_ta if m.chapter else None

        items.append(StudyMaterialItem(
            id=m.id,
            subject_id=m.subject_id,
            subject_title_en=sub_name_en,
            subject_title_ta=sub_name_ta,
            chapter_id=m.chapter_id,
            chapter_title_en=chap_name_en,
            chapter_title_ta=chap_name_ta,
            title_en=m.title_en,
            title_ta=m.title_ta,
            description_en=m.description_en,
            description_ta=m.description_ta,
            material_type=m.material_type,
            file_url=m.file_url,
            content_text_en=m.content_text_en,
            content_text_ta=m.content_text_ta,
            language=m.language,
            estimated_read_minutes=m.estimated_read_minutes,
            views_count=m.views_count or 0,
            is_bookmarked=m.id in bookmarked_ids,
            is_completed=m.id in completed_ids,
            created_at=m.created_at
        ))
    return items

@router.get("/{material_id}", response_model=StudyMaterialItem)
def get_study_material_detail(
    material_id: str,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    m = db.query(StudyMaterial).filter(StudyMaterial.id == material_id).first()
    if not m:
        raise HTTPException(status_code=404, detail="Material not found")
    if not m.is_published and (not current_user or (current_user.role or "").lower() != "admin"):
        raise HTTPException(status_code=404, detail="Material not found")

    m.views_count = (m.views_count or 0) + 1
    db.commit()

    is_bookmarked = False
    is_completed = False
    if current_user:
        bm = db.query(Bookmark).filter(
            Bookmark.user_id == current_user.id,
            Bookmark.item_type == "material",
            Bookmark.item_id == material_id
        ).first()
        is_bookmarked = bool(bm)

        prog = db.query(StudyProgress).filter(
            StudyProgress.user_id == current_user.id,
            StudyProgress.material_id == material_id,
            StudyProgress.is_completed == True
        ).first()
        is_completed = bool(prog)

    return StudyMaterialItem(
        id=m.id,
        subject_id=m.subject_id,
        subject_title_en=m.subject.title_en if m.subject else None,
        subject_title_ta=m.subject.title_ta if m.subject else None,
        chapter_id=m.chapter_id,
        chapter_title_en=m.chapter.title_en if m.chapter else None,
        chapter_title_ta=m.chapter.title_ta if m.chapter else None,
        title_en=m.title_en,
        title_ta=m.title_ta,
        description_en=m.description_en,
        description_ta=m.description_ta,
        material_type=m.material_type,
        file_url=m.file_url,
        content_text_en=m.content_text_en,
        content_text_ta=m.content_text_ta,
        language=m.language,
        estimated_read_minutes=m.estimated_read_minutes,
        views_count=m.views_count,
        is_bookmarked=is_bookmarked,
        is_completed=is_completed,
        created_at=m.created_at
    )

@router.post("/{material_id}/bookmark")
def toggle_bookmark_material(
    material_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    bm = db.query(Bookmark).filter(
        Bookmark.user_id == current_user.id,
        Bookmark.item_type == "material",
        Bookmark.item_id == material_id
    ).first()

    if bm:
        db.delete(bm)
        is_bookmarked = False
    else:
        bm = Bookmark(
            user_id=current_user.id,
            item_type="material",
            item_id=material_id
        )
        db.add(bm)
        is_bookmarked = True

    db.commit()
    return {"material_id": material_id, "is_bookmarked": is_bookmarked}
