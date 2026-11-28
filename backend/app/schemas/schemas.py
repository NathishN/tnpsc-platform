from pydantic import BaseModel, EmailStr, Field, ConfigDict, field_validator
from typing import List, Optional, Dict, Any
from datetime import datetime
from app.core.security import validate_password_strength

# ==============================================================================
# 1. AUTH & USER SCHEMAS
# ==============================================================================

class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    mobile: Optional[str] = Field(default=None, max_length=20)
    preferred_language: str = "ta"
    preparation_level: str = "beginner"

    @field_validator("password")
    @classmethod
    def check_password_strength(cls, v: str) -> str:
        validate_password_strength(v)
        return v

class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)

class RefreshTokenRequest(BaseModel):
    refresh_token: str = Field(..., min_length=10)

class LogoutRequest(BaseModel):
    refresh_token: Optional[str] = None
    revoke_all: bool = False

class ChangePasswordRequest(BaseModel):
    current_password: str = Field(..., min_length=1, max_length=128)
    new_password: str = Field(..., min_length=8, max_length=128)

    @field_validator("new_password")
    @classmethod
    def check_new_password_strength(cls, v: str) -> str:
        validate_password_strength(v)
        return v

class PasswordResetRequest(BaseModel):
    email: EmailStr

class PasswordResetConfirmRequest(BaseModel):
    token: str = Field(..., min_length=16, max_length=256)
    new_password: str = Field(..., min_length=8, max_length=128)

    @field_validator("new_password")
    @classmethod
    def check_reset_password_strength(cls, v: str) -> str:
        validate_password_strength(v)
        return v

class UserProfileData(BaseModel):
    target_exam: str = "TNPSC Group 4"
    target_date: Optional[str] = None
    daily_study_hours: float = 4.0
    strong_subjects: List[str] = []
    weak_subjects: List[str] = []
    study_streak_days: int = 1
    xp_points: int = 100
    level: int = 1
    last_active_date: Optional[datetime] = None

class UserResponse(BaseModel):
    id: str
    full_name: str
    email: str
    mobile: Optional[str] = None
    role: str
    preferred_language: str
    preparation_level: str
    profile: Optional[UserProfileData] = None

    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    refresh_token: Optional[str] = None
    token_type: str = "bearer"
    user: UserResponse

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    mobile: Optional[str] = None
    preferred_language: Optional[str] = None
    preparation_level: Optional[str] = None
    daily_study_hours: Optional[float] = None
    target_date: Optional[str] = None
    target_exam: Optional[str] = None

# ==============================================================================
# 2. EXAMINATION & SYLLABUS SCHEMAS
# ==============================================================================

class ExaminationPatternItem(BaseModel):
    id: str
    pattern_name: str
    total_questions: int = 200
    total_marks: float = 300.0
    duration_minutes: int = 180
    marks_per_question: float = 1.5
    negative_marking: float = 0.0
    min_qualifying_marks: float = 90.0
    part_a_qualifying_marks: float = 60.0
    has_option_e: bool = True
    is_default: bool = True

    model_config = ConfigDict(from_attributes=True)

class SyllabusUnitItem(BaseModel):
    id: str
    unit_number: int
    unit_code: str
    title_en: str
    title_ta: str
    description_en: Optional[str] = None
    description_ta: Optional[str] = None
    allocated_questions: int = 10
    order: int = 0

    model_config = ConfigDict(from_attributes=True)

class SyllabusVersionItem(BaseModel):
    id: str
    version_code: str
    publication_date: Optional[str] = None
    effective_date: Optional[str] = None
    official_source_url: Optional[str] = None
    is_current: bool = True
    units: List[SyllabusUnitItem] = []

    model_config = ConfigDict(from_attributes=True)

class ExaminationItem(BaseModel):
    id: str
    code: str
    syllabus_code: str
    title_en: str
    title_ta: str
    standard: str
    description_en: Optional[str] = None
    description_ta: Optional[str] = None
    patterns: List[ExaminationPatternItem] = []
    current_version: Optional[SyllabusVersionItem] = None

    model_config = ConfigDict(from_attributes=True)

class TopicItem(BaseModel):
    id: str
    chapter_id: str
    title_en: str
    title_ta: str
    description_en: Optional[str] = None
    description_ta: Optional[str] = None
    order: int = 0

    model_config = ConfigDict(from_attributes=True)

