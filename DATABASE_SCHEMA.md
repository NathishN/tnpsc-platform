# TNPSC Academy Database Schema Documentation

**Last Verified**: 2026-11-28 (Sprint 2)  
**ORM Source of Truth**: `backend/app/models/models.py`  
**Migrations**: Alembic (`backend/alembic.ini`, `backend/alembic/versions/`) + startup safety check (`backend/app/core/migrate.py`)

---

## 1. Database Engines & Migration Strategy
- **Development / Testing**: SQLite 3 (with Alembic `render_as_batch=True`).
- **Production**: PostgreSQL 15+ (configured via `DATABASE_URL`).
- **Running Migrations**:
  ```bash
  cd backend
  alembic upgrade head
  ```
- Existing databases are upgraded non-destructively (no tables or records are dropped).

---

## 2. Tables Overview (29 Tables)

### 2.1 Authentication, Profiles & Security
| Table | Key Columns | Indexes / Notes |
|---|---|---|
| `users` | `id`, `full_name`, `email` (unique), `mobile`, `hashed_password` (Argon2id), `role` (`student`/`admin`/`editor`), `preferred_language`, `preparation_level`, `is_active`, `created_at`, `updated_at` | `ix_users_email` |
| `user_profiles` | `id`, `user_id` (FK `users.id`, unique), `target_exam`, `target_date`, `daily_study_hours`, `strong_subjects` (JSON), `weak_subjects` (JSON), `study_streak_days`, `xp_points`, `level`, `last_active_date`, `avatar_url` | 1:1 with `users` (`ON DELETE CASCADE`) |
| `refresh_tokens` | `id`, `user_id` (FK), `token_hash` (unique SHA-256), `expires_at`, `is_revoked`, `created_at` | `ix_refresh_tokens_user_id`, `ix_refresh_tokens_token_hash` |
| `password_reset_tokens` | `id`, `user_id` (FK), `token_hash` (unique SHA-256), `expires_at`, `is_used`, `created_at` | `ix_password_reset_tokens_user_id`, `ix_password_reset_tokens_token_hash` |
| `audit_logs` | `id`, `user_id`, `action`, `entity_type`, `entity_id`, `details` (JSON), `ip_address`, `created_at` | `ix_audit_logs_user_id`, `ix_audit_logs_action`, `ix_audit_logs_created_at` |
| `subscriptions` | `id`, `user_id` (FK), `plan_tier`, `price`, `is_active`, `start_date`, `end_date` | `ON DELETE CASCADE` |

### 2.2 Examination Taxonomy & Syllabus
- `examinations`: `id`, `code` (unique: `GROUP_4`, `GROUP_2`, `GROUP_1`), `syllabus_code`, `title_en`, `title_ta`, `standard`, `is_active`
- `examination_patterns`: `id`, `examination_id` (FK), `pattern_name`, `total_questions`, `total_marks`, `duration_minutes`, `marks_per_question`, `negative_marking`, `min_qualifying_marks`, `part_a_qualifying_marks`, `has_option_e`, `is_default`
- `syllabus_versions`: `id`, `examination_id` (FK), `version_code`, `publication_date`, `effective_date`, `official_source_url`, `is_current`
- `syllabus_units`: `id`, `syllabus_version_id` (FK), `unit_number`, `unit_code`, `title_en`, `title_ta`, `allocated_questions`, `order`, `is_active`
- `subjects`: `id`, `code` (unique), `title_en`, `title_ta`, `category`, `icon`, `order`, `is_active`
- `chapters`: `id`, `subject_id` (FK), `title_en`, `title_ta`, `important_points` (JSON), `samacheer_book_ref`, `allocated_questions`, `order`, `is_active`
- `topics`: `id`, `chapter_id` (FK), `title_en`, `title_ta`, `order`, `is_active`

