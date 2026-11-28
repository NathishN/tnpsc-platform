# TNPSC Academy REST API Documentation

**API Version**: `2.1.0`  
**Last Verified**: 2026-11-28 (Sprint 2)

## 1. Overview & Conventions
- **Versioned Base URL**: `/api/v1` (backward-compatible legacy mount at `/api`)
- **OpenAPI / Swagger UI**: `/docs` | **ReDoc**: `/redoc`
- **Content-Type**: `application/json`
- **Authentication**: `Authorization: Bearer <access_token>` (strictly requires `type == "access"`)
- **Error Responses**: Validation failures return `422 Unprocessable Entity` with `{"detail": "...", "errors": [...]}`; unhandled DB/server errors return `500` without leaking internal traces.

---

## 2. Health & Operational Probes
- `GET /api/v1/live` — Liveness probe (`200 OK`).
- `GET /api/v1/ready` — Readiness probe executing `SELECT 1` against DB (`200 OK` or `503 Service Unavailable`).
- `GET /api/v1/health` — Combined health check with real DB connectivity (`200 OK` or `503`).

---

## 3. Authentication & Session Management (`/api/v1/auth`)
- `POST /auth/register` — Register a new student (`role` strictly forced to `student`; password `8–128` chars with letter + digit; Argon2id hashed).
- `POST /auth/login` — Authenticate with JSON `{"email", "password"}`. Rate-limited (`429 Too Many Requests` + `Retry-After` after 5 failed attempts in 15 min). Transparently upgrades legacy PBKDF2/Bcrypt hashes to Argon2id.
- `POST /auth/admin/login` — Dedicated administrator login (`role in {"admin", "editor"}`; rejects ordinary students with `403`).
- `POST /auth/refresh` — Exchange `{"refresh_token": "..."}` for rotated access + refresh tokens. Replaying a revoked refresh token immediately revokes all active sessions for that user.
- `POST /auth/logout` — Revoke the presented refresh token (or all refresh tokens when `revoke_all: true`).
- `POST /auth/change-password` — Authenticated password change (`current_password`, `new_password`); revokes active refresh tokens.
- `POST /auth/password-reset/request` — Request password reset (`{"email"}`); returns generic `200 OK` to prevent enumeration.
- `POST /auth/password-reset/confirm` — Confirm reset (`{"token", "new_password"}`); single-use token with 30-min expiry.
- `GET /auth/me` — Retrieve authenticated user and profile.
- `PUT /auth/profile` — Update user profile fields (cannot alter `role`).
- `POST /auth/demo-login/{role}` — Permanently blocked (`403`) for `admin`; student demo login disabled unless `ENABLE_DEMO_LOGIN=true` in non-production.

---

## 4. Syllabus & Examinations (`/api/v1/syllabus`)
- `GET /syllabus/examinations` — List active examinations with patterns and current syllabus versions.
- `GET /syllabus/units?exam_code=GROUP_4` — List official syllabus units for an examination.
- `GET /syllabus` — Hierarchical subjects -> chapters -> topics with completion status.
- `POST /syllabus/chapters/{chapter_id}/toggle-complete` — Toggle chapter completion for current student.

---

## 5. CBT Mock Examination Engine (`/api/v1/mock-tests`)
- `GET /mock-tests` — List published mock tests with user attempt summary.
- `POST /mock-tests/{test_id}/start` — Start or resume an unexpired attempt. Correct answers and explanations are stripped; `saved_responses` returned for reload recovery.
- `POST /mock-tests/generate-custom` — Generate a custom timed mock test across 9 modes (`full_length`, `subject`, `chapter`, `topic`, `pyq`, `daily`, `weak_area`, `revision`, `speed`) with configurable `marks_per_question` and `negative_marking`.
- `GET /pyq` — Filter official PYQs by `year`, `subject_id`, `chapter_id`, `topic_id`, `difficulty`, `exam_name`, `question_type`, `only_bookmarked`, `only_incorrect`, `only_unattempted`, `search`, `skip`, `limit`.
- `GET /pyq/analytics?exam_name=` — Year, subject, topic, difficulty, and exam distributions computed strictly from verified official PYQs.
- `GET /pyq/{question_id}/related` — Related questions separated into `official_pyqs` and `practice_questions`.
- `POST /mock-tests/attempts/{attempt_id}/save-response` — Save answer/mark-for-review for a question belonging to the attempt (`400` on unknown question, `409` if completed/expired).
- `POST /mock-tests/attempts/{attempt_id}/submit` — Server-side evaluation separating `correct_answers`, `incorrect_answers`, `option_e_count`, and `unattempted`. Negative marking applies only to genuinely incorrect answers (never Option E or unattempted). Enforces server-side timer, expiration (`expired` state), and duplicate-submission lock (`409 Conflict`).
- `GET /mock-tests/attempts/{attempt_id}` — Retrieve completed attempt report (strictly scoped to owning student; `404` for other users, `400` if still `in_progress`).
- `GET /mock-tests/compare` — Compare up to 10 recent completed mock attempts.

