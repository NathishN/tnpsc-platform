"""
Sprint 1 Security & Authorization Test Suite
Verifies authentication hardening, Argon2id + PBKDF2 migration, JWT type separation,
refresh token rotation/reuse detection, logout revocation, RBAC, student isolation,
rate limiting, password change/reset, production secret validation, and health probes.
"""
import hashlib
import os
import secrets
from datetime import datetime, timedelta, timezone
import pytest

from app.core.config import Settings
from app.core.security import (
    get_password_hash,
    verify_password,
    needs_rehash,
    create_access_token,
    decode_access_token,
)
from app.models.models import User, PasswordResetToken, StudyMaterial, Subject, AuditLog
from app.api.auth import hash_token


def test_admin_demo_login_permanently_blocked(client):
    res = client.post("/api/v1/auth/demo-login/admin")
    assert res.status_code == 403
    assert "disabled" in res.json()["detail"].lower()


def test_student_demo_login_blocked_when_disabled(client):
    res = client.post("/api/v1/auth/demo-login/student")
    assert res.status_code == 403


def test_separate_admin_login_rejects_student(client):
    res = client.post(
        "/api/v1/auth/admin/login",
        json={"email": "aspirant@tnpscacademy.in", "password": "Student@123"},
    )
    assert res.status_code == 403


def test_registration_password_validation_and_role_enforcement(client):
    # Weak / short password rejected
    bad_res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Test User",
            "email": "weakpass@example.com",
            "password": "short",
        },
    )
    assert bad_res.status_code == 422

    # Strong password accepted and role is strictly student
    email = f"student_{secrets.token_hex(4)}@example.com"
    ok_res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Priya Sundaram",
            "email": email,
            "password": "StrongPass2026",
        },
    )
    assert ok_res.status_code == 200
    data = ok_res.json()
    assert data["user"]["role"] == "student"
    assert data["access_token"]
    assert data["refresh_token"]


def test_argon2id_hashing_and_legacy_pbkdf2_migration(client, db_session):
    # 1. New hashes use Argon2id
    h = get_password_hash("MySecurePass123")
    assert h.startswith("$argon2id$")
    assert verify_password("MySecurePass123", h) is True
    assert verify_password("WrongPass123", h) is False
    assert needs_rehash(h) is False

    # 2. Legacy PBKDF2-HMAC-SHA256 hash is verified and transparently upgraded on login
    email = f"legacy_{secrets.token_hex(4)}@example.com"
    salt = os.urandom(16).hex()
    raw_pwd = "LegacyPass99"
    legacy_hash = f"{salt}${hashlib.pbkdf2_hmac('sha256', raw_pwd.encode(), salt.encode(), 100000).hex()}"
    assert needs_rehash(legacy_hash) is True

    user = User(
        full_name="Legacy Student",
        email=email,
        hashed_password=legacy_hash,
        role="student",
        is_active=True,
    )
    db_session.add(user)
    db_session.commit()

    login_res = client.post("/api/v1/auth/login", json={"email": email, "password": raw_pwd})
    assert login_res.status_code == 200

    db_session.expire_all()
    upgraded = db_session.query(User).filter(User.email == email).first()
    assert upgraded.hashed_password.startswith("$argon2id$")


def test_refresh_token_rejected_as_access_token(client, student_tokens):
    refresh_token = student_tokens["refresh_token"]
    # Refresh token must NOT work as a Bearer access token
    assert decode_access_token(refresh_token) is None
    res = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {refresh_token}"})
    assert res.status_code == 401


def test_expired_access_token_rejected(client, student_tokens):
    user_id = student_tokens["user"]["id"]
    expired = create_access_token(user_id, expires_delta=timedelta(seconds=-10), role="student")
    res = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {expired}"})
    assert res.status_code == 401


def test_refresh_token_reuse_revokes_all_sessions(client):
    # Login and get initial refresh token
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "aspirant@tnpscacademy.in", "password": "Student@123"},
    )
    assert login_res.status_code == 200
    rt1 = login_res.json()["refresh_token"]

    # Rotate rt1 -> rt2
    rot_res = client.post("/api/v1/auth/refresh", json={"refresh_token": rt1})
    assert rot_res.status_code == 200
    rt2 = rot_res.json()["refresh_token"]

    # Replay revoked rt1 -> must fail AND revoke rt2!
    replay_res = client.post("/api/v1/auth/refresh", json={"refresh_token": rt1})
    assert replay_res.status_code == 401
    assert "reuse" in replay_res.json()["detail"].lower()

    # Now rt2 must also be revoked
    rt2_res = client.post("/api/v1/auth/refresh", json={"refresh_token": rt2})
    assert rt2_res.status_code == 401


def test_logout_revokes_refresh_token(client):
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "aspirant@tnpscacademy.in", "password": "Student@123"},
    )
    assert login_res.status_code == 200
    access = login_res.json()["access_token"]
    refresh = login_res.json()["refresh_token"]

    out_res = client.post(
        "/api/v1/auth/logout",
        json={"refresh_token": refresh},
        headers={"Authorization": f"Bearer {access}"},
    )
    assert out_res.status_code == 200
    assert out_res.json()["status"] == "logged_out"

    # Refresh token can no longer be used
    ref_res = client.post("/api/v1/auth/refresh", json={"refresh_token": refresh})
    assert ref_res.status_code == 401


