import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutGrid, BookOpen, FileText, ListChecks, Crosshair,
  History, ClipboardCheck, Newspaper, MessageSquareText, BarChart3,
  LogOut, Menu, X, Flame, Globe, Shield, ScrollText, Calculator,
  RotateCw, Landmark, AlertCircle, PanelLeftClose, PanelLeftOpen
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const EXAMS = [
  { code: 'GROUP_1', label: 'Group 1', shortLabel: 'G1' },
  { code: 'GROUP_2', label: 'Group 2 & 2A', shortLabel: 'G2/2A' },
  { code: 'GROUP_4', label: 'Group 4 & VAO', shortLabel: 'G4' },
];

export const StudentLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarHidden, setSidebarHidden] = useState<boolean>(
    () => localStorage.getItem('tnpsc_sidebar_hidden') === 'true'
  );
  const [targetExam, setTargetExam] = useState<string>(() => localStorage.getItem('tnpsc_target_exam') || 'GROUP_1');

  useEffect(() => {
    const handleStorage = () => {
      setTargetExam(localStorage.getItem('tnpsc_target_exam') || 'GROUP_1');
    };
    window.addEventListener('targetExamChanged', handleStorage);
    return () => window.removeEventListener('targetExamChanged', handleStorage);
  }, []);

  // Scroll to top on route change so the entrance animation is visible
  useEffect(() => {
    window.scrollTo({ top: 0 });
    setSidebarOpen(false);
  }, [location.pathname]);

  // Lock body scroll & handle Escape while mobile sidebar drawer is open
  useEffect(() => {
    if (!sidebarOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [sidebarOpen]);

  const handleToggleSidebarHidden = () => {
    setSidebarHidden((prev) => {
      const next = !prev;
      localStorage.setItem('tnpsc_sidebar_hidden', String(next));
      return next;
    });
  };

  const handleSelectTargetExam = (newExam: string) => {
    setTargetExam(newExam);
    localStorage.setItem('tnpsc_target_exam', newExam);
    window.dispatchEvent(new Event('targetExamChanged'));
  };

  const navGroups: { titleEn: string; titleTa: string; items: { path: string; icon: any; labelEn: string; labelTa: string; badge?: string }[] }[] = [
    {
      titleEn: 'Overview',
      titleTa: 'முதன்மை',
      items: [
        { path: '/dashboard', icon: LayoutGrid, labelEn: 'Dashboard', labelTa: 'முகப்பு பலகை' },
        { path: '/ai-tutor', icon: MessageSquareText, labelEn: 'AI Study Tutor', labelTa: 'AI ஆசிரியர்' },
        { path: '/syllabus', icon: ScrollText, labelEn: 'Syllabus & Units', labelTa: 'பாடத்திட்டம்' },
        { path: '/analytics', icon: BarChart3, labelEn: 'Analytics', labelTa: 'செயல்திறன்' },
      ],
    },
    {
      titleEn: 'Tests & Practice',
      titleTa: 'தேர்வுகள் & பயிற்சி',
      items: [
        { path: '/mock-tests', icon: ClipboardCheck, labelEn: 'Mock Tests (CBT)', labelTa: 'மாதிரித் தேர்வுகள்', badge: 'CBT' },
        { path: '/pyq', icon: History, labelEn: 'Question Bank (PYQ)', labelTa: 'முந்தைய வினாக்கள்' },
        { path: '/practice', icon: Crosshair, labelEn: 'Topic Practice', labelTa: 'பயிற்சிக் களம்' },
        { path: '/daily-quiz', icon: ListChecks, labelEn: 'Daily Quiz', labelTa: 'தினசரி வினாடி-வினா' },
        { path: '/wrong-answers', icon: AlertCircle, labelEn: 'Wrong Answer Notebook', labelTa: 'தவறு திருத்தும் குறிப்பேடு' },
      ],
    },
    {
      titleEn: 'Mastery Hubs',
      titleTa: 'சிறப்புப் பகுதிகள்',
      items: [
        { path: '/grammar', icon: BookOpen, labelEn: 'English Grammar (150M)', labelTa: 'ஆங்கில இலக்கணம் (150M)', badge: '150M' },
        { path: '/tamil-grammar', icon: BookOpen, labelEn: 'Tamil Grammar (150M)', labelTa: 'தமிழ் இலக்கணம் (150M)', badge: 'தமிழ்' },
        { path: '/history-geography', icon: Landmark, labelEn: 'GS Hub: History, Geo, Polity & Eco', labelTa: 'பொது அறிவுக் களம் (வரலாறு, புவியியல், அரசியல், பொருளாதாரம்)' },
        { path: '/aptitude', icon: Calculator, labelEn: 'Aptitude (25/25)', labelTa: 'திறனறிவுக் களம்' },
        { path: '/chronology', icon: History, labelEn: 'History Year Master', labelTa: 'வரலாற்று ஆண்டுகள்' },
        { path: '/revision', icon: RotateCw, labelEn: 'Spaced Revision', labelTa: 'இடைவெளித் திருப்புதல்' },
      ],
    },
    {
      titleEn: 'Resources',
      titleTa: 'பாடங்கள்',
      items: [
        { path: '/materials', icon: FileText, labelEn: 'Study Materials', labelTa: 'பாடக் குறிப்புகள்' },
        { path: '/current-affairs', icon: Newspaper, labelEn: 'Current Affairs', labelTa: 'நடப்பு நிகழ்வுகள்' },
      ],
    },
  ];

  const examIndex = Math.max(0, EXAMS.findIndex((e) => e.code === targetExam));

  return (
    <div className="min-h-screen flex bg-background text-slate-800 font-sans antialiased">
      {/* Mobile Sidebar Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden transition-opacity duration-300 ${
          sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-[100dvh] lg:h-screen bg-white text-slate-700 flex flex-col justify-between transition-all duration-200 ease-out border-r border-slate-200 shrink-0 ${
          sidebarOpen ? 'translate-x-0 w-72 max-w-[85vw] lg:w-64 shadow-elevated' : '-translate-x-full w-72 max-w-[85vw] lg:w-64'
        } ${
          sidebarHidden
            ? 'lg:sticky lg:w-0 lg:translate-x-0 lg:overflow-hidden lg:border-r-0'
            : 'lg:sticky lg:w-64 lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full w-full lg:w-64 overflow-hidden">
          {/* Brand Header */}
          <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200/80 shrink-0">
            <Link to="/dashboard" className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
                <Landmark className="w-4 h-4" strokeWidth={1.75} />
              </div>
              <div className="leading-tight min-w-0">
                <span className="text-sm font-bold text-slate-900 tracking-tight block">
                  TNPSC <span className="font-semibold text-indigo-700">Academy</span>
                </span>
                <span key={targetExam} className="block text-[10px] text-slate-500 font-medium truncate">
                  {targetExam === 'GROUP_1' ? 'Group 1 Services' : targetExam === 'GROUP_2' ? 'Group 2 & 2A' : 'Group 4 & VAO'}
                </span>
              </div>
            </Link>
            <div className="flex items-center gap-1">
              <button
                onClick={handleToggleSidebarHidden}
                className="hidden lg:inline-flex p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                title={language === 'ta' ? 'பக்கப்பட்டியை மறை' : 'Hide sidebar'}
                aria-label="Hide sidebar"
              >
                <PanelLeftClose className="w-4 h-4" strokeWidth={1.75} />
              </button>
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="Close sidebar"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {/* Grouped Navigation Links */}
          <nav className="flex-1 px-2.5 py-4 space-y-5 overflow-y-auto custom-scrollbar">
            {navGroups.map((group, gIdx) => (
              <div key={gIdx} className="space-y-1">
                <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {language === 'ta' ? group.titleTa : group.titleEn}
                </p>
                <div className="space-y-0.5 pt-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setSidebarOpen(false)}
                        className={`group relative flex items-center justify-between px-3 py-2 rounded-lg text-[12.5px] transition-colors duration-150 ${
                          isActive
                            ? 'bg-slate-100 text-slate-950 font-semibold'
                            : 'text-slate-600 font-medium hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        {/* Crisp left active bar */}
                        <span
                          className={`absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-indigo-700 transition-opacity duration-150 ${
                            isActive ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 transition-colors ${
                              isActive ? 'text-indigo-700' : 'text-slate-400 group-hover:text-slate-700'
                            }`}
                            strokeWidth={1.75}
                          />
                          <span className="truncate">{language === 'ta' ? item.labelTa : item.labelEn}</span>
                        </div>
                        {item.badge && (
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border shrink-0 ml-1.5 ${
                              isActive
                                ? 'bg-white text-indigo-800 border-indigo-200'
                                : 'bg-slate-50 text-slate-500 border-slate-200/80'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}

            {user?.role === 'admin' && (
              <div className="pt-2 border-t border-slate-200/80">
                <Link
                  to="/admin"
                  className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200/70 border border-slate-200 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Shield className="w-4 h-4 text-slate-700" strokeWidth={1.75} />
                    <span>{language === 'ta' ? 'நிர்வாக போர்ட்டல்' : 'Admin Portal'}</span>
                  </div>
                  <span className="text-[10px] bg-slate-800 text-white px-1.5 py-0.5 rounded font-semibold uppercase">
                    CMS
                  </span>
                </Link>
              </div>
            )}
          </nav>

          {/* User Mini Profile & Logout */}
          <div className="p-3 border-t border-slate-200/80 shrink-0 bg-slate-50/70">
            <div className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200/80 mb-2 transition-colors hover:border-slate-300">
              <Link to="/profile" className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-lg bg-slate-800 text-white font-semibold flex items-center justify-center text-xs shrink-0">
                  {user?.full_name ? user.full_name[0].toUpperCase() : 'S'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-900 truncate">{user?.full_name || 'Aspirant'}</p>
                  <p className="text-[10px] text-slate-500 truncate">{user?.email || 'Student'}</p>
                </div>
              </Link>
              <div
                className="flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200 shrink-0"
                title="Study streak"
              >
                <Flame className="w-3 h-3 text-amber-600" strokeWidth={1.75} />
                <span>{user?.profile?.study_streak_days ?? 0}d</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={toggleLanguage}
                className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-[11px] font-medium transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-slate-500" strokeWidth={1.75} />
                <span>{language === 'ta' ? 'தமிழ்' : 'English'}</span>
              </button>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="py-1.5 px-2.5 rounded-md border border-slate-200 bg-white text-slate-500 hover:text-rose-700 hover:bg-rose-50 hover:border-rose-200 text-[11px] font-medium transition-colors"
                title={t('logout')}
              >
                <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Header */}
        <header className="sticky top-0 z-30 h-14 sm:h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg text-slate-700 hover:bg-slate-100 active:bg-slate-200 transition-colors shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>

            <button
              onClick={handleToggleSidebarHidden}
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-xs font-medium transition-colors shrink-0"
              title={sidebarHidden ? 'Show sidebar' : 'Hide sidebar'}
              aria-label={sidebarHidden ? 'Show sidebar' : 'Hide sidebar'}
            >
              {sidebarHidden ? (
                <>
                  <PanelLeftOpen className="w-4 h-4 text-slate-600" strokeWidth={1.75} />
                  <span>{language === 'ta' ? 'பட்டியல்' : 'Show Sidebar'}</span>
                </>
              ) : (
                <PanelLeftClose className="w-4 h-4 text-slate-500" strokeWidth={1.75} />
              )}
            </button>

            {/* Target Exam Segmented Control with sliding pill */}
            <div className="relative grid grid-cols-3 bg-slate-100 p-1 rounded-lg border border-slate-200/80 min-w-0">
              <span
                className="absolute top-1 bottom-1 left-1 rounded-md bg-slate-900 shadow-xs transition-transform duration-200 ease-out"
                style={{ width: 'calc((100% - 0.5rem) / 3)', transform: `translateX(${examIndex * 100}%)` }}
              />
              {EXAMS.map((exam) => (
                <button
                  key={exam.code}
                  onClick={() => handleSelectTargetExam(exam.code)}
                  className={`relative z-10 px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-semibold rounded-md whitespace-nowrap transition-colors duration-200 ${
                    targetExam === exam.code ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="sm:hidden">{exam.shortLabel}</span>
                  <span className="hidden sm:inline">{exam.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <Link
              to="/mock-tests"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
            >
              <ClipboardCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>{language === 'ta' ? 'மாதிரித் தேர்வு' : 'Take Mock Test'}</span>
            </Link>

            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] sm:text-xs font-semibold transition-colors shrink-0"
              aria-label="Toggle language"
            >
              <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" strokeWidth={1.75} />
              <span className="sm:hidden">{language === 'ta' ? 'தமிழ்' : 'EN'}</span>
              <span className="hidden sm:inline">{language === 'ta' ? 'தமிழ்' : 'English'}</span>
            </button>
          </div>
        </header>

        {/* Content with route transition */}
        <main
          className={`flex-1 w-full pb-24 lg:pb-8 ${
            sidebarHidden ? 'px-3 sm:px-5 lg:px-6 pt-4 sm:pt-6' : 'px-3 pt-4 sm:p-6 lg:p-8'
          }`}
        >
          <div key={location.pathname} className="animate-page">
            <Outlet />
          </div>
        </main>

        {/* Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] pb-safe"
        >
          <div className="grid grid-cols-5 h-14">
            {[
              { path: '/dashboard', icon: LayoutGrid, labelEn: 'Home', labelTa: 'முகப்பு' },
              { path: '/syllabus', icon: ScrollText, labelEn: 'Syllabus', labelTa: 'பாடம்' },
              { path: '/mock-tests', icon: ClipboardCheck, labelEn: 'Mocks', labelTa: 'தேர்வு' },
              { path: '/practice', icon: Crosshair, labelEn: 'Practice', labelTa: 'பயிற்சி' },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
                    isActive ? 'text-indigo-700' : 'text-slate-500 active:text-slate-900'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-700' : 'text-slate-400'}`} strokeWidth={isActive ? 2.25 : 1.75} />
                  <span className="truncate max-w-[60px]">{language === 'ta' ? item.labelTa : item.labelEn}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-slate-500 active:text-slate-900"
              aria-label="Open all modules menu"
            >
              <Menu className="w-5 h-5 text-slate-400" strokeWidth={1.75} />
              <span>{language === 'ta' ? 'மேலும்' : 'More'}</span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
};
