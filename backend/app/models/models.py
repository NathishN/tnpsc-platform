import uuid
from datetime import datetime, timezone
from sqlalchemy import (
    Column, String, Text, Integer, Float, Boolean, DateTime, ForeignKey, JSON, Index
)
from sqlalchemy.orm import relationship
from app.core.database import Base


def generate_uuid() -> str:
    return str(uuid.uuid4())


def utc_now() -> datetime:
    """Return naive UTC datetime without triggering Python 3.12 datetime.utcnow() deprecation."""
    return datetime.now(timezone.utc).replace(tzinfo=None)

# ==============================================================================
# 1. AUTHENTICATION, USERS & PROFILES
# ==============================================================================

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    full_name = Column(String(150), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    mobile = Column(String(20), nullable=True)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), default="student", nullable=False)  # 'student', 'admin', 'editor'
    preferred_language = Column(String(10), default="ta", nullable=False)  # 'ta', 'en'
    preparation_level = Column(String(20), default="beginner", nullable=False)  # 'beginner', 'intermediate', 'advanced'
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    # Relationships
    profile = relationship("UserProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    test_attempts = relationship("TestAttempt", back_populates="user", cascade="all, delete-orphan")
    bookmarks = relationship("Bookmark", back_populates="user", cascade="all, delete-orphan")
    study_progress = relationship("StudyProgress", back_populates="user", cascade="all, delete-orphan")
    study_plans = relationship("StudyPlan", back_populates="user", cascade="all, delete-orphan")
    ai_conversations = relationship("AIConversation", back_populates="user", cascade="all, delete-orphan")
    subscriptions = relationship("Subscription", back_populates="user", cascade="all, delete-orphan")
    refresh_tokens = relationship("RefreshToken", back_populates="user", cascade="all, delete-orphan")
    revision_schedules = relationship("RevisionSchedule", back_populates="user", cascade="all, delete-orphan")
    user_achievements = relationship("UserAchievement", back_populates="user", cascade="all, delete-orphan")
    student_notes = relationship("StudentNote", back_populates="user", cascade="all, delete-orphan")


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    target_exam = Column(String(100), default="TNPSC Group 4")
    target_date = Column(String(50), nullable=True)
    daily_study_hours = Column(Float, default=4.0)
    strong_subjects = Column(JSON, default=list)  # list of subject codes/titles
    weak_subjects = Column(JSON, default=list)
    study_streak_days = Column(Integer, default=1)
    xp_points = Column(Integer, default=100)
    level = Column(Integer, default=1)
    last_active_date = Column(DateTime, default=utc_now)
    avatar_url = Column(String(255), nullable=True)

    user = relationship("User", back_populates="profile")


class RefreshToken(Base):
    __tablename__ = "refresh_tokens"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    token_hash = Column(String(255), nullable=False, unique=True, index=True)
    expires_at = Column(DateTime, nullable=False)
    is_revoked = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="refresh_tokens")


class PasswordResetToken(Base):
    __tablename__ = "password_reset_tokens"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    token_hash = Column(String(255), nullable=False, unique=True, index=True)
    expires_at = Column(DateTime, nullable=False)
    is_used = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User")


# ==============================================================================
# 2. EXAMINATION TAXONOMY & SYLLABUS MANAGEMENT
# ==============================================================================

class Examination(Base):
    __tablename__ = "examinations"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    code = Column(String(50), unique=True, index=True, nullable=False)  # 'GROUP_4', 'VAO', 'GROUP_2', 'GROUP_1'
    syllabus_code = Column(String(50), nullable=False, default="496")    # '496' for TNPSC Group 4
    title_en = Column(String(200), nullable=False)
    title_ta = Column(String(200), nullable=False)
    standard = Column(String(100), default="SSLC (10th Standard)")
    description_en = Column(Text, nullable=True)
    description_ta = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    patterns = relationship("ExaminationPattern", back_populates="examination", cascade="all, delete-orphan")
    syllabus_versions = relationship("SyllabusVersion", back_populates="examination", cascade="all, delete-orphan")


