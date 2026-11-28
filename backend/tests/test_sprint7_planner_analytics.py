"""
Sprint 7 Tests: Adaptive Study Planner & Advanced Student Analytics
Verifies:
- Adaptive schedule generation with target_date, days_remaining, milestones, study_phase
- Interactive task toggle and adherence_percentage recalculation
- Auto-rebalance from student analytics
- GET /api/v1/analytics/advanced: Exam Readiness Index, subject time & mastery matrix,
  syllabus completion projection, and mistake health strictly from real DB records
"""
import secrets
from datetime import datetime, timedelta, timezone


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


def test_adaptive_study_planner_lifecycle(client):
    headers = _register_fresh_student(client)
    target_date = (datetime.now(timezone.utc).date() + timedelta(days=45)).isoformat()

    # 1. Generate adaptive plan
    gen = client.post(
        "/api/v1/planner/generate",
        json={
            "target_exam": "TNPSC Group 4",
            "target_date": target_date,
            "daily_hours": 6.0,
            "strong_subjects": ["General Tamil"],
            "weak_subjects": ["Aptitude"],
        },
        headers=headers,
    )
    assert gen.status_code == 200
    plan = gen.json()
    assert plan["daily_hours"] == 6.0
    sched = plan["schedule"]
    assert sched["study_phase"] == "intensive"
    assert sched["days_remaining"] >= 44
    assert len(sched["milestones"]) == 3
    assert len(sched["weekly_schedule"]) == 7
    assert sched["adherence_percentage"] == 0.0

    # 2. Toggle first task -> adherence > 0
    tog = client.post(
        "/api/v1/planner/tasks/toggle",
        json={"day_index": 0, "slot_index": 0},
        headers=headers,
    )
    assert tog.status_code == 200
    assert tog.json()["schedule"]["weekly_schedule"][0]["slots"][0]["completed"] is True
    assert tog.json()["schedule"]["adherence_percentage"] > 0.0

    # 3. Invalid day_index returns 400
    bad = client.post(
        "/api/v1/planner/tasks/toggle",
        json={"day_index": 99, "slot_index": 0},
        headers=headers,
    )
    assert bad.status_code == 400

    # 4. Auto-rebalance preserves target_exam & daily_hours
    reb = client.post("/api/v1/planner/rebalance", headers=headers)
    assert reb.status_code == 200
    assert reb.json()["daily_hours"] == 6.0
    assert reb.json()["target_exam"] == "TNPSC Group 4"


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
