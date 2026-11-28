export type Language = 'ta' | 'en';

export interface User {
  id: string;
  full_name: string;
  email: string;
  mobile?: string;
  role: 'student' | 'admin' | 'editor';
  preferred_language: 'ta' | 'en';
  preparation_level: 'beginner' | 'intermediate' | 'advanced';
  profile?: UserProfile;
}

export interface UserProfile {
  target_exam: string;
  target_date?: string;
  daily_study_hours: number;
  strong_subjects: string[];
  weak_subjects: string[];
  study_streak_days: number;
  xp_points?: number;
  level?: number;
  last_active_date?: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  user: User;
}

export interface ExaminationPattern {
  id: string;
  pattern_name: string;
  total_questions: number;
  total_marks: number;
  duration_minutes: number;
  marks_per_question: number;
  negative_marking: number;
  min_qualifying_marks: number;
  part_a_qualifying_marks: number;
  has_option_e: boolean;
  is_default: boolean;
}

export interface SyllabusUnit {
  id: string;
  unit_number: number;
  unit_code: string;
  title_en: string;
  title_ta: string;
  description_en?: string;
  description_ta?: string;
  allocated_questions: number;
  order: number;
}

export interface Examination {
  id: string;
  code: string;
  syllabus_code: string;
  title_en: string;
  title_ta: string;
  standard: string;
  description_en?: string;
  description_ta?: string;
  patterns: ExaminationPattern[];
}

export interface Topic {
  id: string;
  chapter_id: string;
  title_en: string;
  title_ta: string;
  order: number;
}

export interface Chapter {
  id: string;
  title_en: string;
  title_ta: string;
  description_en?: string;
  description_ta?: string;
  important_points: string[];
  samacheer_book_ref?: string;
  order: number;
  is_completed?: boolean;
  materials_count: number;
  questions_count: number;
  topics?: Topic[];
}

export interface Subject {
  id: string;
  code: string;
  title_en: string;
  title_ta: string;
  description_en?: string;
  description_ta?: string;
  category: 'tamil_eligibility' | 'general_studies' | 'aptitude';
  icon: string;
  order: number;
  completed_chapters: number;
  total_chapters: number;
  progress_percentage: number;
  chapters: Chapter[];
}

export interface StudyMaterial {
  id: string;
  subject_id: string;
  subject_title_en?: string;
  subject_title_ta?: string;
  chapter_id?: string;
  chapter_title_en?: string;
  chapter_title_ta?: string;
  title_en: string;
  title_ta: string;
  description_en?: string;
  description_ta?: string;
  material_type: string;
  file_url?: string;
  content_text_en?: string;
  content_text_ta?: string;
  language: string;
  estimated_read_minutes: number;
  views_count: number;
  is_bookmarked?: boolean;
  is_completed?: boolean;
  created_at: string;
}

export interface StudentNote {
  id: string;
  chapter_id?: string;
  material_id?: string;
  title: string;
  content: string;
  highlight_color: string;
  created_at: string;
  updated_at: string;
}

export interface Question {
  id: string;
  subject_id?: string;
  subject_name_en?: string;
  subject_name_ta?: string;
  chapter_id?: string;
  chapter_name_en?: string;
  chapter_name_ta?: string;
  syllabus_unit_id?: string;
  topic_id?: string;
  question_text_en: string;
  question_text_ta: string;
  option_a_en: string;
  option_a_ta: string;
  option_b_en: string;
  option_b_ta: string;
  option_c_en: string;
  option_c_ta: string;
  option_d_en: string;
  option_d_ta: string;
  option_e_en?: string;
  option_e_ta?: string;
  correct_option?: string;
  explanation_en?: string;
  explanation_ta?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question_source: string;
  verification_status?: string;
  official_key_ref?: string;
  exam_year?: number;
  exam_name?: string;
  question_type?: 'mcq' | 'descriptive';
  tags: string[];
  is_bookmarked?: boolean;
}

export interface MockTest {
  id: string;
  title_en: string;
  title_ta: string;
  description_en?: string;
  description_ta?: string;
  exam_type: string;
  duration_minutes: number;
  total_questions: number;
  total_marks: number;
  pass_marks: number;
  negative_marking: number;
  marks_per_question: number;
  is_free: boolean;
  last_attempt_score?: number;
  last_attempt_date?: string;
  attempts_count: number;
}

export interface StartAttemptData {
  attempt_id: string;
  mock_test_id?: string;
  title: string;
  duration_minutes: number;
  total_questions: number;
  started_at: string;
  questions: Question[];
  saved_responses?: Record<string, {
    selected_option?: string;
    is_marked_for_review?: boolean;
    status: string;
    time_spent_seconds?: number;
  }>;
}