class ExaminationPattern(Base):
    __tablename__ = "examination_patterns"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    examination_id = Column(String(36), ForeignKey("examinations.id", ondelete="CASCADE"), nullable=False)
    pattern_name = Column(String(100), default="Standard CBT Pattern")
    total_questions = Column(Integer, default=200)
    total_marks = Column(Float, default=300.0)
    duration_minutes = Column(Integer, default=180)
    marks_per_question = Column(Float, default=1.5)
    negative_marking = Column(Float, default=0.0)
    min_qualifying_marks = Column(Float, default=90.0)
    part_a_qualifying_marks = Column(Float, default=60.0)  # 40% in General Tamil (60/150)
    has_option_e = Column(Boolean, default=True)            # Option E: Answer not known
    is_default = Column(Boolean, default=True)

    examination = relationship("Examination", back_populates="patterns")


class SyllabusVersion(Base):
    __tablename__ = "syllabus_versions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    examination_id = Column(String(36), ForeignKey("examinations.id", ondelete="CASCADE"), nullable=False)
    version_code = Column(String(50), nullable=False, default="v2024.1")
    publication_date = Column(String(50), nullable=True)
    effective_date = Column(String(50), nullable=True)
    official_source_url = Column(String(500), nullable=True)
    is_current = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    examination = relationship("Examination", back_populates="syllabus_versions")
    units = relationship("SyllabusUnit", back_populates="syllabus_version", cascade="all, delete-orphan")


class SyllabusUnit(Base):
    __tablename__ = "syllabus_units"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    syllabus_version_id = Column(String(36), ForeignKey("syllabus_versions.id", ondelete="SET NULL"), nullable=True)
    unit_number = Column(Integer, nullable=False, default=1)
    unit_code = Column(String(50), nullable=False)  # e.g., 'UNIT_1_SCIENCE', 'UNIT_5_POLITY'
    title_en = Column(String(255), nullable=False)
    title_ta = Column(String(255), nullable=False)
    description_en = Column(Text, nullable=True)
    description_ta = Column(Text, nullable=True)
    allocated_questions = Column(Integer, default=10)
    order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)

    syllabus_version = relationship("SyllabusVersion", back_populates="units")
    questions = relationship("Question", back_populates="syllabus_unit")


class Subject(Base):
    __tablename__ = "subjects"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    code = Column(String(50), unique=True, index=True, nullable=False)
    title_en = Column(String(200), nullable=False)
    title_ta = Column(String(200), nullable=False)
    description_en = Column(Text, nullable=True)
    description_ta = Column(Text, nullable=True)
    category = Column(String(50), nullable=False)  # 'tamil_eligibility', 'general_studies', 'aptitude'
    icon = Column(String(50), default="BookOpen")
    order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)

    chapters = relationship("Chapter", back_populates="subject", cascade="all, delete-orphan")
    questions = relationship("Question", back_populates="subject")
    materials = relationship("StudyMaterial", back_populates="subject")


class Chapter(Base):
    __tablename__ = "chapters"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    subject_id = Column(String(36), ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False)
    title_en = Column(String(255), nullable=False)
    title_ta = Column(String(255), nullable=False)
    description_en = Column(Text, nullable=True)
    description_ta = Column(Text, nullable=True)
    important_points = Column(JSON, default=list)  # bullet points for quick revision
    samacheer_book_ref = Column(String(255), nullable=True)  # Samacheer Kalvi class reference
    allocated_questions = Column(Integer, default=10)
    order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)

    subject = relationship("Subject", back_populates="chapters")
    materials = relationship("StudyMaterial", back_populates="chapter", cascade="all, delete-orphan")
    questions = relationship("Question", back_populates="chapter")
    topics = relationship("Topic", back_populates="chapter", cascade="all, delete-orphan")
    student_notes = relationship("StudentNote", back_populates="chapter", cascade="all, delete-orphan")


class Topic(Base):
    __tablename__ = "topics"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    chapter_id = Column(String(36), ForeignKey("chapters.id", ondelete="CASCADE"), nullable=False)
    title_en = Column(String(255), nullable=False)
    title_ta = Column(String(255), nullable=False)
    description_en = Column(Text, nullable=True)
    description_ta = Column(Text, nullable=True)
    order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)

    chapter = relationship("Chapter", back_populates="topics")
    questions = relationship("Question", back_populates="topic")


