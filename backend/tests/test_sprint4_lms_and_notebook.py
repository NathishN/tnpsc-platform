"""
Sprint 4 Learning Experience Test Suite
Verifies:
- Wrong Answer Notebook auto-recording from mock exams & practice sessions
- Repeated mistake tracking, filtering, and configurable mastery resolution
- Option E NOT flagged as a wrong-answer notebook mistake
- Meaningful LMS chapter completion criteria (opening a chapter does NOT complete it)
- Resume-where-stopped dashboard tracking & chapter-test completion + SM-2 revision sync
- Bookmark-to-Revision synchronization & student isolation
"""
import secrets
from tests.test_exam_engine import _create_controlled_mock
from app.models.models import Chapter, Question, Subject


def test_wrong_answer_notebook_recording_retry_and_mastery_resolution(client, db_session):
    # Register fresh isolated student
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Notebook Aspirant",
            "email": f"notebook_{secrets.token_hex(4)}@example.com",
            "password": "NotebookPass1",
        },
    )
    assert reg.status_code == 200
    headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    mt, qs = _create_controlled_mock(db_session, negative_marking=0.0)
    start_res = client.post(f"/api/v1/mock-tests/{mt.id}/start", headers=headers)
    attempt_id = start_res.json()["attempt_id"]

    # Q0: Correct ('A'), Q1: Wrong ('A', correct is 'B'), Q2: Option E ('E'), Q3: Unattempted (None)
    sub = client.post(
        f"/api/v1/mock-tests/attempts/{attempt_id}/submit",
        json={
            "time_spent_seconds": 30,
            "responses": [
                {"question_id": qs[0].id, "selected_option": "A", "is_marked_for_review": False, "status": "answered", "time_spent_seconds": 10},
                {"question_id": qs[1].id, "selected_option": "A", "is_marked_for_review": False, "status": "answered", "time_spent_seconds": 10},
                {"question_id": qs[2].id, "selected_option": "E", "is_marked_for_review": False, "status": "answered", "time_spent_seconds": 5},
                {"question_id": qs[3].id, "selected_option": None, "is_marked_for_review": False, "status": "not_answered", "time_spent_seconds": 5},
            ],
        },
        headers=headers,
    )
    assert sub.status_code == 200

    # Only Q1 (genuinely wrong) should appear in Wrong Answer Notebook
    nb = client.get("/api/v1/wrong-answers?status=unresolved", headers=headers).json()
    assert len(nb) == 1
    assert nb[0]["question_id"] == qs[1].id
    assert nb[0]["selected_option"] == "A"
    assert nb[0]["correct_option"] == "B"
    assert nb[0]["mistake_count"] == 1
    entry_id = nb[0]["id"]

    # Retry incorrectly once -> mistake_count becomes 2
    wrong_retry = client.post(
        f"/api/v1/wrong-answers/{entry_id}/retry",
        json={"selected_option": "C", "mastery_threshold": 2},
        headers=headers,
    )
    assert wrong_retry.status_code == 200
    assert wrong_retry.json()["is_correct"] is False
    assert wrong_retry.json()["mistake_count"] == 2
    assert wrong_retry.json()["is_resolved"] is False

    # Repeated-only filter finds it
    rep_list = client.get("/api/v1/wrong-answers?status=unresolved&repeated_only=true", headers=headers).json()
    assert len(rep_list) == 1

    # Retry correctly 1st time (consecutive = 1 < 2 -> still unresolved)
    r1 = client.post(
        f"/api/v1/wrong-answers/{entry_id}/retry",
        json={"selected_option": "B", "mastery_threshold": 2},
        headers=headers,
    )
    assert r1.status_code == 200
    assert r1.json()["is_correct"] is True
    assert r1.json()["consecutive_correct_count"] == 1
    assert r1.json()["is_resolved"] is False

    # Retry correctly 2nd time (consecutive = 2 >= 2 -> resolved & synced with SM-2)
    r2 = client.post(
        f"/api/v1/wrong-answers/{entry_id}/retry",
        json={"selected_option": "B", "mastery_threshold": 2},
        headers=headers,
    )
    assert r2.status_code == 200
    assert r2.json()["is_resolved"] is True

    stats = client.get("/api/v1/wrong-answers/stats", headers=headers).json()
    assert stats["resolved"] == 1
    assert stats["unresolved"] == 0


