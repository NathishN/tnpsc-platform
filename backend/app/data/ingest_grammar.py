"""
Idempotent Database Ingestion Script for TNPSC English Grammar Hub (150 Marks).
Persists all chapter-wise lessons into `grammar_chapters` and all practice MCQs into `questions`
(with question_source='practice_grammar'), and exports a clean JSON mirror for frontend fallback.
"""
import json
import os
import sys
from pathlib import Path

# Allow running directly as a script: python app/data/ingest_grammar.py
BACKEND_DIR = Path(__file__).resolve().parents[2]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from sqlalchemy.orm import Session
from app.core.database import Base, engine, SessionLocal
from app.models.models import Subject, Chapter, GrammarChapter, Question
from app.data.grammar_chapters import ALL_NEW_CHAPTERS


# Metadata stubs for Chapters 01, 02 (Noun), 03 (Pronoun), 05 (Adjective)
# so ALL 9 chapters are aligned sequentially in `grammar_chapters` DB table!
EXISTING_CHAPTER_SUMMARIES = [
    {
        "chapter_code": "ENG-GRAM-001",
        "chapter_number": 1,
        "slug": "intro-grammar",
        "title_en": "Introduction to English Grammar",
        "title_ta": "ஆங்கில இலக்கணம் அறிமுகம்",
        "level": 1,
        "difficulty": "Absolute Beginner",
        "estimated_minutes": 30,
        "summary": "Lesson 1.1 (What is Grammar?) & Lesson 1.2 (What is a Word? & 8 Traditional Parts of Speech).",
        "question_count": 0,
    },
    {
        "chapter_code": "ENG-GRAM-002",
        "chapter_number": 2,
        "slug": "noun",
        "title_en": "Noun",
        "title_ta": "பெயர்ச்சொல்",
        "level": 1,
        "difficulty": "Beginner to Intermediate",
        "estimated_minutes": 45,
        "summary": "5 Types of Nouns (Proper, Common, Collective, Abstract, Material), TNPSC Exam Points, Common Mistakes, 10 MCQs & 10-Word Identification Drill.",
        "question_count": 10,
    },
    {
        "chapter_code": "ENG-GRAM-003",
        "chapter_number": 3,
        "slug": "pronoun",
        "title_en": "Pronoun",
        "title_ta": "பதிலிப்பெயர்",
        "level": 1,
        "difficulty": "Beginner to Advanced",
        "estimated_minutes": 60,
        "summary": "10 Types of Pronouns, 8 Important Rules, 10 Common Errors, Quick Revision, and 40 Practice MCQs.",
        "question_count": 40,
    },
    {
        "chapter_code": "ENG-GRAM-005",
        "chapter_number": 5,
        "slug": "adjective",
        "title_en": "Adjective",
        "title_ta": "பெயரடை",
        "level": 1,
        "difficulty": "Beginner to Advanced",
        "estimated_minutes": 75,
        "summary": "8 Types of Adjectives, Degrees of Comparison, Irregular Forms, Transformations, OSASCOMP Order, 30-Row Degrees Table, and 50 Practice MCQs.",
        "question_count": 50,
    },
]

LEVEL_TO_DIFF = {"Beginner": "easy", "Intermediate": "medium", "Advanced": "hard"}


def ingest_grammar_chapters(db: Session, export_frontend_json: bool = True) -> dict:
    Base.metadata.create_all(bind=engine)

    # 1. Ensure ENGLISH_GRAMMAR Subject exists in `subjects`
    subject = db.query(Subject).filter(Subject.code == "ENGLISH_GRAMMAR").first()
    if not subject:
        subject = Subject(
            code="ENGLISH_GRAMMAR",
            title_en="General English Grammar (150 Marks)",
            title_ta="பொது ஆங்கில இலக்கணம் (150 மதிப்பெண்கள்)",
            category="english_grammar",
            icon="BookOpen",
            order=7,
            description_en="Complete Beginner to Advanced TNPSC Group 2, 2A & Group 4 General English Grammar & Vocabulary Mastery Programme.",
            description_ta="TNPSC குரூப் 2, 2A மற்றும் குரூப் 4 பொது ஆங்கில இலக்கணம் முழுமையான பாடத்திட்டம்.",
        )
        db.add(subject)
        db.flush()

    # 2. Upsert Chapters 01, 02, 03, 05 summary records in `grammar_chapters`
    for stub in EXISTING_CHAPTER_SUMMARIES:
        gc = db.query(GrammarChapter).filter(GrammarChapter.chapter_code == stub["chapter_code"]).first()
        if not gc:
            gc = GrammarChapter(**stub, status="published")
            db.add(gc)
        else:
            for k, v in stub.items():
                setattr(gc, k, v)
            gc.status = "published"

    # 3. Upsert Full Chapters (04, 06, 07, 15, 16) + their 250 MCQs into `grammar_chapters` & `questions`
    total_mcqs_upserted = 0
    frontend_export = {}

    for ch in ALL_NEW_CHAPTERS:
        questions_list = ch["questions"]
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
            "metadata_json": ch["metadata_json"],
            "question_count": len(questions_list),
            "status": "published",
        }
        if not gc:
            gc = GrammarChapter(**fields)
            db.add(gc)
        else:
            for k, v in fields.items():
                setattr(gc, k, v)

        # Ensure matching Chapter row under ENGLISH_GRAMMAR subject
        ch_title_en = f"Chapter {ch['chapter_number']:02d}: {ch['title_en']}"
        ch_row = (
            db.query(Chapter)
            .filter(Chapter.subject_id == subject.id, Chapter.title_en == ch_title_en)
            .first()
        )
        if not ch_row:
            ch_row = Chapter(
                subject_id=subject.id,
                title_en=ch_title_en,
                title_ta=f"அத்தியாயம் {ch['chapter_number']:02d}: {ch['title_ta']}",
                description_en=ch["summary"],
                description_ta=ch["summary"],
                order=ch["chapter_number"],
            )
            db.add(ch_row)
            db.flush()

        # Remove old practice_grammar questions for this chapter slug so re-runs are 100% idempotent
        existing_qs = (
            db.query(Question)
            .filter(Question.question_source == "practice_grammar", Question.chapter_id == ch_row.id)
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
                question_source="practice_grammar",
                verification_status="verified",
                exam_name="TNPSC Group 2 / 2A General English",
                question_type="mcq",
                tags=[
                    "EnglishGrammar",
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

    # 4. Export JSON mirror to frontend for instant zero-latency rendering + offline fallback
    if export_frontend_json:
        frontend_json_path = BACKEND_DIR.parent / "frontend" / "src" / "data" / "grammarDbChapters.json"
        frontend_json_path.parent.mkdir(parents=True, exist_ok=True)
        with open(frontend_json_path, "w", encoding="utf-8") as f:
            json.dump(frontend_export, f, ensure_ascii=False, indent=2)

    total_chapters = db.query(GrammarChapter).count()
    total_db_qs = db.query(Question).filter(Question.question_source == "practice_grammar").count()
    return {
        "grammar_chapters_in_db": total_chapters,
        "grammar_mcqs_in_db": total_db_qs,
        "mcqs_upserted_this_run": total_mcqs_upserted,
    }


if __name__ == "__main__":
    session = SessionLocal()
    try:
        summary = ingest_grammar_chapters(session, export_frontend_json=True)
        print("Grammar DB Ingestion Complete:", json.dumps(summary, indent=2))
    finally:
        session.close()
