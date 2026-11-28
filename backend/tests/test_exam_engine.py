"""
Sprint 1 Examination Engine & Scoring Integrity Test Suite
Verifies:
- Hidden answers during active exam
- Separate tracking of Correct, Incorrect, Option E, and Unattempted
- Negative marking applied ONLY to genuinely incorrect answers (never Option E or unattempted)
- Authoritative question set enforcement (blocks injected question IDs)
- Duplicate submission prevention (409 Conflict)
- Expiration enforcement & server-side timer anti-tampering
- Cross-student attempt isolation
"""
import secrets
from datetime import datetime, timedelta, timezone
import pytest

from app.models.models import MockTest, MockTestQuestion, Question, Subject, TestAttempt


def _create_controlled_mock(db_session, negative_marking: float = 0.5, duration_minutes: int = 30):
    """Create a 4-question mock test with known correct answers (A, B, C, D) and configurable negative marking."""
    sub = db_session.query(Subject).first()
    questions = []
    for idx, ans in enumerate(["A", "B", "C", "D"], start=1):
        q = Question(
            subject_id=sub.id if sub else None,
            question_text_en=f"Controlled Test Question {idx}?",
            question_text_ta=f"கட்டுப்பாட்டு தேர்வு கேள்வி {idx}?",
            option_a_en="Option A",
            option_a_ta="விருப்பம் அ",
            option_b_en="Option B",
            option_b_ta="விருப்பம் ஆ",
            option_c_en="Option C",
            option_c_ta="விருப்பம் இ",
            option_d_en="Option D",
            option_d_ta="விருப்பம் ஈ",
            option_e_en="Answer not known",
            option_e_ta="விடை தெரியவில்லை",
            correct_option=ans,
            explanation_en=f"Correct answer is {ans}",
            explanation_ta=f"சரியான விடை {ans}",
            difficulty="medium",
            question_source="practice",
            is_verified=True,
        )
        db_session.add(q)
        questions.append(q)
    db_session.flush()

    mt = MockTest(
        title_en=f"Controlled Scoring Test ({secrets.token_hex(3)})",
        title_ta="கட்டுப்பாட்டு மதிப்பெண் தேர்வு",
        exam_type="Controlled Test",
        duration_minutes=duration_minutes,
        total_questions=4,
        total_marks=8.0,
        pass_marks=2.0,
        marks_per_question=2.0,
        negative_marking=negative_marking,
        is_free=True,
        is_published=True,
    )
    db_session.add(mt)
    db_session.flush()

    for idx, q in enumerate(questions, start=1):
        db_session.add(MockTestQuestion(mock_test_id=mt.id, question_id=q.id, order=idx))

    db_session.commit()
    return mt, questions


def test_scoring_separates_correct_incorrect_option_e_and_unattempted(client, db_session, student_headers):
    mt, qs = _create_controlled_mock(db_session, negative_marking=0.5)

    # Start exam -> answers must be hidden
    start_res = client.post(f"/api/v1/mock-tests/{mt.id}/start", headers=student_headers)
    assert start_res.status_code == 200
    start_data = start_res.json()
    attempt_id = start_data["attempt_id"]
    assert start_data["total_questions"] == 4
    assert all(q["correct_option"] is None for q in start_data["questions"])

    # Q1: Correct ('A') -> +2.0
    # Q2: Genuinely Incorrect ('A', correct is 'B') -> -0.5
    # Q3: Option E ('E', Answer not known) -> 0.0 (NO negative penalty!)
    # Q4: Unattempted (None) -> 0.0 (NO negative penalty!)
    save_res = client.post(
        f"/api/v1/mock-tests/attempts/{attempt_id}/save-response",
        json={
            "question_id": qs[0].id,
            "selected_option": "A",
            "is_marked_for_review": True,
            "status": "answered_and_marked",
            "time_spent_seconds": 10,
        },
        headers=student_headers,
    )
    assert save_res.status_code == 200
    assert save_res.json()["saved_status"] == "answered_and_marked"

    submit_res = client.post(
        f"/api/v1/mock-tests/attempts/{attempt_id}/submit",
        json={
            "time_spent_seconds": 999999,  # Attempt to spoof timer
            "responses": [
                {"question_id": qs[0].id, "selected_option": "A", "is_marked_for_review": False, "status": "answered", "time_spent_seconds": 10},
                {"question_id": qs[1].id, "selected_option": "A", "is_marked_for_review": False, "status": "answered", "time_spent_seconds": 12},
                {"question_id": qs[2].id, "selected_option": "E", "is_marked_for_review": False, "status": "answered", "time_spent_seconds": 8},
                {"question_id": qs[3].id, "selected_option": None, "is_marked_for_review": False, "status": "not_answered", "time_spent_seconds": 5},
            ],
        },
        headers=student_headers,
    )
    assert submit_res.status_code == 200
    result = submit_res.json()

    assert result["total_questions"] == 4
    assert result["correct_answers"] == 1
    assert result["incorrect_answers"] == 1
    assert result["option_e_count"] == 1
    assert result["unattempted"] == 1
    assert result["attempted_questions"] == 3
    # Score = (1 * 2.0) - (1 * 0.5) = 1.5 (Option E and Unattempted incur ZERO negative marks!)
    assert result["score"] == 1.5
    # Server-side elapsed time must NOT accept spoofed 999999 seconds
    assert result["time_spent_seconds"] < 60


