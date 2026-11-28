# PROJECT AUDIT: TNPSC PREPARATION PLATFORM

**Audit Date**: 2026-11-28  
**Scope**: Complete source code audit (Backend FastAPI/SQLAlchemy, Frontend React/TypeScript/Vite, Docker/Nginx, Tests, Configuration, Security, Documentation)  
**Repository**: `d:\tnpsc-platform`

---

## 1. PROJECT INVENTORY

### Backend (`backend/`)
- **Entrypoint**: `app/main.py` (FastAPI 2.0.0, 19 routers mounted on both `/api/v1/*` and legacy `/api/*`)
- **Core**: `app/core/config.py`, `app/core/database.py`, `app/core/migrate.py`, `app/core/security.py`
- **Models**: `app/models/models.py` (28 SQLAlchemy ORM tables: `User`, `UserProfile`, `RefreshToken`, `Examination`, `ExaminationPattern`, `SyllabusVersion`, `SyllabusUnit`, `Subject`, `Chapter`, `Topic`, `StudyMaterial`, `StudentNote`, `Question`, `MockTest`, `MockTestQuestion`, `TestAttempt`, `StudentResponse`, `RevisionSchedule`, `RevisionHistory`, `Achievement`, `UserAchievement`, `CurrentAffairs`, `Bookmark`, `StudyProgress`, `StudyPlan`, `AIConversation`, `ReportedQuestion`, `Subscription`, `AuditLog`, `HistoricalEvent`, `AptitudeFormula`, `GrammarChapter`, `ThirukkuralCouplet`)
- **Schemas**: `app/schemas/schemas.py` (Pydantic v2 models)
- **Routers (`app/api/`)**: `admin.py`, `ai.py`, `analytics.py`, `aptitude.py`, `auth.py`, `chronology.py`, `current_affairs.py`, `deps.py`, `gamification.py`, `grammar.py`, `materials.py`, `mock_tests.py`, `notes.py`, `planner.py`, `pyq.py`, `questions.py`, `revision.py`, `syllabus.py`, `tamil_grammar.py`, `thirukkural.py`
- **Services (`app/services/`)**: `ai_service.py`, `analytics_service.py`, `exam_service.py`
- **Data Ingestion (`app/data/`)**: `seed.py`, `ingest_aptitude_questions.py`, `ingest_grammar.py`, `ingest_group1.py`, `ingest_group2.py`, `ingest_historical_years.py`, `ingest_tamil_grammar.py`, `ingest_thirukkural.py`, `ingest_uploaded_pyqs.py`, plus `grammar_chapters/` and `tamil_grammar_chapters/`
- **Tests (`tests/`)**: `test_api.py` (20 tests), `test_aptitude.py` (6 tests), `test_chronology.py` (6 tests) — 32 total baseline tests

### Frontend (`frontend/src/`)
- **Entrypoint & Routing**: `main.tsx`, `App.tsx` (React Router v6 with `PublicLayout`, `StudentLayout`, `AdminLayout`, lazy-loaded pages)
- **Context**: `AuthContext.tsx`, `LanguageContext.tsx`
- **API Client**: `services/api.ts`, `types/index.ts`
- **Pages**: 22 student/public pages + 4 admin pages (`AdminOverviewPage`, `AdminQuestionsPage`, `AdminStudentsPage`, `AdminMockTestsPage`)
- **Static Datasets (`src/data/`)**: 22 TypeScript/JSON educational modules (English grammar, Tamil grammar, Indian Economy/Geography/Polity, TN History 1-9, Thirukkural)

### Infrastructure & Docs
- `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`, `frontend/nginx.conf`, `start-dev.ps1`
- `README.md`, `API_DOCUMENTATION.md`, `DATABASE_SCHEMA.md`, `SECURITY.md`, `DEPLOYMENT.md`, `CHANGELOG.md`, `IMPLEMENTATION_ROADMAP.md`, `PROJECT_AUDIT.md`

---

## 2. VERIFIED ISSUES REGISTER

### P0 — Critical Security & Data-Integrity Issues

