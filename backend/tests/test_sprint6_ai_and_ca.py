"""
Sprint 6 Tests: AI Mentor RAG, Wrong-Answer Explanation, Real Performance Insights,
AI Rate Limits, Current Affairs Intelligence (10 categories, compilations, monthly exam,
bookmarking, static-GK, admin editorial workflow).
"""
import pytest
from pathlib import Path
from sqlalchemy import create_engine, inspect
from alembic.config import Config
from alembic import command
from app.core.database import Base


# ==============================================================================
# AI MENTOR TESTS
# ==============================================================================

class TestAIMentor:
    """AI Chat, performance-insights, explain-wrong-answer, conversations."""

    def test_ai_conversations_requires_auth(self, client):
        r = client.get("/api/v1/ai/conversations")
        assert r.status_code == 401

    def test_ai_chat_success(self, client, student_headers):
        r = client.post("/api/v1/ai/chat", json={"message": "வேர்ச்சொல் என்றால் என்ன?", "language": "ta"}, headers=student_headers)
        assert r.status_code == 200
        data = r.json()
        assert "reply" in data
        assert isinstance(data.get("retrieved_sources", []), list)
        assert isinstance(data.get("suggested_followups", []), list)

    def test_ai_chat_english(self, client, student_headers):
        r = client.post("/api/v1/ai/chat", json={"message": "What is Article 32?", "language": "en"}, headers=student_headers)
        assert r.status_code == 200
        assert "reply" in r.json()

    def test_performance_insights_real_data(self, client, student_headers):
        """Performance insights should compute dynamically from student attempts."""
        r = client.get("/api/v1/ai/performance-insights", headers=student_headers)
        assert r.status_code == 200
        data = r.json()
        assert "overall_assessment" in data
        assert isinstance(data["strong_areas"], list)
        assert isinstance(data["critical_weak_areas"], list)

    def test_explain_wrong_answer_bad_question(self, client, student_headers):
        r = client.post("/api/v1/ai/explain-wrong-answer",
                         json={"question_id": "nonexistent", "selected_option": "A"}, headers=student_headers)
        assert r.status_code == 404

    def test_explain_wrong_answer_success(self, client, student_headers):
        """If a question exists, explain-wrong-answer should return structured explanation."""
        q_resp = client.post("/api/v1/questions/practice-session",
                              json={"mode": "random", "limit": 1}, headers=student_headers)
        if q_resp.status_code != 200 or len(q_resp.json()) == 0:
            pytest.skip("No questions available for explain test")
        question = q_resp.json()[0]
        qid = question["id"]
        correct = question.get("correct_option", "A")
        wrong_opt = "B" if correct != "B" else "C"

        r = client.post("/api/v1/ai/explain-wrong-answer",
                         json={"question_id": qid, "selected_option": wrong_opt, "language": "en"}, headers=student_headers)
        assert r.status_code == 200
        data = r.json()
        assert data["question_id"] == qid
        assert data["correct_option"] == correct
        assert "why_correct_is_right" in data
        assert "underlying_concept" in data

    def test_conversations_history(self, client, student_headers):
        r = client.get("/api/v1/ai/conversations", headers=student_headers)
        assert r.status_code == 200
        data = r.json()
        assert "messages" in data
        assert isinstance(data["total"], int)

    def test_recommendations(self, client, student_headers):
        r = client.get("/api/v1/ai/recommendations", headers=student_headers)
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# ==============================================================================
# AI RATE LIMITING TESTS
# ==============================================================================

class TestAIRateLimit:
    def test_rate_limit_resets_on_test(self, client, student_headers):
        """Ensure rate limiter doesn't block normal usage within limits."""
        for _ in range(3):
            r = client.post("/api/v1/ai/chat", json={"message": "test"}, headers=student_headers)
            assert r.status_code == 200


# ==============================================================================
# CURRENT AFFAIRS INTELLIGENCE TESTS
# ==============================================================================

class TestCurrentAffairsIntelligence:
    """Tests for all 10 categories, compilations, monthly exam, bookmarking, static-GK, admin editorial."""

    def test_categories_returns_10(self, client):
        r = client.get("/api/v1/current-affairs/categories")
        assert r.status_code == 200
        cats = r.json()
        assert len(cats) == 10
        keys = {c["key"] for c in cats}
        assert "international" in keys
        assert "environment" in keys
        assert "tamil_nadu" in keys
        assert "appointments" in keys

    def test_get_articles_public(self, client):
        r = client.get("/api/v1/current-affairs")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_get_articles_with_category_filter(self, client):
        r = client.get("/api/v1/current-affairs?category=tamil_nadu")
        assert r.status_code == 200

    def test_daily_quiz(self, client):
        r = client.get("/api/v1/current-affairs/daily-quiz")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_compilations_daily(self, client):
        r = client.get("/api/v1/current-affairs/compilations?period=daily")
        assert r.status_code == 200
        data = r.json()
        assert data["period"] == "daily"
        assert "articles" in data

    def test_compilations_weekly(self, client):
        r = client.get("/api/v1/current-affairs/compilations?period=weekly")
        assert r.status_code == 200
        assert r.json()["period"] == "weekly"

    def test_compilations_monthly(self, client):
        r = client.get("/api/v1/current-affairs/compilations?period=monthly")
        assert r.status_code == 200
        assert r.json()["period"] == "monthly"

    def test_monthly_exam(self, client):
        r = client.get("/api/v1/current-affairs/monthly-exam")
        assert r.status_code == 200
        data = r.json()
        assert "month" in data
        assert "total_questions" in data
        assert isinstance(data["questions"], list)

    def test_bookmark_toggle_requires_auth(self, client):
        r = client.post("/api/v1/current-affairs/fake-id/bookmark")
        assert r.status_code == 401

    def test_bookmark_toggle_not_found(self, client, student_headers):
        r = client.post("/api/v1/current-affairs/nonexistent-id/bookmark", headers=student_headers)
        assert r.status_code == 404

    def test_static_gk_link_not_found(self, client):
        r = client.get("/api/v1/current-affairs/nonexistent-id/static-gk")
        assert r.status_code == 404


