import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, FileText, HelpCircle, Target,
  Clock, FileCheck2, Newspaper, Bot, LineChart, Calendar,
  LogOut, Menu, X, Flame, Globe, Shield, Compass, Calculator,
  RotateCcw, GraduationCap, Landmark, AlertOctagon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

// Each module owns a colour so students can recognise it instantly across the app.
type Tone = 'indigo' | 'violet' | 'rose' | 'amber' | 'teal' | 'sky' | 'emerald' | 'orange' | 'fuchsia' | 'cyan' | 'lime' | 'blue';

const TONES: Record<Tone, { icon: string; activeBg: string; activeText: string; bar: string; hoverBg: string }> = {
  indigo:  { icon: 'text-indigo-500',  activeBg: 'bg-indigo-50',  activeText: 'text-indigo-700',  bar: 'bg-indigo-500',  hoverBg: 'hover:bg-indigo-50/60' },
  violet:  { icon: 'text-violet-500',  activeBg: 'bg-violet-50',  activeText: 'text-violet-700',  bar: 'bg-violet-500',  hoverBg: 'hover:bg-violet-50/60' },
  rose:    { icon: 'text-rose-500',    activeBg: 'bg-rose-50',    activeText: 'text-rose-700',    bar: 'bg-rose-500',    hoverBg: 'hover:bg-rose-50/60' },
  amber:   { icon: 'text-amber-500',   activeBg: 'bg-amber-50',   activeText: 'text-amber-700',   bar: 'bg-amber-500',   hoverBg: 'hover:bg-amber-50/60' },
  teal:    { icon: 'text-teal-500',    activeBg: 'bg-teal-50',    activeText: 'text-teal-700',    bar: 'bg-teal-500',    hoverBg: 'hover:bg-teal-50/60' },
  sky:     { icon: 'text-sky-500',     activeBg: 'bg-sky-50',     activeText: 'text-sky-700',     bar: 'bg-sky-500',     hoverBg: 'hover:bg-sky-50/60' },
  emerald: { icon: 'text-emerald-500', activeBg: 'bg-emerald-50', activeText: 'text-emerald-700', bar: 'bg-emerald-500', hoverBg: 'hover:bg-emerald-50/60' },
  orange:  { icon: 'text-orange-500',  activeBg: 'bg-orange-50',  activeText: 'text-orange-700',  bar: 'bg-orange-500',  hoverBg: 'hover:bg-orange-50/60' },
  fuchsia: { icon: 'text-fuchsia-500', activeBg: 'bg-fuchsia-50', activeText: 'text-fuchsia-700', bar: 'bg-fuchsia-500', hoverBg: 'hover:bg-fuchsia-50/60' },
  cyan:    { icon: 'text-cyan-500',    activeBg: 'bg-cyan-50',    activeText: 'text-cyan-700',    bar: 'bg-cyan-500',    hoverBg: 'hover:bg-cyan-50/60' },
  lime:    { icon: 'text-lime-600',    activeBg: 'bg-lime-50',    activeText: 'text-lime-700',    bar: 'bg-lime-500',    hoverBg: 'hover:bg-lime-50/60' },
  blue:    { icon: 'text-blue-500',    activeBg: 'bg-blue-50',    activeText: 'text-blue-700',    bar: 'bg-blue-500',    hoverBg: 'hover:bg-blue-50/60' },
};

const EXAMS = [
  { code: 'GROUP_1', label: 'Group 1' },
  { code: 'GROUP_2', label: 'Group 2 & 2A' },
  { code: 'GROUP_4', label: 'Group 4 & VAO' },
];

