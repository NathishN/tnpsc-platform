import datetime
from sqlalchemy.orm import Session
from app.core.security import get_password_hash
from app.models.models import (
    User, UserProfile, Examination, ExaminationPattern, SyllabusVersion,
    SyllabusUnit, Subject, Chapter, Topic, StudyMaterial, Question,
    MockTest, MockTestQuestion, CurrentAffairs, TestAttempt, StudentResponse,
    Achievement, HistoricalEvent, AptitudeFormula, GrammarChapter, ThirukkuralCouplet
)


def ensure_extended_datasets(db: Session):
    """Idempotently populate extended datasets (Chronology, PYQs, Aptitude, Grammar, Thirukkural, Group 1/2)."""
    if db.query(GrammarChapter).filter(~GrammarChapter.chapter_code.like("TAM-GRAM-%")).count() == 0:
        try:
            from app.data.ingest_grammar import ingest_grammar_chapters
            ingest_grammar_chapters(db, export_frontend_json=False)
        except Exception as e:
            print(f"Grammar auto-seed note: {e}")

    if db.query(GrammarChapter).filter(GrammarChapter.chapter_code.like("TAM-GRAM-%")).count() == 0:
        try:
            from app.data.ingest_tamil_grammar import ingest_tamil_grammar_chapters
            ingest_tamil_grammar_chapters(db, export_frontend_json=False)
        except Exception as e:
            print(f"Tamil grammar auto-seed note: {e}")

    if db.query(ThirukkuralCouplet).count() == 0:
        try:
            from app.data.ingest_thirukkural import ingest_thirukkural
            ingest_thirukkural()
        except Exception as e:
            print(f"Thirukkural auto-seed note: {e}")

    if db.query(HistoricalEvent).count() == 0:
        try:
            from app.data.ingest_historical_years import run_ingestion as ingest_chronology
            ingest_chronology()
        except Exception as e:
            print(f"Chronology auto-seed note: {e}")

    if db.query(AptitudeFormula).count() == 0:
        try:
            from app.data.ingest_aptitude_questions import run_ingestion as ingest_aptitude
            ingest_aptitude()
        except Exception as e:
            print(f"Aptitude auto-seed note: {e}")

    if db.query(Question).filter(Question.question_source == "official_pyq").count() < 20:
        try:
            from app.data.ingest_uploaded_pyqs import ingest_pyq_data
            ingest_pyq_data()
        except Exception as e:
            print(f"PYQ auto-seed note: {e}")

    if not db.query(Examination).filter(Examination.code == "GROUP_1").first():
        try:
            from app.data.ingest_group1 import main as ingest_group1
            ingest_group1()
        except Exception as e:
            print(f"Group 1 auto-seed note: {e}")

    if not db.query(Examination).filter(Examination.code == "GROUP_2").first():
        try:
            from app.data.ingest_group2 import run as ingest_group2
            ingest_group2()
        except Exception as e:
            print(f"Group 2 auto-seed note: {e}")

    if db.query(StudyMaterial).filter(StudyMaterial.material_type == "question_paper").count() < 46:
        try:
            from app.data.ingest_question_paper_pdfs import ingest_official_question_papers
            count = ingest_official_question_papers(db)
            print(f"Seeded {count} official TNPSC question paper PDFs into StudyMaterials.")
        except Exception as e:
            print(f"Official question paper PDF seed note: {e}")

    if db.query(StudyMaterial).filter(StudyMaterial.material_type == "video").count() < 3:
        try:
            video_channels = [
                (
                    "Online TNPSC Coaching – Samacheer 6th–12th Playlists (@onlinetnpsccoaching)",
                    "ஆன்லைன் டிஎன்பிஎஸ்சி கோச்சிங் – சமச்சீர் 6–12 வீடியோ தொகுப்புகள் (@onlinetnpsccoaching)",
                    "Structured Samacheer Kalvi 6th–12th playlists covering Polity, Economy, Geography, INM, Unit 8 & 9, and Group 1/2/2A/4 study plans.",
                    "6–12 சமச்சீர் கல்வி அரசியலமைப்பு, பொருளாதாரம், புவியியல், யூனிட் 8 & 9 மற்றும் தேர்வு வழிகாட்டி வீடியோ தொகுப்புகள்.",
                    "https://www.youtube.com/@onlinetnpsccoaching/playlists",
                ),
                (
                    "GK SHANKAR Sir – One-Shot Revisions & PYQ Playlists (@GKSHANKARSIR)",
                    "ஜி.கே. சங்கர் சார் – One-Shot திருப்புதல் & PYQ வீடியோ தொகுப்புகள் (@GKSHANKARSIR)",
                    "6th–12th Samacheer One-Shot revisions, 50-hour live marathons, Group 4 & Group 1/2 PYQ discussions, General Tamil, General English & Maths shortcuts.",
                    "6–12 சமச்சீர் One-Shot திருப்புதல் வகுப்புகள், நேரலை மாரத்தான், முந்தைய வினாத்தாள் ஆய்வு மற்றும் கணிதக் குறுக்குவழிகள்.",
                    "https://www.youtube.com/@GKSHANKARSIR/playlists",
                ),
                (
                    "Gurunath IAS Academy – Full-Subject Marathon Lectures (@gurunathiasacademy6153)",
                    "குருநாத் ஐஏஎஸ் அகாடமி – முழுப் பாட மாரத்தான் வகுப்புகள் (@gurunathiasacademy6153)",
                    "Comprehensive marathon classes and revision playlists for INM, Polity, Geography, Economy, General Tamil, and Aptitude shortcuts.",
                    "இந்திய தேசிய இயக்கம், அரசியலமைப்பு, புவியியல், பொருளாதாரம், பொதுத்தமிழ் மற்றும் கணித மாரத்தான் வகுப்புகள்.",
                    "https://www.youtube.com/@gurunathiasacademy6153/playlists",
                ),
            ]
            existing_urls = {
                m.file_url
                for m in db.query(StudyMaterial).filter(StudyMaterial.material_type == "video").all()
            }
            for t_en, t_ta, d_en, d_ta, url in video_channels:
                if url not in existing_urls:
                    db.add(
                        StudyMaterial(
                            title_en=t_en,
                            title_ta=t_ta,
                            description_en=d_en,
                            description_ta=d_ta,
                            material_type="video",
                            file_url=url,
                            content_text_en=f"{d_en}\n\nWatch Playlists: {url}",
                            content_text_ta=f"{d_ta}\n\nவீடியோ தொகுப்புகள்: {url}",
                            language="both",
                            estimated_read_minutes=60,
                            is_published=True,
                        )
                    )
            db.commit()
        except Exception as e:
            print(f"Video playlist seed note: {e}")