export interface SubjectBreakdown {
  subject_title_en: string;
  subject_title_ta: string;
  total: number;
  correct: number;
  incorrect: number;
  unattempted: number;
  accuracy: number;
  score: number;
}

export interface ExamResult {
  attempt_id: string;
  mock_test_id?: string;
  test_title: string;
  total_questions: number;
  attempted_questions: number;
  correct_answers: number;
  incorrect_answers: number;
  option_e_count?: number;
  unattempted: number;
  score: number;
  total_marks: number;
  accuracy_percentage: number;
  time_spent_seconds: number;
  duration_allowed_minutes: number;
  is_qualified: boolean;
  part_a_tamil_score: number;
  part_a_tamil_qualified: boolean;
  evaluation_remarks?: string;
  subject_breakdown: SubjectBreakdown[];
  weak_topics: string[];
  strong_topics: string[];
  xp_earned?: number;
  questions_review: {
    question: Question;
    selected_option?: string;
    correct_option: string;
    is_correct: boolean;
    status: string;
    time_spent_seconds: number;
  }[];
}

export interface RevisionScheduleItem {
  id: string;
  item_type: string;
  item_id: string;
  topic_name: string;
  subject_name: string;
  interval_days: number;
  repetition_number: number;
  ease_factor: number;
  next_revision_date: string;
  last_revision_date?: string;
  mastery_score: number;
  is_due: boolean;
}

export interface RevisionDashboardData {
  total_scheduled: number;
  due_today_count: number;
  overdue_count: number;
  mastered_count: number;
  due_items: RevisionScheduleItem[];
  upcoming_items: RevisionScheduleItem[];
  recent_history: {
    id: string;
    revised_at: string;
    performance_rating: number;
    time_spent_seconds: number;
  }[];
}

export interface Achievement {
  id: string;
  code: string;
  title_en: string;
  title_ta: string;
  description_en: string;
  description_ta: string;
  badge_icon: string;
  category: string;
  xp_reward: number;
  is_unlocked: boolean;
  earned_at?: string;
}

export interface LeaderboardEntry {
  rank: number;
  student_name: string;
  xp_points: number;
  level: number;
  study_streak_days: number;
  accuracy_percentage: number;
}

export interface GamificationOverview {
  xp_points: number;
  level: number;
  next_level_xp: number;
  study_streak_days: number;
  unlocked_badges_count: number;
  total_badges_count: number;
  badges: Achievement[];
  leaderboard_preview: LeaderboardEntry[];
}

export interface CurrentAffairsArticle {
  id: string;
  title_en: string;
  title_ta: string;
  summary_en: string;
  summary_ta: string;
  content_en?: string;
  content_ta?: string;
  category: string;
  publication_date: string;
  source: string;
  important_facts: string[];
  related_mcqs: any[];
  verification_status?: string;
  tnpsc_relevance?: string;
  linked_subject_id?: string;
  linked_chapter_id?: string;
  is_bookmarked?: boolean;
  created_at: string;
}

export interface DashboardStats {
  preparation_progress_percentage: number;
  questions_attempted: number;
  mock_tests_completed: number;
  average_accuracy: number;
  study_streak_days: number;
  xp_points?: number;
  level?: number;
  weekly_activity: { day: string; questions: number; accuracy: number }[];
  subject_accuracy: { subject: string; subject_ta?: string; accuracy: number; total_attempted?: number }[];
  score_trends: { test_name: string; score: number; accuracy: number; date: string }[];
  weak_topics: { topic: string; subject: string; accuracy: number }[];
  recommended_topics: { topic: string; subject: string; reason: string }[];
  recent_tests: any[];
  today_plan: any[];
}

export interface MockComparisonItem {
  id: string;
  mock_test_id?: string;
  mock_title?: string;
  attempt_date?: string;
  test_title_en?: string;
  test_title_ta?: string;
  score: number;
  total_marks: number;
  accuracy_percentage: number;
  completed_at?: string;
  time_spent_seconds?: number;
}

export interface RecommendationItem {
  id?: string;
  title_en: string;
  title_ta: string;
  type: string;
  reason_en: string;
  reason_ta: string;
  action_url: string;
}

export type RevisionDashboard = RevisionDashboardData;

export interface StudyPlan {
  id: string;
  target_exam: string;
  target_date?: string;
  daily_hours: number;
  schedule: Record<string, any>;
  is_active: boolean;
}

