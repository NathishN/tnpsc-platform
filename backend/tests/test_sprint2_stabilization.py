"""
Sprint 2 Stabilization Regression Test Suite
Verifies Alembic migrations, pagination/search/filtering, attempt result retrieval,
real-data analytics (no fake fallbacks), question 404 guards, and structured validation errors.
"""
import secrets
from pathlib import Path
from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine, inspect

from app.core.database import Base
import app.models.models  # noqa: F401
from tests.test_exam_engine import _create_controlled_mock


def test_alembic_upgrade_head_on_temp_sqlite(tmp_path):
    """Alembic upgrade head runs cleanly and creates expected indexes without data loss."""
    db_file = tmp_path / "alembic_test.db"
    db_url = f"sqlite:///{db_file.as_posix()}"

    # Initialize schema tables first, then run Alembic upgrade head
    eng = create_engine(db_url)
    Base.metadata.create_all(bind=eng)
    eng.dispose()

    backend_dir = Path(__file__).resolve().parent.parent
    cfg = Config(str(backend_dir / "alembic.ini"))
    cfg.set_main_option("script_location", str(backend_dir / "alembic"))
    cfg.set_main_option("sqlalchemy.url", db_url)

    # Override env.py settings.DATABASE_URL temporarily via monkeypatch-style env
    from app.core.config import settings
    orig_url = settings.DATABASE_URL
    settings.DATABASE_URL = db_url
    try:
        command.upgrade(cfg, "head")
        # Verify indexes were created
        check_eng = create_engine(db_url)
        insp = inspect(check_eng)
        ta_indexes = {i["name"] for i in insp.get_indexes("test_attempts")}
        q_indexes = {i["name"] for i in insp.get_indexes("questions")}
        assert "ix_test_attempts_user_id" in ta_indexes
        assert "ix_questions_subject_id" in q_indexes
        check_eng.dispose()
    finally:
        settings.DATABASE_URL = orig_url


def test_pagination_and_search_endpoints(client, admin_headers):
    # PYQ pagination & search
    p1 = client.get("/api/v1/pyq?skip=0&limit=5")
    assert p1.status_code == 200
    assert len(p1.json()) <= 5

    # Study materials sorting & pagination
    m1 = client.get("/api/v1/materials?sort_by=popular&skip=0&limit=3")
    assert m1.status_code == 200
    assert len(m1.json()) <= 3

    # Current affairs pagination
    ca = client.get("/api/v1/current-affairs?skip=0&limit=2")
    assert ca.status_code == 200
    assert len(ca.json()) <= 2

    # Admin students pagination & search
    st = client.get("/api/v1/admin/students?page=1&limit=5&search=aspirant", headers=admin_headers)
    assert st.status_code == 200
    assert any("aspirant" in s["email"] for s in st.json())

    # Admin audit logs pagination & action filter
    logs = client.get("/api/v1/admin/audit-logs?page=1&limit=10", headers=admin_headers)
    assert logs.status_code == 200
    assert len(logs.json()) <= 10


def test_get_exam_attempt_result_ownership(client, db_session, student_headers):
    mt, qs = _create_controlled_mock(db_session, negative_marking=0.0)
    start_res = client.post(f"/api/v1/mock-tests/{mt.id}/start", headers=student_headers)
    attempt_id = start_res.json()["attempt_id"]

    # Cannot fetch result before completion
    pending = client.get(f"/api/v1/mock-tests/attempts/{attempt_id}", headers=student_headers)
    assert pending.status_code == 400

    # Submit attempt
    sub = client.post(
        f"/api/v1/mock-tests/attempts/{attempt_id}/submit",
        json={
            "time_spent_seconds": 15,
            "responses": [
                {"question_id": qs[0].id, "selected_option": "A", "is_marked_for_review": False, "status": "answered", "time_spent_seconds": 10}
            ],
        },
        headers=student_headers,
    )
    assert sub.status_code == 200

    # Owning student can retrieve completed result
    fetched = client.get(f"/api/v1/mock-tests/attempts/{attempt_id}", headers=student_headers)
    assert fetched.status_code == 200
    assert fetched.json()["attempt_id"] == attempt_id
    assert fetched.json()["correct_answers"] == 1

    # Another student gets 404
    reg_b = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Other User",
            "email": f"attempt_iso_{secrets.token_hex(4)}@example.com",
            "password": "OtherUserPass1",
        },
    )
    headers_b = {"Authorization": f"Bearer {reg_b.json()['access_token']}"}
    other = client.get(f"/api/v1/mock-tests/attempts/{attempt_id}", headers=headers_b)
    assert other.status_code == 404


def test_real_analytics_no_fake_fallbacks(client):
    # Register a brand-new student with 0 attempts
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Fresh Aspirant",
            "email": f"fresh_{secrets.token_hex(4)}@example.com",
            "password": "FreshPass2026",
        },
    )
    assert reg.status_code == 200
    headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    stats_res = client.get("/api/v1/analytics/dashboard-stats", headers=headers)
    assert stats_res.status_code == 200
    stats = stats_res.json()
    assert stats["questions_attempted"] == 0
    assert stats["average_accuracy"] == 0.0
    assert stats["weak_topics"] == []
    # Every unattempted subject must report 0.0 accuracy, not a fabricated 55.0
    for sa in stats["subject_accuracy"]:
        assert sa["accuracy"] == 0.0


def test_bookmark_and_report_nonexistent_question_returns_404(client, student_headers):
    assert client.post("/api/v1/questions/nonexistent-q-id/bookmark", headers=student_headers).status_code == 404
    assert client.post("/api/v1/questions/nonexistent-q-id/report?reason=Typo%20in%20option", headers=student_headers).status_code == 404


def test_structured_validation_error_response(client):
    res = client.post("/api/v1/auth/register", json={"full_name": "A", "email": "not-an-email", "password": "123"})
    assert res.status_code == 422
    body = res.json()
    assert "detail" in body
    assert "errors" in body
    assert isinstance(body["errors"], list)
