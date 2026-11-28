# TNPSC ACADEMY – IMPLEMENTATION ROADMAP

This roadmap tracks the incremental, test-verified transformation of the TNPSC Preparation Platform across 8 Sprints.

---

## Sprint 1 – Critical Reliability & Security Hardening (COMPLETED)
- [x] Complete codebase audit (`PROJECT_AUDIT.md`)
- [x] Security hardening:
  - [x] Remove unrestricted public admin demo login; separate student/admin auth (`/api/v1/auth/admin/login`)
  - [x] Upgrade password hashing to Argon2id with transparent PBKDF2/Bcrypt migration
  - [x] Enforce JWT token type separation (`access` vs `refresh`), refresh token reuse detection, and `/logout` revocation
  - [x] Implement password validation, `/change-password`, and `/password-reset/*`
  - [x] Add login/auth rate limiting and temporary lockout (`429 Too Many Requests`)
  - [x] Remove hardcoded secrets from `docker-compose.yml`, `config.py`, `.env.example`; fail fast in production; add `.gitignore`
  - [x] Enforce object-level authorization, admin audit logging, request size limits, and security headers
- [x] Database startup & health checks:
  - [x] Structured logging, fail-fast migrations, real DB `SELECT 1` health/readiness/liveness probes (`/api/v1/health`, `/ready`, `/live`)
- [x] Examination engine stabilization:
  - [x] Separate `correct_answers`, `incorrect_answers`, `option_e_count`, `unattempted`
  - [x] Negative marking strictly on genuinely incorrect answers (never Option E or unattempted)
  - [x] Authoritative question set enforcement (block injected question IDs)
  - [x] Server-side timer, expiration enforcement, and `409 Conflict` on duplicate submission
- [x] Test infrastructure & verification:
  - [x] `pytest.ini` + isolated temporary DB `conftest.py` with proper app lifespan
  - [x] Fix all 32 existing tests + add 21 new tests (`test_security.py`, `test_exam_engine.py`) -> **53 passed, 0 failed**
  - [x] Verify frontend `tsc` and `vite build`
  - [x] Update `SECURITY.md`, `CHANGELOG.md`, `PROJECT_AUDIT.md`

## Sprint 2 – Backend & Frontend Stabilization (COMPLETED)
- [x] Initialize Alembic migrations (`backend/alembic.ini`, `backend/alembic/env.py`, `0001_sprint2_baseline.py` — SQLite batch + PostgreSQL compatible) and add 16 performance indexes
- [x] Standardize pagination, filtering, sorting, global exception handlers, and Python 3.12 UTC datetime helpers
- [x] Add `GET /api/v1/mock-tests/attempts/{attempt_id}` with strict owner-only access and remove fake analytics/leaderboard fallbacks
- [x] Consolidate duplicate routes in `frontend/src/App.tsx` via `AdaptiveLearningLayout`, add `ErrorBoundary`, and fix `ExamEnginePage.tsx` server-state & timer recovery on reload
- [x] Add `test_sprint2_stabilization.py` regression suite and update `API_DOCUMENTATION.md` and `DATABASE_SCHEMA.md`

## Sprint 3 – Centralized Educational Content Architecture (COMPLETED)
- [x] Create centralized `content/` taxonomy (`syllabus/`, `general_tamil/`, `general_english/`, `general_studies/`, `aptitude/`, `current_affairs/`, `previous_year_questions/`, `schema/chapter.schema.json`)
- [x] Add `EducationalChapter` and `ContentVersion` models + Alembic migration `0002_sprint3_content_cms.py`
- [x] Implement `/api/v1/content/*` API with immutable version history, explicit verification, publish/unpublish governance (blocking unverified/AI-generated auto-publication), and bulk question import
- [x] Build Admin Content Management UI (`/admin/content`) with editor, verification, publish/unpublish, and version history modal
- [x] Add `test_sprint3_content_cms.py` and verify backend + frontend builds

## Sprint 4 – Learning Experience (COMPLETED)
- [x] Add `WrongAnswerEntry` model + `StudyProgress` LMS tracking columns (`0003_sprint4_lms_wrong_answers.py`)
- [x] Implement Wrong Answer Notebook (`/api/v1/wrong-answers/*`, `WrongAnswerNotebookPage.tsx`) with automatic recording from mock exams, practice, and chapter tests, repeated-mistake tracking, configurable mastery resolution, and SM-2 sync
- [x] Implement Connected Chapter LMS (`/api/v1/lms/*`, `ChapterLearningPage.tsx`) with meaningful completion criteria (never completes on open), study-time & resume-where-stopped tracking, and chapter tests
- [x] Add `POST /api/v1/revision/sync-bookmarks` and auto-scheduling of completed chapters in Smart Revision
- [x] Add `test_sprint4_lms_and_notebook.py` and verify backend + frontend builds

