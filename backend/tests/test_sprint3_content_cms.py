"""
Sprint 3 Centralized Educational Content CMS & Governance Test Suite
Verifies chapter authoring, immutable version history, anti-AI-auto-publish guard,
publish/unpublish student visibility, bulk question import verification rules, and RBAC.
"""
import secrets


def test_content_cms_lifecycle_and_version_history(client, admin_headers, student_headers):
    slug = f"fundamental-rights-{secrets.token_hex(4)}"

    # 1. Create draft chapter as admin
    create_res = client.post(
        "/api/v1/content/admin/chapters",
        json={
            "slug": slug,
            "subject_code": "INDIAN_POLITY",
            "unit_code": "UNIT_5_POLITY",
            "chapter_number": 3,
            "topic": "Fundamental Rights",
            "title_en": "Fundamental Rights (Articles 12-35)",
            "title_ta": "அடிப்படை உரிமைகள் (சரத்து 12-35)",
            "learning_objectives": ["Understand Articles 14-18", "Distinguish writs under Article 32"],
            "beginner_explanation_en": "Fundamental Rights are basic human freedoms guaranteed by Part III.",
            "detailed_notes_en": "Part III of the Indian Constitution is described as the Magna Carta of India.",
            "important_facts": ["Article 32 is the Heart and Soul of the Constitution (Dr. B.R. Ambedkar)."],
            "references": ["Samacheer Kalvi Class 10 Civics Unit 1"],
            "difficulty": "beginner",
            "learning_duration_minutes": 40,
            "change_summary": "Initial verified draft from Samacheer Kalvi",
        },
        headers=student_headers,
    )
    # Students must be blocked (403)
    assert create_res.status_code == 403

    create_res = client.post(
        "/api/v1/content/admin/chapters",
        json={
            "slug": slug,
            "subject_code": "INDIAN_POLITY",
            "unit_code": "UNIT_5_POLITY",
            "chapter_number": 3,
            "topic": "Fundamental Rights",
            "title_en": "Fundamental Rights (Articles 12-35)",
            "title_ta": "அடிப்படை உரிமைகள் (சரத்து 12-35)",
            "learning_objectives": ["Understand Articles 14-18"],
            "beginner_explanation_en": "Basic rights guaranteed by Part III.",
            "detailed_notes_en": "Part III of the Indian Constitution.",
            "important_facts": ["Article 32: Constitutional Remedies"],
            "references": ["Samacheer Kalvi Class 10 Civics"],
            "difficulty": "beginner",
            "learning_duration_minutes": 40,
            "change_summary": "Initial draft",
        },
        headers=admin_headers,
    )
    assert create_res.status_code == 200
    ch = create_res.json()
    ch_id = ch["id"]
    assert ch["status"] == "draft"
    assert ch["verification_status"] == "unverified"
    assert ch["current_version"] == 1

    # 2. Student cannot see unpublished/unverified draft
    assert client.get(f"/api/v1/content/chapters/{slug}").status_code == 404

    # 3. Cannot publish before explicit verification
    premature_pub = client.post(f"/api/v1/content/admin/chapters/{ch_id}/publish", headers=admin_headers)
    assert premature_pub.status_code == 400
    assert "verify" in premature_pub.json()["detail"].lower()

    # 4. Update chapter -> version increments to 2
    upd_res = client.put(
        f"/api/v1/content/admin/chapters/{ch_id}",
        json={
            "revision_summary_en": "Six Fundamental Rights under Part III (Articles 12-35).",
            "change_summary": "Added concise revision summary",
        },
        headers=admin_headers,
    )
    assert upd_res.status_code == 200
    assert upd_res.json()["current_version"] == 2

    # 5. Version history records both v1 and v2
    hist_res = client.get(f"/api/v1/content/admin/chapters/{ch_id}/versions", headers=admin_headers)
    assert hist_res.status_code == 200
    versions = hist_res.json()
    assert len(versions) == 2
    assert versions[0]["version_number"] == 2
    assert versions[0]["change_summary"] == "Added concise revision summary"
    assert versions[1]["version_number"] == 1

    # 6. Admin verifies, then publishes -> visible to students
    ver_res = client.post(f"/api/v1/content/admin/chapters/{ch_id}/verify", headers=admin_headers)
    assert ver_res.status_code == 200
    assert ver_res.json()["verification_status"] == "verified"

    pub_res = client.post(f"/api/v1/content/admin/chapters/{ch_id}/publish", headers=admin_headers)
    assert pub_res.status_code == 200
    assert pub_res.json()["status"] == "published"

    student_view = client.get(f"/api/v1/content/chapters/{slug}")
    assert student_view.status_code == 200
    assert student_view.json()["title_en"] == "Fundamental Rights (Articles 12-35)"

    # 7. Unpublish hides chapter from students again
    unpub_res = client.post(f"/api/v1/content/admin/chapters/{ch_id}/unpublish", headers=admin_headers)
    assert unpub_res.status_code == 200
    assert unpub_res.json()["status"] == "unpublished"
    assert client.get(f"/api/v1/content/chapters/{slug}").status_code == 404


def test_ai_generated_content_cannot_auto_publish(client, admin_headers):
    slug = f"ai-draft-{secrets.token_hex(4)}"
    res = client.post(
        "/api/v1/content/admin/chapters",
        json={
            "slug": slug,
            "subject_code": "HISTORY",
            "title_en": "AI Draft Chola Administration",
            "title_ta": "சோழர் நிர்வாகம் (AI வரைவு)",
            "source_origin": "ai_generated",
        },
        headers=admin_headers,
    )
    assert res.status_code == 200
    ch = res.json()
    assert ch["verification_status"] == "ai_generated"
    assert ch["status"] == "draft"

    # Must be rejected until explicitly verified
    pub = client.post(f"/api/v1/content/admin/chapters/{ch['id']}/publish", headers=admin_headers)
    assert pub.status_code == 400


def test_bulk_import_never_auto_verifies_ai_questions(client, db_session, admin_headers):
    from app.models.models import Question

    res = client.post(
        "/api/v1/content/admin/import-questions",
        json={
            "mark_verified": True,
            "questions": [
                {
                    "question_text_en": "Editorial question?",
                    "question_text_ta": "ஆசிரியர் கேள்வி?",
                    "option_a_en": "A", "option_a_ta": "அ",
                    "option_b_en": "B", "option_b_ta": "ஆ",
                    "option_c_en": "C", "option_c_ta": "இ",
                    "option_d_en": "D", "option_d_ta": "ஈ",
                    "correct_option": "A",
                    "question_source": "practice",
                },
                {
                    "question_text_en": "AI generated question?",
                    "question_text_ta": "AI கேள்வி?",
                    "option_a_en": "A", "option_a_ta": "அ",
                    "option_b_en": "B", "option_b_ta": "ஆ",
                    "option_c_en": "C", "option_c_ta": "இ",
                    "option_d_en": "D", "option_d_ta": "ஈ",
                    "correct_option": "B",
                    "question_source": "ai_generated",
                },
            ],
        },
        headers=admin_headers,
    )
    assert res.status_code == 200
    ids = res.json()["question_ids"]
    assert len(ids) == 2

    q_editorial = db_session.query(Question).filter(Question.id == ids[0]).first()
    q_ai = db_session.query(Question).filter(Question.id == ids[1]).first()
    assert q_editorial.is_verified is True
    assert q_editorial.verification_status == "verified"
    assert q_ai.is_verified is False
    assert q_ai.verification_status == "ai_generated"