# ==============================================================================
# 3. STUDY MATERIALS & STUDENT NOTES
# ==============================================================================

class StudyMaterial(Base):
    __tablename__ = "study_materials"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    subject_id = Column(String(36), ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False)
    chapter_id = Column(String(36), ForeignKey("chapters.id", ondelete="SET NULL"), nullable=True)
    title_en = Column(String(255), nullable=False)
    title_ta = Column(String(255), nullable=False)
    description_en = Column(Text, nullable=True)
    description_ta = Column(Text, nullable=True)
    material_type = Column(String(30), default="notes")  # 'notes', 'pdf', 'summary', 'infographic'
    file_url = Column(String(500), nullable=True)
    content_text_en = Column(Text, nullable=True)
    content_text_ta = Column(Text, nullable=True)
    language = Column(String(10), default="both")  # 'ta', 'en', 'both'
    estimated_read_minutes = Column(Integer, default=10)
    is_published = Column(Boolean, default=True)
    views_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=utc_now)

    subject = relationship("Subject", back_populates="materials")
    chapter = relationship("Chapter", back_populates="materials")


class StudentNote(Base):
    __tablename__ = "student_notes"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    chapter_id = Column(String(36), ForeignKey("chapters.id", ondelete="CASCADE"), nullable=True)
    material_id = Column(String(36), nullable=True)
    title = Column(String(200), default="My Personal Revision Note")
    content = Column(Text, nullable=False)
    highlight_color = Column(String(20), default="yellow")
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="student_notes")
    chapter = relationship("Chapter", back_populates="student_notes")


# ==============================================================================
# 4. QUESTION BANK (OFFICIAL PYQ, PRACTICE, AI-GENERATED)
# ==============================================================================

class Question(Base):
    __tablename__ = "questions"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    subject_id = Column(String(36), ForeignKey("subjects.id", ondelete="SET NULL"), nullable=True)
    chapter_id = Column(String(36), ForeignKey("chapters.id", ondelete="SET NULL"), nullable=True)
    syllabus_unit_id = Column(String(36), ForeignKey("syllabus_units.id", ondelete="SET NULL"), nullable=True)
    topic_id = Column(String(36), ForeignKey("topics.id", ondelete="SET NULL"), nullable=True)
    
    question_text_en = Column(Text, nullable=False)
    question_text_ta = Column(Text, nullable=False)
    
    option_a_en = Column(String(500), nullable=False)
    option_a_ta = Column(String(500), nullable=False)
    option_b_en = Column(String(500), nullable=False)
    option_b_ta = Column(String(500), nullable=False)
    option_c_en = Column(String(500), nullable=False)
    option_c_ta = Column(String(500), nullable=False)
    option_d_en = Column(String(500), nullable=False)
    option_d_ta = Column(String(500), nullable=False)
    
    # Official TNPSC Option E: Answer not known
    option_e_en = Column(String(500), default="Answer not known")
    option_e_ta = Column(String(500), default="விடை தெரியவில்லை")
    
    correct_option = Column(String(5), nullable=False)  # 'A', 'B', 'C', 'D', 'E'
    explanation_en = Column(Text, nullable=True)
    explanation_ta = Column(Text, nullable=True)
    
    difficulty = Column(String(20), default="medium")  # 'easy', 'medium', 'hard'
    question_source = Column(String(50), default="practice")  # 'official_pyq', 'practice', 'model'
    verification_status = Column(String(30), default="verified")  # 'verified', 'unverified', 'ai_generated'
    official_key_ref = Column(String(255), nullable=True)  # e.g., "TNPSC Master Key 2024 Question #14"
    reviewer_notes = Column(Text, nullable=True)
    
    exam_year = Column(Integer, nullable=True)  # e.g. 2024, 2022, 2019
    exam_name = Column(String(100), default="TNPSC Group 4")
    question_type = Column(String(30), default="mcq")  # 'mcq', 'descriptive'
    tags = Column(JSON, default=list)
    is_verified = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    subject = relationship("Subject", back_populates="questions")
    chapter = relationship("Chapter", back_populates="questions")
    syllabus_unit = relationship("SyllabusUnit", back_populates="questions")
    topic = relationship("Topic", back_populates="questions")


