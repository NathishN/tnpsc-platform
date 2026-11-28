import {
  AuthResponse, User, Subject, StudyMaterial, Question, MockTest,
  StartAttemptData, ExamResult, CurrentAffairsArticle, DashboardStats,
  StudyPlan, Examination, SyllabusUnit, RevisionDashboardData,
  GamificationOverview, LeaderboardEntry, StudentNote,
  AIExplainWrongAnswerResponse, CACompilation, CAMonthlyExam
} from '../types';

const API_BASE = '/api/v1';

class ApiClient {
  private getHeaders(): HeadersInit {
    const token = localStorage.getItem('tnpsc_token');
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE}${endpoint}`;
    let response = await fetch(url, {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers,
      },
    });

    // Auto-refresh token on 401 if refresh_token exists
    if (response.status === 401) {
      const refreshToken = localStorage.getItem('tnpsc_refresh_token');
      if (refreshToken && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/refresh')) {
        try {
          const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh_token: refreshToken }),
          });
          if (refreshRes.ok) {
            const data: AuthResponse = await refreshRes.json();
            localStorage.setItem('tnpsc_token', data.access_token);
            if (data.refresh_token) {
              localStorage.setItem('tnpsc_refresh_token', data.refresh_token);
            }
            // Retry original request with new token
            response = await fetch(url, {
              ...options,
              headers: {
                ...this.getHeaders(),
                ...options.headers,
              },
            });
          } else {
            // Refresh token invalid/revoked: clear stale session
            localStorage.removeItem('tnpsc_token');
            localStorage.removeItem('tnpsc_refresh_token');
          }
        } catch {
          // Token refresh failed, continue to throw
        }
      }
    }

    if (!response.ok) {
      let errorMsg = `HTTP Error ${response.status}`;
      try {
        const errorData = await response.json();
        errorMsg = errorData.detail || errorData.message || errorMsg;
      } catch (e) {
        // Fallback
      }
      throw new Error(errorMsg);
    }

    return response.json();
  }

  // Auth
  async login(credentials: { email: string; password: string }): Promise<AuthResponse> {
    const res = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (res.refresh_token) {
      localStorage.setItem('tnpsc_refresh_token', res.refresh_token);
    }
    return res;
  }

  async register(data: any): Promise<AuthResponse> {
    const res = await this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (res.refresh_token) {
      localStorage.setItem('tnpsc_refresh_token', res.refresh_token);
    }
    return res;
  }

  async demoLogin(role: 'student'): Promise<AuthResponse> {
    const res = await this.request<AuthResponse>(`/auth/demo-login/${role}`, {
      method: 'POST',
    });
    if (res.refresh_token) {
      localStorage.setItem('tnpsc_refresh_token', res.refresh_token);
    }
    return res;
  }

  async logout(refreshToken?: string | null): Promise<void> {
    try {
      await this.request('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refreshToken || undefined }),
      });
    } catch {
      // Ignore network/401 errors during local logout cleanup
    }
  }

  async getMe(): Promise<User> {
    return this.request<User>('/auth/me');
  }

  async updateProfile(data: any): Promise<User> {
    return this.request<User>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Examinations & Syllabus
  async getExaminations(): Promise<Examination[]> {
    return this.request<Examination[]>('/syllabus/examinations');
  }

  async getSyllabusUnits(examCode: string = 'GROUP_4'): Promise<SyllabusUnit[]> {
    return this.request<SyllabusUnit[]>(`/syllabus/units?exam_code=${examCode}`);
  }

  async getSyllabus(): Promise<Subject[]> {
    return this.request<Subject[]>('/syllabus');
  }

  async toggleChapterComplete(chapterId: string): Promise<{ chapter_id: string; is_completed: boolean }> {
    return this.request(`/syllabus/chapters/${chapterId}/toggle-complete`, {
      method: 'POST',
    });
  }

  // Study Materials
  async getMaterials(params?: { subject_id?: string; chapter_id?: string; material_type?: string; search?: string }): Promise<StudyMaterial[]> {
    const query = new URLSearchParams();
    if (params?.subject_id) query.append('subject_id', params.subject_id);
    if (params?.chapter_id) query.append('chapter_id', params.chapter_id);
    if (params?.material_type) query.append('material_type', params.material_type);
    if (params?.search) query.append('search', params.search);
    return this.request<StudyMaterial[]>(`/materials?${query.toString()}`);
  }

  async getMaterialDetail(id: string): Promise<StudyMaterial> {
    return this.request<StudyMaterial>(`/materials/${id}`);
  }

  async toggleBookmarkMaterial(materialId: string): Promise<{ material_id: string; is_bookmarked: boolean }> {
    return this.request(`/materials/${materialId}/bookmark`, {
      method: 'POST',
    });
  }

  // Student Notes
  async getStudentNotes(chapterId?: string): Promise<StudentNote[]> {
    const q = chapterId ? `?chapter_id=${chapterId}` : '';
    return this.request<StudentNote[]>(`/notes${q}`);
  }

  async createStudentNote(data: { chapter_id?: string; material_id?: string; title: string; content: string; highlight_color?: string }): Promise<StudentNote> {
    return this.request<StudentNote>('/notes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteStudentNote(noteId: string): Promise<{ status: string; id: string }> {
    return this.request<{ status: string; id: string }>(`/notes/${noteId}`, {
      method: 'DELETE',
    });
  }

  // Questions & Practice
  async startPracticeSession(config: {
    mode: string;
    subject_id?: string;
    chapter_id?: string;
    difficulty?: string;
    exam_year?: number;
    limit?: number;
  }): Promise<Question[]> {
    return this.request<Question[]>('/questions/practice-session', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  }

  async submitPracticeSession(data: {
    test_type: string;
    answers: { question_id: string; selected_option: string; time_spent_seconds: number }[];
  }): Promise<any> {
    return this.request('/questions/practice-session/submit', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Alias for backward compatibility
  async submitPractice(data: any): Promise<any> {
    return this.submitPracticeSession(data);
  }

  async toggleBookmarkQuestion(questionId: string): Promise<{ question_id: string; is_bookmarked: boolean }> {
    return this.request(`/questions/${questionId}/bookmark`, {
      method: 'POST',
    });
  }

  async reportQuestion(questionId: string, reason: string): Promise<{ message: string }> {
    return this.request(`/questions/${questionId}/report?reason=${encodeURIComponent(reason)}`, {
      method: 'POST',
    });
  }

  // Mock Tests
  async getMockTests(): Promise<MockTest[]> {
    return this.request<MockTest[]>('/mock-tests');
  }

  async startExam(testId: string): Promise<StartAttemptData> {
    return this.request<StartAttemptData>(`/mock-tests/${testId}/start`, {
      method: 'POST',
    });
  }

  async generateCustomMockTest(config: {
    examination_code?: string;
    test_mode?: string;
    subject_ids?: string[];
    chapter_ids?: string[];
    topic_ids?: string[];
    exam_year?: number;
    difficulty?: string;
    total_questions: number;
    duration_minutes: number;
    marks_per_question?: number;
    negative_marking?: number;
  }): Promise<StartAttemptData> {
    return this.request<StartAttemptData>('/mock-tests/generate-custom', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  }

  async saveResponse(attemptId: string, data: {
    question_id: string;
    selected_option?: string;
    is_marked_for_review?: boolean;
    status: string;
    time_spent_seconds: number;
  }): Promise<any> {
    return this.request(`/mock-tests/attempts/${attemptId}/save-response`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async submitExam(attemptId: string, data: {
    time_spent_seconds: number;
    responses: {
      question_id: string;
      selected_option?: string;
      is_marked_for_review: boolean;
      status: string;
      time_spent_seconds: number;
    }[];
  }): Promise<ExamResult> {
    return this.request<ExamResult>(`/mock-tests/attempts/${attemptId}/submit`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getAttemptResult(attemptId: string): Promise<ExamResult> {
    return this.request<ExamResult>(`/mock-tests/attempts/${attemptId}`);
  }

  async getMockComparison(): Promise<any[]> {
    return this.request<any[]>('/mock-tests/compare');
  }

  // Smart Spaced Revision
  async getRevisionDashboard(): Promise<RevisionDashboardData> {
    return this.request<RevisionDashboardData>('/revision/dashboard');
  }

  async recordRevision(scheduleId: string, rating: number, timeSpentSeconds: number = 60): Promise<any> {
    return this.request('/revision/record', {
      method: 'POST',
      body: JSON.stringify({
        schedule_id: scheduleId,
        performance_rating: rating,
        time_spent_seconds: timeSpentSeconds,
      }),
    });
  }

  async getRevisionQuiz(limit: number = 10): Promise<Question[]> {
    return this.request<Question[]>(`/revision/quiz?limit=${limit}`);
  }

  // Gamification
  async getGamificationOverview(): Promise<GamificationOverview> {
    return this.request<GamificationOverview>('/gamification/overview');
  }

  async getLeaderboard(): Promise<LeaderboardEntry[]> {
    return this.request<LeaderboardEntry[]>('/gamification/leaderboard');
  }

  // PYQs
  async getPYQs(params?: {
    year?: number;
    subject_id?: string;
    chapter_id?: string;
    topic_id?: string;
    difficulty?: string;
    exam_name?: string;
    question_type?: string;
    only_bookmarked?: boolean;
    only_incorrect?: boolean;
    only_unattempted?: boolean;
  }): Promise<Question[]> {
    const query = new URLSearchParams();
    if (params?.year) query.append('year', params.year.toString());
    if (params?.subject_id) query.append('subject_id', params.subject_id);
    if (params?.chapter_id) query.append('chapter_id', params.chapter_id);
    if (params?.topic_id) query.append('topic_id', params.topic_id);
    if (params?.difficulty) query.append('difficulty', params.difficulty);
    if (params?.exam_name) query.append('exam_name', params.exam_name);
    if (params?.question_type) query.append('question_type', params.question_type);
    if (params?.only_bookmarked) query.append('only_bookmarked', 'true');
    if (params?.only_incorrect) query.append('only_incorrect', 'true');
    if (params?.only_unattempted) query.append('only_unattempted', 'true');
    return this.request<Question[]>(`/pyq?${query.toString()}`);
  }

  async getPYQAnalytics(examName?: string): Promise<any> {
    const q = examName && examName !== 'all' ? `?exam_name=${encodeURIComponent(examName)}` : '';
    return this.request(`/pyq/analytics${q}`);
  }

  async getRelatedQuestions(questionId: string): Promise<{ official_pyqs: Question[]; practice_questions: Question[] }> {
    return this.request(`/pyq/${questionId}/related`);
  }

  async getPYQYears(): Promise<number[]> {
    return this.request<number[]>('/pyq/years');
  }

  // Current Affairs
  async getCurrentAffairs(params?: string | {
    category?: string; search?: string; month?: string;
    only_bookmarked?: boolean; linked_subject_id?: string;
  }): Promise<CurrentAffairsArticle[]> {
    const query = new URLSearchParams();
    if (typeof params === 'string') {
      if (params) query.append('category', params);
    } else if (params) {
      if (params.category) query.append('category', params.category);
      if (params.search) query.append('search', params.search);
      if (params.month) query.append('month', params.month);
      if (params.only_bookmarked) query.append('only_bookmarked', 'true');
      if (params.linked_subject_id) query.append('linked_subject_id', params.linked_subject_id);
    }
    return this.request<CurrentAffairsArticle[]>(`/current-affairs?${query.toString()}`);
  }

  async getDailyQuizMCQs(): Promise<any[]> {
    return this.request<any[]>('/current-affairs/daily-quiz');
  }

  async getCACategories(): Promise<{ key: string; label_en: string; label_ta: string }[]> {
    return this.request('/current-affairs/categories');
  }

  async getCACompilations(period: string, date?: string, month?: string): Promise<CACompilation> {
    const q = new URLSearchParams({ period });
    if (date) q.append('date', date);
    if (month) q.append('month', month);
    return this.request(`/current-affairs/compilations?${q.toString()}`);
  }

  async getCAMonthlyExam(month?: string): Promise<CAMonthlyExam> {
    const q = month ? `?month=${month}` : '';
    return this.request(`/current-affairs/monthly-exam${q}`);
  }

  async toggleBookmarkArticle(articleId: string): Promise<{ article_id: string; is_bookmarked: boolean }> {
    return this.request(`/current-affairs/${articleId}/bookmark`, { method: 'POST' });
  }

  async getStaticGKLink(articleId: string): Promise<any> {
    return this.request(`/current-affairs/${articleId}/static-gk`);
  }

  // AI Tutor & Generator
  async chatWithAI(message: string, language: string = 'ta', history: any[] = []): Promise<any> {
    return this.request('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message, language, history }),
    });
  }

  async generateAIQuestions(data: { topic: string; difficulty?: string; num_questions?: number; subject_id?: string }): Promise<any> {
    return this.request('/ai/generate-questions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getPersonalizedRecommendations(): Promise<any[]> {
    return this.request<any[]>('/ai/recommendations');
  }

  async getPerformanceInsights(): Promise<any> {
    return this.request('/ai/performance-insights');
  }

  async getAIInsights(): Promise<any> {
    return this.getPerformanceInsights();
  }

  async explainWrongAnswer(questionId: string, selectedOption: string, language: string = 'ta'): Promise<AIExplainWrongAnswerResponse> {
    return this.request<AIExplainWrongAnswerResponse>('/ai/explain-wrong-answer', {
      method: 'POST',
      body: JSON.stringify({ question_id: questionId, selected_option: selectedOption, language }),
    });
  }

  async getAIConversationHistory(): Promise<{ messages: any[]; total: number }> {
    return this.request('/ai/conversations');
  }

  // Analytics & Dashboard
  async getDashboardStats(): Promise<DashboardStats> {
    return this.request<DashboardStats>('/analytics/dashboard-stats');
  }

  async getAdvancedAnalytics(): Promise<any> {
    return this.request('/analytics/advanced');
  }

  // Study Planner
  async getStudyPlan(): Promise<StudyPlan> {
    return this.request<StudyPlan>('/planner');
  }

  async generateStudyPlan(data: any): Promise<StudyPlan> {
    return this.request<StudyPlan>('/planner/generate', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async togglePlannerTask(dayIndex: number, slotIndex: number): Promise<StudyPlan> {
    return this.request<StudyPlan>('/planner/tasks/toggle', {
      method: 'POST',
      body: JSON.stringify({ day_index: dayIndex, slot_index: slotIndex }),
    });
  }

  async rebalanceStudyPlan(): Promise<StudyPlan> {
    return this.request<StudyPlan>('/planner/rebalance', {
      method: 'POST',
    });
  }

  // Admin
  async getAdminOverview(): Promise<any> {
    return this.request('/admin/overview');
  }

  async createMockTest(data: any): Promise<any> {
    return this.request('/admin/mock-tests', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getAdminQuestions(page: number = 1, limit: number = 50, filters?: any): Promise<any> {
    const q = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
    if (filters?.subject_id) q.append('subject_id', filters.subject_id);
    if (filters?.source) q.append('source', filters.source);
    if (filters?.verification_status) q.append('verification_status', filters.verification_status);
    return this.request(`/admin/questions?${q.toString()}`);
  }

  async addQuestion(questionData: any): Promise<Question> {
    return this.request<Question>('/admin/questions', {
      method: 'POST',
      body: JSON.stringify(questionData),
    });
  }

  async approveQuestion(questionId: string): Promise<any> {
    return this.request(`/admin/questions/${questionId}/approve`, {
      method: 'POST',
    });
  }

  async deleteQuestion(questionId: string): Promise<any> {
    return this.request(`/admin/questions/${questionId}`, {
      method: 'DELETE',
    });
  }

  async getAdminStudents(): Promise<any[]> {
    return this.request('/admin/students');
  }

  async toggleStudentStatus(studentId: string): Promise<any> {
    return this.request(`/admin/students/${studentId}/toggle-status`, {
      method: 'POST',
    });
  }

  async getAuditLogs(): Promise<any[]> {
    return this.request<any[]>('/admin/audit-logs');
  }

  // --- Historical Chronology & Year Master API ---
  async getChronologyStats(): Promise<{
    total_events: number;
    total_questions: number;
    categories: Record<string, number>;
    eras: Record<string, number>;
  }> {
    return this.request('/chronology/stats');
  }

  async getTimelineEvents(filters?: {
    category?: string;
    importance?: string;
    era?: string;
    search?: string;
    limit?: number;
    sort_dir?: string;
  }): Promise<any[]> {
    const q = new URLSearchParams();
    if (filters?.category) q.append('category', filters.category);
    if (filters?.importance) q.append('importance', filters.importance);
    if (filters?.era) q.append('era', filters.era);
    if (filters?.search) q.append('search', filters.search);
    if (filters?.limit) q.append('limit', filters.limit.toString());
    if (filters?.sort_dir) q.append('sort_dir', filters.sort_dir);
    return this.request(`/chronology/timeline?${q.toString()}`);
  }

  async getChronologyChallenge(category?: string, count: number = 4): Promise<any> {
    const q = new URLSearchParams();
    if (category) q.append('category', category);
    q.append('count', count.toString());
    return this.request(`/chronology/challenge?${q.toString()}`);
  }

  async verifyChronologyOrder(eventIds: string[]): Promise<any> {
    return this.request('/chronology/verify-order', {
      method: 'POST',
      body: JSON.stringify({ event_ids: eventIds }),
    });
  }

  async getChronologyQuestions(params?: {
    category?: string;
    difficulty?: string;
    limit?: number;
  }): Promise<any[]> {
    const q = new URLSearchParams();
    if (params?.category) q.append('category', params.category);
    if (params?.difficulty) q.append('difficulty', params.difficulty);
    if (params?.limit) q.append('limit', (params.limit || 20).toString());
    return this.request(`/chronology/questions?${q.toString()}`);
  }

  // --- Aptitude & Mental Ability API ---
  async getAptitudeStats(): Promise<{
    total_questions: number;
    total_formulas: number;
    topics: Record<string, number>;
    difficulties: Record<string, number>;
    sets: Record<string, number>;
  }> {
    return this.request('/aptitude/stats');
  }

  async getAptitudeFormulas(filters?: {
    stage?: number;
    topic_key?: string;
    search?: string;
  }): Promise<any[]> {
    const q = new URLSearchParams();
    if (filters?.stage) q.append('stage', filters.stage.toString());
    if (filters?.topic_key) q.append('topic_key', filters.topic_key);
    if (filters?.search) q.append('search', filters.search);
    return this.request(`/aptitude/formulas?${q.toString()}`);
  }

  async getAptitudeQuestions(params?: {
    topic?: string;
    difficulty?: string;
    set_name?: string;
    limit?: number;
    randomize?: boolean;
  }): Promise<any[]> {
    const q = new URLSearchParams();
    if (params?.topic) q.append('topic', params.topic);
    if (params?.difficulty) q.append('difficulty', params.difficulty);
    if (params?.set_name) q.append('set_name', params.set_name);
    if (params?.limit) q.append('limit', (params.limit || 400).toString());
    if (params?.randomize !== undefined) q.append('randomize', params.randomize.toString());
    return this.request(`/aptitude/questions?${q.toString()}`);
  }

  async getAptitudeChallenge(count: number = 5): Promise<any> {
    return this.request(`/aptitude/challenge?count=${count}`);
  }

  async verifyAptitudeChallenge(answers: Record<string, string>): Promise<any> {
    return this.request('/aptitude/verify-challenge', {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
  }

  // --- Centralized Educational Content CMS (Sprint 3) ---
  async getPublishedChapters(params?: { subject_code?: string; difficulty?: string; search?: string }): Promise<any[]> {
    const q = new URLSearchParams();
    if (params?.subject_code) q.append('subject_code', params.subject_code);
    if (params?.difficulty) q.append('difficulty', params.difficulty);
    if (params?.search) q.append('search', params.search);
    return this.request(`/content/chapters?${q.toString()}`);
  }

  async getAdminChapters(params?: { subject_code?: string; status?: string; verification_status?: string; search?: string }): Promise<any[]> {
    const q = new URLSearchParams();
    if (params?.subject_code) q.append('subject_code', params.subject_code);
    if (params?.status) q.append('status', params.status);
    if (params?.verification_status) q.append('verification_status', params.verification_status);
    if (params?.search) q.append('search', params.search);
    return this.request(`/content/admin/chapters?${q.toString()}`);
  }

  async createAdminChapter(data: Record<string, any>): Promise<any> {
    return this.request('/content/admin/chapters', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateAdminChapter(chapterId: string, data: Record<string, any>): Promise<any> {
    return this.request(`/content/admin/chapters/${chapterId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async getChapterVersions(chapterId: string): Promise<any[]> {
    return this.request(`/content/admin/chapters/${chapterId}/versions`);
  }

  async verifyAdminChapter(chapterId: string): Promise<any> {
    return this.request(`/content/admin/chapters/${chapterId}/verify`, { method: 'POST' });
  }

  async publishAdminChapter(chapterId: string): Promise<any> {
    return this.request(`/content/admin/chapters/${chapterId}/publish`, { method: 'POST' });
  }

  async unpublishAdminChapter(chapterId: string): Promise<any> {
    return this.request(`/content/admin/chapters/${chapterId}/unpublish`, { method: 'POST' });
  }

  // --- Wrong Answer Notebook (Sprint 4) ---
  async getWrongAnswers(params?: {
    status?: 'unresolved' | 'resolved' | 'all';
    subject_id?: string;
    chapter_id?: string;
    repeated_only?: boolean;
  }): Promise<any[]> {
    const q = new URLSearchParams();
    if (params?.status) q.append('status', params.status);
    if (params?.subject_id) q.append('subject_id', params.subject_id);
    if (params?.chapter_id) q.append('chapter_id', params.chapter_id);
    if (params?.repeated_only) q.append('repeated_only', 'true');
    return this.request(`/wrong-answers?${q.toString()}`);
  }

  async getWrongAnswerStats(): Promise<any> {
    return this.request('/wrong-answers/stats');
  }

  async retryWrongAnswer(entryId: string, selectedOption: string, timeSpentSeconds: number = 15): Promise<any> {
    return this.request(`/wrong-answers/${entryId}/retry`, {
      method: 'POST',
      body: JSON.stringify({ selected_option: selectedOption, time_spent_seconds: timeSpentSeconds }),
    });
  }

  // --- Connected Chapter LMS (Sprint 4) ---
  async getLMSDashboard(): Promise<any> {
    return this.request('/lms/dashboard');
  }

  async getLMSChapter(chapterId: string): Promise<any> {
    return this.request(`/lms/chapters/${chapterId}`);
  }

  async startLMSChapter(chapterId: string, topicId?: string): Promise<any> {
    const q = topicId ? `?topic_id=${encodeURIComponent(topicId)}` : '';
    return this.request(`/lms/chapters/${chapterId}/start${q}`, { method: 'POST' });
  }

  async updateLMSChapterProgress(
    chapterId: string,
    data: { time_spent_seconds?: number; lessons_completed_delta?: number; questions_attempted_delta?: number; last_topic_id?: string }
  ): Promise<any> {
    return this.request(`/lms/chapters/${chapterId}/progress`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async completeLMSChapter(chapterId: string): Promise<any> {
    return this.request(`/lms/chapters/${chapterId}/complete`, { method: 'POST' });
  }

  async submitLMSChapterTest(
    chapterId: string,
    answers: { question_id: string; selected_option: string }[],
    timeSpentSeconds: number = 60
  ): Promise<any> {
    return this.request(`/lms/chapters/${chapterId}/chapter-test/submit`, {
      method: 'POST',
      body: JSON.stringify({ time_spent_seconds: timeSpentSeconds, answers }),
    });
  }

  async syncBookmarksToRevision(): Promise<{ synced_count: number; total_bookmarks: number }> {
    return this.request('/revision/sync-bookmarks', { method: 'POST' });
  }
}

export const api = new ApiClient();