export const StudentLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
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
  }, [location.pathname]);

  const handleSelectTargetExam = (newExam: string) => {
    setTargetExam(newExam);
    localStorage.setItem('tnpsc_target_exam', newExam);
    window.dispatchEvent(new Event('targetExamChanged'));
  };

  const navGroups: { titleEn: string; titleTa: string; items: { path: string; icon: any; labelEn: string; labelTa: string; tone: Tone; badge?: string }[] }[] = [
    {
      titleEn: 'Overview',
      titleTa: 'முதன்மை',
      items: [
        { path: '/dashboard', icon: LayoutDashboard, labelEn: 'Dashboard', labelTa: 'முகப்பு பலகை', tone: 'indigo' },
        { path: '/syllabus', icon: BookOpen, labelEn: 'Syllabus & Units', labelTa: 'பாடத்திட்டம்', tone: 'violet' },
      ],
    },
    {
      titleEn: 'Tests & Practice',
      titleTa: 'தேர்வுகள் & பயிற்சி',
      items: [
        { path: '/mock-tests', icon: FileCheck2, labelEn: 'Mock Tests (CBT)', labelTa: 'மாதிரித் தேர்வுகள்', tone: 'rose', badge: 'CBT' },
        { path: '/pyq', icon: Clock, labelEn: 'Question Bank (PYQ)', labelTa: 'முந்தைய வினாக்கள்', tone: 'amber' },
        { path: '/practice', icon: Target, labelEn: 'Topic Practice', labelTa: 'பயிற்சிக் களம்', tone: 'orange' },
        { path: '/daily-quiz', icon: HelpCircle, labelEn: 'Daily Quiz', labelTa: 'தினசரி வினாடி-வினா', tone: 'fuchsia', badge: 'NEW' },
        { path: '/wrong-answers', icon: AlertOctagon, labelEn: 'Wrong Answer Notebook', labelTa: 'தவறு திருத்தும் குறிப்பேடு', tone: 'rose' },
      ],
    },
    {
      titleEn: 'Mastery Hubs',
      titleTa: 'சிறப்புப் பகுதிகள்',
      items: [
        { path: '/grammar', icon: BookOpen, labelEn: 'English Grammar (150M)', labelTa: 'ஆங்கில இலக்கணம் (150M)', tone: 'indigo', badge: '150M' },
        { path: '/tamil-grammar', icon: BookOpen, labelEn: 'Tamil Grammar (150M)', labelTa: 'தமிழ் இலக்கணம் (150M)', tone: 'emerald', badge: 'தமிழ்' },
        { path: '/history-geography', icon: Landmark, labelEn: 'GS Hub: History, Geo, Polity & Eco', labelTa: 'பொது அறிவுக் களம் (வரலாறு, புவியியல், அரசியல், பொருளாதாரம்)', tone: 'amber', badge: 'NEW' },
        { path: '/aptitude', icon: Calculator, labelEn: 'Aptitude (25/25)', labelTa: 'திறனறிவுக் களம்', tone: 'emerald' },
        { path: '/chronology', icon: Compass, labelEn: 'History Year Master', labelTa: 'வரலாற்று ஆண்டுகள்', tone: 'orange' },
        { path: '/revision', icon: RotateCcw, labelEn: 'Spaced Revision', labelTa: 'இடைவெளித் திருப்புதல்', tone: 'cyan' },
      ],
    },
    {
      titleEn: 'Resources & Tools',
      titleTa: 'பாடங்கள் & கருவிகள்',
      items: [
        { path: '/materials', icon: FileText, labelEn: 'Study Materials', labelTa: 'பாடக் குறிப்புகள்', tone: 'sky' },
        { path: '/current-affairs', icon: Newspaper, labelEn: 'Current Affairs', labelTa: 'நடப்பு நிகழ்வுகள்', tone: 'blue' },
        { path: '/ai-tutor', icon: Bot, labelEn: 'AI Study Tutor', labelTa: 'AI ஆசிரியர்', tone: 'teal' },
        { path: '/study-planner', icon: Calendar, labelEn: 'Study Planner', labelTa: 'படிப்புத் திட்டம்', tone: 'lime' },
        { path: '/analytics', icon: LineChart, labelEn: 'Performance Analytics', labelTa: 'செயல்திறன்', tone: 'indigo' },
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
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-white text-slate-700 flex flex-col justify-between transition-transform duration-300 ease-out border-r border-slate-200/80 shrink-0 ${
          sidebarOpen ? 'translate-x-0 shadow-elevated' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Brand Header */}
          <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100 shrink-0">
            <Link to="/dashboard" className="group flex items-center gap-2.5">
              <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-teal-500 text-white flex items-center justify-center shadow-glow-indigo transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-105">
                <GraduationCap className="w-5 h-5" />
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-white" />
              </div>
              <div className="leading-tight">
                <span className="text-base font-extrabold text-slate-900 tracking-tight">
                  TNPSC<span className="font-medium text-indigo-600 ml-0.5">Academy</span>
                </span>
                <span key={targetExam} className="block text-[10px] text-slate-400 font-medium animate-fade-in">
                  {targetExam === 'GROUP_1' ? 'Group 1 Services' : targetExam === 'GROUP_2' ? 'Group 2 & 2A' : 'Group 4 & VAO'}
                </span>
              </div>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 hover:rotate-90 transition duration-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Grouped Navigation Links */}
          <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto custom-scrollbar">
            {navGroups.map((group, gIdx) => (
              <div key={gIdx} className="space-y-1 animate-slide-in-left" style={{ animationDelay: `${gIdx * 60}ms` }}>
                <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {language === 'ta' ? group.titleTa : group.titleEn}
                </p>
                <div className="space-y-0.5 pt-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const tone = TONES[item.tone];
                    const isActive = location.pathname === item.path;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setSidebarOpen(false)}
                        className={`group relative flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                          isActive
                            ? `${tone.activeBg} ${tone.activeText} font-semibold`
                            : `text-slate-600 ${tone.hoverBg} hover:text-slate-900 hover:translate-x-0.5`
                        }`}
                      >
                        {/* Active indicator bar */}
                        <span
                          className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 rounded-r-full ${tone.bar} transition-all duration-300 ${
                            isActive ? 'h-5 opacity-100' : 'h-0 opacity-0'
                          }`}
                        />
                        <div className="flex items-center gap-2.5">
                          <Icon className={`w-4 h-4 ${tone.icon} transition-transform duration-300 group-hover:scale-110 ${isActive ? 'scale-110' : ''}`} />
                          <span>{language === 'ta' ? item.labelTa : item.labelEn}</span>
                        </div>
                        {item.badge && (
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wide ${
                              item.badge === 'NEW'
                                ? 'bg-fuchsia-500 text-white'
                                : isActive
                                ? 'bg-rose-500 text-white'
                                : 'bg-rose-100 text-rose-700'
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
              <div className="pt-2 border-t border-slate-100">
                <Link
                  to="/admin"
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition shadow-2xs"
                >
                  <div className="flex items-center gap-2.5">
                    <Shield className="w-4 h-4 text-amber-600" />
                    <span>{language === 'ta' ? 'நிர்வாக போர்ட்டல்' : 'Admin Portal'}</span>
                  </div>
                  <span className="text-[9px] bg-amber-500 text-slate-950 px-1.5 py-0.5 rounded font-black uppercase">
                    CMS
                  </span>
                </Link>
              </div>
            )}
          </nav>

          {/* User Mini Profile & Logout */}
          <div className="p-3 border-t border-slate-100 shrink-0 bg-gradient-to-b from-white to-indigo-50/40">
            <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200/70 shadow-xs mb-2 transition hover:border-indigo-200 hover:shadow-subtle">
              <Link to="/profile" className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-rose-500 text-white font-bold flex items-center justify-center text-xs shrink-0 ring-2 ring-white shadow-sm">
                  {user?.full_name ? user.full_name[0].toUpperCase() : 'S'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-800 truncate">{user?.full_name || 'Aspirant'}</p>
                  <p className="text-[10px] text-slate-400 truncate">{user?.email || 'Student'}</p>
                </div>
              </Link>
              <div
                className="flex items-center gap-1 text-[11px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200/70 shrink-0"
                title="Study streak"
              >
                <Flame className="w-3 h-3 fill-orange-500 text-orange-500 animate-flicker" />
                <span>{user?.profile?.study_streak_days ?? 0}d</span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={toggleLanguage}
                className="btn-press flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 text-[11px] font-medium"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{language === 'ta' ? 'தமிழ்' : 'English'}</span>
              </button>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="btn-press py-1.5 px-2.5 rounded-md border border-slate-200 bg-white text-slate-400 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 text-[11px] font-medium"
                title={t('logout')}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Target Exam Segmented Control with sliding pill */}
            <div className="relative grid grid-cols-3 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
              <span
                className="absolute top-1 bottom-1 left-1 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 shadow-glow-indigo transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ width: 'calc((100% - 0.5rem) / 3)', transform: `translateX(${examIndex * 100}%)` }}
              />
              {EXAMS.map((exam) => (
                <button
                  key={exam.code}
                  onClick={() => handleSelectTargetExam(exam.code)}
                  className={`relative z-10 px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg whitespace-nowrap transition-colors duration-300 ${
                    targetExam === exam.code ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {exam.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/mock-tests"
              className="btn-press btn-shine hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-rose-500 to-orange-500 text-white text-xs font-semibold shadow-glow-rose"
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              <span>{language === 'ta' ? 'மாதிரித் தேர்வு' : 'Take Mock Test'}</span>
            </Link>

            <button
              onClick={toggleLanguage}
              className="btn-press flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-indigo-50 hover:border-indigo-200 text-slate-700 text-xs font-medium"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-500" />
              <span>{language === 'ta' ? 'தமிழ்' : 'English'}</span>
            </button>
          </div>
        </header>

        {/* Content with route transition */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <div key={location.pathname} className="animate-page">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