# ==============================================================================
# 5. MOCK TESTS & ATTEMPTS (CBT ENGINE)
# ==============================================================================

class MockTest(Base):
    __tablename__ = "mock_tests"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    title_en = Column(String(255), nullable=False)
    title_ta = Column(String(255), nullable=False)
    description_en = Column(Text, nullable=True)
    description_ta = Column(Text, nullable=True)
    exam_type = Column(String(100), default="TNPSC Group 4 Full Mock")
    duration_minutes = Column(Integer, default=180)  # Official Group 4 is 3 hours (180 mins)
    total_questions = Column(Integer, default=200)   # Official is 200 questions
    total_marks = Column(Float, default=300.0)       # Official is 300 marks (1.5 marks/q)
    pass_marks = Column(Float, default=90.0)         # Official min qualifying marks is 90
    negative_marking = Column(Float, default=0.0)    # TNPSC official has NO negative marking
    marks_per_question = Column(Float, default=1.5)
    is_free = Column(Boolean, default=True)
    is_published = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    questions_rel = relationship("MockTestQuestion", back_populates="mock_test", cascade="all, delete-orphan")
    attempts = relationship("TestAttempt", back_populates="mock_test")


class MockTestQuestion(Base):
    __tablename__ = "mock_test_questions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    mock_test_id = Column(String(36), ForeignKey("mock_tests.id", ondelete="CASCADE"), nullable=False)
    question_id = Column(String(36), ForeignKey("questions.id", ondelete="CASCADE"), nullable=False)
    section = Column(String(100), default="General")  # 'Tamil Eligibility', 'General Studies', 'Aptitude'
    order = Column(Integer, default=0)

    mock_test = relationship("MockTest", back_populates="questions_rel")
    question = relationship("Question")


class TestAttempt(Base):
    __tablename__ = "test_attempts"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    mock_test_id = Column(String(36), ForeignKey("mock_tests.id", ondelete="SET NULL"), nullable=True)
    test_type = Column(String(30), default="mock")  # 'mock', 'custom_mock', 'quick_quiz', 'subject_practice', 'pyq_practice', 'revision_quiz'
    title = Column(String(200), default="Practice Test")
    status = Column(String(20), default="in_progress")  # 'in_progress', 'completed', 'abandoned'
    started_at = Column(DateTime, default=utc_now)
    completed_at = Column(DateTime, nullable=True)
    duration_allowed_minutes = Column(Integer, default=180)
    time_spent_seconds = Column(Integer, default=0)
    
    total_questions = Column(Integer, default=0)
    attempted_questions = Column(Integer, default=0)
    correct_answers = Column(Integer, default=0)
    incorrect_answers = Column(Integer, default=0)
    option_e_count = Column(Integer, default=0)
    unattempted = Column(Integer, default=0)
    score = Column(Float, default=0.0)
    total_marks = Column(Float, default=0.0)
    marks_per_question = Column(Float, default=1.5)
    negative_marking = Column(Float, default=0.0)
    accuracy_percentage = Column(Float, default=0.0)
    
    # Official TNPSC Qualifying Criteria
    part_a_tamil_score = Column(Float, default=0.0)
    part_a_tamil_qualified = Column(Boolean, default=False)  # requires >= 60.0 / 150 (40%)
    is_overall_qualified = Column(Boolean, default=False)     # requires >= 90.0 / 300
    evaluation_remarks = Column(String(500), nullable=True)

    subject_performance_json = Column(JSON, default=dict)  # breakdown by subject
    weak_topics_json = Column(JSON, default=list)
    strong_topics_json = Column(JSON, default=list)

    user = relationship("User", back_populates="test_attempts")
    mock_test = relationship("MockTest", back_populates="attempts")
    responses = relationship("StudentResponse", back_populates="attempt", cascade="all, delete-orphan")


