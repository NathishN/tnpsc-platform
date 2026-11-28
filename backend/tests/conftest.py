"""
Shared Pytest fixtures with an isolated temporary SQLite database and full FastAPI lifespan.
Never mutates the live development database (backend/tnpsc_academy.db).
"""
import os
import shutil
import tempfile
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

# Create isolated temp SQLite database BEFORE importing app modules
_TEMP_DIR = tempfile.mkdtemp(prefix="tnpsc_test_db_")
_TEST_DB_PATH = Path(_TEMP_DIR) / "test_tnpsc_academy.db"
_LIVE_DB_PATH = Path(__file__).resolve().parent.parent / "tnpsc_academy.db"

if _LIVE_DB_PATH.exists():
    shutil.copy2(_LIVE_DB_PATH, _TEST_DB_PATH)

os.environ["DATABASE_URL"] = f"sqlite:///{_TEST_DB_PATH.as_posix()}"
os.environ["ENVIRONMENT"] = "test"
os.environ["SECRET_KEY"] = "test-only-secret-key-with-more-than-thirty-two-characters-123456"
os.environ["ENABLE_DEMO_LOGIN"] = "false"

from app.main import app  # noqa: E402
from app.core.database import SessionLocal  # noqa: E402
from app.core.rate_limit import reset_rate_limiters  # noqa: E402


@pytest.fixture(autouse=True)
def _reset_limits_before_each_test():
    reset_rate_limiters()
    yield
    reset_rate_limiters()


@pytest.fixture(scope="session")
def client():
    """Session-scoped TestClient running full FastAPI lifespan against isolated temp DB."""
    with TestClient(app) as test_client:
        yield test_client
    shutil.rmtree(_TEMP_DIR, ignore_errors=True)


@pytest.fixture
def db_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture
def student_tokens(client):
    res = client.post(
        "/api/v1/auth/login",
        json={"email": "aspirant@tnpscacademy.in", "password": "Student@123"},
    )
    assert res.status_code == 200, f"Seeded student login failed: {res.text}"
    return res.json()


@pytest.fixture
def student_headers(student_tokens):
    return {"Authorization": f"Bearer {student_tokens['access_token']}"}


@pytest.fixture
def admin_tokens(client):
    res = client.post(
        "/api/v1/auth/admin/login",
        json={"email": "admin@tnpscacademy.in", "password": "Admin@123"},
    )
    assert res.status_code == 200, f"Seeded admin login failed: {res.text}"
    return res.json()


@pytest.fixture
def admin_headers(admin_tokens):
    return {"Authorization": f"Bearer {admin_tokens['access_token']}"}