| ID | Issue | File Location | Root Cause | Proposed Correction | Verification Method |
|---|---|---|---|---|---|
| **P0-01** | Unrestricted public administrator demo login | `backend/app/api/auth.py:219-228`, `frontend/src/pages/LoginPage.tsx:69-77` | `POST /api/v1/auth/demo-login/admin` issues a valid admin JWT to any unauthenticated caller with no environment or credential check. | Permanently block admin demo login (`403 Forbidden`), gate student demo login behind `ENABLE_DEMO_LOGIN` (strictly disabled in production), add dedicated `/auth/admin/login`, and remove Demo Admin button from UI. | `test_security.py::test_admin_demo_login_blocked` |
| **P0-02** | Hardcoded production secrets & missing `.gitignore` | `docker-compose.yml:10,24-25`, `backend/app/core/config.py:13`, `backend/.env.example:2`, root `.gitignore` missing | `POSTGRES_PASSWORD` and `SECRET_KEY` are hardcoded in `docker-compose.yml` and `config.py`; production startup succeeds with weak default keys; no `.gitignore` prevents committing `.env`. | Parameterize `docker-compose.yml` with required env vars, fail fast in `config.py` if `ENVIRONMENT=production` has missing/weak `SECRET_KEY`, sanitize `.env.example`, create root `.gitignore`. | `test_security.py::test_production_secret_validation` |
| **P0-03** | Refresh token accepted as access token | `backend/app/core/security.py:55-64`, `backend/app/api/deps.py:16,36` | `decode_access_token()` delegates to `decode_token()` without verifying `payload["type"] == "access"`, allowing refresh tokens to authenticate API requests. | Enforce `payload.get("type") == "access"` in `decode_access_token()` and `deps.py`. | `test_security.py::test_refresh_token_rejected_as_access_token` |
| **P0-04** | Option E penalized by negative marking | `backend/app/services/exam_service.py:264-289` | Selecting Option E increments `incorrect_cnt`, which is then multiplied by `negative_marks` in `raw_score`. | Track `option_e_count` separately from genuinely `incorrect_answers`; apply negative marking strictly to genuinely wrong A/B/C/D answers. | `test_exam_engine.py::test_option_e_no_negative_marking` |
| **P0-05** | Arbitrary question injection & score manipulation in exam engine | `backend/app/services/exam_service.py:128-133,186-191,288` | `save_response` and `evaluate_and_submit_exam` insert new `StudentResponse` rows for any `question_id` submitted by the client and compute `total_questions` from `len(responses)`. | Restrict responses strictly to the attempt's pre-initialized authoritative question set; reject unauthorized `question_id`s; derive `total_questions` from authoritative set. | `test_exam_engine.py::test_reject_injected_question_id` |
| **P0-06** | Exam timer manipulation, no expiration enforcement, silent duplicate submit | `backend/app/services/exam_service.py:165-166,342` | Server blindly trusts client `time_spent_seconds`, does not enforce `started_at + duration_allowed_minutes`, and returns HTTP 200 on duplicate submission. | Compute `time_spent_seconds` server-side bounded by allowed duration; enforce expiration (with 60s grace window for auto-submit) and transition to `expired`; return `409 Conflict` on duplicate submit. | `test_exam_engine.py::test_duplicate_submit_blocked`, `test_expired_attempt_blocked`, `test_server_side_timer` |
| **P0-07** | Legacy custom PBKDF2 hashing & inaccurate `SECURITY.md` | `backend/app/core/security.py:9-26`, `SECURITY.md:13` | `SECURITY.md` claims Bcrypt cost 12, but code uses custom PBKDF2-HMAC-SHA256 (100k iterations) with no password strength validation, no logout revocation, no password change/reset. | Upgrade to **Argon2id** (`argon2-cffi`) with transparent verification & auto-rehash migration for existing PBKDF2/Bcrypt hashes; add password validation, `/logout`, `/change-password`, `/password-reset/*`. | `test_security.py::test_argon2id_and_pbkdf2_migration`, `test_logout_revokes_refresh_token` |
| **P0-08** | No login rate limiting or brute-force protection | `backend/app/api/auth.py:116-149` | Unlimited login/register attempts allowed per IP/email. | Add thread-safe sliding-window rate limiter & temporary lockout after repeated failed logins (`429 Too Many Requests` + `Retry-After`). | `test_security.py::test_login_rate_limiting` |

### P1 — Major Functional & Reliability Issues