### 2.3 Study Materials, Notes & Specialized Content
- `study_materials`: `id`, `subject_id` (FK), `chapter_id` (FK), `title_en`, `title_ta`, `material_type`, `file_url`, `content_text_en`, `content_text_ta`, `language`, `estimated_read_minutes`, `is_published`, `views_count`, `created_at`
- `student_notes`: `id`, `user_id` (FK, indexed), `chapter_id` (FK), `material_id`, `title`, `content`, `highlight_color`, `created_at`, `updated_at`
- `current_affairs`: `id`, `title_en`, `title_ta`, `summary_en`, `summary_ta`, `content_en`, `content_ta`, `category`, `publication_date`, `source`, `important_facts` (JSON), `related_mcqs` (JSON), `verification_status`, `is_published`, `tnpsc_relevance` (Sprint 6), `linked_subject_id` (Sprint 6, indexed), `linked_chapter_id` (Sprint 6, indexed), `linked_topic_id` (Sprint 6), `source_origin` (Sprint 6), `verified_by` (Sprint 6), `verified_at` (Sprint 6), `created_at`
- `historical_events`: `id`, `year_display`, `year_numeric` (indexed), `era`, `event_en`, `event_ta`, `category` (indexed), `importance`, `associated_persons` (JSON), `tags` (JSON)
- `aptitude_formulas`: `id`, `stage`, `topic_key` (indexed), `title_en`, `title_ta`, `formula`, `explanation_en`, `explanation_ta`, `shortcut_tip_en`, `shortcut_tip_ta`, `example_problem_en`, `example_problem_ta`, `importance`, `order`, `tags` (JSON)
- `grammar_chapters`: `id`, `chapter_code` (unique), `chapter_number`, `slug` (unique), `title_en`, `title_ta`, `level`, `lessons_json`, `quick_revision_json`, `common_errors_json`, `checklist_json`, `extra_resources_json`, `question_count`, `status`
- `thirukkural_couplets`: `id`, `kural_number` (unique), `chapter_ta`, `chapter_en`, `theme_key`, `theme_label`, `tamil_couplet`, `simple_tamil_meaning`, `english_meaning`, `main_value`, `exam_connection`, `pyq_relevance`, `real_life_example`, `related_mcqs` (JSON)
- `educational_chapters` (Sprint 3 CMS): `id`, `slug` (unique, indexed), `subject_id`, `syllabus_unit_id`, `chapter_id`, `subject_code` (indexed), `unit_code`, `chapter_number`, `topic`, `subtopic`, `title_en/ta`, `learning_objectives` (JSON), `beginner_explanation_en/ta`, `detailed_notes_en/ta`, `important_facts` (JSON), `examples` (JSON), `tables` (JSON), `memory_techniques` (JSON), `pyq_ids` (JSON), `practice_mcq_ids` (JSON), `references` (JSON), `difficulty`, `learning_duration_minutes`, `revision_summary_en/ta`, `status` (indexed), `verification_status` (indexed), `source_origin`, `current_version`, `created_by`, `verified_by`, `verified_at`, `published_at`
- `content_versions` (Sprint 3 CMS): `id`, `chapter_id` (FK `educational_chapters.id`, indexed), `version_number`, `snapshot_json` (JSON), `change_summary`, `edited_by`, `created_at`

### 2.4 Question Bank & CBT Examination Engine
- `questions`: `id`, `subject_id` (indexed), `chapter_id` (indexed), `syllabus_unit_id`, `topic_id`, `question_text_en/ta`, `option_a..e_en/ta`, `correct_option`, `explanation_en/ta`, `difficulty`, `question_source` (indexed), `verification_status`, `official_key_ref`, `reviewer_notes`, `exam_year` (indexed), `exam_name`, `question_type`, `tags` (JSON), `is_verified`, `created_at`
- `mock_tests`: `id`, `title_en`, `title_ta`, `exam_type`, `duration_minutes`, `total_questions`, `total_marks`, `pass_marks`, `negative_marking`, `marks_per_question`, `is_free`, `is_published`, `created_at`
- `mock_test_questions`: `id`, `mock_test_id` (FK, indexed), `question_id` (FK, indexed), `section`, `order`
- `test_attempts`: `id`, `user_id` (FK, indexed), `mock_test_id` (FK, indexed), `test_type`, `title`, `status` (`in_progress`/`completed`/`expired`/`abandoned`, indexed), `started_at`, `completed_at`, `duration_allowed_minutes`, `time_spent_seconds`, `total_questions`, `attempted_questions`, `correct_answers`, `incorrect_answers`, `option_e_count`, `unattempted`, `score`, `total_marks`, `accuracy_percentage`, `part_a_tamil_score`, `part_a_tamil_qualified`, `is_overall_qualified`, `evaluation_remarks`, `subject_performance_json`, `weak_topics_json`, `strong_topics_json`
- `student_responses`: `id`, `attempt_id` (FK, indexed), `question_id` (FK, indexed), `selected_option`, `is_correct`, `is_marked_for_review`, `status`, `time_spent_seconds`
- `reported_questions`: `id`, `user_id`, `question_id`, `reason`, `status`, `created_at`

### 2.5 Revision, Progress, Wrong Answer Notebook, Planner, AI & Gamification
- `wrong_answer_entries` (Sprint 4): `id`, `user_id` (FK, indexed), `question_id` (FK, indexed), `subject_id` (indexed), `chapter_id` (indexed), `selected_option`, `correct_option`, `source_type`, `source_attempt_id`, `mistake_count`, `consecutive_correct_count`, `is_resolved` (indexed), `first_wrong_at`, `last_wrong_at`, `last_retried_at`, `resolved_at`
- `revision_schedules` & `revision_history`: SM-2 intervals (`interval_days`, `repetition_number`, `ease_factor`, `next_revision_date`, `mastery_score`)
- `study_progress`: `id`, `user_id` (FK, indexed), `subject_id`, `chapter_id` (indexed), `material_id`, `last_topic_id`, `status`, `progress_percentage`, `lessons_completed`, `questions_attempted`, `chapter_test_score`, `time_spent_seconds`, `is_completed`, `completed_at`, `last_accessed`
- `bookmarks`: `id`, `user_id` (FK, indexed), `item_type`, `item_id`, `notes`, `created_at`
- `study_plans`: `id`, `user_id` (FK), `target_exam`, `target_date`, `daily_hours`, `schedule_data` (JSON), `is_active`
- `ai_conversations`: `id`, `user_id` (FK), `topic`, `language`, `messages` (JSON)
- `achievements` & `user_achievements`: Milestone badges and user unlock timestamps