def test_login_rate_limiting(client):
    email = f"ratelimit_{secrets.token_hex(4)}@example.com"
    for _ in range(5):
        res = client.post("/api/v1/auth/login", json={"email": email, "password": "WrongPassword1"})
        assert res.status_code == 401

    # 6th attempt must be blocked with 429 Too Many Requests
    blocked = client.post("/api/v1/auth/login", json={"email": email, "password": "WrongPassword1"})
    assert blocked.status_code == 429
    assert "retry-after" in {k.lower() for k in blocked.headers.keys()}


def test_change_password_and_reset_flow(client, db_session):
    email = f"pwdreset_{secrets.token_hex(4)}@example.com"
    reg = client.post(
        "/api/v1/auth/register",
        json={"full_name": "Reset User", "email": email, "password": "InitialPass1"},
    )
    assert reg.status_code == 200
    headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}
    user_id = reg.json()["user"]["id"]

    # Change password
    chg = client.post(
        "/api/v1/auth/change-password",
        json={"current_password": "InitialPass1", "new_password": "UpdatedPass2"},
        headers=headers,
    )
    assert chg.status_code == 200

    # Old password fails, new password succeeds
    assert client.post("/api/v1/auth/login", json={"email": email, "password": "InitialPass1"}).status_code == 401
    assert client.post("/api/v1/auth/login", json={"email": email, "password": "UpdatedPass2"}).status_code == 200

    # Password reset request returns generic 200
    req_res = client.post("/api/v1/auth/password-reset/request", json={"email": email})
    assert req_res.status_code == 200

    # Insert known reset token to test confirm endpoint & one-time use
    raw_token = secrets.token_urlsafe(32)
    db_session.add(
        PasswordResetToken(
            user_id=user_id,
            token_hash=hash_token(raw_token),
            expires_at=datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(minutes=15),
            is_used=False,
        )
    )
    db_session.commit()

    confirm = client.post(
        "/api/v1/auth/password-reset/confirm",
        json={"token": raw_token, "new_password": "FinalResetPass3"},
    )
    assert confirm.status_code == 200

    # Reusing same reset token fails
    reuse = client.post(
        "/api/v1/auth/password-reset/confirm",
        json={"token": raw_token, "new_password": "AnotherPass4"},
    )
    assert reuse.status_code == 400

    # Login with reset password works
    assert client.post("/api/v1/auth/login", json={"email": email, "password": "FinalResetPass3"}).status_code == 200


def test_student_cannot_access_admin_endpoints(client, student_headers):
    for path in ["/api/v1/admin/overview", "/api/v1/admin/students", "/api/v1/admin/audit-logs"]:
        res = client.get(path, headers=student_headers)
        assert res.status_code == 403


def test_student_data_isolation_notes(client, student_headers):
    # Student A creates a note
    created = client.post(
        "/api/v1/notes",
        json={"title": "Private Note A", "content": "Secret study notes"},
        headers=student_headers,
    )
    assert created.status_code == 200
    note_id = created.json()["id"]

    # Register Student B
    reg_b = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Student B",
            "email": f"student_b_{secrets.token_hex(4)}@example.com",
            "password": "StudentBPass1",
        },
    )
    headers_b = {"Authorization": f"Bearer {reg_b.json()['access_token']}"}

    # Student B cannot see or delete Student A's note
    list_b = client.get("/api/v1/notes", headers=headers_b).json()
    assert all(n["id"] != note_id for n in list_b)

    del_b = client.delete(f"/api/v1/notes/{note_id}", headers=headers_b)
    assert del_b.status_code == 404

    # Cleanup by Student A
    assert client.delete(f"/api/v1/notes/{note_id}", headers=student_headers).status_code == 200


def test_unpublished_material_hidden_from_students(client, db_session, student_headers, admin_headers):
    sub = db_session.query(Subject).first()
    assert sub is not None
    draft_mat = StudyMaterial(
        subject_id=sub.id,
        title_en="Internal Draft Material",
        title_ta="வரைவு குறிப்பு",
        material_type="notes",
        is_published=False,
    )
    db_session.add(draft_mat)
    db_session.commit()

    # Student gets 404
    assert client.get(f"/api/v1/materials/{draft_mat.id}", headers=student_headers).status_code == 404
    # Admin can view draft
    assert client.get(f"/api/v1/materials/{draft_mat.id}", headers=admin_headers).status_code == 200


def test_production_secret_validation():
    with pytest.raises(RuntimeError, match="SECRET_KEY"):
        s = Settings(ENVIRONMENT="production", SECRET_KEY="changeme")
        s.validate_security()

    with pytest.raises(RuntimeError, match="CORS"):
        s = Settings(
            ENVIRONMENT="production",
            SECRET_KEY="a" * 40,
            BACKEND_CORS_ORIGINS=["*"],
        )
        s.validate_security()

    with pytest.raises(RuntimeError, match="ENABLE_DEMO_LOGIN"):
        s = Settings(
            ENVIRONMENT="production",
            SECRET_KEY="a" * 40,
            ENABLE_DEMO_LOGIN=True,
        )
        s.validate_security()


def test_security_headers_and_readiness_liveness(client):
    live = client.get("/api/v1/live")
    assert live.status_code == 200
    assert live.json()["status"] == "alive"
    assert live.headers["X-Content-Type-Options"] == "nosniff"
    assert live.headers["X-Frame-Options"] == "DENY"
    assert "Content-Security-Policy" in live.headers

    ready = client.get("/api/v1/ready")
    assert ready.status_code == 200
    assert ready.json()["database"] == "connected"
