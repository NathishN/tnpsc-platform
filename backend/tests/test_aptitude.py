"""
Test Suite for Aptitude & Mental Ability Module
Uses shared isolated session client fixture from conftest.py.
"""

def test_aptitude_stats(client):
    res = client.get("/api/v1/aptitude/stats")
    assert res.status_code == 200
    data = res.json()
    assert "total_questions" in data
    assert data["total_questions"] >= 400
    assert "total_formulas" in data
    assert data["total_formulas"] >= 15
    assert "topics" in data
    assert "difficulties" in data

def test_aptitude_formulas(client):
    res = client.get("/api/v1/aptitude/formulas")
    assert res.status_code == 200
    formulas = res.json()
    assert len(formulas) >= 15
    first_f = formulas[0]
    assert "formula" in first_f
    assert "title_en" in first_f
    assert "title_ta" in first_f
    assert "stage" in first_f

def test_aptitude_filter_formula_by_stage(client):
    res = client.get("/api/v1/aptitude/formulas?stage=1")
    assert res.status_code == 200
    formulas = res.json()
    for f in formulas:
        assert f["stage"] == 1

def test_aptitude_questions(client):
    res = client.get("/api/v1/aptitude/questions?limit=10")
    assert res.status_code == 200
    qs = res.json()
    assert len(qs) <= 10
    assert len(qs) > 0
    q = qs[0]
    assert "option_e_en" in q
    assert q["option_e_en"] == "Answer not known"
    assert "explanation_en" in q
    assert q["correct_option"] in ["A", "B", "C", "D", "E"]

def test_aptitude_sprint_challenge(client):
    res = client.get("/api/v1/aptitude/challenge?count=5")
    assert res.status_code == 200
    data = res.json()
    assert "questions" in data
    assert len(data["questions"]) == 5
    assert "target_time_seconds" in data
    assert data["target_time_seconds"] == 300

def test_aptitude_verify_challenge(client):
    ch_res = client.get("/api/v1/aptitude/challenge?count=3")
    assert ch_res.status_code == 200
    ch_data = ch_res.json()
    q_ids = [q["id"] for q in ch_data["questions"]]

    submission = {q_id: "B" for q_id in q_ids}
    res = client.post("/api/v1/aptitude/verify-challenge", json={"answers": submission})
    assert res.status_code == 200
    eval_data = res.json()
    assert "score" in eval_data
    assert "total" in eval_data
    assert eval_data["total"] == 3
    assert len(eval_data["results"]) == 3