class ChapterItem(BaseModel):
    id: str
    title_en: str
    title_ta: str
    description_en: Optional[str] = None
    description_ta: Optional[str] = None
    important_points: List[str] = []
    samacheer_book_ref: Optional[str] = None
    order: int
    is_completed: bool = False
    materials_count: int = 0
    questions_count: int = 0
    topics: List[TopicItem] = []

    model_config = ConfigDict(from_attributes=True)

class SubjectItem(BaseModel):
    id: str
    code: str
    title_en: str
    title_ta: str
    description_en: Optional[str] = None
    description_ta: Optional[str] = None
    category: str
    icon: str
    order: int
    completed_chapters: int = 0
    total_chapters: int = 0
    progress_percentage: float = 0.0
    chapters: List[ChapterItem] = []

    model_config = ConfigDict(from_attributes=True)

# ==============================================================================
# 3. STUDY MATERIALS & STUDENT NOTES SCHEMAS
# ==============================================================================

class StudyMaterialItem(BaseModel):
    id: str
    subject_id: str
    subject_title_en: Optional[str] = None
    subject_title_ta: Optional[str] = None
    chapter_id: Optional[str] = None
    chapter_title_en: Optional[str] = None
    chapter_title_ta: Optional[str] = None
    title_en: str
    title_ta: str
    description_en: Optional[str] = None
    description_ta: Optional[str] = None
    material_type: str
    file_url: Optional[str] = None
    content_text_en: Optional[str] = None
    content_text_ta: Optional[str] = None
    language: str
    estimated_read_minutes: int
    views_count: int
    is_bookmarked: bool = False
    is_completed: bool = False
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class StudyMaterialCreate(BaseModel):
    subject_id: str
    chapter_id: Optional[str] = None
    title_en: str
    title_ta: str
    description_en: Optional[str] = None
    description_ta: Optional[str] = None
    material_type: str = "notes"
    file_url: Optional[str] = None
    content_text_en: Optional[str] = None
    content_text_ta: Optional[str] = None
    language: str = "both"
    estimated_read_minutes: int = 10

class StudentNoteCreate(BaseModel):
    chapter_id: Optional[str] = None
    material_id: Optional[str] = None
    title: str = "My Personal Revision Note"
    content: str
    highlight_color: str = "yellow"

class StudentNoteItem(BaseModel):
    id: str
    chapter_id: Optional[str] = None
    material_id: Optional[str] = None
    title: str
    content: str
    highlight_color: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

# ==============================================================================
# 4. QUESTION & PRACTICE SCHEMAS (WITH OPTION E)
# ==============================================================================

class QuestionItem(BaseModel):
    id: str
    subject_id: Optional[str] = None
    subject_name_en: Optional[str] = None
    subject_name_ta: Optional[str] = None
    chapter_id: Optional[str] = None
    chapter_name_en: Optional[str] = None
    chapter_name_ta: Optional[str] = None
    syllabus_unit_id: Optional[str] = None
    topic_id: Optional[str] = None
    question_text_en: str
    question_text_ta: str
    option_a_en: str
    option_a_ta: str
    option_b_en: str
    option_b_ta: str
    option_c_en: str
    option_c_ta: str
    option_d_en: str
    option_d_ta: str
    option_e_en: Optional[str] = "Answer not known"
    option_e_ta: Optional[str] = "விடை தெரியவில்லை"
    correct_option: Optional[str] = None  # Hidden during live mock
    explanation_en: Optional[str] = None
    explanation_ta: Optional[str] = None
    difficulty: str = "medium"
    question_source: str = "practice"
    verification_status: str = "verified"
    official_key_ref: Optional[str] = None
    exam_year: Optional[int] = None
    exam_name: Optional[str] = "TNPSC Group 4"
    question_type: Optional[str] = "mcq"
    tags: List[str] = []
    is_bookmarked: bool = False

    model_config = ConfigDict(from_attributes=True)

class QuestionCreate(BaseModel):
    subject_id: Optional[str] = None
    chapter_id: Optional[str] = None
    syllabus_unit_id: Optional[str] = None
    topic_id: Optional[str] = None
    question_text_en: str
    question_text_ta: str
    option_a_en: str
    option_a_ta: str
    option_b_en: str
    option_b_ta: str
    option_c_en: str
    option_c_ta: str
    option_d_en: str
    option_d_ta: str
    option_e_en: Optional[str] = "Answer not known"
    option_e_ta: Optional[str] = "விடை தெரியவில்லை"
    correct_option: str
    explanation_en: Optional[str] = None
    explanation_ta: Optional[str] = None
    difficulty: str = "medium"
    question_source: str = "practice"
    verification_status: str = "verified"
    official_key_ref: Optional[str] = None
    exam_year: Optional[int] = None
    exam_name: str = "TNPSC Group 4"
    tags: List[str] = []

