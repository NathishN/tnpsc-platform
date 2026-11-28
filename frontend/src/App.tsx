import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineBanner } from './components/OfflineBanner';

// Layouts (lightweight, always loaded)
import { PublicLayout } from './layouts/PublicLayout';
import { StudentLayout } from './layouts/StudentLayout';
import { AdminLayout } from './layouts/AdminLayout';

// Lightweight entry pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

// Lazy-loaded pages for fast initial load and smooth navigation
const StudentDashboardPage = lazy(() => import('./pages/StudentDashboardPage').then((m) => ({ default: m.StudentDashboardPage })));
const SyllabusPage = lazy(() => import('./pages/SyllabusPage').then((m) => ({ default: m.SyllabusPage })));
const StudyMaterialsPage = lazy(() => import('./pages/StudyMaterialsPage').then((m) => ({ default: m.StudyMaterialsPage })));
const PracticeZonePage = lazy(() => import('./pages/PracticeZonePage').then((m) => ({ default: m.PracticeZonePage })));
const MockTestsPage = lazy(() => import('./pages/MockTestsPage').then((m) => ({ default: m.MockTestsPage })));
const ExamEnginePage = lazy(() => import('./pages/ExamEnginePage').then((m) => ({ default: m.ExamEnginePage })));
const PYQPage = lazy(() => import('./pages/PYQPage').then((m) => ({ default: m.PYQPage })));
const CurrentAffairsPage = lazy(() => import('./pages/CurrentAffairsPage').then((m) => ({ default: m.CurrentAffairsPage })));
const AITutorPage = lazy(() => import('./pages/AITutorPage').then((m) => ({ default: m.AITutorPage })));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage })));
const StudyPlannerPage = lazy(() => import('./pages/StudyPlannerPage').then((m) => ({ default: m.StudyPlannerPage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const RevisionPage = lazy(() => import('./pages/RevisionPage').then((m) => ({ default: m.RevisionPage })));
const WrongAnswerNotebookPage = lazy(() => import('./pages/WrongAnswerNotebookPage').then((m) => ({ default: m.WrongAnswerNotebookPage })));
const ChapterLearningPage = lazy(() => import('./pages/ChapterLearningPage').then((m) => ({ default: m.ChapterLearningPage })));
const LeaderboardPage = lazy(() => import('./pages/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage })));
const HistoricalChronologyPage = lazy(() => import('./pages/HistoricalChronologyPage').then((m) => ({ default: m.HistoricalChronologyPage })));
const AptitudeMasterPage = lazy(() => import('./pages/AptitudeMasterPage').then((m) => ({ default: m.AptitudeMasterPage })));
const EnglishGrammarPage = lazy(() => import('./pages/EnglishGrammarPage').then((m) => ({ default: m.EnglishGrammarPage })));
const TamilGrammarPage = lazy(() => import('./pages/TamilGrammarPage').then((m) => ({ default: m.TamilGrammarPage })));
const HistoryGeographyPage = lazy(() => import('./pages/HistoryGeographyPage').then((m) => ({ default: m.HistoryGeographyPage })));

// Admin Pages (lazy-loaded)
const AdminOverviewPage = lazy(() => import('./pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage })));
const AdminQuestionsPage = lazy(() => import('./pages/admin/AdminQuestionsPage').then((m) => ({ default: m.AdminQuestionsPage })));
const AdminStudentsPage = lazy(() => import('./pages/admin/AdminStudentsPage').then((m) => ({ default: m.AdminStudentsPage })));
const AdminMockTestsPage = lazy(() => import('./pages/admin/AdminMockTestsPage').then((m) => ({ default: m.AdminMockTestsPage })));
const AdminContentPage = lazy(() => import('./pages/admin/AdminContentPage').then((m) => ({ default: m.AdminContentPage })));

const PageLoader: React.FC = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-indigo-900 font-extrabold">
    <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
    <span className="text-sm">Loading module...</span>
  </div>
);

const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({
  children,
  adminOnly = false,
}) => {
  const { user, token, isLoading } = useAuth();

  if (isLoading) {
    return <PageLoader />;
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

const AdaptiveLearningLayout: React.FC = () => {
  const { user, token } = useAuth();
  return token && user ? <StudentLayout /> : <PublicLayout />;
};

export function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <OfflineBanner />
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* 1. Public Layout Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                </Route>

                {/* 2. Shared Learning Hub Routes (StudentLayout when signed in, PublicLayout when guest) */}
                <Route element={<AdaptiveLearningLayout />}>
                  <Route path="/syllabus" element={<SyllabusPage />} />
                  <Route path="/materials" element={<StudyMaterialsPage />} />
                  <Route path="/mock-tests" element={<MockTestsPage />} />
                  <Route path="/pyq" element={<PYQPage />} />
                  <Route path="/current-affairs" element={<CurrentAffairsPage />} />
                  <Route path="/ai-tutor" element={<AITutorPage />} />
                  <Route path="/chronology" element={<HistoricalChronologyPage />} />
                  <Route path="/aptitude" element={<AptitudeMasterPage />} />
                  <Route path="/grammar" element={<EnglishGrammarPage />} />
                  <Route path="/tamil-grammar" element={<TamilGrammarPage />} />
                  <Route path="/history-geography" element={<HistoryGeographyPage />} />
                </Route>

                {/* 3. Fullscreen Live Exam CBT Engine */}
                <Route
                  path="/exam/:testId"
                  element={
                    <ProtectedRoute>
                      <ExamEnginePage />
                    </ProtectedRoute>
                  }
                />

                {/* 4. Student Protected Portal Routes */}
                <Route
                  element={
                    <ProtectedRoute>
                      <StudentLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/dashboard" element={<StudentDashboardPage />} />
                  <Route path="/practice" element={<PracticeZonePage />} />
                  <Route path="/daily-quiz" element={<PracticeZonePage />} />
                  <Route path="/revision" element={<RevisionPage />} />
                  <Route path="/wrong-answers" element={<WrongAnswerNotebookPage />} />
                  <Route path="/learn/:chapterId" element={<ChapterLearningPage />} />
                  <Route path="/leaderboard" element={<LeaderboardPage />} />
                  <Route path="/analytics" element={<AnalyticsPage />} />
                  <Route path="/study-planner" element={<StudyPlannerPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                </Route>

                {/* 5. Admin Management Portal Routes */}
                <Route
                  element={
                    <ProtectedRoute adminOnly>
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/admin" element={<AdminOverviewPage />} />
                  <Route path="/admin/content" element={<AdminContentPage />} />
                  <Route path="/admin/questions" element={<AdminQuestionsPage />} />
                  <Route path="/admin/students" element={<AdminStudentsPage />} />
                  <Route path="/admin/mock-tests" element={<AdminMockTestsPage />} />
                  <Route path="/admin/materials" element={<StudyMaterialsPage />} />
                  <Route path="/admin/current-affairs" element={<CurrentAffairsPage />} />
                  <Route path="/admin/reported-questions" element={<AdminQuestionsPage />} />
                </Route>

                {/* Catch All */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}

export default App;
