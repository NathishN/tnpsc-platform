"""
Centralized Educational Content Service (Sprint 3)
Manages authoritative chapter CRUD, immutable version history snapshots,
explicit admin verification workflow, publish/unpublish governance,
and JSON import from the centralized content/ repository.
"""
import json
import re
from pathlib import Path
from typing import Any, Dict, List, Optional
from sqlalchemy.orm import Session
from app.models.models import EducationalChapter, ContentVersion, AuditLog, utc_now


class ContentGovernanceError(Exception):
    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def _slugify(value: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9]+", "-", (value or "").strip().lower()).strip("-")
    return cleaned[:120] or "chapter"


def build_chapter_snapshot(ch: EducationalChapter) -> Dict[str, Any]:
    return {
        "slug": ch.slug,
        "subject_code": ch.subject_code,
        "unit_code": ch.unit_code,
        "chapter_number": ch.chapter_number,
        "topic": ch.topic,
        "subtopic": ch.subtopic,
        "title_en": ch.title_en,
        "title_ta": ch.title_ta,
        "learning_objectives": ch.learning_objectives or [],
        "beginner_explanation_en": ch.beginner_explanation_en,
        "beginner_explanation_ta": ch.beginner_explanation_ta,
        "detailed_notes_en": ch.detailed_notes_en,
        "detailed_notes_ta": ch.detailed_notes_ta,
        "important_facts": ch.important_facts or [],
        "examples": ch.examples or [],
        "tables": ch.tables or [],
        "memory_techniques": ch.memory_techniques or [],
        "pyq_ids": ch.pyq_ids or [],
        "practice_mcq_ids": ch.practice_mcq_ids or [],
        "references": ch.references or [],
        "difficulty": ch.difficulty,
        "learning_duration_minutes": ch.learning_duration_minutes,
        "revision_summary_en": ch.revision_summary_en,
        "revision_summary_ta": ch.revision_summary_ta,
        "status": ch.status,
        "verification_status": ch.verification_status,
        "source_origin": ch.source_origin,
    }