class PracticeSessionRequest(BaseModel):
    mode: str = "quick_quiz"  # 'quick_quiz', 'subject_practice', 'chapter_practice', 'mixed', 'incorrect_retry', 'bookmarks', 'pyq_year'
    subject_id: Optional[str] = None
    chapter_id: Optional[str] = None
    difficulty: Optional[str] = None
    exam_year: Optional[int] = None
    limit: int = 10

class PracticeAnswerItem(BaseModel):
    question_id: str
    selected_option: str
    time_spent_seconds: int = 0

class PracticeSubmitRequest(BaseModel):
    test_type: str = "quick_quiz"
    answers: List[PracticeAnswerItem]

class PracticeResultItem(BaseModel):
    question_id: str
    question: QuestionItem
    selected_option: Optional[str]
    correct_option: str
    is_correct: bool
    explanation_en: Optional[str] = None
    explanation_ta: Optional[str] = None

class PracticeResultResponse(BaseModel):
    attempt_id: str
    total_questions: int
    attempted_questions: int
    correct_answers: int
    incorrect_answers: int
    option_e_count: int = 0
    unattempted: int
    accuracy_percentage: float
    time_spent_seconds: int
    score: float
    xp_earned: int = 0
    results: List[PracticeResultItem]

# ==============================================================================
# 5. MOCK EXAMINATION SCHEMAS
# ==============================================================================

class MockTestListItem(BaseModel):
    id: str
    title_en: str
    title_ta: str
    description_en: Optional[str] = None
    description_ta: Optional[str] = None
    exam_type: str
    duration_minutes: int
    total_questions: int
    total_marks: float
    pass_marks: float
    negative_marking: float
    marks_per_question: float
    is_free: bool
    last_attempt_score: Optional[float] = None
    last_attempt_date: Optional[str] = None
    attempts_count: int = 0

    model_config = ConfigDict(from_attributes=True)

class MockTestCreate(BaseModel):
    title_en: str
    title_ta: str
    description_en: Optional[str] = None
    description_ta: Optional[str] = None
    exam_type: str = "TNPSC Group 4 Full Mock"
    duration_minutes: int = 180
    total_questions: int = 200
    total_marks: float = 300.0
    pass_marks: float = 90.0
    negative_marking: float = 0.0
    marks_per_question: float = 1.5
    is_free: bool = True
    question_ids: List[str] = []

class CustomMockGenerateRequest(BaseModel):
    examination_code: str = "GROUP_4"
    test_mode: str = "custom_mock"  # 'full_length', 'subject', 'chapter', 'topic', 'pyq', 'daily', 'weak_area', 'revision', 'speed', 'custom_mock'
    subject_ids: List[str] = []
    chapter_ids: List[str] = []
    topic_ids: List[str] = []
    exam_year: Optional[int] = None
    difficulty: Optional[str] = "all"
    total_questions: int = Field(default=50, ge=1, le=200)
    duration_minutes: int = Field(default=60, ge=1, le=240)
    marks_per_question: float = Field(default=1.5, ge=0.25, le=10.0)
    negative_marking: float = Field(default=0.0, ge=0.0, le=5.0)

class StartAttemptResponse(BaseModel):
    attempt_id: str
    mock_test_id: Optional[str] = None
    title: str
    duration_minutes: int
    total_questions: int
    started_at: datetime
    questions: List[QuestionItem]
    saved_responses: Dict[str, Dict[str, Any]] = {}

class SaveResponseItem(BaseModel):
    question_id: str
    selected_option: Optional[str] = None
    is_marked_for_review: bool = False
    status: str = "answered"
    time_spent_seconds: int = Field(default=0, ge=0)

    @field_validator("selected_option")
    @classmethod
    def validate_selected_option(cls, v: Optional[str]) -> Optional[str]:
        if v is None or v == "":
            return None
        cleaned = v.strip().upper()
        if cleaned not in {"A", "B", "C", "D", "E"}:
            raise ValueError("selected_option must be one of A, B, C, D, E, or null.")
        return cleaned

class SubmitExamRequest(BaseModel):
    time_spent_seconds: int = Field(default=0, ge=0)
    responses: List[SaveResponseItem] = []

class ExamResultQuestionReview(BaseModel):
    question: QuestionItem
    selected_option: Optional[str] = None
    correct_option: str
    is_correct: bool
    status: str
    time_spent_seconds: int

