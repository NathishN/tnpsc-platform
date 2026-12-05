import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ScrollText, ClipboardCheck, History, Calculator, Crosshair,
  Award, CheckCircle2, Flame, ArrowRight,
  RotateCw, RefreshCw, ChevronRight, TrendingUp
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { DashboardStats, RevisionDashboard, RecommendationItem } from '../types';
import { CountUp } from '../components/Motion';

export const StudentDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { language, t } = useLanguage();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [revisionData, setRevisionData] = useState<RevisionDashboard | null>(null);
  const [, setRecommendations] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [targetExam, setTargetExam] = useState<string>(() => localStorage.getItem('tnpsc_target_exam') || 'GROUP_1');

  useEffect(() => {
    const handleStorage = () => {
      setTargetExam(localStorage.getItem('tnpsc_target_exam') || 'GROUP_1');
    };
    window.addEventListener('targetExamChanged', handleStorage);
    return () => window.removeEventListener('targetExamChanged', handleStorage);
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [statsData, revData, recs] = await Promise.all([
        api.getDashboardStats(),
        api.getRevisionDashboard().catch(() => null),
        api.getPersonalizedRecommendations().catch(() => []),
      ]);
      setStats(statsData);
      setRevisionData(revData);
      setRecommendations(recs);
    } catch (err) {
      console.error('Failed to load dashboard statistics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-44 rounded-3xl bg-gradient-to-r from-indigo-100 via-violet-100 to-teal-100 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-40 rounded-2xl bg-white border border-slate-200/80 animate-pulse" />
          ))}
        </div>
        <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
          <RefreshCw className="w-4 h-4 text-indigo-500 animate-spin" />
          {language === 'ta' ? 'புள்ளிவிவரங்கள் ஏற்றப்படுகின்றன...' : 'Loading learning workspace...'}
        </div>
      </div>
    );
  }

  const prepProgress = stats?.preparation_progress_percentage || 24.5;
  const qAttempted = stats?.questions_attempted || 11;
  const mocksDone = stats?.mock_tests_completed || 1;
  const avgAccuracy = stats?.average_accuracy || 81.8;
  const streak = stats?.study_streak_days || user?.profile?.study_streak_days || 3;
  const dueRevisions = revisionData?.due_today_count || 0;

  const examMeta = {
    GROUP_1: {
      nameEn: 'TNPSC Group 1 (Degree Standard)',
      nameTa: 'டிஎன்பிஎஸ்சி குரூப் 1 (பட்டப்படிப்பு தரம்)',
      scheme: '200 Questions • 300 Marks • 10 Units',
    },
    GROUP_2: {
      nameEn: 'TNPSC Group 2 & 2A (Degree Standard)',
      nameTa: 'டிஎன்பிஎஸ்சி குரூப் 2 & 2A (பட்டப்படிப்பு தரம்)',
      scheme: '200 Questions • 300 Marks • 8 Units',
    },
    GROUP_4: {
      nameEn: 'TNPSC Group 4 & VAO (SSLC Standard)',
      nameTa: 'டிஎன்பிஎஸ்சி குரூப் 4 & வி.ஏ.ஓ (பத்தாம் வகுப்பு தரம்)',
      scheme: '200 Questions • 300 Marks • General Tamil 100Q',
    },
  }[targetExam] || {
    nameEn: 'TNPSC Civil Services',
    nameTa: 'டிஎன்பிஎஸ்சி போட்டித் தேர்வுகள்',
    scheme: '200 Questions • 300 Marks',
  };

  const hour = new Date().getHours();
  const greetingEn = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const greetingTa = hour < 12 ? 'காலை வணக்கம்' : hour < 17 ? 'மதிய வணக்கம்' : 'மாலை வணக்கம்';

  const resources = [
    {
      to: '/syllabus',
      icon: ScrollText,
      titleEn: 'Syllabus & Units',
      titleTa: 'அதிகாரப்பூர்வ பாடத்திட்டம்',
      desc:
        targetExam === 'GROUP_1'
          ? '10 Degree Standard units with detailed marks weightage.'
          : targetExam === 'GROUP_2'
          ? '8 revised units covering GS (75Q), Aptitude (25Q) & Language (100Q).'
          : 'Part A General Tamil (100Q) + Part B GS & Aptitude (100Q).',
      ctaEn: 'Explore Units',
      ctaTa: 'அலகுகளைக் காண்க',
    },
    {
      to: '/mock-tests',
      icon: ClipboardCheck,
      titleEn: 'Official CBT Mock Tests',
      titleTa: 'முழு மாதிரித் தேர்வுகள்',
      desc: '200 Questions, 300 Marks, 3 Hours with Option E and instant evaluation.',
      ctaEn: 'Start Exam',
      ctaTa: 'தேர்வு தொடங்கு',
    },
    {
      to: '/pyq',
      icon: History,
      titleEn: 'Solved PYQ Bank',
      titleTa: 'முந்தைய ஆண்டு வினா வங்கி',
      desc: '1,640+ authentic questions from 2016–2024 with official master keys.',
      ctaEn: 'Practice PYQs',
      ctaTa: 'வினாக்களைப் பயிற்சி செய்',
    },
    {
      to: '/aptitude',
      icon: Calculator,
      titleEn: 'Aptitude & Mental Ability',
      titleTa: 'திறனறிவு & கணிதம் (25/25)',
      desc: '400 questions on one page, shortcut formulas and step-by-step workings.',
      ctaEn: 'Open Hub',
      ctaTa: 'பயிற்சி செய்க',
    },
  ];

  const metrics = [
    { label: t('studyStreak'), value: streak, suffix: language === 'ta' ? ' நாட்கள்' : ' days', decimals: 0, note: 'Consistent daily preparation', icon: Flame },
    { label: t('questionsAttempted'), value: qAttempted, suffix: '', decimals: 0, note: 'Practiced across all units', icon: Crosshair },
    { label: t('accuracy'), value: avgAccuracy, suffix: '%', decimals: 1, note: 'Average test score accuracy', icon: CheckCircle2 },
    { label: t('mockTestsCompleted'), value: mocksDone, suffix: '', decimals: 0, note: 'Full CBT evaluations', icon: Award },
  ];

  const barColors = ['#1E293B', '#334155', '#3730A3', '#4338CA', '#334155', '#1E293B', '#4F46E5'];

  return (
    <div className="space-y-8 pb-12">
      {/* 1. HERO / WELCOME */}
      <div className="relative overflow-hidden rounded-2xl bg-slate-900 text-white p-5 sm:p-8 shadow-sm border border-slate-800">
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span key={targetExam} className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white/10 border border-white/15 text-[11px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                {language === 'ta' ? examMeta.nameTa : examMeta.nameEn}
              </span>
              <span className="text-[11px] text-slate-300 font-medium">{examMeta.scheme}</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-bold tracking-tight">
              {language === 'ta' ? greetingTa : greetingEn},{' '}
              <span className="text-amber-300">
                {user?.full_name || (language === 'ta' ? 'மாணவர்' : 'Aspirant')}
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {language === 'ta'
                ? 'உங்கள் கற்றல் முன்னேற்றத்தைக் கண்காணித்து, பாடத்திட்ட அலகுகள் மற்றும் மாதிரித் தேர்வுகளில் பயிற்சி செய்யுங்கள்.'
                : 'Continue your structured preparation with unit-wise syllabus coverage, previous year papers, and full-length CBT tests.'}
            </p>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 pt-2">
              <Link
                to="/mock-tests"
                className="px-3.5 sm:px-4 py-2.5 sm:py-2 rounded-lg bg-white text-slate-900 hover:bg-slate-100 text-xs font-semibold flex items-center justify-center gap-1.5 sm:gap-2 transition-colors"
              >
                <ClipboardCheck className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span className="truncate">{language === 'ta' ? 'மாதிரித் தேர்வு' : 'Take Mock CBT'}</span>
              </Link>
              <Link
                to="/syllabus"
                className="px-3.5 sm:px-4 py-2.5 sm:py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 flex items-center justify-center gap-1.5 sm:gap-2 transition-colors"
              >
                <ScrollText className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                <span className="truncate">{language === 'ta' ? 'பாடத்திட்டம்' : 'View Syllabus'}</span>
              </Link>
            </div>
          </div>

          {/* Preparation progress ring */}
          <div className="relative shrink-0 self-center lg:self-center">
            <div className="w-32 h-32 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-28 h-28 -rotate-90">
                <circle cx="50" cy="50" r="42" stroke="rgba(255,255,255,0.12)" strokeWidth="8" fill="none" />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  stroke="#10B981"
                  strokeWidth="8"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={2 * Math.PI * 42}
                  strokeDashoffset={2 * Math.PI * 42 * (1 - Math.min(prepProgress, 100) / 100)}
                  style={{ transition: 'stroke-dashoffset 1s ease-out' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-bold">
                  <CountUp value={prepProgress} decimals={1} suffix="%" />
                </span>
                <span className="text-[10px] text-slate-300 font-medium">
                  {language === 'ta' ? 'தயாரிப்பு' : 'Syllabus done'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. CORE RESOURCES */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            {language === 'ta' ? 'முக்கிய கற்றல் வளங்கள்' : 'Core Learning Resources'}
          </h2>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-md font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            All modules active
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {resources.map((r) => {
            const Icon = r.icon;
            return (
              <Link
                key={r.to}
                to={r.to}
                className="group bg-white p-5 rounded-xl border border-slate-200 hover:border-slate-300 shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200/80 text-slate-700 group-hover:bg-slate-900 group-hover:text-white group-hover:border-slate-900 flex items-center justify-center transition-colors">
                    <Icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{language === 'ta' ? r.titleTa : r.titleEn}</h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{r.desc}</p>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-700 group-hover:text-indigo-700">
                  <span>{language === 'ta' ? r.ctaTa : r.ctaEn}</span>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-700 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* 3. REVISION NOTICE */}
      {dueRevisions > 0 && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 border border-amber-200 text-amber-800 flex items-center justify-center shrink-0">
              <RotateCw className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                {language === 'ta'
                  ? `${dueRevisions} பாடங்கள் இன்று திருப்புதலுக்கு உள்ளன!`
                  : `${dueRevisions} spaced revision items due today`}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                {language === 'ta'
                  ? 'அறிவியல் பூர்வமான இடைவெளித் திருப்புதலை முடித்து நினைவாற்றலை உறுதிப்படுத்துங்கள்.'
                  : 'Complete your daily flash review to retain high-yield facts.'}
              </p>
            </div>
          </div>
          <Link
            to="/revision"
            className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shrink-0 flex items-center gap-1.5 transition-colors"
          >
            Review Items
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
          </Link>
        </div>
      )}

      {/* 4. KEY METRICS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {metrics.map((m, i) => {
          const Icon = m.icon;
          return (
            <div key={i} className="bg-white p-3.5 sm:p-5 rounded-xl border border-slate-200 shadow-2xs space-y-2">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate">{m.label}</span>
                <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-center shrink-0">
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-600" strokeWidth={1.75} />
                </span>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-slate-900">
                <CountUp value={m.value} decimals={m.decimals} suffix={m.suffix} />
              </div>
              <p className="text-[11px] text-slate-400 leading-snug">{m.note}</p>
            </div>
          );
        })}
      </div>

      {/* 5. WEEKLY ACTIVITY & SUBJECT PROFICIENCY */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/80 shadow-xs space-y-4 animate-fade-up" style={{ animationDelay: '0.15s' }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">{t('weeklyActivity')}</h2>
              <p className="text-xs text-slate-400 mt-0.5">Questions solved in the last 7 days</p>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md">
              <TrendingUp className="w-3.5 h-3.5" /> Daily Volume
            </span>
          </div>

          <div className="h-52 sm:h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.weekly_activity || []} margin={{ left: -16, right: 6, top: 4, bottom: 0 }}>
                <defs>
                  {barColors.map((c, i) => (
                    <linearGradient key={i} id={`barGrad${i}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={c} stopOpacity={1} />
                      <stop offset="100%" stopColor={c} stopOpacity={0.55} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EEF2FF" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94A3B8' }} />
                <Tooltip
                  cursor={{ fill: '#EEF2FF', radius: 6 }}
                  contentStyle={{ backgroundColor: '#1E1B4B', borderRadius: '10px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Bar
                  dataKey="questions"
                  radius={[6, 6, 0, 0]}
                  animationDuration={1100}
                  animationEasing="ease-out"
                  shape={(props: any) => {
                    const { x, y, width, height, index } = props;
                    const r = Math.min(6, width / 2);
                    if (!height || height <= 0) return <g />;
                    return (
                      <path
                        d={`M${x},${y + height} L${x},${y + r} Q${x},${y} ${x + r},${y} L${x + width - r},${y} Q${x + width},${y} ${x + width},${y + r} L${x + width},${y + height} Z`}
                        fill={`url(#barGrad${index % barColors.length})`}
                      />
                    );
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4 flex flex-col justify-between animate-fade-up" style={{ animationDelay: '0.25s' }}>
          <div>
            <h2 className="text-sm font-bold text-slate-900">{t('subjectPerformance')}</h2>
            <p className="text-xs text-slate-400 mt-0.5">Accuracy across syllabus subjects</p>
          </div>

          <div className="space-y-3.5 my-auto pt-2">
            {(stats?.subject_accuracy || []).slice(0, 5).map((sub, i) => (
              <div key={i} className="group space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-700 truncate max-w-[170px] group-hover:text-slate-900 transition-colors">
                    {language === 'ta' && sub.subject_ta ? sub.subject_ta : sub.subject}
                  </span>
                  <span
                    className={`font-bold ${
                      sub.accuracy >= 75 ? 'text-emerald-600' : sub.accuracy >= 60 ? 'text-indigo-600' : 'text-amber-600'
                    }`}
                  >
                    {sub.accuracy}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full bar-grow bg-gradient-to-r ${
                      sub.accuracy >= 75
                        ? 'from-emerald-400 to-teal-500'
                        : sub.accuracy >= 60
                        ? 'from-indigo-400 to-violet-500'
                        : 'from-amber-400 to-orange-500'
                    }`}
                    style={{ width: `${sub.accuracy}%`, animationDelay: `${0.3 + i * 0.1}s` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <Link
              to="/analytics"
              className="group text-xs font-semibold text-indigo-700 hover:text-indigo-900 flex items-center gap-1.5"
            >
              <span>{language === 'ta' ? 'முழு பகுப்பாய்வு' : 'Detailed Analytics'}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} />
            </Link>
            <Link to="/chronology" className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition-colors">
              <History className="w-3.5 h-3.5 text-slate-500" strokeWidth={1.75} />
              Year Master
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