class StudentResponse(Base):
    __tablename__ = "student_responses"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    attempt_id = Column(String(36), ForeignKey("test_attempts.id", ondelete="CASCADE"), nullable=False)
    question_id = Column(String(36), ForeignKey("questions.id", ondelete="CASCADE"), nullable=False)
    selected_option = Column(String(5), nullable=True)  # 'A', 'B', 'C', 'D', 'E' or None
    is_correct = Column(Boolean, nullable=True)
    is_marked_for_review = Column(Boolean, default=False)
    status = Column(String(30), default="not_visited")  # 'not_visited', 'answered', 'not_answered', 'marked_for_review', 'answered_and_marked'
    time_spent_seconds = Column(Integer, default=0)

    attempt = relationship("TestAttempt", back_populates="responses")
    question = relationship("Question")


# ==============================================================================
# 6. SMART REVISION ENGINE (SPACED REPETITION)
# ==============================================================================

class RevisionSchedule(Base):
    __tablename__ = "revision_schedules"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    item_type = Column(String(30), nullable=False, default="chapter")  # 'chapter', 'question', 'topic'
    item_id = Column(String(36), nullable=False)
    topic_name = Column(String(255), nullable=False)
    subject_name = Column(String(200), default="General Studies")
    
    interval_days = Column(Integer, default=1)           # [0, 1, 3, 7, 15, 30]
    repetition_number = Column(Integer, default=1)
    ease_factor = Column(Float, default=2.5)             # SuperMemo SM-2 standard factor
    next_revision_date = Column(DateTime, nullable=False, default=utc_now)
    last_revision_date = Column(DateTime, nullable=True)
    mastery_score = Column(Float, default=0.0)           # 0.0 to 100.0%
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="revision_schedules")
    history = relationship("RevisionHistory", back_populates="schedule", cascade="all, delete-orphan")


class RevisionHistory(Base):
    __tablename__ = "revision_history"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    schedule_id = Column(String(36), ForeignKey("revision_schedules.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    revised_at = Column(DateTime, default=utc_now)
    performance_rating = Column(Integer, default=3)  # 1 (hard), 3 (good), 5 (perfect recall)
    time_spent_seconds = Column(Integer, default=60)
    notes = Column(Text, nullable=True)

    schedule = relationship("RevisionSchedule", back_populates="history")


# ==============================================================================
# 7. GAMIFICATION & ACHIEVEMENTS
# ==============================================================================

class Achievement(Base):
    __tablename__ = "achievements"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    code = Column(String(50), unique=True, index=True, nullable=False)  # 'FIRST_QUIZ', 'STREAK_7', 'TAMIL_MASTER', etc.
    title_en = Column(String(150), nullable=False)
    title_ta = Column(String(150), nullable=False)
    description_en = Column(String(255), nullable=False)
    description_ta = Column(String(255), nullable=False)
    badge_icon = Column(String(50), default="Award")
    category = Column(String(50), default="general")
    xp_reward = Column(Integer, default=50)


class UserAchievement(Base):
    __tablename__ = "user_achievements"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    achievement_id = Column(String(36), ForeignKey("achievements.id", ondelete="CASCADE"), nullable=False)
    earned_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="user_achievements")
    achievement = relationship("Achievement")


# ==============================================================================
# 8. CURRENT AFFAIRS, AUDIT & MISCELLANEOUS
# ==============================================================================

class CurrentAffairs(Base):
    __tablename__ = "current_affairs"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    title_en = Column(String(255), nullable=False)
    title_ta = Column(String(255), nullable=False)
    summary_en = Column(Text, nullable=False)
    summary_ta = Column(Text, nullable=False)
    content_en = Column(Text, nullable=True)
    content_ta = Column(Text, nullable=True)
    category = Column(String(50), nullable=False)  # 'tamil_nadu', 'national', 'international', 'economy', 'science_tech', 'environment', 'govt_schemes', 'awards', 'sports', 'appointments'
    publication_date = Column(String(20), nullable=False)  # 'YYYY-MM-DD'
    source = Column(String(200), default="Official Government Press Release / The Hindu")
    important_facts = Column(JSON, default=list)  # Key points for exam
    related_mcqs = Column(JSON, default=list)  # embedded MCQs for daily quiz
    verification_status = Column(String(30), default="verified")  # 'draft', 'verified', 'published'
    is_published = Column(Boolean, default=True)
    # Sprint 6: Static GK linking & editorial workflow
    tnpsc_relevance = Column(Text, nullable=True)  # why this is relevant to TNPSC aspirants
    linked_subject_id = Column(String(36), nullable=True, index=True)  # FK to subjects.id (soft)
    linked_chapter_id = Column(String(36), nullable=True, index=True)  # FK to chapters.id (soft)
    linked_topic_id = Column(String(36), nullable=True)
    source_origin = Column(String(40), default="editorial")  # 'editorial', 'ai_generated', 'user_submitted'
    verified_by = Column(String(36), nullable=True)  # admin user id who verified
    verified_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=utc_now)


