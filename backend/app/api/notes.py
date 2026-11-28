from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import StudentNote, User
from app.schemas.schemas import StudentNoteCreate, StudentNoteItem
from app.api.deps import get_current_user

router = APIRouter()

@router.get("", response_model=List[StudentNoteItem])
def list_student_notes(
    chapter_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(StudentNote).filter(StudentNote.user_id == current_user.id)
    if chapter_id:
        query = query.filter(StudentNote.chapter_id == chapter_id)
    notes = query.order_by(StudentNote.updated_at.desc()).all()
    return [StudentNoteItem.model_validate(n) for n in notes]

@router.post("", response_model=StudentNoteItem)
def create_student_note(
    data: StudentNoteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    note = StudentNote(
        user_id=current_user.id,
        chapter_id=data.chapter_id,
        material_id=data.material_id,
        title=data.title,
        content=data.content,
        highlight_color=data.highlight_color
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    return StudentNoteItem.model_validate(note)

@router.delete("/{note_id}")
def delete_student_note(
    note_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    note = db.query(StudentNote).filter(
        StudentNote.id == note_id, StudentNote.user_id == current_user.id
    ).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    db.delete(note)
    db.commit()
    return {"status": "deleted", "id": note_id}