def seed_database(db: Session):
    # Check if already seeded
    existing_user = db.query(User).filter(User.email == "aspirant@tnpscacademy.in").first()
    if existing_user and db.query(Examination).count() > 0:
        ensure_extended_datasets(db)
        return

    print("Seeding TNPSC Academy production database with authentic curriculum...")

    # ==========================================================================
    # 1. USERS & PROFILES
    # ==========================================================================
    admin_user = db.query(User).filter(User.email == "admin@tnpscacademy.in").first()
    if not admin_user:
        admin_user = User(
            full_name="TNPSC Academy Admin",
            email="admin@tnpscacademy.in",
            mobile="9876543210",
            hashed_password=get_password_hash("Admin@123"),
            role="admin",
            preferred_language="ta",
            preparation_level="advanced",
            is_active=True
        )
        db.add(admin_user)

    student_user = db.query(User).filter(User.email == "aspirant@tnpscacademy.in").first()
    if not student_user:
        student_user = User(
            full_name="Karthik Rajendran",
            email="aspirant@tnpscacademy.in",
            mobile="9840123456",
            hashed_password=get_password_hash("Student@123"),
            role="student",
            preferred_language="ta",
            preparation_level="intermediate",
            is_active=True
        )
        db.add(student_user)
        db.flush()

        student_profile = UserProfile(
            user_id=student_user.id,
            target_exam="TNPSC Group 4 / VAO",
            target_date="2027-02-15",
            daily_study_hours=5.0,
            strong_subjects=["General Tamil (பொதுத்தமிழ்)", "Indian History"],
            weak_subjects=["Indian Polity (அரசியலமைப்பு)", "Time & Work (கணிதம்)"],
            study_streak_days=5,
            xp_points=450,
            level=2
        )
        db.add(student_profile)

    # ==========================================================================
    # 2. OFFICIAL EXAMINATIONS & EXAMINATION PATTERNS
    # ==========================================================================
    exam_g4 = db.query(Examination).filter(Examination.code == "GROUP_4").first()
    if not exam_g4:
        exam_g4 = Examination(
            code="GROUP_4",
            syllabus_code="496",
            title_en="TNPSC Combined Civil Services Examination IV (Group 4 & VAO)",
            title_ta="டிஎன்பிஎஸ்சி ஒருங்கிணைந்த குடிமைப் பணிகள் தேர்வு IV (குரூப் 4 & கிராம நிர்வாக அலுவலர்)",
            standard="SSLC (10th Standard)",
            description_en="Official Tamil Nadu Public Service Commission Group 4 Examination for VAO, Junior Assistant, Typist, and Steno-Typist posts.",
            description_ta="கிராம நிர்வாக அலுவலர் (VAO), இளநிலை உதவியாளர், தட்டச்சர் மற்றும் சுருக்கெழுத்து தட்டச்சர் பணிகளுக்கான அதிகாரப்பூர்வ தேர்வு.",
            is_active=True
        )
        db.add(exam_g4)
        db.flush()

        # Official Pattern: Part A (100 Qs / 150 Marks), Part B (75 GS + 25 Aptitude / 150 Marks), Total 200 Qs, 300 Marks, 180 Mins
        pattern_g4 = ExaminationPattern(
            examination_id=exam_g4.id,
            pattern_name="TNPSC Group 4 Official OMR Pattern",
            total_questions=200,
            total_marks=300.0,
            duration_minutes=180,
            marks_per_question=1.5,
            negative_marking=0.0,  # Official TNPSC rule: Zero negative marking
            min_qualifying_marks=90.0,
            part_a_qualifying_marks=60.0,  # Mandatory minimum 40% (60/150 marks) in General Tamil
            has_option_e=True,
            is_default=True
        )
        db.add(pattern_g4)

        # Official Syllabus Version
        syl_version = SyllabusVersion(
            examination_id=exam_g4.id,
            version_code="v2024.1",
            publication_date="2024-01-30",
            effective_date="2024-01-30",
            official_source_url="https://www.tnpsc.gov.in/english/syllabus.html",
            is_current=True
        )
        db.add(syl_version)
        db.flush()

        # Official 10 Syllabus Units
        official_units = [
            (1, "UNIT_1_SCIENCE", "General Science", "பொது அறிவியல்", "Physics, Chemistry, Botany, Zoology with Samacheer Kalvi foundation (Class 6-10)."),
            (2, "UNIT_2_CURRENT_EVENTS", "Current Events", "நடப்பு நிகழ்வுகள்", "History, Political Science, Geography, Economics & Science awards and developments in TN & India."),
            (3, "UNIT_3_GEOGRAPHY", "Geography of India & Tamil Nadu", "இந்தியா மற்றும் தமிழகத்தின் புவியியல்", "Earth and Universe, Solar system, Monsoon, rainfall, weather, water resources, minerals."),
            (4, "UNIT_4_HISTORY", "History and Culture of India", "இந்தியாவின் வரலாறு மற்றும் பண்பாடு", "Indus Valley Civilization, Guptas, Delhi Sultans, Mughals, Marathas, South Indian Kingdoms."),
            (5, "UNIT_5_POLITY", "Indian Polity & Constitution", "இந்திய ஆட்சியியல் மற்றும் அரசியலமைப்பு", "Constitution of India, Preamble, Fundamental Rights, Duties, DPSP, Parliament, Judiciary, Anti-corruption."),
            (6, "UNIT_6_ECONOMY", "Indian Economy", "இந்தியப் பொருளாதாரம்", "Nature of Indian Economy, Five Year Plans, NITI Aayog, Planning Commission, RBI, Finance Commission."),
            (7, "UNIT_7_INM", "Indian National Movement", "இந்திய தேசிய இயக்கம்", "National Renaissance, Early uprising against British rule, Indian National Congress, Leaders."),
            (8, "UNIT_8_TN_HERITAGE", "History, Culture, Heritage & Socio-Political Movements in TN", "தமிழ்நாட்டின் வரலாறு, மரபு, பண்பாடு மற்றும் சமூக-அரசியல் இயக்கங்கள்", "Thirukkural, Tamil Literature history, Freedom struggle in TN, Justice Party, Self Respect Movement."),
            (9, "UNIT_9_TN_ADMIN", "Development Administration in Tamil Nadu", "தமிழகத்தில் வளர்ச்சி நிர்வாகம்", "Human Development Indicators, Social Justice, Economic Growth, Welfare schemes, E-governance."),
            (10, "UNIT_10_APTITUDE", "Aptitude and Mental Ability", "திறனறிவும் மனக்கணக்கு நுண்ணறிவும்", "Simplification, Percentage, HCF & LCM, Ratio & Proportion, Simple & Compound Interest, Time & Work.")
        ]
        for num, ucode, ten, tta, desc in official_units:
            db.add(SyllabusUnit(
                syllabus_version_id=syl_version.id,
                unit_number=num,
                unit_code=ucode,
                title_en=ten,
                title_ta=tta,
                description_en=desc,
                allocated_questions=20 if num == 10 else 10,
                order=num,
                is_active=True
            ))

    # Also add Group 2 & Group 1 references
    if not db.query(Examination).filter(Examination.code == "GROUP_2").first():
        db.add(Examination(
            code="GROUP_2",
            syllabus_code="497",
            title_en="TNPSC Combined Civil Services Examination II (Group 2 & 2A)",
            title_ta="டிஎன்பிஎஸ்சி ஒருங்கிணைந்த குடிமைப் பணிகள் தேர்வு II (குரூப் 2 & 2A)",
            standard="Degree Standard",
            description_en="Executive and Non-Executive posts across Tamil Nadu government departments.",
            is_active=True
        ))

    # ==========================================================================
    # 3. SUBJECTS, CHAPTERS & TOPICS
    # ==========================================================================
    subjects_data = [
        {
            "code": "TAMIL_LANG",
            "title_en": "Tamil Eligibility & Scoring Test (Part A)",
            "title_ta": "கட்டாயத் தமிழ் மொழித் தகுதி மற்றும் மதிப்பீட்டுத் தேர்வு (பகுதி அ)",
            "category": "tamil_eligibility",
            "icon": "BookOpen",
            "order": 1,
            "description_en": "100 Questions covering Tamil Grammar, Literature and Tamil Scholars (150 Marks).",
            "description_ta": "பகுதி அ: இலக்கணம், பகுதி ஆ: இலக்கியம், பகுதி இ: தமிழ் அறிஞர்களும் தமிழ்த் தொண்டும் (100 வினாக்கள், 150 மதிப்பெண்கள்)."
        },
        {
            "code": "GS_POLITY",
            "title_en": "Indian Polity & Constitution",
            "title_ta": "இந்திய ஆட்சியியல் மற்றும் அரசியலமைப்பு",
            "category": "general_studies",
            "icon": "Scale",
            "order": 2,
            "description_en": "Constitution of India, Preamble, Fundamental Rights, Parliament, Judiciary & Anti-corruption.",
            "description_ta": "இந்திய அரசியலமைப்பின் முகவுரை, அடிப்படை உரிமைகள், நாடாளுமன்றம், நீதித்துறை, தேர்தல், லோக்பால்."
        },
        {
            "code": "GS_HISTORY",
            "title_en": "History and Culture of India & TN",
            "title_ta": "இந்திய மற்றும் தமிழக வரலாறு & பண்பாடு",
            "category": "general_studies",
            "icon": "Landmark",
            "order": 3,
            "description_en": "Indus Valley Civilization, Guptas, Delhi Sultans, Mughals, Marathas, South Indian History.",
            "description_ta": "சிந்துவெளி நாகரிகம், மௌரியர்கள், குப்தர்கள், சோழர், பாண்டியர் மற்றும் விஜயநகர பேரரசு."
        },
        {
            "code": "GS_TN_ADMIN",
            "title_en": "Development Administration in Tamil Nadu",
            "title_ta": "தமிழ்நாட்டில் வளர்ச்சி நிர்வாகம்",
            "category": "general_studies",
            "icon": "ShieldCheck",
            "order": 4,
            "description_en": "Human Development Indicators, Social Justice, Welfare schemes of Tamil Nadu government.",
            "description_ta": "சமூக நீதி, சுயமரியாதை இயக்கம், தமிழ்நாட்டின் நலத்திட்டங்கள் மற்றும் மின்னாளுமை."
        },
        {
            "code": "GS_SCIENCE",
            "title_en": "General Science",
            "title_ta": "பொது அறிவியல்",
            "category": "general_studies",
            "icon": "Sparkles",
            "order": 5,
            "description_en": "Scientific Knowledge and Temperament, Nature of Universe, Mechanics, Heat, Light, Sound, Electricity.",
            "description_ta": "அறிவியல் அறிவு, பேரண்டத்தின் இயல்பு, இயக்கவியல், வெப்பம், ஒளி, ஒலி, மின்சாரம், அன்றாட வாழ்வில் அறிவியல்."
        },
        {
            "code": "APTITUDE",
            "title_en": "Aptitude and Mental Ability",
            "title_ta": "திறனறிவும் மனக்கணக்கு நுண்ணறிவும்",
            "category": "aptitude",
            "icon": "Binary",
            "order": 6,
            "description_en": "Simplification, Percentage, HCF & LCM, Ratio & Proportion, Simple & Compound Interest, Time & Work.",
            "description_ta": "சுருக்குதல், விழுக்காடு, மீ.பொ.வ & மீ.பொ.ம, விகிதம் மற்றும் விகிதாசாரம், தனிவட்டி & கூட்டுவட்டி, காலமும் வேலையும்."
        }
    ]

    saved_subjects = {}
    for s_data in subjects_data:
        sub = db.query(Subject).filter(Subject.code == s_data["code"]).first()
        if not sub:
            sub = Subject(**s_data)
            db.add(sub)
            db.flush()
        saved_subjects[s_data["code"]] = sub

    # Chapters & Topics
    chapters_data = [
        # 1. Tamil
        {
            "subject": "TAMIL_LANG",
            "title_en": "Tamil Grammar (பகுதி அ - இலக்கணம்)",
            "title_ta": "பொதுத்தமிழ் இலக்கணம் (பகுதி அ)",
            "description_en": "Matching words, Synonyms, Antonyms, Sandhi rules, Root verbs (வேர்ச்சொல்), Sentence types.",
            "description_ta": "பொருத்துதல், புகழ் பெற்ற நூல் நூலாசிரியர், வேர்ச்சொல், சந்திப்பிழை நீக்குதல், வழுவுச்சொல்.",
            "important_points": [
                "வேர்ச்சொல்லைக் கொண்டு வினைமுற்று, வினையெச்சம், பெயரெச்சம், தொழிற்பெயர் உருவாக்குதல் அடிக்கடி கேட்கப்படுகிறது.",
                "அகரவரிசைப்படி சொற்களைச் சீர்செய்தல் வினாக்களுக்கு அகரவரிசை விதிகளைத் துல்லியமாக அறிதல் நன்று."
            ],
            "samacheer_book_ref": "Samacheer Kalvi 6th to 10th Standard Tamil",
            "order": 1,
            "topics": [
                ("வேர்ச்சொல் அறிதல் மற்றும் வினைமுற்று உருவாக்குதல்", "Root verb extraction & verb formation"),
                ("அகரவரிசைப்படி சொற்களைச் சீர்செய்தல்", "Alphabetical arrangement of Tamil vocabulary"),
                ("பொருத்தமான பொருளைத் தேர்வு செய்தல்", "Synonyms & Semantic context matching")
            ]
        },
        {
            "subject": "TAMIL_LANG",
            "title_en": "Tamil Literature (பகுதி ஆ - இலக்கியம்)",
            "title_ta": "தமிழ் இலக்கியம் (பகுதி ஆ)",
            "description_en": "Thirukkural, Pathinenkeelkanakku, Silappathikaram, Manimegalai, Ettuthokai, Pathupattu.",
            "description_ta": "திருக்குறள் தொடர்பான செய்திகள், பதினெண்கீழ்க்கணக்கு நூல்கள், சிலப்பதிகாரம் - மணிமேகலை.",
            "important_points": [
                "திருக்குறள்: 25 அதிகாரங்கள் பாடத்திட்டத்தில் நேரடியாகக் குறிப்பிடப்பட்டுள்ளன.",
                "ஐம்பெருங்காப்பியங்கள், பக்தி இலக்கியம், சிற்றிலக்கியங்கள் குறித்த வினாக்கள் முதன்மையானவை."
            ],
            "samacheer_book_ref": "Samacheer Kalvi 6th to 10th Standard Tamil Literature",
            "order": 2,
            "topics": [
                ("திருக்குறள் முக்கிய அதிகாரங்கள் & மேற்கோள்கள்", "Thirukkural chapters and key quotes"),
                ("பதினெண்கீழ்க்கணக்கு நூல்கள் & ஆசிரியர்கள்", "Eighteen Lesser Texts and Authors")
            ]
        },
        {
            "subject": "TAMIL_LANG",
            "title_en": "Tamil Scholars & Services (பகுதி இ - தமிழ் அறிஞர்கள்)",
            "title_ta": "தமிழ் அறிஞர்களும் தமிழ்த் தொண்டும் (பகுதி இ)",
            "description_en": "Bharathiyar, Bharathidasan, Namakkal Kavignar, Kavimani, Periyar, Anna, Devaneeya Pavanar.",
            "description_ta": "பாரதியார், பாரதிதாசன், நாமக்கல் கவிஞர், தந்தை பெரியார், பேரறிஞர் அண்ணா, தேவநேயப் பாவாணர்.",
            "important_points": [
                "பாரதியார் மற்றும் பாரதிதாசன் இயற்றிய நூல்கள், சிறப்புப் பெயர்கள் மற்றும் மேற்கோள்கள்.",
                "ஜி.யு. போப், வீரமாமுனிவர் ஆகியோரின் தமிழ்த் தொண்டு."
            ],
            "samacheer_book_ref": "Samacheer Kalvi 6th to 10th Standard Tamil - Part C",
            "order": 3,
            "topics": [
                ("மகாகவி பாரதியார் & புரட்சிக் கவிஞர் பாரதிதாசன்", "Bharathiyar and Bharathidasan works"),
                ("மேலைநாட்டு அறிஞர்களின் தமிழ்த் தொண்டு (G.U. Pope, வீரமாமுனிவர்)", "Western scholars' contributions to Tamil")
            ]
        },
        # 2. Polity
        {
            "subject": "GS_POLITY",
            "title_en": "Preamble & Fundamental Rights",
            "title_ta": "முகவுரை மற்றும் அடிப்படை உரிமைகள்",
            "description_en": "Preamble, Citizenship, Fundamental Rights (Articles 12-35), Writs (Article 32 & 226).",
            "description_ta": "இந்திய அரசியலமைப்பின் முகவுரை, குடியுரிமை, அடிப்படை உரிமைகள் (சரத்து 12-35), நீதிப்பேராணைகள்.",
            "important_points": [
                "முகவுரை: 42-வது சட்டத்திருத்தம் (1976) மூலம் சேர்க்கப்பட்ட சொற்கள்: Socialist, Secular, Integrity.",
                "சரத்து 32: அரசியலமைப்பின் இதயம் மற்றும் ஆன்மா (டாக்டர் பி.ஆர். அம்பேத்கர்)."
            ],
            "samacheer_book_ref": "Samacheer Kalvi 10th Standard Social Science - Civics Unit 1",
            "order": 1,
            "topics": [
                ("முகவுரையின் சிறப்புகள் மற்றும் 42-வது திருத்தம்", "Preamble key features & 42nd Amendment"),
                ("அடிப்படை உரிமைகள் (Articles 14-32)", "Fundamental Rights classification")
            ]
        },
        {
            "subject": "GS_POLITY",
            "title_en": "Directive Principles & Fundamental Duties",
            "title_ta": "அரசு வழிகாட்டு நெறிமுறைகள் மற்றும் அடிப்படைக் கடமைகள்",
            "description_en": "DPSP (Part IV, Articles 36-51), Fundamental Duties (Part IVA, Article 51A).",
            "description_ta": "அரசு நெறிமுறைக் கோட்பாடுகள் (பகுதி 4), அடிப்படைக் கடமைகள் (பகுதி 4A - 11 கடமைகள்).",
            "important_points": [
                "DPSP அயர்லாந்து அரசியலமைப்பிலிருந்து பெறப்பட்டது.",
                "அடிப்படைக் கடமைகள் ஸ்வரன் சிங் கமிட்டி பரிந்துரையின்படி சேர்க்கப்பட்டன."
            ],
            "samacheer_book_ref": "Samacheer Kalvi 10th Standard Social Science - Civics Unit 1",
            "order": 2,
            "topics": [
                ("அரசு வழிகாட்டு நெறிமுறைகள் (DPSP)", "Directive Principles of State Policy"),
                ("அடிப்படை கடமைகள் (Article 51A)", "Fundamental Duties & Swaran Singh Committee")
            ]
        },
        # 3. Aptitude
        {
            "subject": "APTITUDE",
            "title_en": "Simplification & Percentage",
            "title_ta": "சுருக்குதல் மற்றும் விழுக்காடு",
            "description_en": "BODMAS, Fractions, Decimals, Percentage calculations, Square and Cube roots.",
            "description_ta": "BODMAS முறை, பின்னங்கள், சதவீத கணக்கீடுகள், வர்க்கமூலம் மற்றும் கனமூலம்.",
            "important_points": [
                "BODMAS விதியை வரிசைப்படி செயல்படுத்துதல் அவசியம்.",
                "சதவீத அதிகரிப்பு மற்றும் குறைவு சூத்திரங்கள்."
            ],
            "samacheer_book_ref": "Samacheer Kalvi 7th and 8th Standard Mathematics",
            "order": 1,
            "topics": [
                ("BODMAS சுருக்குதல் விதிகள்", "BODMAS calculation techniques"),
                ("விழுக்காடு அடிப்படை கணக்கீடுகள்", "Percentage and increase/decrease problems")
            ]
        },
        {
            "subject": "APTITUDE",
            "title_en": "Time and Work",
            "title_ta": "காலமும் வேலையும்",
            "description_en": "Unitary method, Efficiency, Pipes and Cisterns, Work with multiple people.",
            "description_ta": "ஒரு நாள் வேலை கணக்கீடு, திறன் அடிப்படையிலான வேலை, குழாய்கள் மற்றும் தொட்டி.",
            "important_points": [
                "A ஒரு வேலையை x நாட்களிலும், B y நாட்களிலும் முடித்தால் இருவரும் சேர்ந்து: (xy) / (x + y) நாட்கள்.",
                "திறன் (Efficiency) = 1 / நேரம்."
            ],
            "samacheer_book_ref": "Samacheer Kalvi 8th Standard Mathematics",
            "order": 2,
            "topics": [
                ("ஒரு நாள் வேலை & கூட்டு வேலை சூத்திரங்கள்", "Combined work formulas"),
                ("குழாய் மற்றும் தொட்டி கணக்குகள்", "Pipes and cistern shortcuts")
            ]
        }
    ]

    saved_chapters = {}
    for c_data in chapters_data:
        sub_code = c_data["subject"]
        sub = saved_subjects.get(sub_code)
        if not sub:
            continue
        chap = db.query(Chapter).filter(Chapter.subject_id == sub.id, Chapter.title_en == c_data["title_en"]).first()
        if not chap:
            chap = Chapter(
                subject_id=sub.id,
                title_en=c_data["title_en"],
                title_ta=c_data["title_ta"],
                description_en=c_data["description_en"],
                description_ta=c_data["description_ta"],
                important_points=c_data["important_points"],
                samacheer_book_ref=c_data["samacheer_book_ref"],
                order=c_data["order"],
                is_active=True
            )
            db.add(chap)
            db.flush()

            for t_idx, (tta, ten) in enumerate(c_data.get("topics", [])):
                db.add(Topic(
                    chapter_id=chap.id,
                    title_en=ten,
                    title_ta=tta,
                    order=t_idx + 1,
                    is_active=True
                ))

        saved_chapters[c_data["title_en"]] = chap

    # ==========================================================================
    # 4. GAMIFICATION ACHIEVEMENTS
    # ==========================================================================
    achievements_data = [
        ("FIRST_QUIZ", "First Quiz Completed", "முதல் வினாடி-வினா நிறைவு", "Completed your very first practice quiz on TNPSC Academy.", "முதல் மாதிரி வினாடி-வினாவை வெற்றிகரமாக முடித்தார்.", "Target", "practice", 50),
        ("STREAK_7", "7-Day Study Streak", "7 நாட்கள் தொடர் கற்றல்", "Maintained an unbroken study streak for 7 consecutive days.", "தொடர்ந்து 7 நாட்கள் விடாமுயற்சியுடன் படித்தார்.", "Flame", "streak", 150),
        ("TAMIL_MASTER", "Tamil Master (தமிழ் மேதை)", "தமிழ் மேதை", "Achieved 95%+ accuracy across 50 General Tamil questions.", "பொதுத்தமிழில் 95%+ துல்லியம் பெற்று சாதனை படைத்தார்.", "BookOpen", "subject", 200),
        ("POLITY_EXPERT", "Polity Prodigy", "அரசியலமைப்பு விற்பன்னர்", "Completed Indian Constitution core chapters and tests.", "இந்திய அரசியலமைப்பு பிரிவுகளில் உயர் தேர்ச்சி பெற்றார்.", "Scale", "subject", 200),
        ("CBT_CHAMPION", "Full CBT Champion", "முழு மாதிரித் தேர்வு சாதனையாளர்", "Completed a full 200-question 3-hour mock CBT examination.", "முழுமையான 200 வினாக்கள் கொண்ட 3 மணி நேர மாதிரித் தேர்வை முடித்தார்.", "Award", "mock", 300),
        ("ACCURACY_PRO", "Accuracy Pro (90%+)", "துல்லிய விற்பன்னர்", "Scored 90%+ in a timed practice test.", "நேரக் கட்டுப்பாட்டுத் தேர்வில் 90% க்கும் மேல் மதிப்பெண் பெற்றார்.", "Sparkles", "performance", 100)
    ]
    for code, ten, tta, den, dta, icon, cat, xp in achievements_data:
        if not db.query(Achievement).filter(Achievement.code == code).first():
            db.add(Achievement(
                code=code,
                title_en=ten,
                title_ta=tta,
                description_en=den,
                description_ta=dta,
                badge_icon=icon,
                category=cat,
                xp_reward=xp
            ))

    # ==========================================================================
    # 5. INGEST RICH AUTHENTIC PYQS WITH OPTION E
    # ==========================================================================
    try:
        from app.data.ingest_uploaded_pyqs import ingest_pyq_data
        ingest_pyq_data()
    except Exception as e:
        print(f"PYQ Ingest Note: {e}")

    # ==========================================================================
    # 6. MOCK TESTS
    # ==========================================================================
    mock1 = db.query(MockTest).filter(MockTest.title_en == "TNPSC Group 4 Full Mock Test - 01 (Official 2024 Pattern)").first()
    if not mock1:
        mock1 = MockTest(
            title_en="TNPSC Group 4 Full Mock Test - 01 (Official 2024 Pattern)",
            title_ta="TNPSC குரூப் 4 முழு மாதிரித் தேர்வு - 01 (அசல் தேர்வு வடிவம்)",
            description_en="Official simulation containing Part A: General Tamil (100 Qs / 150 Marks) and Part B: General Studies & Aptitude (100 Qs / 150 Marks). 180 Minutes, 300 Marks.",
            description_ta="அசல் தேர்வு முறைப்படி பகுதி அ: பொதுத்தமிழ் (100 வினாக்கள்) மற்றும் பகுதி ஆ: பொது அறிவு & திறனறிவு (100 வினாக்கள்). 3 மணி நேரம், 300 மதிப்பெண்கள்.",
            exam_type="TNPSC Group 4 Full Mock",
            duration_minutes=180,
            total_questions=200,
            total_marks=300.0,
            pass_marks=90.0,
            negative_marking=0.0,
            marks_per_question=1.5,
            is_free=True,
            is_published=True
        )
        db.add(mock1)
        db.flush()

        # Attach seeded questions to mock test
        all_qs = db.query(Question).filter(Question.is_verified == True).all()
        for idx, q in enumerate(all_qs[:50]):
            section_name = "Part A - Tamil Eligibility" if (q.subject and "tamil" in q.subject.code.lower()) else "Part B - General Studies & Aptitude"
            db.add(MockTestQuestion(
                mock_test_id=mock1.id,
                question_id=q.id,
                section=section_name,
                order=idx + 1
            ))

    # ==========================================================================
    # 7. STUDY MATERIALS
    # ==========================================================================
    if db.query(StudyMaterial).count() == 0:
        db.add(StudyMaterial(
            subject_id=saved_subjects["TAMIL_LANG"].id,
            chapter_id=saved_chapters["Tamil Grammar (பகுதி அ - இலக்கணம்)"].id,
            title_en="Comprehensive Tamil Grammar & Sandhi Rules",
            title_ta="பொதுத்தமிழ் இலக்கணக் குறிப்புகள் & சந்திப்பிழை நீக்குதல்",
            description_en="Clear rules for identifying root verbs, participle suffixes and Sandhi rules from 6th to 10th Samacheer Kalvi.",
            description_ta="சமச்சீர் கல்வி 6-10 ஆம் வகுப்பு வரையிலான இலக்கண விதிகள், வேர்ச்சொல் மற்றும் சந்திப்பிழை நீக்கும் எளிய உத்திகள்.",
            material_type="notes",
            content_text_en="Tamil Grammar is the foundation for scoring 95+ in TNPSC Group 4. Pay close attention to Vinai Mutru, Peyarecham and Vinaiyecham.",
            content_text_ta="""## பகுதி அ: பொதுத்தமிழ் இலக்கணம் - முக்கிய விதிகள்

### 1. வேர்ச்சொல்லைக் கொண்டு வினைமுற்று உருவாக்குதல்
- வேர்ச்சொல் என்பது ஒரு சொல்லின் அடிச்சொல் அல்லது கட்டளைச் சொல் ஆகும் (எ.கா: வா, படி, செல், செய்).
- 'வா' என்ற வேர்ச்சொல்லின் தெரிநிலை வினைமுற்று: **வந்தான் / வந்தாள் / வந்தார்**.
- 'வா' என்ற சொல்லின் பெயரெச்சம்: **வந்த**.
- 'வா' என்ற சொல்லின் வினையெச்சம்: **வந்து**.
- 'வா' என்ற சொல்லின் தொழிற்பெயர்: **வருதல்**.

### 2. சந்திப்பிழை நீக்குதல்
- வல்லினம் மிகும் இடங்கள்: அ, இ என்னும் சுட்டெழுத்துகளின் பின் வல்லினம் மிகும் (அ + சட்டை = அச்சட்டை).
- அந்த, இந்த, எந்த என்னும் சொற்களின் பின் வல்லினம் மிகும் (அந்தப் பையன்).
- இரண்டாம் வேற்றுமை உருபாகிய 'ஐ' வெளிப்படும் தொடரில் வல்லினம் மிகும் (நூலைப் படி).""",
            language="both",
            estimated_read_minutes=15,
            is_published=True
        ))

    # ==========================================================================
    # 8. CURRENT AFFAIRS
    # ==========================================================================
    if db.query(CurrentAffairs).count() == 0:
        db.add(CurrentAffairs(
            title_en="Kalaignar Magalir Urimai Thittam - Expansion & Progress",
            title_ta="கலைஞர் மகளிர் உரிமைத் திட்டம் - தமிழக அரசின் முற்போக்கு நலத்திட்டம்",
            summary_en="Tamil Nadu Government's flagship direct benefit transfer scheme providing Rs. 1,000 monthly financial aid to women heads of eligible households.",
            summary_ta="தகுதியுடைய குடும்பத் தலைவிகளுக்கு மாதம் ரூ.1,000 வழங்கும் தமிழக அரசின் மகத்தான உரிமைத் திட்டம்.",
            category="govt_schemes",
            publication_date="2024-09-15",
            source="Tamil Nadu Information and Public Relations Department (DIPR)",
            important_facts=[
                "Launched on 15 September 2023 (Arignar Anna's Birth Anniversary) at Kanchipuram.",
                "Provides Rs. 1,000 monthly to over 1.15 crore eligible women heads of families.",
                "Global recognition by developmental economists as a model for universal basic income."
            ],
            related_mcqs=[
                {
                    "question_en": "On whose birth anniversary was the Kalaignar Magalir Urimai Thittam launched?",
                    "question_ta": "கலைஞர் மகளிர் உரிமைத் திட்டம் யாருடைய பிறந்தநாளில் தொடங்கப்பட்டது?",
                    "options": ["Periyar E.V.R.", "Arignar Anna", "K. Kamarajar", "M. Karunanidhi"],
                    "correct": "B",
                    "explanation": "Launched on September 15, 2023, commemorating the birth anniversary of Arignar Anna."
                }
            ],
            verification_status="verified",
            is_published=True
        ))

    db.commit()
    ensure_extended_datasets(db)
    print("Database seeding completed successfully with authentic TNPSC Group 4 data!")