class Bookmark(Base):
    __tablename__ = "bookmarks"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    item_type = Column(String(30), nullable=False)  # 'question', 'material', 'current_affairs'
    item_id = Column(String(36), nullable=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="bookmarks")


class StudyProgress(Base):
    __tablename__ = "study_progress"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    subject_id = Column(String(36), nullable=False)
    chapter_id = Column(String(36), nullable=True, index=True)
    material_id = Column(String(36), nullable=True)
    last_topic_id = Column(String(36), nullable=True)
    status = Column(String(20), default="not_started")  # 'not_started', 'started', 'completed'
    progress_percentage = Column(Float, default=0.0)
    lessons_completed = Column(Integer, default=0)
    questions_attempted = Column(Integer, default=0)
    chapter_test_score = Column(Float, nullable=True)
    time_spent_seconds = Column(Integer, default=0)
    is_completed = Column(Boolean, default=False)
    completed_at = Column(DateTime, nullable=True)
    last_accessed = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="study_progress")


class WrongAnswerEntry(Base):
    __tablename__ = "wrong_answer_entries"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    question_id = Column(String(36), ForeignKey("questions.id", ondelete="CASCADE"), nullable=False, index=True)
    subject_id = Column(String(36), nullable=True, index=True)
    chapter_id = Column(String(36), nullable=True, index=True)
    selected_option = Column(String(5), nullable=True)
    correct_option = Column(String(5), nullable=False)
    source_type = Column(String(30), default="practice")  # 'mock', 'practice', 'pyq', 'chapter_test', 'revision'
    source_attempt_id = Column(String(36), nullable=True)
    mistake_count = Column(Integer, default=1, nullable=False)
    consecutive_correct_count = Column(Integer, default=0, nullable=False)
    is_resolved = Column(Boolean, default=False, nullable=False, index=True)
    first_wrong_at = Column(DateTime, default=utc_now)
    last_wrong_at = Column(DateTime, default=utc_now)
    last_retried_at = Column(DateTime, nullable=True)
    resolved_at = Column(DateTime, nullable=True)

    user = relationship("User")
    question = relationship("Question")


class StudyPlan(Base):
    __tablename__ = "study_plans"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    target_exam = Column(String(100), default="TNPSC Group 4")
    target_date = Column(String(50), nullable=True)
    daily_hours = Column(Float, default=4.0)
    schedule_data = Column(JSON, default=dict)  # timetable, weekly milestones, revision plan
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="study_plans")


class AIConversation(Base):
    __tablename__ = "ai_conversations"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    topic = Column(String(150), default="General Doubt Clearing")
    language = Column(String(10), default="ta")
    messages = Column(JSON, default=list)  # list of {role: 'user'|'assistant', content: str, timestamp: str}
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="ai_conversations")


class ReportedQuestion(Base):
    __tablename__ = "reported_questions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), nullable=False)
    question_id = Column(String(36), nullable=False)
    reason = Column(Text, nullable=False)
    status = Column(String(20), default="pending")  # 'pending', 'reviewed', 'resolved'
    created_at = Column(DateTime, default=utc_now)