## Sprint 5 – PYQ & Examination Intelligence (COMPLETED)
- [x] Add `GET /api/v1/pyq/analytics` (year, subject, topic, difficulty, exam distributions strictly from verified DB records) and `GET /api/v1/pyq/{id}/related` (distinguishing official PYQs from practice questions)
- [x] Add `topic_id`, `only_bookmarked`, `only_incorrect`, `only_unattempted` PYQ filters and update `PYQPage.tsx` with analytics & filter modes
- [x] Expand `generate-custom` & `ExamEngineService` to support all 9 test modes (`full_length`, `subject`, `chapter`, `topic`, `pyq`, `daily`, `weak_area`, `revision`, `speed`), configurable marking (`0004_sprint5_exam_config.py`), attempt resume via `/mock-tests/{attempt_id}/start`, chapter breakdown, previous mock comparison, and study recommendations
- [x] Add `test_sprint5_pyq_and_mocks.py` and verify backend + frontend builds

## Sprint 6 – AI Study Mentor & Current Affairs Intelligence (COMPLETED)
- [x] Ground AI Mentor RAG on verified platform content (`StudyMaterial`, `EducationalChapter`, `Question`, `ThirukkuralCouplet`) with explicit citations and transparent reporting when reliable platform evidence is unavailable.
- [x] Implement `POST /api/v1/ai/explain-wrong-answer` explaining why selected option is wrong, why correct is right, underlying concept, and related PYQs/practice questions.
- [x] Make `GET /api/v1/ai/performance-insights` compute `strong_areas` and `critical_weak_areas` strictly from real student attempt history via `AnalyticsService`.
- [x] Add `GET /api/v1/ai/conversations` and sliding-window rate limiters / cost controls (`ai_usage_limiter`, `429 Too Many Requests`).
- [x] Expand Current Affairs to all 10 categories (`tamil_nadu`, `national`, `international`, `economy`, `science_tech`, `environment`, `govt_schemes`, `awards`, `sports`, `appointments`).
- [x] Add Alembic migration `0005_sprint6_ai_ca.py` adding `tnpsc_relevance`, `linked_subject_id`, `linked_chapter_id`, `linked_topic_id`, `source_origin`, `verified_by`, `verified_at` on `current_affairs`.
- [x] Implement `GET /api/v1/current-affairs/compilations` (daily, weekly, monthly) and `GET /api/v1/current-affairs/monthly-exam`.
- [x] Implement `POST /api/v1/current-affairs/{id}/bookmark` and `GET /api/v1/current-affairs/{id}/static-gk` linking to static syllabus topics & verified PYQs.
- [x] Implement admin editorial workflow (`POST /admin`, `POST /admin/{id}/verify`, `POST /admin/{id}/publish`) with anti-AI-auto-publish governance.
- [x] Update `AITutorPage.tsx` and `CurrentAffairsPage.tsx` and add `backend/tests/test_sprint6_ai_and_ca.py`.

## Sprint 7 – Personalized Study Planner & Advanced Student Analytics (COMPLETED)
- [x] Adaptive study planner (`GET/POST /api/v1/planner`, `POST /planner/tasks/toggle`, `POST /planner/rebalance`) generating milestone-based schedules from target exam, target date, daily hours, and weak-subject analytics with adherence tracking.
- [x] Advanced student analytics (`GET /api/v1/analytics/advanced`) computing Exam Readiness Index (0–100), subject-wise time & mastery matrix, syllabus completion projection, and mistake/revision health strictly from real DB records.
- [x] Updated `StudyPlannerPage.tsx` and `AnalyticsPage.tsx` and added `backend/tests/test_sprint7_planner_analytics.py`.

## Sprint 8 – Production Deployment, PWA & Offline Readiness (COMPLETED)
- [x] Upgraded PWA service worker (`frontend/public/sw.js` `tnpsc-academy-v2`) with SPA offline navigation fallback, network-first caching for safe curriculum/revision GET routes, and strict exclusion of `/api/v1/auth` and `/api/v1/admin`.
- [x] Added offline revision pack cache & background sync (`frontend/src/services/offlineCache.ts`, `frontend/src/components/OfflineBanner.tsx`).
- [x] Hardened production deployment: multi-stage non-root `backend/Dockerfile` with `alembic upgrade head` + `HEALTHCHECK`, `frontend/nginx.conf` with gzip, immutable asset caching, `no-cache` on `sw.js`/`index.html`, and security headers, plus `docker-compose.yml` healthchecks and `CORS_ORIGINS` config.
- [x] Added `backend/tests/test_sprint8_deployment_pwa.py` and verified full backend + frontend production builds.

## Sprint 7 – Student Intelligence & Study Planner (PLANNED)
- [ ] Personalized study planner with missed-task redistribution
- [ ] Real-data analytics dashboard with actionable study recommendations

## Sprint 8 – Production Readiness & PWA (PLANNED)
- [ ] Service worker, offline notes/bookmarks/practice with safe sync
- [ ] Production PostgreSQL, Docker/Nginx hardening, backup/recovery runbook (`DEPLOYMENT.md`)