def test_duplicate_submission_blocked_with_409(client, db_session, student_headers):
    mt, qs = _create_controlled_mock(db_session, negative_marking=0.0)
    start_res = client.post(f"/api/v1/mock-tests/{mt.id}/start", headers=student_headers)
    attempt_id = start_res.json()["attempt_id"]

    payload = {
        "time_spent_seconds": 30,
        "responses": [
            {"question_id": qs[0].id, "selected_option": "A", "is_marked_for_review": False, "status": "answered", "time_spent_seconds": 10}
        ],
    }
    first = client.post(f"/api/v1/mock-tests/attempts/{attempt_id}/submit", json=payload, headers=student_headers)
    assert first.status_code == 200

    # Second submission must be rejected with 409 Conflict
    second = client.post(f"/api/v1/mock-tests/attempts/{attempt_id}/submit", json=payload, headers=student_headers)
    assert second.status_code == 409

    # Saving response after completion must also be rejected
    late_save = client.post(
        f"/api/v1/mock-tests/attempts/{attempt_id}/save-response",
        json={"question_id": qs[1].id, "selected_option": "B", "is_marked_for_review": False, "status": "answered", "time_spent_seconds": 5},
        headers=student_headers,
    )
    assert late_save.status_code == 409


def test_reject_injected_question_id(client, db_session, student_headers):
    mt, _ = _create_controlled_mock(db_session, negative_marking=0.0)
    start_res = client.post(f"/api/v1/mock-tests/{mt.id}/start", headers=student_headers)
    attempt_id = start_res.json()["attempt_id"]

    # Pick a question NOT in this mock test
    foreign_q = Question(
        question_text_en="Foreign injected question",
        question_text_ta="வெளி கேள்வி",
        option_a_en="A", option_a_ta="அ",
        option_b_en="B", option_b_ta="ஆ",
        option_c_en="C", option_c_ta="இ",
        option_d_en="D", option_d_ta="ஈ",
        correct_option="A",
        is_verified=True,
    )
    db_session.add(foreign_q)
    db_session.commit()

    save_inj = client.post(
        f"/api/v1/mock-tests/attempts/{attempt_id}/save-response",
        json={"question_id": foreign_q.id, "selected_option": "A", "is_marked_for_review": False, "status": "answered", "time_spent_seconds": 5},
        headers=student_headers,
    )
    assert save_inj.status_code == 400

    submit_inj = client.post(
        f"/api/v1/mock-tests/attempts/{attempt_id}/submit",
        json={
            "time_spent_seconds": 20,
            "responses": [
                {"question_id": foreign_q.id, "selected_option": "A", "is_marked_for_review": False, "status": "answered", "time_spent_seconds": 5}
            ],
        },
        headers=student_headers,
    )
    assert submit_inj.status_code == 400


def test_expired_attempt_blocks_save_and_submit(client, db_session, student_headers):
    mt, qs = _create_controlled_mock(db_session, negative_marking=0.0, duration_minutes=5)
    start_res = client.post(f"/api/v1/mock-tests/{mt.id}/start", headers=student_headers)
    attempt_id = start_res.json()["attempt_id"]

    # Backdate started_at well past duration + grace window
    attempt = db_session.query(TestAttempt).filter(TestAttempt.id == attempt_id).first()
    attempt.started_at = datetime.now(timezone.utc).replace(tzinfo=None) - timedelta(minutes=20)
    db_session.commit()

    save_res = client.post(
        f"/api/v1/mock-tests/attempts/{attempt_id}/save-response",
        json={"question_id": qs[0].id, "selected_option": "A", "is_marked_for_review": False, "status": "answered", "time_spent_seconds": 5},
        headers=student_headers,
    )
    assert save_res.status_code == 409

    submit_res = client.post(
        f"/api/v1/mock-tests/attempts/{attempt_id}/submit",
        json={"time_spent_seconds": 100, "responses": []},
        headers=student_headers,
    )
    assert submit_res.status_code == 409

    db_session.expire_all()
    refreshed = db_session.query(TestAttempt).filter(TestAttempt.id == attempt_id).first()
    assert refreshed.status == "expired"


def test_cross_student_attempt_isolation(client, db_session, student_headers):
    mt, qs = _create_controlled_mock(db_session, negative_marking=0.0)
    start_res = client.post(f"/api/v1/mock-tests/{mt.id}/start", headers=student_headers)
    attempt_id = start_res.json()["attempt_id"]

    # Register another student
    reg_b = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Other Aspirant",
            "email": f"other_{secrets.token_hex(4)}@example.com",
            "password": "OtherPass2026",
        },
    )
    headers_b = {"Authorization": f"Bearer {reg_b.json()['access_token']}"}

    # Other student cannot save responses to or submit Student A's attempt
    assert client.post(
        f"/api/v1/mock-tests/attempts/{attempt_id}/save-response",
        json={"question_id": qs[0].id, "selected_option": "A", "is_marked_for_review": False, "status": "answered", "time_spent_seconds": 5},
        headers=headers_b,
    ).status_code == 404

    assert client.post(
        f"/api/v1/mock-tests/attempts/{attempt_id}/submit",
        json={"time_spent_seconds": 10, "responses": []},
        headers=headers_b,
    ).status_code == 404