class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    plan_tier = Column(String(20), default="free")  # 'free', 'premium', 'lifetime'
    price = Column(Float, default=0.0)
    is_active = Column(Boolean, default=True)
    start_date = Column(DateTime, default=utc_now)
    end_date = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="subscriptions")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), nullable=True)
    action = Column(String(100), nullable=False)  # 'USER_LOGIN', 'QUESTION_VERIFIED', 'MOCK_SUBMITTED', etc.
    entity_type = Column(String(50), nullable=True)
    entity_id = Column(String(36), nullable=True)
    details = Column(JSON, default=dict)
    ip_address = Column(String(50), nullable=True)
    created_at = Column(DateTime, default=utc_now)


class HistoricalEvent(Base):
    __tablename__ = "historical_events"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    year_display = Column(String(100), nullable=False)  # e.g. "2600–1900 BCE", "326 BCE", "1806", "1947"
    year_numeric = Column(Float, nullable=False, index=True)  # e.g. -2600, -326, 1806, 1947 for chronological sorting
    era = Column(String(20), default="CE")  # 'BCE' or 'CE'
    event_en = Column(Text, nullable=False)
    event_ta = Column(Text, nullable=False)
    category = Column(String(50), nullable=False, index=True)  # ancient_india, medieval_india, modern_india, freedom_movement, tamil_nadu, polity_constitution, economy, science_environment, world_history
    importance = Column(String(30), default="must_remember")  # 'must_remember', 'high_priority', 'important', 'advanced'
    associated_persons = Column(JSON, default=list)  # list of personalities
    description_en = Column(Text, nullable=True)
    description_ta = Column(Text, nullable=True)
    tags = Column(JSON, default=list)
    created_at = Column(DateTime, default=utc_now)


class AptitudeFormula(Base):
    __tablename__ = "aptitude_formulas"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    stage = Column(Integer, default=1)  # 1 to 7 for Sequential Roadmap / Timeline
    topic_key = Column(String(50), nullable=False, index=True)  # number_system, percentage, etc.
    title_en = Column(String(200), nullable=False)
    title_ta = Column(String(200), nullable=False)
    formula = Column(Text, nullable=False)  # formula string
    explanation_en = Column(Text, nullable=False)
    explanation_ta = Column(Text, nullable=False)
    shortcut_tip_en = Column(Text, nullable=True)
    shortcut_tip_ta = Column(Text, nullable=True)
    example_problem_en = Column(Text, nullable=True)
    example_problem_ta = Column(Text, nullable=True)
    importance = Column(String(20), default="essential")  # essential, high, medium
    order = Column(Integer, default=1)
    tags = Column(JSON, default=list)
    created_at = Column(DateTime, default=utc_now)


class GrammarChapter(Base):
    __tablename__ = "grammar_chapters"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    chapter_code = Column(String(40), unique=True, nullable=False, index=True)  # e.g. ENG-GRAM-004
    chapter_number = Column(Integer, nullable=False, index=True)
    slug = Column(String(100), unique=True, nullable=False, index=True)  # e.g. verb, adverb, preposition
    title_en = Column(String(255), nullable=False)
    title_ta = Column(String(255), nullable=True)
    level = Column(Integer, default=1)  # 1..4
    difficulty = Column(String(80), default="Beginner to Advanced")
    estimated_minutes = Column(Integer, default=60)
    summary = Column(Text, nullable=True)
    official_links_json = Column(JSON, default=list)
    learning_objectives_json = Column(JSON, default=list)
    lessons_json = Column(JSON, default=list)          # Structured lesson blocks (tables, rules, Tamil notes, errors)
    quick_revision_json = Column(JSON, default=list)   # Quick revision rows
    common_errors_json = Column(JSON, default=list)    # Incorrect vs Correct pairs
    checklist_json = Column(JSON, default=list)        # Completion checklist items
    extra_resources_json = Column(JSON, default=dict)  # e.g. 100 irregular verbs, 30 degrees table, assessment rubric
    metadata_json = Column(JSON, default=dict)         # Platform metadata JSON
    question_count = Column(Integer, default=0)
    status = Column(String(30), default="published")
    created_at = Column(DateTime, default=utc_now)


