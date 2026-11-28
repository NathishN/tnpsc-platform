# TNPSC Academy Security Policy & Architecture

**Last Updated**: 2026-11-28 (Sprint 1 Security Hardening)

## 1. Security Overview

TNPSC Academy enforces defense-in-depth controls to protect student data, preserve examination integrity, separate administrative privileges from ordinary student access, and fail fast if production secrets are misconfigured.

---

## 2. Authentication & Credential Security

### 2.1 Password Hashing & Migration
- Passwords are never stored in plaintext.
- **Primary Hash Algorithm**: **Argon2id** (`argon2-cffi`, `time_cost=2`, `memory_cost=65536` KiB, `parallelism=1`, `hash_len=32`, `salt_len=16`) in `backend/app/core/security.py`.
- **Transparent Legacy Migration**: Existing PBKDF2-HMAC-SHA256 (`<salt>$<hex>`) and Bcrypt (`$2a$/$2b$/$2y$`) hashes are verified safely using constant-time comparison and automatically rehashed to Argon2id upon successful login.
- **Password Policy**: Enforced on registration, password change, and password reset (`8–128` characters, at least one letter and one digit).

### 2.2 JWT Access Tokens & Refresh Token Rotation
- **Access Tokens**: Short-lived (default 60 minutes), signed with `HS256`, carrying `type="access"`, `jti`, `sub`, `iat`, `exp`, and `role`.
- **Strict Token Type Separation**: `decode_access_token()` rejects any token whose `type` is not `"access"` (refresh tokens cannot authenticate API requests).
- **Refresh Tokens**: Signed JWTs (`type="refresh"`, default 14-day expiry) stored as SHA-256 hashes in `refresh_tokens`.
- **Rotation & Reuse Detection**: Exchanging a refresh token at `POST /api/v1/auth/refresh` revokes the old token and issues a new pair. If an already-revoked refresh token is replayed, **all active refresh tokens for that user are immediately revoked** and `REFRESH_TOKEN_REUSE_DETECTED` is recorded in `audit_logs`.
- **Logout Revocation**: `POST /api/v1/auth/logout` revokes the presented refresh token (or all active refresh tokens when `revoke_all=true`).

### 2.3 Password Change & Password Reset
- `POST /api/v1/auth/change-password`: Verifies current password, updates hash to Argon2id, and revokes all active refresh tokens.
- `POST /api/v1/auth/password-reset/request` & `POST /api/v1/auth/password-reset/confirm`: Generates cryptographically random reset tokens stored as SHA-256 hashes in `password_reset_tokens` with 30-minute expiration and one-time use. Request responses are generic to prevent account enumeration.

### 2.4 Brute-Force & Rate Limiting
- Thread-safe sliding-window rate limiter (`backend/app/core/rate_limit.py`) protects authentication endpoints.
- **Login Lockout**: After 5 failed login attempts per `(email, ip)` within 15 minutes, subsequent attempts return `429 Too Many Requests` with a `Retry-After` header and are logged in `audit_logs`.

### 2.5 Separated Admin Authentication & Demo Login Restrictions
- **No Public Admin Demo Login**: `POST /api/v1/auth/demo-login/admin` is permanently blocked (`403 Forbidden`) and logged as `BLOCKED_ADMIN_DEMO_LOGIN`.
- **Dedicated Admin Login**: `POST /api/v1/auth/admin/login` enforces `role in {"admin", "editor"}`.
- **Student Demo Login**: Disabled by default (`ENABLE_DEMO_LOGIN=false`) and strictly forbidden in production.

---

## 3. Secrets Management & Production Startup

- No hardcoded database passwords or production JWT secrets exist in `docker-compose.yml` or `backend/app/core/config.py`.
- `Settings.validate_security()` runs on startup and **fails fast (`RuntimeError`)** in `ENVIRONMENT=production` if:
  - `SECRET_KEY` is missing, shorter than 32 characters, or matches a known placeholder/default value.
  - `BACKEND_CORS_ORIGINS` contains wildcard `"*"`.
  - `ENABLE_DEMO_LOGIN` is set to `true`.
- `.env` and `*.db` files are excluded from version control via root `.gitignore`.

---

## 4. Role-Based Access Control (RBAC) & Object-Level Authorization

- `get_current_user`: Validates Bearer access token (`type == "access"`), expiration, and active user status in DB.
- `get_current_admin` & `require_roles(*roles)`: Enforce role checks on administrative endpoints (`403 Forbidden` for students).
- Self-registration always assigns `role="student"`; profile updates cannot alter roles.
- **Object-Level Ownership**:
  - Exam attempts (`save-response`, `submit`) strictly verify `TestAttempt.user_id == current_user.id`.
  - Student notes, revision schedules, and study plans strictly filter by `user_id == current_user.id`.
  - Unpublished study materials are hidden from non-admin users (`404 Not Found`).

---

## 5. Examination Integrity Controls

1. **Zero Answer Exposure**: Active mock tests strip `correct_option`, `explanation_en`, and `explanation_ta`.
2. **Authoritative Question Set**: Only questions pre-initialized on the attempt may be saved or submitted; injected `question_id`s are rejected (`400 Bad Request`).
3. **Server-Side Scoring & Option E Rules**: `correct_answers`, `incorrect_answers`, `option_e_count`, and `unattempted` are tracked separately. Negative marking applies strictly to genuinely incorrect answers — never to Option E or unattempted questions.
4. **Server-Side Timer & Expiration**: Elapsed time is calculated server-side from `started_at` (client `time_spent_seconds` cannot spoof exam duration). Expired attempts transition to `expired` and reject late saves/submissions (`409 Conflict`).
5. **Duplicate Submission Protection**: Completed attempts reject duplicate submissions with `409 Conflict`.

---

## 6. HTTP Security Headers & Request Limits

Configured in `SecurityHeadersMiddleware` (`backend/app/main.py`):
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: geolocation=(), microphone=(), camera=()`
- `Content-Security-Policy: default-src 'self'; frame-ancestors 'none'`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains` (production only)
- `Cache-Control: no-store` on `/auth/` routes
- Request body size limit enforced via `MAX_REQUEST_BODY_BYTES` (default 5 MB -> `413 Payload Too Large`).

---

## 7. Audit Logging

Security and administrative events are persisted in `audit_logs` with `user_id`, `action`, `entity_type`, `entity_id`, `details`, `ip_address`, and timestamp, including:
- `USER_REGISTER`, `USER_LOGIN`, `ADMIN_LOGIN`, `LOGIN_FAILED`, `LOGIN_RATE_LIMITED`, `ADMIN_LOGIN_DENIED`, `BLOCKED_ADMIN_DEMO_LOGIN`, `USER_LOGOUT`
- `REFRESH_TOKEN_REUSE_DETECTED`, `PASSWORD_CHANGED`, `PASSWORD_RESET_REQUESTED`, `PASSWORD_RESET_COMPLETED`
- `TOGGLE_STUDENT_STATUS`, `CREATE_QUESTION`, `APPROVE_QUESTION`, `DELETE_QUESTION`, `CREATE_MOCK_TEST`
