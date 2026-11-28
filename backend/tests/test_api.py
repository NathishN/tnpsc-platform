import pytest


def test_health_check(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["database"] == "connected"
    assert "TNPSC Academy" in data["app"]


def test_v1_health_check(client):
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "v1" in data["api_versions"]


def test_student_credential_login(client):
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "aspirant@tnpscacademy.in", "password": "Student@123"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["user"]["role"] == "student"
    assert data["user"]["email"] == "aspirant@tnpscacademy.in"


def test_admin_credential_login(client):
    response = client.post(
        "/api/v1/auth/admin/login",
        json={"email": "admin@tnpscacademy.in", "password": "Admin@123"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["user"]["role"] == "admin"


def test_refresh_token(client, student_tokens):
    r_token = student_tokens["refresh_token"]

    ref_res = client.post("/api/v1/auth/refresh", json={"refresh_token": r_token})
    assert ref_res.status_code == 200
    new_data = ref_res.json()
    assert "access_token" in new_data
    assert "refresh_token" in new_data
    assert new_data["refresh_token"] != r_token  # Enforces refresh token rotation


def test_get_examinations_and_units(client):
    response = client.get("/api/v1/syllabus/examinations")
    assert response.status_code == 200
    exams = response.json()
    assert len(exams) >= 1
    g4 = next((e for e in exams if e["code"] == "GROUP_4"), None)
    assert g4 is not None
    assert g4["syllabus_code"] == "496"
    assert len(g4["patterns"]) >= 1
    assert g4["patterns"][0]["total_questions"] == 200
    assert g4["patterns"][0]["part_a_qualifying_marks"] == 60.0

    units_res = client.get("/api/v1/syllabus/units?exam_code=GROUP_4")
    assert units_res.status_code == 200
    units = units_res.json()
    assert len(units) >= 10
    unit_codes = [u["unit_code"] for u in units]
    assert "UNIT_1_SCIENCE" in unit_codes
    assert "UNIT_5_POLITY" in unit_codes
    assert "UNIT_10_APTITUDE" in unit_codes


def test_get_syllabus(client):
    response = client.get("/api/v1/syllabus")
    assert response.status_code == 200
    subjects = response.json()
    assert len(subjects) >= 3
    categories = [s["category"] for s in subjects]
    assert "tamil_eligibility" in categories
    assert "general_studies" in categories
    assert "aptitude" in categories


def test_get_study_materials(client):
    response = client.get("/api/v1/materials")
    assert response.status_code == 200
    materials = response.json()
    assert len(materials) >= 1
    assert "title_ta" in materials[0]


def test_practice_session_with_option_e(client):
    payload = {"mode": "quick_quiz", "limit": 5}
    response = client.post("/api/v1/questions/practice-session", json=payload)
    assert response.status_code == 200
    questions = response.json()
    assert len(questions) > 0
    q = questions[0]
    assert "question_text_ta" in q
    assert "option_e_ta" in q
    assert q["option_e_ta"] == "விடை தெரியவில்லை"
    assert q["option_e_en"] == "Answer not known"


def test_submit_practice_session_and_xp(client, student_headers):
    qs = client.post("/api/v1/questions/practice-session", json={"mode": "quick_quiz", "limit": 2}).json()
    assert len(qs) >= 2

    payload = {
        "test_type": "quick_quiz",
        "answers": [
            {"question_id": qs[0]["id"], "selected_option": "A", "time_spent_seconds": 15},
            {"question_id": qs[1]["id"], "selected_option": "E", "time_spent_seconds": 20},
        ],
    }
    sub_res = client.post("/api/v1/questions/practice-session/submit", json=payload, headers=student_headers)
    assert sub_res.status_code == 200
    result = sub_res.json()
    assert result["total_questions"] == 2
    assert "accuracy_percentage" in result
    assert "xp_earned" in result


def test_mock_tests_list(client):
    response = client.get("/api/v1/mock-tests")
    assert response.status_code == 200
    tests = response.json()
    assert len(tests) >= 1
    full_length = next(
        (t for t in tests if t["duration_minutes"] == 180 and t["total_questions"] == 200),
        None,
    )
    assert full_length is not None
    assert full_length["total_marks"] == 300.0


def test_custom_mock_test_generator(client, student_headers):
    payload = {
        "examination_code": "GROUP_4",
        "total_questions": 15,
        "duration_minutes": 30,
    }
    gen_res = client.post("/api/v1/mock-tests/generate-custom", json=payload, headers=student_headers)
    assert gen_res.status_code == 200
    custom_mock = gen_res.json()
    assert custom_mock["duration_minutes"] == 30
    assert len(custom_mock["questions"]) == 15
    assert custom_mock["questions"][0]["correct_option"] is None


def test_current_affairs(client):
    response = client.get("/api/v1/current-affairs")
    assert response.status_code == 200
    articles = response.json()
    assert len(articles) >= 1
    assert "important_facts" in articles[0]


def test_ai_tutor_chat(client):
    payload = {"message": "திருக்குறள் பற்றிய குறிப்புகள் என்ன?", "language": "ta"}
    response = client.post("/api/v1/ai/chat", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "reply" in data
    assert len(data["reply"]) > 20


def test_ai_question_generator(client, student_headers):
    payload = {"topic": "Fundamental Rights", "difficulty": "medium", "num_questions": 3}
    gen_res = client.post("/api/v1/ai/generate-questions", json=payload, headers=student_headers)
    assert gen_res.status_code == 200
    ai_qs = gen_res.json()
    assert ai_qs["generated_count"] == 3
    assert len(ai_qs["questions"]) == 3
    assert ai_qs["questions"][0]["option_e_ta"] == "விடை தெரியவில்லை"


def test_revision_dashboard_and_record(client, student_headers):
    rev_res = client.get("/api/v1/revision/dashboard", headers=student_headers)
    assert rev_res.status_code == 200
    dash = rev_res.json()
    assert "due_today_count" in dash
    assert "mastered_count" in dash

    quiz_res = client.get("/api/v1/revision/quiz", headers=student_headers)
    assert quiz_res.status_code == 200
    assert len(quiz_res.json()) > 0


def test_gamification_overview(client, student_headers):
    g_res = client.get("/api/v1/gamification/overview", headers=student_headers)
    assert g_res.status_code == 200
    g_data = g_res.json()
    assert g_data["xp_points"] >= 100
    assert g_data["level"] >= 1
    assert len(g_data["badges"]) >= 4
    assert len(g_data["leaderboard_preview"]) >= 1


def test_student_notes(client, student_headers):
    create_res = client.post(
        "/api/v1/notes",
        json={
            "title": "Article 32 Revision",
            "content": "Constitutional Remedies Writs: Habeas Corpus, Mandamus, Prohibition, Quo Warranto, Certiorari.",
        },
        headers=student_headers,
    )
    assert create_res.status_code == 200
    note_id = create_res.json()["id"]

    list_res = client.get("/api/v1/notes", headers=student_headers)
    assert list_res.status_code == 200
    assert any(n["id"] == note_id for n in list_res.json())

    del_res = client.delete(f"/api/v1/notes/{note_id}", headers=student_headers)
    assert del_res.status_code == 200


def test_group_1_examination_and_syllabus(client):
    res = client.get("/api/v1/syllabus/examinations")
    assert res.status_code == 200
    exams = res.json()
    group1 = next((e for e in exams if e["code"] == "GROUP_1"), None)
    assert group1 is not None
    assert "Group 1" in group1["title_en"]

    units_res = client.get("/api/v1/syllabus/units?exam_code=GROUP_1")
    assert units_res.status_code == 200
    units = units_res.json()
    assert len(units) >= 10
    assert any("General Science" in u["title_en"] for u in units)
    assert any("Aptitude" in u["title_en"] for u in units)


def test_group_1_pyqs_and_mock_tests(client):
    res = client.get("/api/v1/pyq?exam_name=TNPSC Group 1")
    assert res.status_code == 200
    qs = res.json()
    assert len(qs) >= 200

    sample = qs[0]
    assert sample["option_e_en"] == "Answer not known"
    assert sample["option_e_ta"] == "விடை தெரியவில்லை"

    mock_res = client.get("/api/v1/mock-tests")
    assert mock_res.status_code == 200
    mocks = mock_res.json()
    g1_mock = next(
        (m for m in mocks if "Group 1" in m["title_en"] or m.get("exam_type") == "TNPSC Group 1 Full Mock"),
        None,
    )
    assert g1_mock is not None
    assert g1_mock["total_questions"] == 200
    assert g1_mock["duration_minutes"] == 180


def test_tamil_grammar_chapters_02_12_13_live(client):
    stats = client.get("/api/v1/tamil-grammar/stats")
    assert stats.status_code == 200
    data = stats.json()
    assert data["total_chapters"] >= 19
    assert data["total_questions"] >= 650

    for slug in ["uyir-mei-virivana-payirchi", "vinaimutru", "peyarecham-vinaiyecham"]:
        ch_res = client.get(f"/api/v1/tamil-grammar/chapters/{slug}")
        assert ch_res.status_code == 200
        assert ch_res.json()["question_count"] == 50

        q_res = client.get(f"/api/v1/tamil-grammar/questions?chapter_slug={slug}")
        assert q_res.status_code == 200
        assert len(q_res.json()) == 50
