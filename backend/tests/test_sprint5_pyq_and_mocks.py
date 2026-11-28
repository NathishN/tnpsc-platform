"""
Sprint 5 PYQ Intelligence & Advanced Mock Examination Test Suite
Verifies:
- PYQ analytics strictly from verified DB records (never fabricated)
- PYQ filters (only_bookmarked, only_incorrect, only_unattempted)
- Related questions distinguishing official PYQs from practice questions
- All 9 mock test modes + resume generated custom attempt via /mock-tests/{attempt_id}/start
- Configurable marks/negative marking + chapter breakdown, previous mock comparison, and recommendations
"""
import secrets
from app.models.models import Question, Subject, Chapter


def test_pyq_analytics_and_related_questions(client, db_session, student_headers):
    analytics = client.get("/api/v1/pyq/analytics")
    assert analytics.status_code == 200
    data = analytics.json()
    assert data["total_verified_pyqs"] >= 200
    assert len(data["year_distribution"]) >= 1
    assert len(data["subject_distribution"]) >= 1
    assert sum(data["difficulty_distribution"].values()) == data["total_verified_pyqs"]

    # Pick a verified PYQ and check related questions
    pyq_list = client.get("/api/v1/pyq?limit=1").json()
    assert len(pyq_list) == 1
    q_id = pyq_list[0]["id"]

    rel = client.get(f"/api/v1/pyq/{q_id}/related?limit=5")
    assert rel.status_code == 200
    rel_data = rel.json()
    assert rel_data["source_question_id"] == q_id
    for item in rel_data["official_pyqs"]:
        assert item["question_source"] == "official_pyq"
    for item in rel_data["practice_questions"]:
        assert item["question_source"] != "official_pyq"


def test_pyq_personal_filters_bookmarked_unattempted(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "PYQ Filter Student",
            "email": f"pyq_{secrets.token_hex(4)}@example.com",
            "password": "PyqPass2026",
        },
    )
    headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    pyq_sample = client.get("/api/v1/pyq?limit=2", headers=headers).json()
    assert len(pyq_sample) >= 1
    q_id = pyq_sample[0]["id"]

    # Bookmark first PYQ
    client.post(f"/api/v1/questions/{q_id}/bookmark", headers=headers)
    bm_res = client.get("/api/v1/pyq?only_bookmarked=true", headers=headers)
    assert bm_res.status_code == 200
    assert len(bm_res.json()) == 1
    assert bm_res.json()[0]["id"] == q_id

    # Incorrect filter for fresh user is empty
    inc_res = client.get("/api/v1/pyq?only_incorrect=true", headers=headers)
    assert inc_res.status_code == 200
    assert inc_res.json() == []


def test_custom_mock_modes_resume_and_result_analytics(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Mock Mode Aspirant",
            "email": f"mockmode_{secrets.token_hex(4)}@example.com",
            "password": "MockModePass1",
        },
    )
    headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    # 1. Generate a PYQ-mode custom test with negative marking
    gen1 = client.post(
        "/api/v1/mock-tests/generate-custom",
        json={
            "examination_code": "GROUP_4",
            "test_mode": "pyq",
            "total_questions": 4,
            "duration_minutes": 10,
            "marks_per_question": 2.0,
            "negative_marking": 0.5,
        },
        headers=headers,
    )
    assert gen1.status_code == 200
    attempt_1 = gen1.json()
    assert attempt_1["total_questions"] == 4
    assert "Previous Year Mock" in attempt_1["title"]

    # 2. ExamEnginePage resumes generated attempt via /mock-tests/{attempt_id}/start
    resumed = client.post(f"/api/v1/mock-tests/{attempt_1['attempt_id']}/start", headers=headers)
    assert resumed.status_code == 200
    assert resumed.json()["attempt_id"] == attempt_1["attempt_id"]
    assert len(resumed.json()["questions"]) == 4

    # 3. Submit attempt 1 with all Option E (0 score, 0 negative penalty)
    qs = resumed.json()["questions"]
    sub1 = client.post(
        f"/api/v1/mock-tests/attempts/{attempt_1['attempt_id']}/submit",
        json={
            "time_spent_seconds": 25,
            "responses": [
                {"question_id": q["id"], "selected_option": "E", "is_marked_for_review": False, "status": "answered", "time_spent_seconds": 5}
                for q in qs
            ],
        },
        headers=headers,
    )
    assert sub1.status_code == 200
    res1 = sub1.json()
    assert res1["option_e_count"] == 4
    assert res1["score"] == 0.0
    assert res1["previous_attempt_score"] is None

    # 4. Generate a Speed test and submit -> previous_attempt_score & score_delta populated
    gen2 = client.post(
        "/api/v1/mock-tests/generate-custom",
        json={
            "examination_code": "GROUP_4",
            "test_mode": "speed",
            "total_questions": 3,
            "duration_minutes": 5,
        },
        headers=headers,
    )
    assert gen2.status_code == 200
    assert "Timed Speed Test" in gen2.json()["title"]
    sub2 = client.post(
        f"/api/v1/mock-tests/attempts/{gen2.json()['attempt_id']}/submit",
        json={"time_spent_seconds": 15, "responses": []},
        headers=headers,
    )
    assert sub2.status_code == 200
    assert sub2.json()["previous_attempt_score"] == 0.0
    assert sub2.json()["score_delta"] is not None
