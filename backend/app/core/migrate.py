"""
Automatic Schema Column Migration Helper
Ensures existing databases gracefully receive new columns without deleting user data.
Failures are logged and raised so startup never silently runs with a broken schema.
"""
import logging
from sqlalchemy import text
from sqlalchemy.engine import Engine

logger = logging.getLogger(__name__)


def run_auto_migrations(engine: Engine) -> None:
    dialect_name = engine.dialect.name
    with engine.begin() as conn:
        def get_existing_cols(table_name: str):
            if dialect_name == "sqlite":
                res = conn.execute(text(f"PRAGMA table_info({table_name});"))
                return [row[1] for row in res.fetchall()]
            res = conn.execute(
                text(
                    "SELECT column_name FROM information_schema.columns "
                    "WHERE table_name = :table_name"
                ),
                {"table_name": table_name},
            )
            return [row[0] for row in res.fetchall()]

        # 1. user_profiles
        up_cols = get_existing_cols("user_profiles")
        if up_cols:
            if "xp_points" not in up_cols:
                conn.execute(text("ALTER TABLE user_profiles ADD COLUMN xp_points INTEGER DEFAULT 100;"))
                logger.info("Migrated user_profiles: added xp_points")
            if "level" not in up_cols:
                conn.execute(text("ALTER TABLE user_profiles ADD COLUMN level INTEGER DEFAULT 1;"))
                logger.info("Migrated user_profiles: added level")

        # 2. questions
        q_cols = get_existing_cols("questions")
        if q_cols:
            q_migrations = [
                ("option_e_en", "ALTER TABLE questions ADD COLUMN option_e_en VARCHAR(500) DEFAULT 'Answer not known';"),
                ("option_e_ta", "ALTER TABLE questions ADD COLUMN option_e_ta VARCHAR(500) DEFAULT 'விடை தெரியவில்லை';"),
                ("verification_status", "ALTER TABLE questions ADD COLUMN verification_status VARCHAR(30) DEFAULT 'verified';"),
                ("syllabus_unit_id", "ALTER TABLE questions ADD COLUMN syllabus_unit_id VARCHAR(36);"),
                ("topic_id", "ALTER TABLE questions ADD COLUMN topic_id VARCHAR(36);"),
                ("official_key_ref", "ALTER TABLE questions ADD COLUMN official_key_ref VARCHAR(255);"),
                ("reviewer_notes", "ALTER TABLE questions ADD COLUMN reviewer_notes TEXT;"),
                ("question_type", "ALTER TABLE questions ADD COLUMN question_type VARCHAR(30) DEFAULT 'mcq';"),
            ]
            for col, stmt in q_migrations:
                if col not in q_cols:
                    conn.execute(text(stmt))
                    logger.info("Migrated questions: added %s", col)

        # 3. current_affairs
        ca_cols = get_existing_cols("current_affairs")
        if ca_cols and "verification_status" not in ca_cols:
            conn.execute(text("ALTER TABLE current_affairs ADD COLUMN verification_status VARCHAR(30) DEFAULT 'verified';"))
            logger.info("Migrated current_affairs: added verification_status")
        if ca_cols:
            ca_sprint6 = [
                ("tnpsc_relevance", "ALTER TABLE current_affairs ADD COLUMN tnpsc_relevance TEXT;"),
                ("linked_subject_id", "ALTER TABLE current_affairs ADD COLUMN linked_subject_id VARCHAR(36);"),
                ("linked_chapter_id", "ALTER TABLE current_affairs ADD COLUMN linked_chapter_id VARCHAR(36);"),
                ("linked_topic_id", "ALTER TABLE current_affairs ADD COLUMN linked_topic_id VARCHAR(36);"),
                ("source_origin", "ALTER TABLE current_affairs ADD COLUMN source_origin VARCHAR(40) DEFAULT 'editorial';"),
                ("verified_by", "ALTER TABLE current_affairs ADD COLUMN verified_by VARCHAR(36);"),
                ("verified_at", "ALTER TABLE current_affairs ADD COLUMN verified_at DATETIME;"),
            ]
            for col, stmt in ca_sprint6:
                if col not in ca_cols:
                    conn.execute(text(stmt))
                    logger.info("Migrated current_affairs: added %s", col)

        # 4. test_attempts (Option E + custom marking config)
        ta_cols = get_existing_cols("test_attempts")
        if ta_cols:
            if "option_e_count" not in ta_cols:
                conn.execute(text("ALTER TABLE test_attempts ADD COLUMN option_e_count INTEGER DEFAULT 0;"))
                logger.info("Migrated test_attempts: added option_e_count")
            if "marks_per_question" not in ta_cols:
                conn.execute(text("ALTER TABLE test_attempts ADD COLUMN marks_per_question FLOAT DEFAULT 1.5;"))
                logger.info("Migrated test_attempts: added marks_per_question")
            if "negative_marking" not in ta_cols:
                conn.execute(text("ALTER TABLE test_attempts ADD COLUMN negative_marking FLOAT DEFAULT 0.0;"))
                logger.info("Migrated test_attempts: added negative_marking")

        # 5. study_progress (Sprint 4 LMS tracking)
        sp_cols = get_existing_cols("study_progress")
        if sp_cols:
            sp_migrations = [
                ("last_topic_id", "ALTER TABLE study_progress ADD COLUMN last_topic_id VARCHAR(36);"),
                ("status", "ALTER TABLE study_progress ADD COLUMN status VARCHAR(20) DEFAULT 'not_started';"),
                ("lessons_completed", "ALTER TABLE study_progress ADD COLUMN lessons_completed INTEGER DEFAULT 0;"),
                ("questions_attempted", "ALTER TABLE study_progress ADD COLUMN questions_attempted INTEGER DEFAULT 0;"),
                ("chapter_test_score", "ALTER TABLE study_progress ADD COLUMN chapter_test_score FLOAT;"),
                ("time_spent_seconds", "ALTER TABLE study_progress ADD COLUMN time_spent_seconds INTEGER DEFAULT 0;"),
                ("completed_at", "ALTER TABLE study_progress ADD COLUMN completed_at DATETIME;"),
            ]
            for col, stmt in sp_migrations:
                if col not in sp_cols:
                    conn.execute(text(stmt))
                    logger.info("Migrated study_progress: added %s", col)