---

## 6. Questions, PYQs & Study Materials
- `POST /questions/practice-session` — Start filtered practice session (`quick_quiz`, `subject_practice`, `chapter_practice`, `incorrect_retry`, `bookmarks`, `pyq_year`).
- `POST /questions/practice-session/submit` — Evaluate practice answers, auto-schedule incorrect items in spaced repetition, award XP.
- `POST /questions/{question_id}/bookmark` — Toggle question bookmark (`404` if question does not exist).
- `POST /questions/{question_id}/report?reason=...` — Report question for admin review (`404` if question does not exist).
- `GET /pyq` — Filter official PYQs by `year`, `subject_id`, `chapter_id`, `difficulty`, `exam_name`, `question_type`, `search`, `skip`, `limit`.
- `GET /pyq/years` & `GET /pyq/years/summary` — Available PYQ years and verified counts.
- `GET /materials` — Filter/sort study materials (`subject_id`, `chapter_id`, `material_type`, `search`, `sort_by=newest|popular|title`, `skip`, `limit`).
- `GET /materials/{material_id}` — Material details (unpublished materials hidden from non-admins with `404`).
- `POST /materials/{material_id}/bookmark` — Toggle material bookmark.
- `GET /notes`, `POST /notes`, `DELETE /notes/{note_id}` — Private student revision notes (strictly owner-scoped).

---

## 7. Connected Chapter LMS, Wrong Answer Notebook & Revision
- `GET /lms/dashboard` — Syllabus completion overview, study time, average chapter score, and `resume_chapter`.
- `GET /lms/chapters/{chapter_id}` — Connected chapter bundle (topics, materials, CMS content, PYQ count, practice questions, progress, revision status).
- `POST /lms/chapters/{chapter_id}/start` — Marks chapter `started` (never `completed` on open) and updates `last_topic_id`.
- `POST /lms/chapters/{chapter_id}/progress` — Logs `time_spent_seconds`, `lessons_completed_delta`, `questions_attempted_delta`.
- `POST /lms/chapters/{chapter_id}/complete` — Completes chapter only when meaningful criteria are met (`400` otherwise) and auto-schedules SM-2 revision.
- `POST /lms/chapters/{chapter_id}/chapter-test/submit` — Grades chapter test, records wrong answers, and completes chapter if score >= 60%.
- `GET /wrong-answers?status=unresolved|resolved|all&subject_id=&chapter_id=&repeated_only=false` — List Wrong Answer Notebook entries.
- `GET /wrong-answers/stats` — Totals and subject/chapter breakdowns.
- `POST /wrong-answers/{entry_id}/retry` — Retry a logged mistake; resolves after `mastery_threshold` (default 2) consecutive correct answers and updates SM-2 schedule.
- `GET /revision/dashboard`, `POST /revision/record`, `GET /revision/quiz`, `POST /revision/sync-bookmarks` — SuperMemo SM-2 spaced repetition.
- `GET /analytics/dashboard-stats` — Real student activity statistics and active plan tasks (no fabricated fallback metrics).
- `GET /analytics/advanced` — Exam Readiness Index (0–100 across 4 pillars), Subject-wise Time & Mastery Matrix, Syllabus Completion Projection, and Mistake/Revision Health.
- `GET /planner`, `POST /planner/generate`, `POST /planner/tasks/toggle`, `POST /planner/rebalance` — Adaptive milestone-based TNPSC study schedule with interactive slot completion and performance rebalancing.
- `GET /gamification/overview`, `GET /gamification/leaderboard` — XP, levels, badges, and leaderboard.
- `POST /ai/chat` — Source-grounded bilingual AI mentor (RAG against published materials, verified chapters, PYQs, Thirukkural; rate limited).
- `POST /ai/explain-wrong-answer` — Explains why chosen option is wrong, why correct is right, underlying concept, and related PYQs.
- `GET /ai/performance-insights` — Real student-specific strengths and critical weak areas (no static mock strings).
- `GET /ai/conversations` — Retrieve saved AI conversation history.
- `POST /ai/generate-questions` — Bilingual MCQ generation with Option E (flagged as `ai_generated`).
- `GET /ai/recommendations` — Personalized study recommendations based on student accuracy.
- `GET /current-affairs` — Filtered current affairs (`category`, `search`, `date_from`, `date_to`, `month`, `only_bookmarked`, `linked_subject_id`, `linked_chapter_id`).
- `GET /current-affairs/categories` — All 10 TNPSC current affairs categories.
- `GET /current-affairs/daily-quiz` — Embedded daily quiz MCQs from recent articles.
- `GET /current-affairs/compilations?period=daily|weekly|monthly` — Daily, weekly, or monthly current affairs compilations.
- `GET /current-affairs/monthly-exam?month=YYYY-MM` — Timed monthly current affairs examination quiz.
- `POST /current-affairs/{id}/bookmark` — Bookmark a current affairs article.
- `GET /current-affairs/{id}/static-gk` — Links article to static syllabus subjects, chapters, educational chapters, and related PYQs.
- `POST /current-affairs/admin`, `POST /admin/{id}/verify`, `POST /admin/{id}/publish` — Editorial workflow enforcing admin verification before publishing.

