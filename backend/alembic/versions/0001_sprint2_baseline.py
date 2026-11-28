"""Sprint 2 baseline schema, option_e_count, password_reset_tokens, and performance indexes.

Non-destructive migration compatible with both existing and fresh SQLite/PostgreSQL databases.

Revision ID: 0001_sprint2_baseline
Revises: None
Create Date: 2026-11-28
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect

revision: str = "0001_sprint2_baseline"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

INDEX_SPECS = [
    ("ix_questions_subject_id", "questions", ["subject_id"]),
    ("ix_questions_chapter_id", "questions", ["chapter_id"]),
    ("ix_questions_question_source", "questions", ["question_source"]),
    ("ix_questions_exam_year", "questions", ["exam_year"]),
    ("ix_mock_test_questions_mock_test_id", "mock_test_questions", ["mock_test_id"]),
    ("ix_mock_test_questions_question_id", "mock_test_questions", ["question_id"]),
    ("ix_test_attempts_user_id", "test_attempts", ["user_id"]),
    ("ix_test_attempts_mock_test_id", "test_attempts", ["mock_test_id"]),
    ("ix_test_attempts_status", "test_attempts", ["status"]),
    ("ix_student_responses_attempt_id", "student_responses", ["attempt_id"]),
    ("ix_student_responses_question_id", "student_responses", ["question_id"]),
    ("ix_bookmarks_user_id", "bookmarks", ["user_id"]),
    ("ix_study_progress_user_id", "study_progress", ["user_id"]),
    ("ix_audit_logs_user_id", "audit_logs", ["user_id"]),
    ("ix_audit_logs_action", "audit_logs", ["action"]),
    ("ix_audit_logs_created_at", "audit_logs", ["created_at"]),
]


def upgrade() -> None:
    bind = op.get_bind()
    inspector = inspect(bind)
    existing_tables = set(inspector.get_table_names())

    # Ensure password_reset_tokens exists
    if "password_reset_tokens" not in existing_tables and "users" in existing_tables:
        op.create_table(
            "password_reset_tokens",
            sa.Column("id", sa.String(36), primary_key=True),
            sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
            sa.Column("token_hash", sa.String(255), nullable=False, unique=True),
            sa.Column("expires_at", sa.DateTime(), nullable=False),
            sa.Column("is_used", sa.Boolean(), default=False),
            sa.Column("created_at", sa.DateTime()),
        )
        op.create_index("ix_password_reset_tokens_user_id", "password_reset_tokens", ["user_id"])
        op.create_index("ix_password_reset_tokens_token_hash", "password_reset_tokens", ["token_hash"], unique=True)

    # Ensure test_attempts.option_e_count exists
    if "test_attempts" in existing_tables:
        ta_cols = {c["name"] for c in inspector.get_columns("test_attempts")}
        if "option_e_count" not in ta_cols:
            with op.batch_alter_table("test_attempts") as batch_op:
                batch_op.add_column(sa.Column("option_e_count", sa.Integer(), server_default="0"))

    # Add performance indexes idempotently (never fails if index already exists)
    for idx_name, table_name, cols in INDEX_SPECS:
        if table_name not in existing_tables:
            continue
        existing_idx = {idx["name"] for idx in inspector.get_indexes(table_name)}
        if idx_name not in existing_idx:
            op.create_index(idx_name, table_name, cols)


def downgrade() -> None:
    bind = op.get_bind()
    inspector = inspect(bind)
    existing_tables = set(inspector.get_table_names())

    for idx_name, table_name, _ in reversed(INDEX_SPECS):
        if table_name not in existing_tables:
            continue
        existing_idx = {idx["name"] for idx in inspector.get_indexes(table_name)}
        if idx_name in existing_idx:
            op.drop_index(idx_name, table_name=table_name)