export interface AdvancedAnalyticsData {
  readiness_score: number;
  readiness_band: string;
  pillars: {
    label: string;
    score: number;
    weight: number;
    detail: string;
  }[];
  subject_matrix: {
    subject_id: string;
    subject_en: string;
    subject_ta: string;
    study_time_minutes: number;
    chapters_completed: number;
    total_chapters: number;
    questions_attempted: number;
    accuracy: number;
    avg_seconds_per_question: number;
  }[];
  syllabus_projection: {
    total_chapters: number;
    completed_chapters: number;
    remaining_chapters: number;
    completion_percentage: number;
    daily_hours_assumed: number;
    estimated_days_to_complete: number;
    projected_completion_date: string;
  };
  mistake_health: {
    unresolved_mistakes: number;
    resolved_mistakes: number;
    repeated_mistakes: number;
    due_revisions: number;
    mastered_revisions: number;
  };
}

export interface AIChatMessage {
  role: 'user' | 'assistant';
  content: string;
  retrieved_sources?: { source_title: string; content_snippet: string; type: string; reference?: string }[];
  suggested_followups?: string[];
}

export interface AIExplainWrongAnswerResponse {
  question_id: string;
  selected_option: string;
  correct_option: string;
  is_correct: boolean;
  selected_option_text: string;
  correct_option_text: string;
  why_selected_is_wrong: string;
  why_correct_is_right: string;
  underlying_concept: {
    chapter?: { id: string; title_en: string; title_ta: string } | null;
    subject?: { id: string; title_en: string; title_ta: string; code: string } | null;
  };
  related_questions: { id: string; question_text: string; exam_year?: number; exam_name?: string; difficulty: string }[];
}

export interface CACompilation {
  period: string;
  count: number;
  articles: {
    id: string;
    title_en: string;
    title_ta: string;
    summary_en: string;
    summary_ta: string;
    category: string;
    publication_date: string;
    important_facts: string[];
  }[];
}

export interface CAMonthlyExam {
  month: string;
  total_articles: number;
  total_questions: number;
  questions: any[];
}

export interface EducationalChapter {
  id: string;
  slug: string;
  subject_code: string;
  unit_code?: string;
  chapter_number: number;
  topic?: string;
  subtopic?: string;
  title_en: string;
  title_ta: string;
  learning_objectives: string[];
  beginner_explanation_en?: string;
  beginner_explanation_ta?: string;
  detailed_notes_en?: string;
  detailed_notes_ta?: string;
  important_facts: string[];
  examples: string[];
  tables: Record<string, any>[];
  memory_techniques: string[];
  pyq_ids: string[];
  practice_mcq_ids: string[];
  references: string[];
  difficulty: string;
  learning_duration_minutes: number;
  revision_summary_en?: string;
  revision_summary_ta?: string;
  status: 'draft' | 'in_review' | 'published' | 'unpublished';
  verification_status: 'unverified' | 'verified' | 'ai_generated';
  source_origin: string;
  current_version: number;
  verified_at?: string;
  published_at?: string;
  created_at: string;
  updated_at: string;
}

export interface ContentVersion {
  id: string;
  chapter_id: string;
  version_number: number;
  change_summary: string;
  edited_by?: string;
  snapshot_json: Record<string, any>;
  created_at: string;
}

export interface WrongAnswerEntry {
  id: string;
  question_id: string;
  selected_option?: string;
  correct_option: string;
  source_type: string;
  source_attempt_id?: string;
  mistake_count: number;
  consecutive_correct_count: number;
  is_resolved: boolean;
  first_wrong_at: string;
  last_wrong_at: string;
  last_retried_at?: string;
  resolved_at?: string;
  question: Question;
}

export interface WrongAnswerStats {
  total: number;
  unresolved: number;
  resolved: number;
  repeated_mistakes: number;
  mastery_threshold: number;
  by_subject: { subject_id: string; title_en: string; title_ta: string; unresolved: number; resolved: number }[];
  by_chapter: { chapter_id: string; title_en: string; title_ta: string; unresolved: number; resolved: number }[];
}

export interface LMSDashboardData {
  overall_progress_percentage: number;
  total_chapters: number;
  chapters_started: number;
  chapters_completed: number;
  total_study_time_seconds: number;
  questions_attempted: number;
  average_chapter_score: number;
  resume_chapter?: {
    chapter_id: string;
    subject_id: string;
    title_en: string;
    title_ta: string;
    last_topic_id?: string;
    progress_percentage: number;
    last_accessed: string;
  } | null;
  subjects: any[];
}
