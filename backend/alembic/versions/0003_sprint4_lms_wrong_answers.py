"""Sprint 4 LMS progress tracking columns and Wrong Answer Notebook table.

Revision ID: 0003_sprint4_lms_wrong_answers
Revises: 0002_sprint3_content_cms
Create Date: 2026-11-28
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect

revision: str = "0003_sprint4_lms_wrong_answers"
down_revision: Union[str, None] = "0002_sprint3_content_cms"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = inspect(bind)
    existing = set(inspector.get_table_names())

    if "study_progress" in existing:
        sp_cols = {c["name"] for c in inspector.get_columns("study_progress")}
        additions = [
            ("last_topic_id", sa.Column("last_topic_id", sa.String(36), nullable=True)),
            ("status", sa.Column("status", sa.String(20), server_default="not_started")),
            ("lessons_completed", sa.Column("lessons_completed", sa.Integer(), server_default="0")),
            ("questions_attempted", sa.Column("questions_attempted", sa.Integer(), server_default="0")),
            ("chapter_test_score", sa.Column("chapter_test_score", sa.Float(), nullable=True)),
            ("time_spent_seconds", sa.Column("time_spent_seconds", sa.Integer(), server_default="0")),
            ("completed_at", sa.Column("completed_at", sa.DateTime(), nullable=True)),
        ]
        with op.batch_alter_table("study_progress") as batch_op:
            for col_name, col_def in additions:
                if col_name not in sp_cols:
                    batch_op.add_column(col_def)

    if "wrong_answer_entries" not in existing:
        op.create_table(
            "wrong_answer_entries",
            sa.Column("id", sa.String(36), primary_key=True),
            sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
            sa.Column("question_id", sa.String(36), sa.ForeignKey("questions.id", ondelete="CASCADE"), nullable=False),
            sa.Column("subject_id", sa.String(36), nullable=True),
            sa.Column("chapter_id", sa.String(36), nullable=True),
            sa.Column("selected_option", sa.String(5), nullable=True),
            sa.Column("correct_option", sa.String(5), nullable=False),
            sa.Column("source_type", sa.String(30), server_default="practice"),
            sa.Column("source_attempt_id", sa.String(36), nullable=True),
            sa.Column("mistake_count", sa.Integer(), nullable=False, server_default="1"),
            sa.Column("consecutive_correct_count", sa.Integer(), nullable=False, server_default="0"),
            sa.Column("is_resolved", sa.Boolean(), nullable=False, server_default=sa.text("0")),
            sa.Column("first_wrong_at", sa.DateTime()),
            sa.Column("last_wrong_at", sa.DateTime()),
            sa.Column("last_retried_at", sa.DateTime(), nullable=True),
            sa.Column("resolved_at", sa.DateTime(), nullable=True),
        )
        op.create_index("ix_wrong_answer_entries_user_id", "wrong_answer_entries", ["user_id"])
        op.create_index("ix_wrong_answer_entries_question_id", "wrong_answer_entries", ["question_id"])
        op.create_index("ix_wrong_answer_entries_is_resolved", "wrong_answer_entries", ["is_resolved"])


def downgrade() -> None:
    bind = op.get_bind()
    inspector = inspect(bind)
    existing = set(inspector.get_table_names())
    if "wrong_answer_entries" in existing:
        op.drop_table("wrong_answer_entries")