| ID | Issue | File Location | Root Cause | Proposed Correction | Verification Method |
|---|---|---|---|---|---|
| **P1-01** | Silent startup/migration failure & fake health check | `backend/app/main.py:20-34,108-117`, `backend/app/core/migrate.py:62-63` | Exceptions during schema migration are caught and printed; `/api/health` returns `"database": "connected"` without querying DB. | Use structured logging; fail fast on migration errors; execute `SELECT 1` in `/api/health` and `/api/ready` (503 on failure); add `/api/live`. | `test_api.py::test_health_check`, `test_security.py::test_readiness_and_liveness` |
| **P1-02** | Broken test infrastructure (mutates live DB, skips lifespan, no `pythonpath`) | `backend/tests/test_api.py`, `test_aptitude.py`, `test_chronology.py` | Running `pytest` fails with `ModuleNotFoundError: No module named 'app'`; `TestClient(app)` is never used as context manager so `lifespan` never runs; tests mutate `backend/tnpsc_academy.db`; `test_mock_tests_list` fails (`assert 90 == 180`). | Add `backend/pytest.ini` and `backend/tests/conftest.py` using an isolated temporary SQLite DB with `with TestClient(app)` lifespan; fix `test_mock_tests_list` assertion. | `pytest -v` in `backend/` passes 100% without touching `tnpsc_academy.db` |
| **P1-03** | Missing refresh token reuse detection & logout endpoint | `backend/app/api/auth.py:151-187` | Presenting a previously revoked refresh token only returns 401 without revoking the user's active session tokens. | Detect revoked token reuse, revoke all active refresh tokens for that user, and audit-log `REFRESH_TOKEN_REUSE_DETECTED`. | `test_security.py::test_refresh_token_reuse_revokes_all` |
| **P1-04** | Incomplete admin audit logging & unpublished material exposure | `backend/app/api/admin.py:135-250`, `backend/app/api/materials.py:90-100` | `admin_add_question`, `admin_delete_question`, `admin_create_mock_test` lack `AuditLog` entries; `get_study_material_detail` serves unpublished materials to non-admins. | Add `AuditLog` with client IP to all admin mutations; enforce `is_published == True` for non-admin users in `materials.py`. | `test_security.py::test_admin_audit_logs_and_material_visibility` |
| **P1-05** | Deprecated `datetime.utcnow()` across backend | `backend/app/models/models.py`, `auth.py`, `exam_service.py`, `revision.py`, `questions.py` | Python 3.12 emits 34 deprecation warnings during test runs. | Gradually standardize UTC helpers (Sprint 1 fixes touched auth/exam files; full sweep in Sprint 2). | Reduced pytest warnings |

### P2 — Important Architectural Improvements (Scheduled for Sprints 2–7)

| ID | Issue | File Location | Root Cause | Proposed Correction | Sprint |
|---|---|---|---|---|---|
| **P2-01** | Fragmented educational content across frontend TS/JSON and backend | `frontend/src/data/*`, `backend/app/data/*` | Static TS/JSON modules duplicate or bypass backend DB content; no content versioning. | Centralize content in `content/` + backend DB APIs with admin CMS & versioning. | Sprint 3 |
| **P2-02** | No Alembic migration pipeline | `backend/` | Schema changes rely on `create_all` + manual `ALTER TABLE` in `migrate.py`. | Initialize Alembic with PostgreSQL/SQLite compatible migrations. | Sprint 2 |
| **P2-03** | No dedicated Wrong Answer Notebook model/UI | `backend/app/api/questions.py` | Only basic `incorrect_retry` query exists; no mastery rule or dedicated notebook. | Implement Wrong Answer Notebook with resolution rules linked to Smart Revision. | Sprint 4 |
| **P2-04** | Duplicate routes in `App.tsx` (`/chronology`, `/aptitude`, `/grammar`, `/tamil-grammar`, `/history-geography`) | `frontend/src/App.tsx:88-92,117-121` | Same routes declared in both `PublicLayout` and `StudentLayout`. | Consolidate routing cleanly in Sprint 2. | Sprint 2 |
| **P2-05** | Leaderboard fallback accuracy hardcoded to 75%/80% | `backend/app/api/gamification.py:67,104` | Returns `75.0`/`80.0` when `total_q == 0` instead of `0.0`. | Calculate strictly from actual student activity (`0.0` when unattempted). | Sprint 2 / 7 |

### P3 — Optional Enhancements (Sprint 8)

| ID | Issue | File Location | Root Cause | Proposed Correction | Sprint |
|---|---|---|---|---|---|
| **P3-01** | Incomplete PWA & offline sync | `frontend/public/`, `frontend/index.html` | Service worker & offline caching shell not completed. | Implement Workbox/SW, manifest, offline notes & safe sync. | Sprint 8 |
| **P3-02** | Nginx missing security headers & gzip/caching tuning | `frontend/nginx.conf` | Minimal reverse proxy config. | Add security headers, request body limits, static caching. | Sprint 8 |
