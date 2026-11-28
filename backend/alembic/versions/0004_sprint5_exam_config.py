"""Sprint 5 configurable marking fields on test_attempts.

Revision ID: 0004_sprint5_exam_config
Revises: 0003_sprint4_lms_wrong_answers
Create Date: 2026-11-28
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect

revision: str = "0004_sprint5_exam_config"
down_revision: Union[str, None] = "0003_sprint4_lms_wrong_answers"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = inspect(bind)
    existing = set(inspector.get_table_names())
    if "test_attempts" in existing:
        cols = {c["name"] for c in inspector.get_columns("test_attempts")}
        with op.batch_alter_table("test_attempts") as batch_op:
            if "marks_per_question" not in cols:
                batch_op.add_column(sa.Column("marks_per_question", sa.Float(), server_default="1.5"))
            if "negative_marking" not in cols:
                batch_op.add_column(sa.Column("negative_marking", sa.Float(), server_default="0.0"))


def downgrade() -> None:
    pass
