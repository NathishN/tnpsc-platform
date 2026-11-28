"""Sprint 6 AI Mentor & Current Affairs Intelligence.

Revision ID: 0005_sprint6_ai_ca
Revises: 0004_sprint5_exam_config
Create Date: 2026-11-28
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect

revision: str = "0005_sprint6_ai_ca"
down_revision: Union[str, None] = "0004_sprint5_exam_config"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = inspect(bind)
    existing_tables = set(inspector.get_table_names())

    # 1. current_affairs: add Sprint 6 columns
    if "current_affairs" in existing_tables:
        cols = {c["name"] for c in inspector.get_columns("current_affairs")}
        with op.batch_alter_table("current_affairs") as batch_op:
            if "tnpsc_relevance" not in cols:
                batch_op.add_column(sa.Column("tnpsc_relevance", sa.Text(), nullable=True))
            if "linked_subject_id" not in cols:
                batch_op.add_column(sa.Column("linked_subject_id", sa.String(36), nullable=True))
            if "linked_chapter_id" not in cols:
                batch_op.add_column(sa.Column("linked_chapter_id", sa.String(36), nullable=True))
            if "linked_topic_id" not in cols:
                batch_op.add_column(sa.Column("linked_topic_id", sa.String(36), nullable=True))
            if "source_origin" not in cols:
                batch_op.add_column(sa.Column("source_origin", sa.String(40), server_default="editorial"))
            if "verified_by" not in cols:
                batch_op.add_column(sa.Column("verified_by", sa.String(36), nullable=True))
            if "verified_at" not in cols:
                batch_op.add_column(sa.Column("verified_at", sa.DateTime(), nullable=True))

        # Create indexes (only for SQLite batch mode — safe to skip if exists)
        try:
            op.create_index("ix_current_affairs_linked_subject_id", "current_affairs", ["linked_subject_id"])
        except Exception:
            pass
        try:
            op.create_index("ix_current_affairs_linked_chapter_id", "current_affairs", ["linked_chapter_id"])
        except Exception:
            pass


def downgrade() -> None:
    pass