def test_lms_meaningful_completion_and_resume_tracking(client, db_session):
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "LMS Aspirant",
            "email": f"lms_{secrets.token_hex(4)}@example.com",
            "password": "LmsPass2026",
        },
    )
    assert reg.status_code == 200
    headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    chap = db_session.query(Chapter).first()
    assert chap is not None

    # 1. Merely opening a chapter marks it 'started', NEVER completed
    start = client.post(f"/api/v1/lms/chapters/{chap.id}/start", headers=headers)
    assert start.status_code == 200
    assert start.json()["status"] == "started"
    assert start.json()["is_completed"] is False

    # 2. Attempting to mark complete immediately without study/practice is rejected (400)
    premature = client.post(f"/api/v1/lms/chapters/{chap.id}/complete", headers=headers)
    assert premature.status_code == 400

    # 3. Dashboard shows resume_chapter pointing to this incomplete chapter
    dash = client.get("/api/v1/lms/dashboard", headers=headers).json()
    assert dash["chapters_started"] >= 1
    assert dash["resume_chapter"] is not None
    assert dash["resume_chapter"]["chapter_id"] == chap.id

    # 4. Recording 1 lesson + 65 seconds study makes it eligible and completes it + schedules SM-2 revision
    prog = client.post(
        f"/api/v1/lms/chapters/{chap.id}/progress",
        json={"time_spent_seconds": 65, "lessons_completed_delta": 1},
        headers=headers,
    )
    assert prog.status_code == 200
    assert prog.json()["eligible_for_completion"] is True

    comp = client.post(f"/api/v1/lms/chapters/{chap.id}/complete", headers=headers)
    assert comp.status_code == 200
    assert comp.json()["is_completed"] is True

    bundle = client.get(f"/api/v1/lms/chapters/{chap.id}", headers=headers).json()
    assert bundle["progress"]["is_completed"] is True
    assert bundle["revision_status"]["scheduled"] is True


def test_lms_chapter_test_and_bookmark_revision_sync(client, db_session):
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Sync Aspirant",
            "email": f"sync_{secrets.token_hex(4)}@example.com",
            "password": "SyncPass2026",
        },
    )
    headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    sub = db_session.query(Subject).first()
    chap = Chapter(subject_id=sub.id, title_en="LMS Chapter Test Unit", title_ta="அலகு தேர்வு", order=99)
    db_session.add(chap)
    db_session.flush()

    q1 = Question(
        subject_id=sub.id, chapter_id=chap.id,
        question_text_en="Q1?", question_text_ta="கே1?",
        option_a_en="A", option_a_ta="அ", option_b_en="B", option_b_ta="ஆ",
        option_c_en="C", option_c_ta="இ", option_d_en="D", option_d_ta="ஈ",
        correct_option="A", is_verified=True,
    )
    q2 = Question(
        subject_id=sub.id, chapter_id=chap.id,
        question_text_en="Q2?", question_text_ta="கே2?",
        option_a_en="A", option_a_ta="அ", option_b_en="B", option_b_ta="ஆ",
        option_c_en="C", option_c_ta="இ", option_d_en="D", option_d_ta="ஈ",
        correct_option="B", is_verified=True,
    )
    db_session.add_all([q1, q2])
    db_session.commit()

    # Bookmark q2 and sync to revision
    bm = client.post(f"/api/v1/questions/{q2.id}/bookmark", headers=headers)
    assert bm.status_code == 200
    sync = client.post("/api/v1/revision/sync-bookmarks", headers=headers)
    assert sync.status_code == 200
    assert sync.json()["synced_count"] == 1

    # Submit chapter test (1/2 = 50% -> fails 60% threshold, logs q2 wrong)
    test_res = client.post(
        f"/api/v1/lms/chapters/{chap.id}/chapter-test/submit",
        json={
            "time_spent_seconds": 40,
            "answers": [
                {"question_id": q1.id, "selected_option": "A"},
                {"question_id": q2.id, "selected_option": "D"},
            ],
        },
        headers=headers,
    )
    assert test_res.status_code == 200
    assert test_res.json()["score_percentage"] == 50.0
    assert test_res.json()["passed"] is False
    assert test_res.json()["chapter_completed"] is False
    assert len(client.get("/api/v1/wrong-answers?status=unresolved", headers=headers).json()) == 1