class SubjectBreakdown(BaseModel):
    subject_title_en: str
    subject_title_ta: str
    total: int
    correct: int
    incorrect: int
    unattempted: int
    accuracy: float
    score: float

class ExamResultResponse(BaseModel):
    attempt_id: str
    mock_test_id: Optional[str] = None
    test_title: str
    total_questions: int
    attempted_questions: int
    correct_answers: int
    incorrect_answers: int
    option_e_count: int = 0
    unattempted: int
    score: float
    total_marks: float
    accuracy_percentage: float
    time_spent_seconds: int
    duration_allowed_minutes: int
    is_qualified: bool
    part_a_tamil_score: float = 0.0
    part_a_tamil_qualified: bool = False
    evaluation_remarks: Optional[str] = None
    subject_breakdown: List[SubjectBreakdown] = []
    chapter_breakdown: List[Dict[str, Any]] = []
    weak_topics: List[str] = []
    strong_topics: List[str] = []
    previous_attempt_score: Optional[float] = None
    score_delta: Optional[float] = None
    recommendations: List[Dict[str, str]] = []
    xp_earned: int = 0
    questions_review: List[ExamResultQuestionReview] = []

class MockComparisonItem(BaseModel):
    attempt_id: str
    test_title: str
    date: str
    score: float
    total_marks: float
    accuracy_percentage: float
    time_spent_seconds: int
    part_a_tamil_score: float
    is_qualified: bool

# ==============================================================================
# 6. SMART REVISION SCHEMAS
# ==============================================================================

class RevisionScheduleItem(BaseModel):
    id: str
    item_type: str
    item_id: str
    topic_name: str
    subject_name: str
    interval_days: int
    repetition_number: int
    ease_factor: float
    next_revision_date: datetime
    last_revision_date: Optional[datetime] = None
    mastery_score: float
    is_due: bool = False

    model_config = ConfigDict(from_attributes=True)

class RevisionRecordRequest(BaseModel):
    schedule_id: str
    performance_rating: int = Field(ge=1, le=5)  # 1: Hard, 3: Good, 5: Perfect recall
    time_spent_seconds: int = 60

class RevisionDashboardResponse(BaseModel):
    total_scheduled: int
    due_today_count: int
    overdue_count: int
    mastered_count: int
    due_items: List[RevisionScheduleItem]
    upcoming_items: List[RevisionScheduleItem]
    recent_history: List[Dict[str, Any]]

# ==============================================================================
# 7. AI TUTOR & QUESTION GENERATOR SCHEMAS
# ==============================================================================

class AIChatRequest(BaseModel):
    message: str
    language: str = "ta"
    topic: Optional[str] = None
    history: List[Dict[str, str]] = []

class AIChatResponse(BaseModel):
    reply: str
    language: str
    retrieved_sources: List[Dict[str, str]] = []
    suggested_followups: List[str] = []

class AIQuestionGenerateRequest(BaseModel):
    subject_id: Optional[str] = None
    chapter_id: Optional[str] = None
    topic: str
    difficulty: str = "medium"
    language: str = "both"
    num_questions: int = 5

class GeneratedMCQItem(BaseModel):
    question_text_en: str
    question_text_ta: str
    option_a_en: str
    option_a_ta: str
    option_b_en: str
    option_b_ta: str
    option_c_en: str
    option_c_ta: str
    option_d_en: str
    option_d_ta: str
    option_e_en: str = "Answer not known"
    option_e_ta: str = "விடை தெரியவில்லை"
    correct_option: str
    explanation_en: str
    explanation_ta: str
    difficulty: str
    syllabus_reference: str

class AIQuestionGenerateResponse(BaseModel):
    generated_count: int
    topic: str
    questions: List[GeneratedMCQItem]

class AIPerformanceAnalysisResponse(BaseModel):
    overall_assessment: str
    overall_assessment_ta: str
    strong_areas: List[str]
    critical_weak_areas: List[str]
    recommended_study_actions: List[Dict[str, str]]
    recommended_questions_count: int


class AIExplainWrongAnswerRequest(BaseModel):
    question_id: str
    selected_option: str
    language: str = "ta"


class AIExplainWrongAnswerResponse(BaseModel):
    question_id: str
    selected_option: str
    correct_option: str
    is_correct: bool
    selected_option_text: str = ""
    correct_option_text: str = ""
    why_selected_is_wrong: str
    why_correct_is_right: str
    underlying_concept: Dict[str, Any] = {}
    related_questions: List[Dict[str, Any]] = []