# ==============================================================================
# ADMIN EDITORIAL WORKFLOW TESTS
# ==============================================================================

class TestAdminEditorialWorkflow:
    """Admin create, verify, publish flow for current affairs articles."""

    def test_admin_create_article(self, client, admin_headers):
        r = client.post("/api/v1/current-affairs/admin", json={
            "title_en": "Test Article Sprint 6",
            "title_ta": "சோதனை கட்டுரை ஸ்பிரிண்ட் 6",
            "summary_en": "Test summary",
            "summary_ta": "சோதனை சுருக்கம்",
            "category": "international",
            "publication_date": "2026-11-28",
        }, headers=admin_headers)
        assert r.status_code == 201
        data = r.json()
        assert data["verification_status"] == "draft"

    def test_admin_verify_then_publish(self, client, admin_headers):
        # Create
        cr = client.post("/api/v1/current-affairs/admin", json={
            "title_en": "Editorial Test",
            "title_ta": "ஆசிரியர் சோதனை",
            "summary_en": "Summary",
            "summary_ta": "சுருக்கம்",
            "category": "environment",
            "publication_date": "2026-11-28",
        }, headers=admin_headers)
        assert cr.status_code == 201
        aid = cr.json()["id"]

        # Cannot publish draft without verification
        pub = client.post(f"/api/v1/current-affairs/admin/{aid}/publish", headers=admin_headers)
        assert pub.status_code == 400

        # Verify
        ver = client.post(f"/api/v1/current-affairs/admin/{aid}/verify", headers=admin_headers)
        assert ver.status_code == 200

        # Now publish
        pub2 = client.post(f"/api/v1/current-affairs/admin/{aid}/publish", headers=admin_headers)
        assert pub2.status_code == 200
        assert pub2.json()["status"] == "published"

    def test_cannot_publish_unverified_article(self, client, admin_headers):
        cr = client.post("/api/v1/current-affairs/admin", json={
            "title_en": "AI Article",
            "title_ta": "AI கட்டுரை",
            "summary_en": "Generated",
            "summary_ta": "உருவாக்கப்பட்டது",
            "category": "science_tech",
            "publication_date": "2026-11-28",
            "source_origin": "ai_generated",
        }, headers=admin_headers)
        assert cr.status_code == 201
        aid = cr.json()["id"]

        # Attempt to publish AI-generated without verification
        pub = client.post(f"/api/v1/current-affairs/admin/{aid}/publish", headers=admin_headers)
        assert pub.status_code == 400

    def test_admin_endpoints_blocked_for_students(self, client, student_headers):
        r = client.post("/api/v1/current-affairs/admin", json={
            "title_en": "Hack", "title_ta": "ஹாக்",
            "summary_en": "x", "summary_ta": "y",
            "category": "sports", "publication_date": "2026-11-28",
        }, headers=student_headers)
        assert r.status_code in [401, 403]


# ==============================================================================
# ALEMBIC MIGRATION TEST
# ==============================================================================

def test_alembic_upgrade_head_sprint6(tmp_path):
    """Ensure alembic upgrade head runs cleanly and adds Sprint 6 columns."""
    db_file = tmp_path / "alembic_sprint6_test.db"
    db_url = f"sqlite:///{db_file.as_posix()}"

    eng = create_engine(db_url)
    Base.metadata.create_all(bind=eng)
    eng.dispose()

    backend_dir = Path(__file__).resolve().parent.parent
    cfg = Config(str(backend_dir / "alembic.ini"))
    cfg.set_main_option("script_location", str(backend_dir / "alembic"))
    cfg.set_main_option("sqlalchemy.url", db_url)

    from app.core.config import settings
    orig_url = settings.DATABASE_URL
    settings.DATABASE_URL = db_url
    try:
        command.upgrade(cfg, "head")
        check_eng = create_engine(db_url)
        insp = inspect(check_eng)
        cols = {c["name"] for c in insp.get_columns("current_affairs")}
        assert "tnpsc_relevance" in cols
        assert "linked_subject_id" in cols
        assert "source_origin" in cols
        assert "verified_by" in cols
        check_eng.dispose()
    finally:
        settings.DATABASE_URL = orig_url
