import React, { useState, useMemo } from 'react';
import {
  Landmark,
  Globe2,
  Scale,
  TrendingUp,
  BookOpen,
  Clock,
  ListChecks,
  Compass,
  Award,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  Lock,
  ChevronRight,
  MapPin,
  ShieldCheck,
  ScrollText,
} from 'lucide-react';
import { TN_HISTORY_MODULE_1 } from '../data/tnHistoryModule1';
import { TN_HISTORY_MODULE_2 } from '../data/tnHistoryModule2';
import { TN_HISTORY_MODULE_3 } from '../data/tnHistoryModule3';
import { TN_HISTORY_MODULE_4 } from '../data/tnHistoryModule4';
import { TN_HISTORY_MODULE_5 } from '../data/tnHistoryModule5';
import { TN_HISTORY_MODULE_6 } from '../data/tnHistoryModule6';
import { TN_HISTORY_MODULE_7 } from '../data/tnHistoryModule7';
import { TN_HISTORY_MODULE_8 } from '../data/tnHistoryModule8';
import { TN_HISTORY_MODULE_9 } from '../data/tnHistoryModule9';
import { INDIAN_GEOGRAPHY_MODULE } from '../data/indianGeographyModule';
import { INDIAN_POLITY_MODULE } from '../data/indianPolityModule';
import { INDIAN_POLITY_GOVERNANCE_MODULE } from '../data/indianPolityGovernanceModule';
import { INDIAN_POLITY_JUDGMENTS_MODULE } from '../data/indianPolityJudgmentsModule';
import { INDIAN_ECONOMY_MODULE } from '../data/indianEconomyModule';
import {
  MASTER_TIMELINE_EVENTS,
  TN_HISTORY_PYQ_PATTERNS,
  HISTORY_ROADMAP_8_MODULES,
  GEOGRAPHY_ROADMAP_SLOTS,
} from '../data/tnHistoryTimelineData';
import { HistoryModule } from '../data/tnHistoryTypes';
import { ChronologicalTimelineView } from '../components/history/ChronologicalTimelineView';
import { HistoryChapterView } from '../components/history/HistoryChapterView';
import { ThirukkuralMasteryView } from '../components/history/ThirukkuralMasteryView';
import { THIRUKKURAL_FALLBACK_MCQS } from '../data/thirukkuralData';
import { ChapterMcqPractice } from '../components/grammar/ChapterMcqPractice';
import { ChapterMcq } from '../data/pronounChapterData';

type SubjectMode = 'tn-history' | 'thirukkural' | 'geography' | 'polity' | 'economy';
type HistoryTab = 'chapters' | 'timeline' | 'practice' | 'roadmap';
type SingleSubjectTab = 'lesson' | 'practice' | 'roadmap';
type PracticeFilter =
  | 'module-1'
  | 'module-2'
  | 'module-3'
  | 'module-4'
  | 'module-5'
  | 'module-6'
  | 'module-7'
  | 'module-8'
  | 'module-9'
  | 'all';

const LIVE_HISTORY_MODULES: HistoryModule[] = [
  TN_HISTORY_MODULE_1,
  TN_HISTORY_MODULE_2,
  TN_HISTORY_MODULE_3,
  TN_HISTORY_MODULE_4,
  TN_HISTORY_MODULE_5,
  TN_HISTORY_MODULE_6,
  TN_HISTORY_MODULE_7,
  TN_HISTORY_MODULE_8,
  TN_HISTORY_MODULE_9,
];

