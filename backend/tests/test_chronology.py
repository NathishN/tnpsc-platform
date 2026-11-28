"""
Test Suite for Historical Chronology & Year Master Module
Uses shared isolated session client fixture from conftest.py.
"""

def test_chronology_stats(client):
    res = client.get("/api/v1/chronology/stats")
    assert res.status_code == 200
    data = res.json()
    assert "total_events" in data
    assert data["total_events"] >= 500
    assert "total_questions" in data
    assert data["total_questions"] >= 700
    assert "categories" in data
    assert "eras" in data

def test_chronology_timeline(client):
    res = client.get("/api/v1/chronology/timeline?limit=10&sort_dir=asc")
    assert res.status_code == 200
    events = res.json()
    assert len(events) <= 10
    assert len(events) > 0
    # verify ascending order
    for i in range(len(events) - 1):
        assert events[i]["year_numeric"] <= events[i+1]["year_numeric"]

def test_chronology_filter_by_category(client):
    res = client.get("/api/v1/chronology/timeline?category=tamil_nadu&limit=10")
    assert res.status_code == 200
    events = res.json()
    for ev in events:
        assert ev["category"] == "tamil_nadu"

def test_chronology_challenge_generation(client):
    res = client.get("/api/v1/chronology/challenge?count=4")
    assert res.status_code == 200
    challenge = res.json()
    assert "items" in challenge
    assert len(challenge["items"]) == 4
    assert "correct_order_ids" in challenge
    assert len(challenge["correct_order_ids"]) == 4

def test_chronology_questions(client):
    res = client.get("/api/v1/chronology/questions?limit=5")
    assert res.status_code == 200
    qs = res.json()
    assert len(qs) <= 5
    if len(qs) > 0:
        q = qs[0]
        assert "option_e_en" in q
        assert q["option_e_en"] == "Answer not known"
        assert q["correct_option"] in ["A", "B", "C", "D", "E"]

def test_verify_order_submission(client):
    # Fetch a challenge first
    ch_res = client.get("/api/v1/chronology/challenge?count=4")
    assert ch_res.status_code == 200
    ch_data = ch_res.json()
    correct_ids = ch_data["correct_order_ids"]
    
    # Test valid correct submission
    res = client.post("/api/v1/chronology/verify-order", json={"event_ids": correct_ids})
    assert res.status_code == 200
    data = res.json()
    assert data["is_correct"] is True
    assert data["score"] == 4
