"""
Idempotent Database Ingestion Script for TNPSC Tamil Grammar Hub (பொதுத்தமிழ் இலக்கணம்).
Persists all Tamil grammar lessons into `grammar_chapters` (chapter_code='TAM-GRAM-*')
and all practice MCQs into `questions` (question_source='practice_tamil_grammar'),
and exports a clean JSON mirror (`frontend/src/data/tamilGrammarDbChapters.json`) for instant fallback.
"""
import json
import sys
from pathlib import Path

# Allow running directly as a script: python app/data/ingest_tamil_grammar.py
BACKEND_DIR = Path(__file__).resolve().parents[2]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from sqlalchemy.orm import Session
from app.core.database import Base, engine, SessionLocal
from app.models.models import Subject, Chapter, GrammarChapter, Question
from app.data.tamil_grammar_chapters import ALL_TAMIL_GRAMMAR_CHAPTERS

LEVEL_TO_DIFF = {"Beginner": "easy", "Intermediate": "medium", "Advanced": "hard"}


def ingest_tamil_grammar_chapters(db: Session, export_frontend_json: bool = True) -> dict:
    Base.metadata.create_all(bind=engine)

    # 1. Ensure TAMIL_GRAMMAR Subject exists in `subjects`
    subject = db.query(Subject).filter(Subject.code == "TAMIL_GRAMMAR").first()
    if not subject:
        subject = Subject(
            code="TAMIL_GRAMMAR",
            title_en="General Tamil Grammar (பொதுத்தமிழ் இலக்கணம்)",
            title_ta="பொதுத்தமிழ் இலக்கணம் (TNPSC முழுமையான பாடத்திட்டம்)",
            category="tamil_grammar",
            icon="BookOpen",
            order=8,
            description_en="Complete Beginner to TNPSC Exam Level General Tamil Grammar Mastery Programme for Group 4, Group 2 & 2A.",
            description_ta="TNPSC குரூப் 4, குரூப் 2 மற்றும் 2A தேர்வுகளுக்கான அடிப்படை முதல் தேர்வு நிலை வரையிலான தமிழ் இலக்கணப் பாடத்திட்டம்.",
        )
        db.add(subject)
        db.flush()

    total_mcqs_upserted = 0
    frontend_export = {}

    for ch in ALL_TAMIL_GRAMMAR_CHAPTERS:
        questions_list = ch.get("questions", [])
        gc = db.query(GrammarChapter).filter(GrammarChapter.chapter_code == ch["chapter_code"]).first()
        fields = {
            "chapter_code": ch["chapter_code"],
            "chapter_number": ch["chapter_number"],
            "slug": ch["slug"],
            "title_en": ch["title_en"],
            "title_ta": ch["title_ta"],
            "level": ch["level"],
            "difficulty": ch["difficulty"],
            "estimated_minutes": ch["estimated_minutes"],
            "summary": ch["summary"],
            "official_links_json": ch["official_links_json"],
            "learning_objectives_json": ch["learning_objectives_json"],
            "lessons_json": ch["lessons_json"],
            "quick_revision_json": ch["quick_revision_json"],
            "common_errors_json": ch["common_errors_json"],
            "checklist_json": ch["checklist_json"],
            "extra_resources_json": ch["extra_resources_json"],
            "metadata_json": ch.get("metadata_json", {}),
            "question_count": len(questions_list),
            "status": "published",
        }
        if not gc:
            gc = GrammarChapter(**fields)
            db.add(gc)
        else:
            for k, v in fields.items():
                setattr(gc, k, v)

        # Ensure matching Chapter row under TAMIL_GRAMMAR subject
        ch_title_ta = f"பாடம் {ch['chapter_number']:02d}: {ch['title_ta']}"
        ch_title_en = f"Lesson {ch['chapter_number']:02d}: {ch['title_en']}"
        ch_row = (
            db.query(Chapter)
            .filter(Chapter.subject_id == subject.id, Chapter.title_en == ch_title_en)
            .first()
        )
        if not ch_row:
            ch_row = Chapter(
                subject_id=subject.id,
                title_en=ch_title_en,
                title_ta=ch_title_ta,
                description_en=ch["summary"],
                description_ta=ch["summary"],
                order=ch["chapter_number"],
            )
            db.add(ch_row)
            db.flush()

        # Idempotent question replacement for this chapter
        existing_qs = (
            db.query(Question)
            .filter(
                Question.question_source == "practice_tamil_grammar",
                Question.chapter_id == ch_row.id,
            )
            .all()
        )
        for old_q in existing_qs:
            db.delete(old_q)
        db.flush()

        exported_qs = []
        for qno, level_label, q_text, opts, ans, exp in questions_list:
            q_obj = Question(
                subject_id=subject.id,
                chapter_id=ch_row.id,
                question_text_en=q_text,
                question_text_ta=q_text,
                option_a_en=opts[0],
                option_a_ta=opts[0],
                option_b_en=opts[1],
                option_b_ta=opts[1],
                option_c_en=opts[2],
                option_c_ta=opts[2],
                option_d_en=opts[3],
                option_d_ta=opts[3],
                correct_option=ans,
                explanation_en=exp,
                explanation_ta=exp,
                difficulty=LEVEL_TO_DIFF.get(level_label, "medium"),
                question_source="practice_tamil_grammar",
                verification_status="verified",
                exam_name="TNPSC Group 4 / Group 2 & 2A General Tamil",
                question_type="mcq",
                tags=[
                    "TamilGrammar",
                    f"slug:{ch['slug']}",
                    f"code:{ch['chapter_code']}",
                    f"chapter:{ch['chapter_number']:02d}",
                    f"level:{level_label}",
                    f"qno:{qno}",
                ],
                is_verified=True,
            )
            db.add(q_obj)
            total_mcqs_upserted += 1
            exported_qs.append({
                "id": qno,
                "level": level_label,
                "question": q_text,
                "options": [
                    {"key": "A", "text": opts[0]},
                    {"key": "B", "text": opts[1]},
                    {"key": "C", "text": opts[2]},
                    {"key": "D", "text": opts[3]},
                ],
                "correctAnswer": ans,
                "explanation": exp,
            })

        frontend_export[ch["slug"]] = {
            **fields,
            "questions": exported_qs,
        }

    db.commit()

    # Export JSON mirror to frontend for instant zero-latency rendering + offline fallback
    if export_frontend_json:
        frontend_json_path = BACKEND_DIR.parent / "frontend" / "src" / "data" / "tamilGrammarDbChapters.json"
        frontend_json_path.parent.mkdir(parents=True, exist_ok=True)
        with open(frontend_json_path, "w", encoding="utf-8") as f:
            json.dump(frontend_export, f, ensure_ascii=False, indent=2)

    total_chapters = (
        db.query(GrammarChapter)
        .filter(GrammarChapter.chapter_code.like("TAM-GRAM-%"))
        .count()
    )
    total_db_qs = (
        db.query(Question)
        .filter(Question.question_source == "practice_tamil_grammar")
        .count()
    )
    return {
        "tamil_grammar_chapters_in_db": total_chapters,
        "tamil_grammar_mcqs_in_db": total_db_qs,
        "mcqs_upserted_this_run": total_mcqs_upserted,
    }


if __name__ == "__main__":
    session = SessionLocal()
    try:
        summary = ingest_tamil_grammar_chapters(session, export_frontend_json=True)
        print("Tamil Grammar DB Ingestion Complete:", json.dumps(summary, indent=2))
    finally:
        session.close()
