"""Sprint 3 centralized educational content CMS and versioning tables.

Revision ID: 0002_sprint3_content_cms
Revises: 0001_sprint2_baseline
Create Date: 2026-11-28
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect

revision: str = "0002_sprint3_content_cms"
down_revision: Union[str, None] = "0001_sprint2_baseline"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = inspect(bind)
    existing = set(inspector.get_table_names())

    if "educational_chapters" not in existing:
        op.create_table(
            "educational_chapters",
            sa.Column("id", sa.String(36), primary_key=True),
            sa.Column("slug", sa.String(120), nullable=False, unique=True),
            sa.Column("subject_id", sa.String(36), sa.ForeignKey("subjects.id", ondelete="SET NULL"), nullable=True),
            sa.Column("syllabus_unit_id", sa.String(36), sa.ForeignKey("syllabus_units.id", ondelete="SET NULL"), nullable=True),
            sa.Column("chapter_id", sa.String(36), sa.ForeignKey("chapters.id", ondelete="SET NULL"), nullable=True),
            sa.Column("subject_code", sa.String(60), nullable=False),
            sa.Column("unit_code", sa.String(60), nullable=True),
            sa.Column("chapter_number", sa.Integer(), server_default="1"),
            sa.Column("topic", sa.String(200), nullable=True),
            sa.Column("subtopic", sa.String(200), nullable=True),
            sa.Column("title_en", sa.String(255), nullable=False),
            sa.Column("title_ta", sa.String(255), nullable=False),
            sa.Column("learning_objectives", sa.JSON()),
            sa.Column("beginner_explanation_en", sa.Text(), nullable=True),
            sa.Column("beginner_explanation_ta", sa.Text(), nullable=True),
            sa.Column("detailed_notes_en", sa.Text(), nullable=True),
            sa.Column("detailed_notes_ta", sa.Text(), nullable=True),
            sa.Column("important_facts", sa.JSON()),
            sa.Column("examples", sa.JSON()),
            sa.Column("tables", sa.JSON()),
            sa.Column("memory_techniques", sa.JSON()),
            sa.Column("pyq_ids", sa.JSON()),
            sa.Column("practice_mcq_ids", sa.JSON()),
            sa.Column("references", sa.JSON()),
            sa.Column("difficulty", sa.String(30), server_default="beginner"),
            sa.Column("learning_duration_minutes", sa.Integer(), server_default="30"),
            sa.Column("revision_summary_en", sa.Text(), nullable=True),
            sa.Column("revision_summary_ta", sa.Text(), nullable=True),
            sa.Column("status", sa.String(20), nullable=False, server_default="draft"),
            sa.Column("verification_status", sa.String(30), nullable=False, server_default="unverified"),
            sa.Column("source_origin", sa.String(40), nullable=False, server_default="editorial"),
            sa.Column("current_version", sa.Integer(), nullable=False, server_default="1"),
            sa.Column("created_by", sa.String(36), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
            sa.Column("verified_by", sa.String(36), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
            sa.Column("verified_at", sa.DateTime(), nullable=True),
            sa.Column("published_at", sa.DateTime(), nullable=True),
            sa.Column("created_at", sa.DateTime()),
            sa.Column("updated_at", sa.DateTime()),
        )
        op.create_index("ix_educational_chapters_slug", "educational_chapters", ["slug"], unique=True)
        op.create_index("ix_educational_chapters_subject_code", "educational_chapters", ["subject_code"])
        op.create_index("ix_educational_chapters_status", "educational_chapters", ["status"])
        op.create_index("ix_educational_chapters_verification_status", "educational_chapters", ["verification_status"])

    if "content_versions" not in existing:
        op.create_table(
            "content_versions",
            sa.Column("id", sa.String(36), primary_key=True),
            sa.Column("chapter_id", sa.String(36), sa.ForeignKey("educational_chapters.id", ondelete="CASCADE"), nullable=False),
            sa.Column("version_number", sa.Integer(), nullable=False),
            sa.Column("snapshot_json", sa.JSON()),
            sa.Column("change_summary", sa.String(500)),
            sa.Column("edited_by", sa.String(36), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
            sa.Column("created_at", sa.DateTime()),
        )
        op.create_index("ix_content_versions_chapter_id", "content_versions", ["chapter_id"])


def downgrade() -> None:
    bind = op.get_bind()
    inspector = inspect(bind)
    existing = set(inspector.get_table_names())
    if "content_versions" in existing:
        op.drop_table("content_versions")
    if "educational_chapters" in existing:
        op.drop_table("educational_chapters")
