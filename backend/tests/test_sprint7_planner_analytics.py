"""
Sprint 7 Tests: Advanced Student Analytics
Verifies:
- GET /api/v1/analytics/advanced: Exam Readiness Index, subject time & mastery matrix,
  syllabus completion projection, and mistake health strictly from real DB records
"""
import secrets


def _register_fresh_student(client):
    email = f"sprint7_{secrets.token_hex(4)}@example.com"
    res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Sprint 7 Aspirant",
            "email": email,
            "password": "PlanPass2026",
        },
    )
    assert res.status_code == 200
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def test_advanced_analytics_and_readiness_real_data(client):
    headers = _register_fresh_student(client)

    # Fresh user has 0 attempts -> readiness 0 and no fabricated today_plan/recommended_topics
    dash = client.get("/api/v1/analytics/dashboard-stats", headers=headers)
    assert dash.status_code == 200
    assert dash.json()["today_plan"] == []
    assert dash.json()["recommended_topics"] == []

    adv = client.get("/api/v1/analytics/advanced", headers=headers)
    assert adv.status_code == 200
    data = adv.json()
    assert data["readiness_score"] == 0.0
    assert data["readiness_band"] == "Beginner"
    assert len(data["pillars"]) == 4
    assert len(data["subject_matrix"]) >= 1
    assert data["syllabus_projection"]["completed_chapters"] == 0
    assert data["syllabus_projection"]["total_chapters"] >= 1
    assert data["mistake_health"]["unresolved_mistakes"] == 0

    # Complete a practice session and verify analytics reflect real activity
    qs = client.post("/api/v1/questions/practice-session", json={"mode": "quick_quiz", "limit": 2}, headers=headers).json()
    assert len(qs) == 2
    client.post(
        "/api/v1/questions/practice-session/submit",
        json={
            "test_type": "quick_quiz",
            "answers": [
                {"question_id": qs[0]["id"], "selected_option": "A", "time_spent_seconds": 12},
                {"question_id": qs[1]["id"], "selected_option": "B", "time_spent_seconds": 18},
            ],
        },
        headers=headers,
    )

    adv2 = client.get("/api/v1/analytics/advanced", headers=headers)
    assert adv2.status_code == 200
    total_attempted_matrix = sum(row["questions_attempted"] for row in adv2.json()["subject_matrix"])
    assert total_attempted_matrix == 2
