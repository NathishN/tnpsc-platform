# Changelog & Upgrade History

All notable changes made during the transformation of **TNPSC Academy** into a production-ready, AI-powered bilingual preparation platform are documented in this file.

---

## [2.8.0] - 2026-11-28 (Sprint 8 – Production Deployment, PWA & Offline Readiness)

### PWA & Offline Learning
- **Upgraded** `frontend/public/sw.js` (`tnpsc-academy-v2`) with SPA offline navigation fallback (`/index.html`), network-first cache fallback for safe read-only curriculum/revision endpoints, and strict cache exclusion for `/api/v1/auth` and `/api/v1/admin`.
- **Added** `frontend/src/services/offlineCache.ts` and `frontend/src/components/OfflineBanner.tsx` (mounted in `App.tsx`) to cache due revision packs and queue/sync offline SM-2 review updates when connectivity returns.

### Production Docker & Nginx Hardening
- **Upgraded** `backend/Dockerfile` to a multi-stage build running as non-root `appuser` with automatic `alembic upgrade head` on boot, configurable `UVICORN_WORKERS`, and a built-in `/api/v1/ready` `HEALTHCHECK`.
- **Hardened** `frontend/nginx.conf` with `gzip`, security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`), `no-cache` on `sw.js` and `index.html`, immutable caching on `/assets/`, and hardened `/api/` proxy headers.
- **Updated** `docker-compose.yml` and `backend/.env.example` with `CORS_ORIGINS`, `UVICORN_WORKERS`, and frontend container healthcheck.
- **Added** `backend/tests/test_sprint8_deployment_pwa.py`.

---

## [2.7.0] - 2026-11-28 (Sprint 7 – Personalized Study Planner & Advanced Student Analytics)

### Adaptive Personalized Study Planner
- **Upgraded** `backend/app/api/planner.py` with `days_remaining` and `study_phase` (`foundation`, `intensive`, `revision_sprint`) calculation, 3-phase milestone roadmap, weak-subject time weighting, and Wrong Answer Notebook slot injection.
- **Added** `POST /api/v1/planner/tasks/toggle` for interactive daily slot completion and live `adherence_percentage` tracking.
- **Added** `POST /api/v1/planner/rebalance` to auto-rebalance the weekly timetable from real student subject accuracy and unresolved mistakes.
- **Updated** `frontend/src/pages/StudyPlannerPage.tsx` with Days Left, Weekly Adherence, Milestone Roadmap, interactive task checkboxes, and Auto-Rebalance button.

### Advanced Student Analytics & Exam Readiness
- **Added** `GET /api/v1/analytics/advanced` computing:
  - **TNPSC Exam Readiness Index (0–100)** across 4 weighted pillars (Syllabus Completion 30%, Accuracy Mastery 30%, Mock Consistency 20%, Revision & Mistake Mastery 20%).
  - **Subject-wise Time & Mastery Matrix** (`study_time_minutes`, `chapters_completed`, `questions_attempted`, `accuracy`, `avg_seconds_per_question`).
  - **Syllabus Completion Projection** (`remaining_chapters`, `estimated_days_to_complete`, `projected_completion_date`).
  - **Mistake & Revision Health** counts.
- **Removed** static fallback `today_plan` and `recommended_topics` in `AnalyticsService.get_student_dashboard_stats` and hardcoded fallback text in `AnalyticsPage.tsx`.
- **Added** `backend/tests/test_sprint7_planner_analytics.py`.

---

## [2.6.0] - 2026-11-28 (Sprint 6 – AI Study Mentor & Current Affairs Intelligence)

### AI Study Mentor & RAG Architecture
- **Grounded AI Mentor RAG** on verified platform content: `StudyMaterial` (published), `EducationalChapter` (published + verified), `Question` (verified PYQs), and `ThirukkuralCouplet`. Returns explicit source citations (`source_title`, `type`, `reference`), and transparently reports limitation when no verified curriculum evidence matches instead of fabricating dates, constitutional articles, or examination facts.
- **Added** `POST /api/v1/ai/explain-wrong-answer` returning why the selected option is wrong, why the correct option is right, underlying concept (chapter/subject metadata), and related verified practice questions/PYQs from the database.
- **Upgraded** `GET /api/v1/ai/performance-insights` to compute `strong_areas` and `critical_weak_areas` strictly from real student attempt history via `AnalyticsService` (eliminating static fallback strings).
- **Added** `GET /api/v1/ai/conversations` to retrieve persisted AI conversation message history.
- **Enforced** per-user sliding-window AI rate limits and cost controls (`ai_usage_limiter`, `429 Too Many Requests` with `Retry-After`).
- **Updated** `frontend/src/pages/AITutorPage.tsx` with conversation history drawer/loader, structured source citations with badges, and error resilience.

### Current Affairs Intelligence & Editorial Pipeline
- **Expanded categories** to all 10 TNPSC current affairs categories: `tamil_nadu`, `national`, `international`, `economy`, `science_tech`, `environment`, `govt_schemes`, `awards`, `sports`, `appointments`.
- **Added** schema and Alembic migration `0005_sprint6_ai_ca.py`: `tnpsc_relevance`, `linked_subject_id`, `linked_chapter_id`, `linked_topic_id`, `source_origin`, `verified_by`, `verified_at` on `current_affairs`.
- **Implemented** `GET /api/v1/current-affairs/compilations` supporting `daily`, `weekly`, and `monthly` compilation digests.
- **Implemented** `GET /api/v1/current-affairs/monthly-exam` generating timed monthly current affairs examination quizzes from articles.
- **Implemented** `POST /api/v1/current-affairs/{id}/bookmark` for current affairs bookmarking with `item_type="current_affairs"` in `bookmarks`.
- **Implemented** `GET /api/v1/current-affairs/{id}/static-gk` linking current affairs articles to static syllabus subjects, chapters, educational chapters, and related verified PYQs.
- **Admin Editorial Workflow**: added `POST /admin`, `POST /admin/{id}/verify`, `POST /admin/{id}/publish`, with strict guard enforcing that AI-generated or draft articles cannot be published without explicit admin verification.
- **Updated** `frontend/src/pages/CurrentAffairsPage.tsx` with all 10 category filters, Weekly Revision and Monthly Compilation views, interactive Monthly Exam mode, and article bookmarking.
- **Added** `backend/tests/test_sprint6_ai_and_ca.py` regression suite.

---

## [2.5.0] - 2026-11-28 (Sprint 5 – PYQ & Examination Intelligence)

### PYQ Intelligence
- **Added** `GET /api/v1/pyq/analytics` computing year, subject, topic, difficulty, and exam distributions strictly from verified official PYQs in the database.
- **Added** `GET /api/v1/pyq/{question_id}/related` linking related questions from the same topic/chapter/subject while separating `official_pyqs` from `practice_questions`.
- **Enhanced** `GET /api/v1/pyq` with `topic_id`, `only_bookmarked`, `only_incorrect`, and `only_unattempted` filters, plus interactive PYQ Analytics and Related Questions UI in `PYQPage.tsx`.

### Advanced Mock Test System
- **Added** configurable `marks_per_question` and `negative_marking` columns on `test_attempts` (`0004_sprint5_exam_config.py`).
- **Expanded** `POST /api/v1/mock-tests/generate-custom` to support 9 test modes (`full_length`, `subject`, `chapter`, `topic`, `pyq`, `daily`, `weak_area`, `revision`, `speed`) and wired them into `MockTestsPage.tsx`.
- **Fixed** `POST /api/v1/mock-tests/{test_id}/start` so custom/mode-generated attempts resume seamlessly in `ExamEnginePage.tsx`.
- **Enhanced** `ExamResultResponse` with `chapter_breakdown`, `previous_attempt_score`, `score_delta`, and actionable `recommendations`.
- **Added** `backend/tests/test_sprint5_pyq_and_mocks.py`.

---

## [2.4.0] - 2026-11-28 (Sprint 4 – Learning Experience: LMS & Wrong Answer Notebook)

### Connected Chapter LMS & Meaningful Progress
- **Extended** `study_progress` (`0003_sprint4_lms_wrong_answers.py`) with `status`, `lessons_completed`, `questions_attempted`, `chapter_test_score`, `time_spent_seconds`, `last_topic_id`, and `completed_at`.
- **Added** `/api/v1/lms/*` endpoints (`dashboard`, `chapters/{id}`, `chapters/{id}/start`, `chapters/{id}/progress`, `chapters/{id}/complete`, `chapters/{id}/chapter-test/submit`).
- **Enforced** meaningful chapter completion criteria: opening a chapter marks it `started` only; completion requires lesson engagement + study time or passing practice/chapter test (>= 60%), and automatically schedules the chapter in SM-2 Smart Revision.
- **Added** `frontend/src/pages/ChapterLearningPage.tsx` (`/learn/:chapterId`) and linked it from `SyllabusPage.tsx`.

### Wrong Answer Notebook & Smart Revision Integration
- **Added** `wrong_answer_entries` table, `WrongAnswerService`, and `/api/v1/wrong-answers/*` (`GET`, `GET /stats`, `POST /{entry_id}/retry`).
- **Hooked** automatic wrong-answer capture into `ExamEngineService`, `questions.py` practice submission, and LMS chapter tests (genuinely incorrect answers recorded; Option E excluded from mistake penalties).
- **Implemented** configurable mastery resolution (2 consecutive correct retries by default) synchronized bidirectionally with `RevisionSchedule` SM-2 intervals.
- **Added** `POST /api/v1/revision/sync-bookmarks` to pull bookmarked questions into Smart Revision.
- **Added** `frontend/src/pages/WrongAnswerNotebookPage.tsx` (`/wrong-answers`) wired into `StudentLayout.tsx` and `App.tsx`.
- **Added** `backend/tests/test_sprint4_lms_and_notebook.py`.

---

## [2.3.0] - 2026-11-28 (Sprint 3 – Centralized Educational Content Architecture)

### Tamil Grammar Content Expansion
- **Added** 3 pending Tamil Grammar chapters to DB, backend modules, and frontend Tamil Grammar Hub (19/20 chapters now LIVE, 650 MCQs total):
  - **Chapter 02**: உயிரெழுத்துகள் & மெய்யெழுத்துகள் – விரிவான பயிற்சி (`TAM-GRAM-002`, 50 MCQs)
  - **Chapter 12**: வினைமுற்று – தெரிநிலை & குறிப்பு வினைமுற்று (`TAM-GRAM-012`, 50 MCQs)
  - **Chapter 13**: பெயரெச்சம் & வினையெச்சம் (`TAM-GRAM-013`, 50 MCQs)

### Centralized Content Repository & CMS
- **Created** canonical `content/` directory taxonomy (`syllabus/`, `general_tamil/`, `general_english/`, `general_studies/`, `aptitude/`, `current_affairs/`, `previous_year_questions/`) and JSON schema (`content/schema/chapter.schema.json`).
- **Added** `EducationalChapter` and `ContentVersion` SQLAlchemy models plus Alembic migration `0002_sprint3_content_cms.py`.
- **Added** `backend/app/services/content_service.py` and `/api/v1/content/*` endpoints:
  - Student endpoints (`GET /content/chapters`, `GET /content/chapters/{slug_or_id}`) serve only `published` + `verified` chapters.
  - Admin/Editor CMS endpoints (`GET/POST /content/admin/chapters`, `PUT /content/admin/chapters/{id}`, `GET /content/admin/chapters/{id}/versions`, `POST /verify`, `POST /publish`, `POST /unpublish`, `POST /import-questions`).
  - Strict governance guard: unverified or AI-generated content cannot be published until explicitly verified by an admin; bulk-imported AI questions are never auto-verified.
- **Added** Admin Content CMS page (`frontend/src/pages/admin/AdminContentPage.tsx`) wired to `/admin/content` in `App.tsx` and `AdminLayout.tsx`.
- **Added** `backend/tests/test_sprint3_content_cms.py` verifying lifecycle, versioning, governance guards, and RBAC.

---

## [2.2.0] - 2026-11-28 (Sprint 2 – Backend & Frontend Stabilization)

### Database & Migrations
- **Added** Alembic migration pipeline (`backend/alembic.ini`, `backend/alembic/env.py`, `backend/alembic/versions/0001_sprint2_baseline.py`) supporting both SQLite (`render_as_batch=True`) and PostgreSQL without data loss.
- **Added** 16 performance indexes on foreign keys and high-frequency filters (`questions`, `mock_test_questions`, `test_attempts`, `student_responses`, `bookmarks`, `study_progress`, `audit_logs`).
- **Eliminated** Python 3.12 `datetime.utcnow()` deprecation warnings across `models.py`, `questions.py`, `revision.py`, `analytics_service.py`, and `ai_service.py`.

### Backend API Stabilization
- **Added** global exception handlers in `backend/app/main.py` for `RequestValidationError` (consistent `422`), `SQLAlchemyError` (`500`), and unhandled errors without leaking stack traces.
- **Added** `GET /api/v1/mock-tests/attempts/{attempt_id}` with strict object-level ownership checks so students can fetch their own completed exam reports.
- **Added** pagination, filtering, and search parameters to `/pyq`, `/materials`, `/current-affairs`, `/admin/students`, and `/admin/audit-logs`.
- **Fixed** `questions.py` bookmark/report endpoints to return `404` when a question ID does not exist.
- **Removed** fabricated fallback statistics (`55.0%` unattempted subject accuracy, fake weak topics, `75.0%`/`80.0%` leaderboard defaults, default streak `3`) from `analytics_service.py` and `gamification.py`.

### Frontend Stabilization
- **Added** `frontend/src/components/ErrorBoundary.tsx` wrapping the root React application.
- **Fixed** duplicate route definitions in `frontend/src/App.tsx` using `AdaptiveLearningLayout` so authenticated students and guests each get the proper layout.
- **Fixed** `ExamEnginePage.tsx` refresh recovery to restore server-saved `saved_responses` and compute remaining countdown time from `started_at`.
- **Updated** `frontend/src/services/api.ts` to clear stale tokens when refresh fails and added `api.getAttemptResult()`.

### Verification & Documentation
- **Added** `backend/tests/test_sprint2_stabilization.py` (6 regression tests covering Alembic, pagination, attempt ownership, real analytics, 404 guards, and validation errors).
- **Updated** `API_DOCUMENTATION.md` and `DATABASE_SCHEMA.md` to match the exact live implementation.

---

## [2.1.0] - 2026-11-28 (Sprint 1 – Critical Reliability & Security Hardening)

### Security Hardening
- **Removed** unrestricted public administrator demo login (`POST /api/v1/auth/demo-login/admin` permanently returns `403 Forbidden`; Demo Admin button removed from `LoginPage.tsx`).
- **Gated** student demo login behind `ENABLE_DEMO_LOGIN` (default `false`, strictly prohibited in production).
- **Added** dedicated administrator credential login endpoint (`POST /api/v1/auth/admin/login`) enforcing `admin`/`editor` roles.
- **Upgraded** password hashing to **Argon2id** (`argon2-cffi`) with transparent verification and automatic rehash migration for legacy PBKDF2-HMAC-SHA256 and Bcrypt hashes.
- **Added** password strength validation (`8–128` characters, letters + numbers), `POST /api/v1/auth/change-password`, `POST /api/v1/auth/password-reset/request`, and `POST /api/v1/auth/password-reset/confirm` (`password_reset_tokens` table).
- **Hardened** JWT handling: `decode_access_token()` strictly requires `type == "access"` (refresh tokens cannot be used as Bearer tokens); refresh token reuse detection revokes all active user refresh tokens; added `POST /api/v1/auth/logout` token revocation (wired into frontend `AuthContext.logout()`).
- **Added** sliding-window login rate limiting & temporary account lockout (`429 Too Many Requests` + `Retry-After`) in `backend/app/core/rate_limit.py`.
- **Removed** hardcoded database passwords and JWT secrets from `docker-compose.yml`, `backend/app/core/config.py`, and `.env.example`; added fail-fast production startup validation (`Settings.validate_security()`) and root `.gitignore`.
- **Expanded** RBAC & audit logging: added `require_roles()`, audit logs with IP address on all admin mutations, and hid unpublished study materials from non-admin users.
- **Added** security headers (`CSP`, `Permissions-Policy`, `Cache-Control: no-store` on `/auth/`, `HSTS` in production) and request body size limit (`413 Payload Too Large`).

### Backend Reliability & Examination Engine
- **Fixed** startup & health checks: structured logging, fail-fast auto-migrations (`backend/app/core/migrate.py`), real database `SELECT 1` checks on `/api/v1/health` and `/api/v1/ready` (`503` when DB unavailable), plus `/api/v1/live`.
- **Fixed** Option E scoring bug: separated `correct_answers`, `incorrect_answers`, `option_e_count`, and `unattempted` (`option_e_count` column added to `test_attempts`); negative marking now applies strictly to genuinely incorrect answers, never Option E or unattempted.
- **Hardened** CBT exam integrity: enforced authoritative question sets (rejects injected `question_id`s with `400`), server-side timer computation, attempt expiration enforcement (`expired` state), and duplicate submission blocking (`409 Conflict`).

### Automated Testing & Documentation
- **Repaired** backend test infrastructure with `backend/pytest.ini` and `backend/tests/conftest.py` (isolated temporary SQLite DB copy + full FastAPI `lifespan`, zero mutation of live `tnpsc_academy.db`).
- **Added** `backend/tests/test_security.py` (16 tests) and `backend/tests/test_exam_engine.py` (5 tests) — all **53 backend tests passing** and frontend `tsc && vite build` passing.
- **Updated** `PROJECT_AUDIT.md`, `IMPLEMENTATION_ROADMAP.md`, `SECURITY.md`, and `CHANGELOG.md`.

---

## [2.0.0] - 2026-11-23

### Major Architecture Upgrade & Production Hardening

#### 1. Security & Authentication
- **Added**: Cryptographically secure refresh token rotation (`refresh_tokens` table) with 14-day validity.
- **Added**: Short-lived (60 minute) access tokens with HS256 algorithm.
- **Added**: Timing-safe password verification via passlib bcrypt context.
- **Added**: Restricted CORS whitelist preventing wildcard origin exploitation.
- **Added**: Dual API routing architecture (`/api/v1` versioned root with `/api` legacy aliases) for zero client disruption.
- **Added**: Comprehensive administrative audit logging (`audit_logs` table) for tracking user actions and question approvals.

#### 2. Examination Syllabus & Rule Accuracy
- **Added**: Database models for `examinations`, `examination_patterns`, `syllabus_versions`, `syllabus_units`, and `topics`.
- **Added**: Official TNPSC Group 4 Syllabus Code 496 structure (Part A General Tamil Units 1-3, Part B General Studies Units 1-6 + Aptitude).
- **Added**: Mandatory Option E ("விடை தெரியவில்லை / Answer not known") across all questions, CBT palettes, practice modules, and database schemas.
- **Added**: Dynamic migration engine (`backend/app/core/migrate.py`) to auto-upgrade existing SQLite/PostgreSQL schemas without data loss.

#### 3. Advanced CBT Mock Test Engine
- **Added**: Dynamic Custom Mock Test generation endpoint (`/api/v1/mock-tests/generate-custom`) allowing students to build custom tests by subject, difficulty, question count, and duration.
- **Added**: Official TNPSC Group 4 server-side grading rules:
  - Part A General Tamil evaluation (100 Qs / 150 Marks).
  - Mandatory Tamil qualification cutoff rule: **Minimum 60/150 marks (40%)**.
  - Part B General Studies & Aptitude evaluation (100 Qs / 150 Marks).
  - Zero negative marking for Option E ("Answer not known").
- **Added**: Resilient answer auto-saving (`/save-response`) ensuring full state recovery upon page reload or network drop.
- **Added**: Zero secret leakage: `correct_option` and explanations are strictly stripped from active test payloads.
- **Added**: Historical mock test comparison endpoint (`/api/v1/mock-tests/compare`) and interactive UI tab.

#### 4. Spaced Repetition Revision Engine (SuperMemo SM-2)
- **Added**: Intelligent spaced-repetition models (`revision_schedules` and `revision_history`).
- **Added**: SM-2 algorithm adjusting intervals (1, 3, 7, 15, 30+ days) and easiness factors based on recall ratings (1 to 5).
- **Added**: Dedicated Revision Dashboard (`/revision`) featuring Today's Due, Overdue alerts, and Mastery progress bars.
- **Added**: On-demand Revision Quiz (`/api/v1/revision/quiz`) generating targeted practice sets from pending revision items.

#### 5. AI Study Mentor & Question Generator
- **Added**: Dual-engine AI Tutor supporting Google Gemini and Groq API with robust local grounded fallback.
- **Added**: AI Question Generator producing authentic 5-option bilingual MCQs with `verification_status="ai_generated"`.
- **Added**: Rule-based diagnostic study recommendations identifying weak syllabus units and suggesting actionable next steps.

#### 6. Gamification & Community
- **Added**: Student XP and leveling system awarding points for mock tests, practice questions, and daily revision.
- **Added**: Achievement badge catalog (`STREAK_7`, `MOCK_CENTURION`, `TAMIL_SCHOLAR`, `REVISION_NINJA`).
- **Added**: Statewide student leaderboard (`/leaderboard`).

#### 7. Digital LMS & Chapter Notes
- **Added**: Student chapter notes endpoint (`/api/v1/notes`) allowing markdown notes on specific syllabus topics.
- **Added**: Distraction-free digital reader with one-click PDF export/print capability in `StudyMaterialsPage`.

#### 8. Admin Portal & Verification Workflow
- **Added**: Question bank verification workflow with filters for Verified Official, AI-Generated (Pending Review), and Unverified Imports.
- **Added**: One-click "Approve & Publish" button for administrators with automatic audit log recording.
- **Added**: Bilingual question creation form with full Option E support.

#### 9. PWA & Frontend Performance
- **Added**: Web App Manifest (`manifest.json`) and Service Worker (`sw.js`) for offline caching and home screen installation.
- **Added**: Vite vendor chunk splitting separating heavy dependencies (`recharts`, `lucide-react`, React runtime) for fast initial load.
- **Added**: 100% TypeScript type safety verified with 0 build errors.

#### 10. Automated Testing
- **Added**: Comprehensive test suite covering authentication, refresh tokens, syllabus APIs, custom mock tests, SM-2 revision, Option E, and admin operations.
- **Result**: 18/18 pytest test cases passing.