class ThirukkuralCouplet(Base):
    __tablename__ = "thirukkural_couplets"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    kural_number = Column(Integer, unique=True, nullable=False, index=True)
    chapter_ta = Column(String(120), nullable=False, index=True)
    chapter_en = Column(String(120), nullable=True)
    theme_key = Column(String(50), nullable=False, index=True)  # virtue, love, gratitude, equality, governance, learning
    theme_label = Column(String(150), nullable=False)
    tamil_couplet = Column(Text, nullable=False)
    simple_tamil_meaning = Column(Text, nullable=True)
    english_meaning = Column(Text, nullable=False)
    main_value = Column(String(150), nullable=False)
    exam_connection = Column(Text, nullable=True)
    pyq_relevance = Column(String(150), nullable=True)
    real_life_example = Column(Text, nullable=True)
    related_mcqs = Column(JSON, default=list)
    created_at = Column(DateTime, default=utc_now)


# ==============================================================================
# 9. CENTRALIZED EDUCATIONAL CONTENT CMS & VERSIONING (SPRINT 3)
# ==============================================================================

class EducationalChapter(Base):
    __tablename__ = "educational_chapters"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    slug = Column(String(120), unique=True, nullable=False, index=True)
    subject_id = Column(String(36), ForeignKey("subjects.id", ondelete="SET NULL"), nullable=True, index=True)
    syllabus_unit_id = Column(String(36), ForeignKey("syllabus_units.id", ondelete="SET NULL"), nullable=True)
    chapter_id = Column(String(36), ForeignKey("chapters.id", ondelete="SET NULL"), nullable=True)

    subject_code = Column(String(60), nullable=False, index=True)  # e.g., GENERAL_TAMIL, INDIAN_POLITY, APTITUDE
    unit_code = Column(String(60), nullable=True, index=True)
    chapter_number = Column(Integer, default=1)
    topic = Column(String(200), nullable=True)
    subtopic = Column(String(200), nullable=True)

    title_en = Column(String(255), nullable=False)
    title_ta = Column(String(255), nullable=False)
    learning_objectives = Column(JSON, default=list)
    beginner_explanation_en = Column(Text, nullable=True)
    beginner_explanation_ta = Column(Text, nullable=True)
    detailed_notes_en = Column(Text, nullable=True)
    detailed_notes_ta = Column(Text, nullable=True)
    important_facts = Column(JSON, default=list)
    examples = Column(JSON, default=list)
    tables = Column(JSON, default=list)
    memory_techniques = Column(JSON, default=list)
    pyq_ids = Column(JSON, default=list)
    practice_mcq_ids = Column(JSON, default=list)
    references = Column(JSON, default=list)

    difficulty = Column(String(30), default="beginner")  # beginner, intermediate, advanced
    learning_duration_minutes = Column(Integer, default=30)
    revision_summary_en = Column(Text, nullable=True)
    revision_summary_ta = Column(Text, nullable=True)

    # Governance & Publishing Workflow
    status = Column(String(20), default="draft", nullable=False, index=True)  # draft, in_review, published, unpublished
    verification_status = Column(String(30), default="unverified", nullable=False, index=True)  # unverified, verified, ai_generated
    source_origin = Column(String(40), default="editorial", nullable=False)  # editorial, samacheer_kalvi, official_syllabus, ai_generated
    current_version = Column(Integer, default=1, nullable=False)

    created_by = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    verified_by = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    verified_at = Column(DateTime, nullable=True)
    published_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    versions = relationship("ContentVersion", back_populates="chapter", cascade="all, delete-orphan")


class ContentVersion(Base):
    __tablename__ = "content_versions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    chapter_id = Column(String(36), ForeignKey("educational_chapters.id", ondelete="CASCADE"), nullable=False, index=True)
    version_number = Column(Integer, nullable=False)
    snapshot_json = Column(JSON, default=dict)
    change_summary = Column(String(500), default="Initial version")
    edited_by = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=utc_now)

    chapter = relationship("EducationalChapter", back_populates="versions")




