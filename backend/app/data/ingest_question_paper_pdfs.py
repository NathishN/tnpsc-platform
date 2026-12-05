"""
Idempotent seeder for Official TNPSC Previous Year Question Paper PDFs (Group 1, Group 2/2A, Group 4).
Populates `study_materials` (material_type='question_paper') from `official_question_papers.json`.
"""
import json
import os
from sqlalchemy.orm import Session
from app.models.models import StudyMaterial, Subject


def ingest_official_question_papers(db: Session) -> int:
    manifest_path = os.path.join(os.path.dirname(__file__), "official_question_papers.json")
    if not os.path.exists(manifest_path):
        return 0

    with open(manifest_path, "r", encoding="utf-8") as f:
        papers = json.load(f)

    subjects = {s.code: s.id for s in db.query(Subject).all()}
    existing_by_url = {
        m.file_url: m
        for m in db.query(StudyMaterial)
        .filter(StudyMaterial.file_url.isnot(None))
        .all()
    }

    inserted = 0
    for p in papers:
        file_url = p["fileUrl"]
        title_lower = p["titleEn"].lower()
        if "tamil" in title_lower and "studies" not in title_lower:
            subj_id = subjects.get("TAMIL_LANG")
        else:
            subj_id = subjects.get("GS_HISTORY") or subjects.get("GS_POLITY") or next(iter(subjects.values()), None)

        summary_en = (
            f"Official {p['groupLabelEn']} ({p['year']}) — {p['stage']} Examination Question Paper\n"
            f"• Paper / Booklet Code: {p['paperCode']}\n"
            f"• Medium: {p['medium']}\n"
            f"• Total Pages: {p['pages']} pages ({p['sizeMb']} MB PDF)\n"
            f"• Maximum Marks: {p['maxMarks']} Marks | Duration: {p['durationMinutes']} Minutes"
            + (f" | Total Questions: {p['questionsCount']}" if p.get("questionsCount") else "")
            + f"\n\n{p['descriptionEn']}"
        )
        summary_ta = (
            f"அதிகாரப்பூர்வ {p['groupLabelTa']} ({p['year']}) — {p['stageTa']} வினாத்தாள்\n"
            f"• வினாத்தொகுப்பு குறியீடு: {p['paperCode']}\n"
            f"• பக்கங்கள்: {p['pages']} ({p['sizeMb']} MB PDF)\n"
            f"• மொத்த மதிப்பெண்கள்: {p['maxMarks']} | கால அளவு: {p['durationMinutes']} நிமிடங்கள்"
            + (f" | மொத்த வினாக்கள்: {p['questionsCount']}" if p.get("questionsCount") else "")
            + f"\n\n{p['descriptionTa']}"
        )

        if file_url in existing_by_url:
            mat = existing_by_url[file_url]
            mat.title_en = p["titleEn"]
            mat.title_ta = p["titleTa"]
            mat.description_en = p["descriptionEn"]
            mat.description_ta = p["descriptionTa"]
            mat.material_type = "question_paper"
            mat.content_text_en = summary_en
            mat.content_text_ta = summary_ta
            mat.estimated_read_minutes = p["durationMinutes"]
            mat.is_published = True
        else:
            db.add(
                StudyMaterial(
                    subject_id=subj_id,
                    title_en=p["titleEn"],
                    title_ta=p["titleTa"],
                    description_en=p["descriptionEn"],
                    description_ta=p["descriptionTa"],
                    material_type="question_paper",
                    file_url=file_url,
                    content_text_en=summary_en,
                    content_text_ta=summary_ta,
                    language="both",
                    estimated_read_minutes=p["durationMinutes"],
                    is_published=True,
                )
            )
            inserted += 1

    db.commit()
    return inserted