---

## 8. Specialized Subject Hubs
- **Historical Chronology**: `GET /chronology/stats`, `/timeline`, `/challenge`, `/questions`, `POST /chronology/verify-order`
- **Aptitude & Mental Ability**: `GET /aptitude/stats`, `/formulas`, `/questions`, `/challenge`, `POST /aptitude/verify-challenge`
- **English Grammar**: `GET /grammar/stats`, `/chapters`, `/chapters/{slug}`, `/questions`
- **Tamil Grammar**: `GET /tamil-grammar/stats`, `/chapters`, `/chapters/{slug}`, `/questions`
- **Thirukkural**: `GET /thirukkural/stats`, `/couplets`, `/questions`

---

## 9. Centralized Educational Content CMS (`/api/v1/content`)
- `GET /content/chapters?subject_code=&unit_code=&difficulty=&search=&skip=0&limit=50` — List published & verified chapters.
- `GET /content/chapters/{slug_or_id}` — Fetch a single published & verified chapter (`404` for drafts/unpublished/unverified).
- `GET /content/admin/chapters` (`admin`/`editor`) — List all chapters including drafts and AI-generated items.
- `POST /content/admin/chapters` (`admin`/`editor`) — Create chapter draft with initial version `v1`.
- `PUT /content/admin/chapters/{id}` (`admin`/`editor`) — Update chapter and record immutable version snapshot.
- `GET /content/admin/chapters/{id}/versions` (`admin`/`editor`) — Retrieve full version history.
- `POST /content/admin/chapters/{id}/verify` (`admin`) — Mark chapter verified.
- `POST /content/admin/chapters/{id}/publish` (`admin`) — Publish verified chapter (`400` if unverified or `ai_generated`).
- `POST /content/admin/chapters/{id}/unpublish` (`admin`) — Unpublish chapter.
- `POST /content/admin/import-questions` (`admin`) — Bulk import bilingual MCQs (AI-generated questions are never auto-verified).

---

## 10. Admin Portal (`/api/v1/admin` — Requires `admin` Role)
- `GET /admin/overview` — Platform statistics and recent attempts.
- `GET /admin/students?search=&page=1&limit=100` — Paginated student directory.
- `POST /admin/students/{student_id}/toggle-status` — Activate/deactivate student (audit logged).
- `GET /admin/questions?subject_id=&source=&verification_status=&page=1&limit=50` — Paginated question bank.
- `POST /admin/questions`, `POST /admin/questions/{id}/approve`, `DELETE /admin/questions/{id}` — Question CRUD & verification (audit logged with IP).
- `POST /admin/mock-tests` — Create mock examination (audit logged with IP).
- `GET /admin/audit-logs?action=&page=1&limit=50` — Paginated security & admin audit trail.