class ContentService:
    @staticmethod
    def create_chapter(
        db: Session,
        data: Dict[str, Any],
        actor_id: str,
        ip_address: Optional[str] = None,
    ) -> EducationalChapter:
        slug = _slugify(data.get("slug") or data["title_en"])
        if db.query(EducationalChapter).filter(EducationalChapter.slug == slug).first():
            raise ContentGovernanceError(f"A chapter with slug '{slug}' already exists.", status_code=409)

        source_origin = (data.get("source_origin") or "editorial").strip().lower()
        # AI-generated content is ALWAYS forced to ai_generated + draft until verified by admin
        verification_status = "ai_generated" if source_origin == "ai_generated" else "unverified"

        chapter = EducationalChapter(
            slug=slug,
            subject_id=data.get("subject_id"),
            syllabus_unit_id=data.get("syllabus_unit_id"),
            chapter_id=data.get("chapter_id"),
            subject_code=data["subject_code"].strip().upper(),
            unit_code=data.get("unit_code"),
            chapter_number=data.get("chapter_number", 1),
            topic=data.get("topic"),
            subtopic=data.get("subtopic"),
            title_en=data["title_en"].strip(),
            title_ta=data["title_ta"].strip(),
            learning_objectives=data.get("learning_objectives") or [],
            beginner_explanation_en=data.get("beginner_explanation_en"),
            beginner_explanation_ta=data.get("beginner_explanation_ta"),
            detailed_notes_en=data.get("detailed_notes_en"),
            detailed_notes_ta=data.get("detailed_notes_ta"),
            important_facts=data.get("important_facts") or [],
            examples=data.get("examples") or [],
            tables=data.get("tables") or [],
            memory_techniques=data.get("memory_techniques") or [],
            pyq_ids=data.get("pyq_ids") or [],
            practice_mcq_ids=data.get("practice_mcq_ids") or [],
            references=data.get("references") or [],
            difficulty=data.get("difficulty") or "beginner",
            learning_duration_minutes=data.get("learning_duration_minutes") or 30,
            revision_summary_en=data.get("revision_summary_en"),
            revision_summary_ta=data.get("revision_summary_ta"),
            status="draft",
            verification_status=verification_status,
            source_origin=source_origin,
            current_version=1,
            created_by=actor_id,
        )
        db.add(chapter)
        db.flush()

        db.add(ContentVersion(
            chapter_id=chapter.id,
            version_number=1,
            snapshot_json=build_chapter_snapshot(chapter),
            change_summary=data.get("change_summary") or "Initial chapter draft created",
            edited_by=actor_id,
        ))
        db.add(AuditLog(
            user_id=actor_id,
            action="CONTENT_CHAPTER_CREATED",
            entity_type="educational_chapter",
            entity_id=chapter.id,
            details={"slug": chapter.slug, "source_origin": source_origin},
            ip_address=ip_address,
        ))
        db.commit()
        db.refresh(chapter)
        return chapter

    @staticmethod
    def update_chapter(
        db: Session,
        chapter_id: str,
        updates: Dict[str, Any],
        actor_id: str,
        change_summary: str = "Chapter content updated",
        ip_address: Optional[str] = None,
    ) -> EducationalChapter:
        chapter = db.query(EducationalChapter).filter(EducationalChapter.id == chapter_id).first()
        if not chapter:
            raise ContentGovernanceError("Educational chapter not found.", status_code=404)

        editable_fields = {
            "subject_id", "syllabus_unit_id", "chapter_id", "subject_code", "unit_code",
            "chapter_number", "topic", "subtopic", "title_en", "title_ta",
            "learning_objectives", "beginner_explanation_en", "beginner_explanation_ta",
            "detailed_notes_en", "detailed_notes_ta", "important_facts", "examples",
            "tables", "memory_techniques", "pyq_ids", "practice_mcq_ids", "references",
            "difficulty", "learning_duration_minutes", "revision_summary_en", "revision_summary_ta",
        }
        changed = []
        for field, val in updates.items():
            if field in editable_fields and val is not None:
                setattr(chapter, field, val)
                changed.append(field)

        chapter.current_version = (chapter.current_version or 1) + 1
        chapter.updated_at = utc_now()

        db.add(ContentVersion(
            chapter_id=chapter.id,
            version_number=chapter.current_version,
            snapshot_json=build_chapter_snapshot(chapter),
            change_summary=change_summary,
            edited_by=actor_id,
        ))
        db.add(AuditLog(
            user_id=actor_id,
            action="CONTENT_CHAPTER_UPDATED",
            entity_type="educational_chapter",
            entity_id=chapter.id,
            details={"version": chapter.current_version, "changed_fields": changed, "summary": change_summary},
            ip_address=ip_address,
        ))
        db.commit()
        db.refresh(chapter)
        return chapter

    @staticmethod
    def verify_chapter(
        db: Session,
        chapter_id: str,
        admin_id: str,
        ip_address: Optional[str] = None,
    ) -> EducationalChapter:
        chapter = db.query(EducationalChapter).filter(EducationalChapter.id == chapter_id).first()
        if not chapter:
            raise ContentGovernanceError("Educational chapter not found.", status_code=404)

        chapter.verification_status = "verified"
        chapter.verified_by = admin_id
        chapter.verified_at = utc_now()

        db.add(AuditLog(
            user_id=admin_id,
            action="CONTENT_CHAPTER_VERIFIED",
            entity_type="educational_chapter",
            entity_id=chapter.id,
            details={"slug": chapter.slug, "version": chapter.current_version},
            ip_address=ip_address,
        ))
        db.commit()
        db.refresh(chapter)
        return chapter

    @staticmethod
    def publish_chapter(
        db: Session,
        chapter_id: str,
        admin_id: str,
        ip_address: Optional[str] = None,
    ) -> EducationalChapter:
        chapter = db.query(EducationalChapter).filter(EducationalChapter.id == chapter_id).first()
        if not chapter:
            raise ContentGovernanceError("Educational chapter not found.", status_code=404)

        # Strict governance guard: unverified or AI-generated content CANNOT be published
        if chapter.verification_status != "verified":
            raise ContentGovernanceError(
                f"Cannot publish chapter with verification_status='{chapter.verification_status}'. "
                "An administrator must explicitly verify this chapter before publication.",
                status_code=400,
            )

        chapter.status = "published"
        chapter.published_at = utc_now()

        db.add(AuditLog(
            user_id=admin_id,
            action="CONTENT_CHAPTER_PUBLISHED",
            entity_type="educational_chapter",
            entity_id=chapter.id,
            details={"slug": chapter.slug, "version": chapter.current_version},
            ip_address=ip_address,
        ))
        db.commit()
        db.refresh(chapter)
        return chapter

    @staticmethod
    def unpublish_chapter(
        db: Session,
        chapter_id: str,
        admin_id: str,
        ip_address: Optional[str] = None,
    ) -> EducationalChapter:
        chapter = db.query(EducationalChapter).filter(EducationalChapter.id == chapter_id).first()
        if not chapter:
            raise ContentGovernanceError("Educational chapter not found.", status_code=404)

        chapter.status = "unpublished"
        db.add(AuditLog(
            user_id=admin_id,
            action="CONTENT_CHAPTER_UNPUBLISHED",
            entity_type="educational_chapter",
            entity_id=chapter.id,
            details={"slug": chapter.slug},
            ip_address=ip_address,
        ))
        db.commit()
        db.refresh(chapter)
        return chapter

    @staticmethod
    def load_chapter_json_file(file_path: Path) -> Dict[str, Any]:
        """Load a chapter definition JSON file from the centralized content/ directory."""
        with open(file_path, "r", encoding="utf-8") as f:
            return json.load(f)