# ==============================================================================
# 8. CURRENT AFFAIRS & GAMIFICATION SCHEMAS
# ==============================================================================

class CurrentAffairsItem(BaseModel):
    id: str
    title_en: str
    title_ta: str
    summary_en: str
    summary_ta: str
    content_en: Optional[str] = None
    content_ta: Optional[str] = None
    category: str
    publication_date: str
    source: str
    important_facts: List[str] = []
    related_mcqs: List[Dict[str, Any]] = []
    verification_status: str = "verified"
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class CurrentAffairsCreate(BaseModel):
    title_en: str
    title_ta: str
    summary_en: str
    summary_ta: str
    content_en: Optional[str] = None
    content_ta: Optional[str] = None
    category: str
    publication_date: str
    source: str = "Official Govt Press Release / The Hindu"
    important_facts: List[str] = []
    related_mcqs: List[Dict[str, Any]] = []
    tnpsc_relevance: Optional[str] = None
    linked_subject_id: Optional[str] = None
    linked_chapter_id: Optional[str] = None
    linked_topic_id: Optional[str] = None
    source_origin: str = "editorial"

class AchievementItem(BaseModel):
    id: str
    code: str
    title_en: str
    title_ta: str
    description_en: str
    description_ta: str
    badge_icon: str
    category: str
    xp_reward: int
    is_unlocked: bool = False
    earned_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class LeaderboardEntry(BaseModel):
    rank: int
    student_name: str
    xp_points: int
    level: int
    study_streak_days: int
    accuracy_percentage: float

class GamificationOverview(BaseModel):
    xp_points: int
    level: int
    next_level_xp: int
    study_streak_days: int
    unlocked_badges_count: int
    total_badges_count: int
    badges: List[AchievementItem]
    leaderboard_preview: List[LeaderboardEntry]

# ==============================================================================
# 9. DASHBOARD, STUDY PLANNER & ADMIN SCHEMAS
# ==============================================================================

class WeeklyActivityPoint(BaseModel):
    day: str
    questions: int
    accuracy: float

class SubjectAccuracyPoint(BaseModel):
    subject: str
    accuracy: float
    total_attempted: int

class ScoreTrendPoint(BaseModel):
    test_name: str
    score: float
    accuracy: float
    date: str

class StudentDashboardStats(BaseModel):
    preparation_progress_percentage: float
    questions_attempted: int
    mock_tests_completed: int
    average_accuracy: float
    study_streak_days: int
    xp_points: int = 100
    level: int = 1
    weekly_activity: List[WeeklyActivityPoint] = []
    subject_accuracy: List[SubjectAccuracyPoint] = []
    score_trends: List[ScoreTrendPoint] = []
    weak_topics: List[Dict[str, Any]] = []
    recommended_topics: List[Dict[str, Any]] = []
    recent_tests: List[Dict[str, Any]] = []
    today_plan: List[Dict[str, Any]] = []

class StudyPlanCreate(BaseModel):
    target_exam: str = "TNPSC Group 4"
    target_date: Optional[str] = None
    daily_hours: float = 4.0
    strong_subjects: List[str] = []
    weak_subjects: List[str] = []

class StudyPlanItem(BaseModel):
    id: str
    target_exam: str
    target_date: Optional[str] = None
    daily_hours: float
    schedule: Dict[str, Any]
    is_active: bool

    model_config = ConfigDict(from_attributes=True)


class PlannerTaskToggleRequest(BaseModel):
    day_index: int
    slot_index: int


class ReadinessPillar(BaseModel):
    label: str
    score: float
    weight: int
    detail: str


class SubjectTimeMastery(BaseModel):
    subject_id: str
    subject_en: str
    subject_ta: str
    study_time_minutes: int
    chapters_completed: int
    total_chapters: int
    questions_attempted: int
    accuracy: float
    avg_seconds_per_question: float


class AdvancedAnalyticsResponse(BaseModel):
    readiness_score: float
    readiness_band: str
    pillars: List[ReadinessPillar]
    subject_matrix: List[SubjectTimeMastery]
    syllabus_projection: Dict[str, Any]
    mistake_health: Dict[str, int]

class AdminStatsOverview(BaseModel):
    total_students: int
    total_questions: int
    total_mock_tests: int
    total_materials: int
    total_attempts: int
    total_current_affairs: int
    unverified_questions_count: int = 0
    recent_attempts: List[Dict[str, Any]] = []