export const HistoryGeographyPage: React.FC = () => {
  const [subject, setSubject] = useState<SubjectMode>('tn-history');
  const [activeTab, setActiveTab] = useState<HistoryTab>('chapters');
  const [activeModuleId, setActiveModuleId] = useState<string>('module-1');
  const [mobileModulesOpen, setMobileModulesOpen] = useState<boolean>(false);
  const [practiceModuleId, setPracticeModuleId] = useState<PracticeFilter>('module-1');

  // Sub-tabs for Geography, Polity, Economy
  const [geoTab, setGeoTab] = useState<SingleSubjectTab>('lesson');
  const [polityTab, setPolityTab] = useState<'mod12' | 'mod15' | 'judgments' | 'practice'>('mod12');
  const [polityPracticeFilter, setPolityPracticeFilter] = useState<'mod12' | 'mod15' | 'judgments' | 'all'>('all');
  const [economyTab, setEconomyTab] = useState<'lesson' | 'practice'>('lesson');

  const activeModule = useMemo(
    () => LIVE_HISTORY_MODULES.find((m) => m.id === activeModuleId) || LIVE_HISTORY_MODULES[0],
    [activeModuleId]
  );

  const activeModuleIdx = LIVE_HISTORY_MODULES.findIndex((m) => m.id === activeModule.id);
  const nextModule =
    activeModuleIdx >= 0 && activeModuleIdx < LIVE_HISTORY_MODULES.length - 1
      ? LIVE_HISTORY_MODULES[activeModuleIdx + 1]
      : undefined;

  const historyTotalMcqs = useMemo(
    () => LIVE_HISTORY_MODULES.reduce((acc, m) => acc + m.mcqs.length, 0),
    []
  );

  const polityTotalMcqs =
    INDIAN_POLITY_MODULE.mcqs.length +
    INDIAN_POLITY_GOVERNANCE_MODULE.mcqs.length +
    INDIAN_POLITY_JUDGMENTS_MODULE.mcqs.length;

  const grandTotalMcqs =
    historyTotalMcqs +
    THIRUKKURAL_FALLBACK_MCQS.length +
    INDIAN_GEOGRAPHY_MODULE.mcqs.length +
    polityTotalMcqs +
    INDIAN_ECONOMY_MODULE.mcqs.length;

  const grandTotalModules = LIVE_HISTORY_MODULES.length + 6; // 9 TN History + Thirukkural + Geo + 3 Polity + Economy

  const activePolityPracticeMcqs: ChapterMcq[] = useMemo(() => {
    if (polityPracticeFilter === 'mod12') return INDIAN_POLITY_MODULE.mcqs;
    if (polityPracticeFilter === 'mod15') return INDIAN_POLITY_GOVERNANCE_MODULE.mcqs;
    if (polityPracticeFilter === 'judgments') return INDIAN_POLITY_JUDGMENTS_MODULE.mcqs;
    let c = 1;
    return [
      ...INDIAN_POLITY_MODULE.mcqs,
      ...INDIAN_POLITY_GOVERNANCE_MODULE.mcqs,
      ...INDIAN_POLITY_JUDGMENTS_MODULE.mcqs,
    ].map((q) => ({
      ...q,
      id: c++,
    }));
  }, [polityPracticeFilter]);

  const combinedHistoryMcqs: ChapterMcq[] = useMemo(() => {
    if (practiceModuleId !== 'all') {
      const mod = LIVE_HISTORY_MODULES.find((m) => m.id === practiceModuleId);
      return mod ? mod.mcqs : [];
    }
    let counter = 1;
    return LIVE_HISTORY_MODULES.flatMap((m) =>
      m.mcqs.map((q) => ({
        ...q,
        id: counter++,
      }))
    );
  }, [practiceModuleId]);

  const practiceMeta = useMemo(() => {
    if (practiceModuleId === 'all') {
      return {
        title: `Complete Tamil Nadu History Mega Assessment (${historyTotalMcqs} MCQs)`,
        subtitle:
          'Combined practice across all 9 modules: Prehistory & Sangam through Post-Independence Tamil Nadu (1947–Present).',
      };
    }
    const mod = LIVE_HISTORY_MODULES.find((m) => m.id === practiceModuleId) || LIVE_HISTORY_MODULES[0];
    return {
      title: `${mod.code}: ${mod.title} — Practice Test`,
      subtitle: `${mod.mcqs.length} verified TNPSC-style MCQs with instant explanations.`,
    };
  }, [practiceModuleId, historyTotalMcqs]);

  const jumpToHistoryModule = (modId: string) => {
    setSubject('tn-history');
    setActiveModuleId(modId);
    setActiveTab('chapters');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToHistoryPractice = (modId: PracticeFilter) => {
    setPracticeModuleId(modId);
    setActiveTab('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const tnGeoSlots = useMemo(
    () => GEOGRAPHY_ROADMAP_SLOTS.filter((g) => g.region === 'Tamil Nadu'),
    []
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* HERO HEADER */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-amber-950 text-white border-b-4 border-amber-400">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1.5px,transparent_1.5px)] [background-size:22px_22px]" />
        <div className="relative w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-11 space-y-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs sm:text-sm font-extrabold tracking-wide shadow">
              <Award className="w-4 h-4" />
              TNPSC General Studies Mastery Hub
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 border border-white/25 text-white text-xs sm:text-sm font-bold">
              <GraduationCap className="w-4 h-4 text-amber-300" />
              Group 1, Group 2/2A, Group 4 &amp; VAO
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/25 border border-emerald-400/40 text-emerald-100 text-xs sm:text-sm font-bold">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              Fact-Checked &amp; Exam-Ready
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                Tamil Nadu History, Thirukkural, Geography, Polity &amp; Economy
              </h1>
              <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
                Complete chapter-wise General Studies learning material — from Prehistoric Tamilakam to Modern Tamil Nadu, Indian Geography, Indian Constitution, and Indian Economy with {grandTotalMcqs} verified MCQs.
              </p>
            </div>

            <div className="lg:col-span-4 grid grid-cols-2 gap-3">
              {[
                { label: 'Live Modules', value: `${grandTotalModules}` },
                { label: 'Verified Dates', value: `${MASTER_TIMELINE_EVENTS.length}+` },
                { label: 'Practice MCQs', value: `${grandTotalMcqs}` },
                { label: 'GS Subjects', value: '5 LIVE' },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-white/10 border border-white/15 px-4 py-3 backdrop-blur-xs"
                >
                  <p className="text-xl sm:text-2xl font-extrabold text-amber-300">{stat.value}</p>
                  <p className="text-[11px] font-bold text-slate-200 uppercase tracking-wider">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 4-SUBJECT SWITCHER */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0 pt-2 no-scrollbar">
            {(
              [
                {
                  id: 'tn-history',
                  label: 'Tamil Nadu History',
                  badge: `9 Modules • ${historyTotalMcqs} MCQs`,
                  icon: Landmark,
                  iconColor: 'text-amber-500',
                },
                {
                  id: 'thirukkural',
                  label: 'திருக்குறள் • Thirukkural',
                  badge: `19 Kurals • ${THIRUKKURAL_FALLBACK_MCQS.length} MCQs`,
                  icon: ScrollText,
                  iconColor: 'text-rose-600',
                },
                {
                  id: 'geography',
                  label: 'Indian & TN Geography',
                  badge: `Mod 11 • ${INDIAN_GEOGRAPHY_MODULE.mcqs.length} MCQs`,
                  icon: Globe2,
                  iconColor: 'text-teal-500',
                },
                {
                  id: 'polity',
                  label: 'Indian Polity',
                  badge: `3 Mods • ${polityTotalMcqs} MCQs`,
                  icon: Scale,
                  iconColor: 'text-indigo-500',
                },
                {
                  id: 'economy',
                  label: 'Indian Economy',
                  badge: `Mod 13 • ${INDIAN_ECONOMY_MODULE.mcqs.length} MCQs`,
                  icon: TrendingUp,
                  iconColor: 'text-emerald-500',
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const isSelected = subject === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSubject(item.id)}
                  className={`btn-press inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border transition whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-white text-slate-950 border-white shadow-md'
                      : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isSelected ? item.iconColor : 'text-amber-300'}`} />
                  <span>{item.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      isSelected ? 'bg-indigo-100 text-indigo-900' : 'bg-white/15 text-amber-200'
                    }`}
                  >
                    {item.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* MAIN BODY */}
      <div className="w-full px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* ================= SUBJECT 1: TAMIL NADU HISTORY (9 MODULES) ================= */}
        {subject === 'tn-history' && (
          <>
            <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200/90 shadow-xs">
              {(
                [
                  { id: 'chapters', label: 'Chapter-Wise Modules', badge: `${LIVE_HISTORY_MODULES.length} LIVE`, icon: BookOpen },
                  { id: 'timeline', label: 'Master Chronology & Flashcards', badge: `${MASTER_TIMELINE_EVENTS.length} Dates`, icon: Clock },
                  { id: 'practice', label: 'Chapter MCQ Practice', badge: `${historyTotalMcqs} MCQs`, icon: ListChecks },
                  { id: 'roadmap', label: 'PYQ Analysis & 9-Module Roadmap', badge: 'Complete', icon: Compass },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`btn-press flex-1 min-w-[160px] flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                      active
                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                        active ? 'bg-white/20 text-white' : 'bg-indigo-50 text-indigo-700'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  </button>
                );
              })}
            </div>

            {activeTab === 'chapters' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
                <aside className="lg:col-span-3 space-y-2.5 lg:sticky lg:top-20">
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-3.5 space-y-2">
                    <button
                      type="button"
                      onClick={() => setMobileModulesOpen((v) => !v)}
                      className="lg:hidden w-full flex items-center justify-between gap-2 text-left"
                    >
                      <div className="min-w-0">
                        <p className="text-[10px] font-extrabold text-indigo-700 uppercase tracking-wider">
                          Tamil Nadu History (9 Modules)
                        </p>
                        <p className="text-sm font-extrabold text-slate-900 truncate">
                          {activeModule.code}: {activeModule.title}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-800 text-xs font-extrabold border border-indigo-200 shrink-0">
                        {mobileModulesOpen ? 'Hide' : 'Change'}
                      </span>
                    </button>

                    <p className="hidden lg:block px-2 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                      Tamil Nadu History (9 Modules)
                    </p>
                    <div className={`${mobileModulesOpen ? 'block' : 'hidden'} lg:block space-y-1.5 max-h-[55vh] lg:max-h-[75vh] overflow-y-auto custom-scrollbar pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100`}>
                      {LIVE_HISTORY_MODULES.map((mod) => {
                        const isSelected = mod.id === activeModule.id;
                        return (
                          <button
                            key={mod.id}
                            type="button"
                            onClick={() => {
                              setActiveModuleId(mod.id);
                              setMobileModulesOpen(false);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`w-full text-left p-3 rounded-xl border transition-all ${
                              isSelected
                                ? 'bg-indigo-50 border-indigo-400 shadow-xs'
                                : 'bg-white border-slate-100 hover:border-indigo-200 hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded ${
                                  isSelected
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {mod.code}
                              </span>
                              <span className="text-[10px] font-extrabold text-emerald-700">
                                {mod.mcqs.length} MCQs
                              </span>
                            </div>
                            <p
                              className={`text-xs font-extrabold mt-1.5 leading-snug ${
                                isSelected ? 'text-indigo-950' : 'text-slate-800'
                              }`}
                            >
                              {mod.title}
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">{mod.period}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </aside>

                <div className="lg:col-span-9">
                  <HistoryChapterView
                    module={activeModule}
                    onStartPractice={() => jumpToHistoryPractice(activeModule.id as PracticeFilter)}
                    nextModuleLabel={nextModule ? `${nextModule.code}: ${nextModule.title}` : undefined}
                    onNextModule={nextModule ? () => jumpToHistoryModule(nextModule.id) : undefined}
                  />
                </div>
              </div>
            )}

            {activeTab === 'timeline' && <ChronologicalTimelineView />}

            {activeTab === 'practice' && (
              <div className="space-y-5 animate-page">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-3">
                  <p className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                    Select Tamil Nadu History Chapter Assessment
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {LIVE_HISTORY_MODULES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPracticeModuleId(m.id as PracticeFilter)}
                        className={`btn-press px-3 py-2 rounded-xl text-xs font-extrabold border transition ${
                          practiceModuleId === m.id
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-indigo-50'
                        }`}
                      >
                        {m.code} ({m.mcqs.length})
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setPracticeModuleId('all')}
                      className={`btn-press px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${
                        practiceModuleId === 'all'
                          ? 'bg-amber-400 text-slate-950 border-amber-500 shadow-xs'
                          : 'bg-amber-50 text-amber-950 border-amber-200 hover:bg-amber-100'
                      }`}
                    >
                      All 9 Modules Combined ({historyTotalMcqs} MCQs)
                    </button>
                  </div>
                </div>

                <ChapterMcqPractice
                  key={practiceModuleId}
                  title={practiceMeta.title}
                  subtitle={practiceMeta.subtitle}
                  questions={combinedHistoryMcqs}
                  showAssessmentRubric
                />
              </div>
            )}

            {activeTab === 'roadmap' && (
              <div className="space-y-6 animate-page">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-7 space-y-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    <h2 className="text-lg sm:text-xl font-extrabold text-slate-950">
                      TNPSC Group 4 Question Pattern Analysis (20 Questions)
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {TN_HISTORY_PYQ_PATTERNS.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1"
                      >
                        <span className="inline-block px-2.5 py-0.5 rounded-md bg-indigo-100 text-indigo-800 text-xs font-extrabold">
                          {item.pattern}
                        </span>
                        <p className="text-xs sm:text-sm text-slate-800 font-bold leading-relaxed">
                          {item.example}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-7 space-y-4">
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-950">
                    Complete 9-Module Tamil Nadu History Curriculum (All LIVE)
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {HISTORY_ROADMAP_8_MODULES.map((item) => (
                      <div
                        key={item.number}
                        className="rounded-2xl border-2 border-emerald-200 bg-white hover:border-indigo-400 hover:shadow-sm p-4 flex flex-col justify-between gap-3 transition"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-indigo-700 uppercase tracking-wider">
                              Module 0{item.number}
                            </span>
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[11px] font-extrabold">
                              <CheckCircle2 className="w-3.5 h-3.5" /> {item.mcqCount} MCQs
                            </span>
                          </div>
                          <h3 className="text-sm sm:text-base font-extrabold text-slate-950">
                            {item.title}
                          </h3>
                          <p className="text-xs text-slate-600 leading-relaxed">{item.topics}</p>
                        </div>

                        {item.moduleId && (
                          <button
                            type="button"
                            onClick={() => jumpToHistoryModule(item.moduleId!)}
                            className="btn-press self-start inline-flex items-center gap-1 text-xs font-extrabold text-indigo-700 hover:text-indigo-900"
                          >
                            <span>Open Chapter</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ================= SUBJECT 2: THIRUKKURAL (DB-BACKED) ================= */}
        {subject === 'thirukkural' && <ThirukkuralMasteryView />}

        {/* ================= SUBJECT 3: INDIAN & TN GEOGRAPHY ================= */}
        {subject === 'geography' && (
          <div className="space-y-6 animate-page">
            <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
              {(
                [
                  { id: 'lesson', label: 'Module 11: Indian Geography', badge: 'LIVE', icon: BookOpen },
                  { id: 'practice', label: 'Indian Geography Practice Test', badge: `${INDIAN_GEOGRAPHY_MODULE.mcqs.length} MCQs`, icon: ListChecks },
                  { id: 'roadmap', label: 'Module 10: Tamil Nadu Geography Slots', badge: 'Coming Next', icon: MapPin },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                const active = geoTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setGeoTab(t.id)}
                    className={`btn-press flex-1 min-w-[180px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                      active
                        ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t.label}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${active ? 'bg-white/20 text-white' : 'bg-teal-50 text-teal-800'}`}>
                      {t.badge}
                    </span>
                  </button>
                );
              })}
            </div>

            {geoTab === 'lesson' && (
              <HistoryChapterView
                module={INDIAN_GEOGRAPHY_MODULE}
                onStartPractice={() => {
                  setGeoTab('practice');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                nextModuleLabel="Module 12: Indian Polity & Constitution"
                onNextModule={() => {
                  setSubject('polity');
                  setPolityTab('mod12');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {geoTab === 'practice' && (
              <ChapterMcqPractice
                key="geo-india-11"
                title="Module 11: Indian Geography — Assessment (20 MCQs)"
                subtitle="Covers Physiography, Rivers, Monsoons, Soils, Agriculture, Minerals, Ports & Biodiversity."
                questions={INDIAN_GEOGRAPHY_MODULE.mcqs}
                showAssessmentRubric
              />
            )}

            {geoTab === 'roadmap' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {tnGeoSlots.map((slot) => (
                  <div key={slot.number} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 text-xs font-extrabold">
                        Tamil Nadu Geography
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                        <Lock className="w-3 h-3" /> Ready for Module 10
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-950">{slot.title}</h3>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {slot.subtopics.map((st, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-1.5 shrink-0" />
                          <span>{st}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= SUBJECT 3: INDIAN POLITY (MODULES 12, 15 & SC JUDGMENTS) ================= */}
        {subject === 'polity' && (
          <div className="space-y-6 animate-page">
            <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
              <button
                type="button"
                onClick={() => setPolityTab('mod12')}
                className={`btn-press flex-1 min-w-[160px] flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                  polityTab === 'mod12'
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Mod 12: Core Constitution</span>
              </button>
              <button
                type="button"
                onClick={() => setPolityTab('mod15')}
                className={`btn-press flex-1 min-w-[160px] flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                  polityTab === 'mod15'
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Mod 15: Federalism &amp; Governance</span>
              </button>
              <button
                type="button"
                onClick={() => setPolityTab('judgments')}
                className={`btn-press flex-1 min-w-[160px] flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                  polityTab === 'judgments'
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Scale className="w-4 h-4" />
                <span>SC Judgments (Cases 1–25)</span>
              </button>
              <button
                type="button"
                onClick={() => setPolityTab('practice')}
                className={`btn-press flex-1 min-w-[160px] flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                  polityTab === 'practice'
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <ListChecks className="w-4 h-4" />
                <span>Practice ({polityTotalMcqs} MCQs)</span>
              </button>
            </div>

            {polityTab === 'mod12' && (
              <HistoryChapterView
                module={INDIAN_POLITY_MODULE}
                onStartPractice={() => {
                  setPolityPracticeFilter('mod12');
                  setPolityTab('practice');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                nextModuleLabel="Module 15: Constitutional History, Federalism & Governance"
                onNextModule={() => {
                  setPolityTab('mod15');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {polityTab === 'mod15' && (
              <HistoryChapterView
                module={INDIAN_POLITY_GOVERNANCE_MODULE}
                onStartPractice={() => {
                  setPolityPracticeFilter('mod15');
                  setPolityTab('practice');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                nextModuleLabel="Landmark SC Judgments (Cases 1–25)"
                onNextModule={() => {
                  setPolityTab('judgments');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {polityTab === 'judgments' && (
              <HistoryChapterView
                module={INDIAN_POLITY_JUDGMENTS_MODULE}
                onStartPractice={() => {
                  setPolityPracticeFilter('judgments');
                  setPolityTab('practice');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                nextModuleLabel="Module 13: Indian Economy & Development"
                onNextModule={() => {
                  setSubject('economy');
                  setEconomyTab('lesson');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {polityTab === 'practice' && (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'all', label: `All Polity Combined (${polityTotalMcqs} MCQs)` },
                      { id: 'mod12', label: `Mod 12: Core Constitution (${INDIAN_POLITY_MODULE.mcqs.length})` },
                      { id: 'mod15', label: `Mod 15: Federalism & Governance (${INDIAN_POLITY_GOVERNANCE_MODULE.mcqs.length})` },
                      { id: 'judgments', label: `SC Judgments Cases 1–25 (${INDIAN_POLITY_JUDGMENTS_MODULE.mcqs.length})` },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setPolityPracticeFilter(f.id)}
                      className={`btn-press px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${
                        polityPracticeFilter === f.id
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-indigo-50'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <ChapterMcqPractice
                  key={`polity-${polityPracticeFilter}`}
                  title={
                    polityPracticeFilter === 'mod12'
                      ? 'Module 12: Indian Constitution & Polity (30 MCQs)'
                      : polityPracticeFilter === 'mod15'
                      ? 'Module 15: Constitutional History, Federalism & Governance (30 MCQs)'
                      : polityPracticeFilter === 'judgments'
                      ? 'Landmark Supreme Court Judgments — Cases 1–25 (15 MCQs)'
                      : `Complete Indian Polity Mega Assessment (${polityTotalMcqs} MCQs)`
                  }
                  subtitle="Includes direct articles, landmark Supreme Court cases, constitutional vs statutory distinctions, statement-based & matching MCQs."
                  questions={activePolityPracticeMcqs}
                  showAssessmentRubric
                />
              </div>
            )}
          </div>
        )}

        {/* ================= SUBJECT 4: INDIAN ECONOMY (MODULE 13) ================= */}
        {subject === 'economy' && (
          <div className="space-y-6 animate-page">
            <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
              <button
                type="button"
                onClick={() => setEconomyTab('lesson')}
                className={`btn-press flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                  economyTab === 'lesson'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Module 13: Indian Economy &amp; Development</span>
              </button>
              <button
                type="button"
                onClick={() => setEconomyTab('practice')}
                className={`btn-press flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                  economyTab === 'practice'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <ListChecks className="w-4 h-4" />
                <span>Economy Practice Test ({INDIAN_ECONOMY_MODULE.mcqs.length} MCQs)</span>
              </button>
            </div>

            {economyTab === 'lesson' ? (
              <HistoryChapterView
                module={INDIAN_ECONOMY_MODULE}
                onStartPractice={() => {
                  setEconomyTab('practice');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            ) : (
              <ChapterMcqPractice
                key="economy-india-13"
                title="Module 13: Indian Economy & Development — Assessment (40 MCQs)"
                subtitle="GDP/GVA (2022–23 Base Year), HDI, NITI Aayog, RBI Monetary Policy, Inflation, Budget Deficits, GST, LPG & TN Economy."
                questions={INDIAN_ECONOMY_MODULE.mcqs}
                showAssessmentRubric
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};
