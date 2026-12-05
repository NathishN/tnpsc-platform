import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  GraduationCap,
  CheckCircle2,
  Sparkles,
  FileText,
  ExternalLink,
  Search,
  Award,
  ChevronRight,
  Compass,
  ListChecks,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import {
  TAMIL_PROGRAMME_OVERVIEW,
  TAMIL_OFFICIAL_SOURCES,
  TAMIL_SYLLABUS_TOPICS_2026,
  TAMIL_PYQ_PATTERNS_2025,
  TAMIL_QUESTION_BANK_RULES,
  TAMIL_ROADMAP_20,
  TAMIL_QUALITY_CHECKS,
  TAMIL_SOURCE_PRIORITY,
} from '../data/tamilGrammarData';
import { ChapterMcq } from '../data/pronounChapterData';
import { ChapterMcqPractice } from '../components/grammar/ChapterMcqPractice';
import { StructuredChapterData } from '../components/grammar/StructuredChapterView';
import { TamilChapterView } from '../components/grammar/TamilChapterView';

type MainTab = 'learn' | 'practice' | 'syllabus' | 'roadmap';
type TamilLessonSlug =
  | 'tamil-ezhuthukkal'
  | 'uyir-mei-virivana-payirchi'
  | 'vallinam-mellinam-idaiyinam'
  | 'ina-ezhuthukkal'
  | 'mayangoli-ezhuthukkal'
  | 'kuril-nedil-maathirai'
  | 'uyirmei-ezhuthukkal'
  | 'aytham-ezhuthu-vagaippadu'
  | 'kutriyalugaram-kutriyalikaram'
  | 'naalvagai-kurukkangal'
  | 'alabedai'
  | 'vinaimutru'
  | 'peyarecham-vinaiyecham'
  | 'idaichol-urichol'
  | 'thogainilai-thodargal'
  | 'thogaanilai-thodargal'
  | 'irattaikkilavi-adukkuthodar'
  | 'punarchi-iyalbu-vikaram'
  | 'uyireetru-meiyeetru-punarchi';

type PracticeSlug =
  | 'tamil-ezhuthukkal'
  | 'uyir-mei-virivana-payirchi'
  | 'vallinam-mellinam-idaiyinam'
  | 'ina-ezhuthukkal'
  | 'mayangoli-ezhuthukkal'
  | 'uyirmei-ezhuthukkal'
  | 'aytham-ezhuthu-vagaippadu'
  | 'kutriyalugaram-kutriyalikaram'
  | 'naalvagai-kurukkangal'
  | 'vinaimutru'
  | 'peyarecham-vinaiyecham'
  | 'idaichol-urichol'
  | 'thogainilai-thodargal'
  | 'thogaanilai-thodargal'
  | 'irattaikkilavi-adukkuthodar'
  | 'punarchi-iyalbu-vikaram';

type DbChapterBundle = StructuredChapterData & { questions: ChapterMcq[] };

const TAMIL_CHAPTER_NAV: {
  id: TamilLessonSlug;
  code: string;
  title: string;
  sub: string;
  mcqs: number;
}[] = [
  {
    id: 'tamil-ezhuthukkal',
    code: 'பாடம் 01',
    title: 'தமிழ் எழுத்துகள் அறிமுகம்',
    sub: '247 எழுத்துகள் • 20 MCQs',
    mcqs: 20,
  },
  {
    id: 'uyir-mei-virivana-payirchi',
    code: 'பாடம் 02',
    title: 'உயிர் & மெய் விரிவான பயிற்சி',
    sub: '12 உயிர் + 18 மெய் • 50 MCQs',
    mcqs: 50,
  },
  {
    id: 'vallinam-mellinam-idaiyinam',
    code: 'பாடம் 03',
    title: 'வல்லினம், மெல்லினம், இடையினம்',
    sub: '18 மெய்கள் • 50 MCQs',
    mcqs: 50,
  },
  {
    id: 'ina-ezhuthukkal',
    code: 'பாடம் 04',
    title: 'இன எழுத்துகள் அறிதல்',
    sub: '11 இணைகள் • 50 MCQs',
    mcqs: 50,
  },
  {
    id: 'mayangoli-ezhuthukkal',
    code: 'பாடம் 05',
    title: 'மயங்கொலி எழுத்துகள்',
    sub: 'ல,ள,ழ | ண,ந,ன | ர,ற • 50 MCQs',
    mcqs: 50,
  },
  {
    id: 'kuril-nedil-maathirai',
    code: 'பாடம் 06',
    title: 'குறில், நெடில் & மாத்திரை',
    sub: 'கால அளவு • அடிப்படைப் பாடம்',
    mcqs: 0,
  },
  {
    id: 'uyirmei-ezhuthukkal',
    code: 'பாடம் 07',
    title: 'உயிர்மெய் எழுத்துகள்',
    sub: '216 எழுத்துகள் • 50 MCQs',
    mcqs: 50,
  },
  {
    id: 'aytham-ezhuthu-vagaippadu',
    code: 'பாடம் 08',
    title: 'ஆய்த எழுத்து & வகைப்பாடு',
    sub: '30 முதல் + 10 சார்பு • 50 MCQs',
    mcqs: 50,
  },
  {
    id: 'kutriyalugaram-kutriyalikaram',
    code: 'பாடம் 09',
    title: 'குற்றியலுகரம் & குற்றியலிகரம்',
    sub: '6 வகைகள் + முற்றியலுகரம் • 50 MCQs',
    mcqs: 50,
  },
  {
    id: 'naalvagai-kurukkangal',
    code: 'பாடம் 10',
    title: 'நால்வகைக் குறுக்கங்கள்',
    sub: 'ஐ, ஔ, ம், ஃ குறுக்கம் • 30 MCQs',
    mcqs: 30,
  },
  {
    id: 'alabedai',
    code: 'பாடம் 11',
    title: 'அளபெடை (உயிர் & ஒற்று)',
    sub: 'செய்யுளிசை, இன்னிசை, சொல்லிசை',
    mcqs: 0,
  },
  {
    id: 'vinaimutru',
    code: 'பாடம் 12',
    title: 'வினைமுற்று (தெரிநிலை & குறிப்பு)',
    sub: 'முக்காலம், திணை, பால் • 50 MCQs',
    mcqs: 50,
  },
  {
    id: 'peyarecham-vinaiyecham',
    code: 'பாடம் 13',
    title: 'பெயரெச்சம் & வினையெச்சம்',
    sub: '4 எச்ச வகைகள் • 50 MCQs',
    mcqs: 50,
  },
  {
    id: 'idaichol-urichol',
    code: 'பாடம் 14',
    title: 'இடைச்சொல் & உரிச்சொல்',
    sub: 'நன்னூல் 419 & 442 • 30 MCQs',
    mcqs: 30,
  },
  {
    id: 'thogainilai-thodargal',
    code: 'பாடம் 15',
    title: 'தொகைநிலைத் தொடர்கள்',
    sub: '6 வகைகள் • 30 MCQs',
    mcqs: 30,
  },
  {
    id: 'thogaanilai-thodargal',
    code: 'பாடம் 16',
    title: 'தொகாநிலைத் தொடர்கள்',
    sub: '9 வகைகள் • 30 MCQs',
    mcqs: 30,
  },
  {
    id: 'irattaikkilavi-adukkuthodar',
    code: 'பாடம் 17',
    title: 'இரட்டைக்கிளவி & அடுக்குத்தொடர்',
    sub: 'வேறுபாடுகள் • 30 MCQs',
    mcqs: 30,
  },
  {
    id: 'punarchi-iyalbu-vikaram',
    code: 'பாடம் 18',
    title: 'புணர்ச்சி (இயல்பு & விகாரம்)',
    sub: 'தோன்றல், திரிதல், கெடுதல் • 30 MCQs',
    mcqs: 30,
  },
  {
    id: 'uyireetru-meiyeetru-punarchi',
    code: 'பாடம் 19',
    title: 'உயிரீறு & மெய்யீற்றுப் புணர்ச்சி',
    sub: 'உடம்படுமெய் & 11 மெய்கள்',
    mcqs: 0,
  },
];

const PRACTICE_CHAPTERS: { id: PracticeSlug; label: string }[] = [
  { id: 'tamil-ezhuthukkal', label: 'பாடம் 01: தமிழ் எழுத்துகள் (20)' },
  { id: 'uyir-mei-virivana-payirchi', label: 'பாடம் 02: உயிர் & மெய் விரிவான பயிற்சி (50)' },
  { id: 'vallinam-mellinam-idaiyinam', label: 'பாடம் 03: வல்லினம், மெல்லினம், இடையினம் (50)' },
  { id: 'ina-ezhuthukkal', label: 'பாடம் 04: இன எழுத்துகள் (50)' },
  { id: 'mayangoli-ezhuthukkal', label: 'பாடம் 05: மயங்கொலி எழுத்துகள் (50)' },
  { id: 'uyirmei-ezhuthukkal', label: 'பாடம் 07: உயிர்மெய் எழுத்துகள் (50)' },
  { id: 'aytham-ezhuthu-vagaippadu', label: 'பாடம் 08: ஆய்த எழுத்து & வகைப்பாடு (50)' },
  { id: 'kutriyalugaram-kutriyalikaram', label: 'பாடம் 09: குற்றியலுகரம் & குற்றியலிகரம் (50)' },
  { id: 'naalvagai-kurukkangal', label: 'பாடம் 10: நால்வகைக் குறுக்கங்கள் (30)' },
  { id: 'vinaimutru', label: 'பாடம் 12: வினைமுற்று – தெரிநிலை & குறிப்பு (50)' },
  { id: 'peyarecham-vinaiyecham', label: 'பாடம் 13: பெயரெச்சம் & வினையெச்சம் (50)' },
  { id: 'idaichol-urichol', label: 'பாடம் 14: இடைச்சொல் & உரிச்சொல் (30)' },
  { id: 'thogainilai-thodargal', label: 'பாடம் 15: தொகைநிலைத் தொடர்கள் (30)' },
  { id: 'thogaanilai-thodargal', label: 'பாடம் 16: தொகாநிலைத் தொடர்கள் (30)' },
  { id: 'irattaikkilavi-adukkuthodar', label: 'பாடம் 17: இரட்டைக்கிளவி & அடுக்குத்தொடர் (30)' },
  { id: 'punarchi-iyalbu-vikaram', label: 'பாடம் 18: புணர்ச்சி – இயல்பு & விகாரம் (30)' },
];

export const TamilGrammarPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<MainTab>('learn');
  const [activeLesson, setActiveLesson] = useState<TamilLessonSlug>('tamil-ezhuthukkal');
  const [practiceSlug, setPracticeSlug] = useState<PracticeSlug>('tamil-ezhuthukkal');
  const [dbChapters, setDbChapters] = useState<Record<string, StructuredChapterData>>({});
  const [dbQuestions, setDbQuestions] = useState<Record<string, ChapterMcq[]>>({});
  const [loadingChapter, setLoadingChapter] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [roadmapSearch, setRoadmapSearch] = useState('');
  const [chaptersHidden, setChaptersHidden] = useState(false);
  const [mobileChaptersOpen, setMobileChaptersOpen] = useState(false);

  // Fetch DB-backed Tamil grammar chapter on demand (API first, JSON fallback if offline)
  useEffect(() => {
    if (dbChapters[activeLesson]) return;
    let cancelled = false;
    setLoadingChapter(true);
    fetch(`/api/v1/tamil-grammar/chapters/${activeLesson}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (!cancelled && data?.slug) {
          setDbChapters((prev) => ({ ...prev, [data.slug]: data }));
        }
      })
      .catch(async () => {
        const mod = await import('../data/tamilGrammarDbChapters.json');
        const fallback = (mod.default as unknown as Record<string, DbChapterBundle>)[activeLesson];
        if (!cancelled && fallback) {
          setDbChapters((prev) => ({ ...prev, [activeLesson]: fallback }));
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingChapter(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeLesson, dbChapters]);

  // Fetch DB-backed Tamil grammar practice MCQs on demand
  useEffect(() => {
    if (activeTab !== 'practice' || dbQuestions[practiceSlug]) return;
    let cancelled = false;
    setLoadingQuestions(true);
    fetch(`/api/v1/tamil-grammar/questions?chapter_slug=${practiceSlug}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          setDbQuestions((prev) => ({ ...prev, [practiceSlug]: data }));
        }
      })
      .catch(async () => {
        const mod = await import('../data/tamilGrammarDbChapters.json');
        const fallback = (mod.default as unknown as Record<string, DbChapterBundle>)[practiceSlug];
        if (!cancelled && fallback?.questions) {
          setDbQuestions((prev) => ({ ...prev, [practiceSlug]: fallback.questions }));
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingQuestions(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, practiceSlug, dbQuestions]);

  const jumpToLesson = (slug: TamilLessonSlug) => {
    setActiveLesson(slug);
    setActiveTab('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredRoadmap = useMemo(() => {
    const q = roadmapSearch.trim().toLowerCase();
    if (!q) return TAMIL_ROADMAP_20;
    return TAMIL_ROADMAP_20.filter(
      (ch) =>
        ch.title.toLowerCase().includes(q) ||
        ch.section.toLowerCase().includes(q) ||
        ch.number.includes(q)
    );
  }, [roadmapSearch]);

  const tabs: { id: MainTab; label: string; badge: string; icon: React.ElementType }[] = [
    { id: 'learn', label: 'பாடவாரியான கற்றல்', badge: '19 பாடங்கள் LIVE', icon: BookOpen },
    { id: 'practice', label: 'பயிற்சி & வினா வங்கி', badge: '650 MCQs', icon: ListChecks },
    { id: 'syllabus', label: 'பாடத்திட்டம் & PYQ ஆய்வு', badge: '2026 Syllabus', icon: FileText },
    { id: 'roadmap', label: '20-பாட வரிசை & தரம்', badge: 'முழுப் பாடத்திட்டம்', icon: Compass },
  ];

  const activeNavIdx = TAMIL_CHAPTER_NAV.findIndex((i) => i.id === activeLesson);
  const nextNav =
    activeNavIdx >= 0 && activeNavIdx < TAMIL_CHAPTER_NAV.length - 1
      ? TAMIL_CHAPTER_NAV[activeNavIdx + 1]
      : undefined;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* HERO HEADER */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-900 text-white border-b-4 border-amber-400">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1.5px,transparent_1.5px)] [background-size:22px_22px]" />
        <div className="relative w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs sm:text-sm font-extrabold tracking-wide shadow">
              <Award className="w-4 h-4" />
              பொதுத்தமிழ் இலக்கணம் • 150 மதிப்பெண்கள்
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 border border-white/25 text-white text-xs sm:text-sm font-bold">
              <GraduationCap className="w-4 h-4 text-amber-300" />
              Group 4, Group 2 &amp; 2A
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/25 border border-emerald-400/40 text-emerald-100 text-xs sm:text-sm font-bold">
              <Sparkles className="w-4 h-4 text-emerald-300" />
              அடிப்படை முதல் தேர்வு நிலை வரை
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-snug text-white">
                {TAMIL_PROGRAMME_OVERVIEW.title}
              </h1>
              <p className="text-sm sm:text-base font-bold text-emerald-100 leading-relaxed max-w-3xl">
                {TAMIL_PROGRAMME_OVERVIEW.objective}
              </p>
            </div>

            <div className="lg:col-span-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 p-4">
                <p className="text-xs font-bold text-amber-300 uppercase tracking-wider">இலக்கணப் பகுதி</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-white mt-1">25 வினாக்கள்</p>
                <p className="text-xs font-bold text-emerald-200 mt-0.5">2026 Group II/IIA &amp; IV</p>
              </div>
              <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 p-4">
                <p className="text-xs font-bold text-emerald-300 uppercase tracking-wider">பயிற்சி வங்கி</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-white mt-1">650 MCQs</p>
                <p className="text-xs font-bold text-emerald-200 mt-0.5">19 பாடங்கள் LIVE</p>
              </div>
            </div>
          </div>

          {/* Primary Navigation Tabs */}
          <div className="mt-6 sm:mt-8 grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-between gap-2 px-2.5 sm:px-4 py-2.5 sm:py-3.5 rounded-xl sm:rounded-2xl border-2 text-left transition-all ${
                    isActive
                      ? 'bg-white text-teal-950 border-amber-400 shadow-lg scale-[1.01]'
                      : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
                  }`}
                >
                  <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 ${
                        isActive ? 'bg-emerald-700 text-white' : 'bg-white/15 text-amber-300'
                      }`}
                    >
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-extrabold truncate">{tab.label}</p>
                      <p
                        className={`text-[11px] font-bold truncate ${
                          isActive ? 'text-emerald-700' : 'text-emerald-200'
                        }`}
                      >
                        {tab.badge}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* MAIN CONTENT CONTAINER */}
      <div className="w-full px-3 sm:px-5 lg:px-6 mt-6">
        {/* TAB 1: CHAPTER-WISE LEARNING */}
        {activeTab === 'learn' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Sticky Left Chapter Navigator (collapsible picker on mobile) */}
            {!chaptersHidden && (
              <aside className="lg:col-span-3 lg:sticky lg:top-20 space-y-4">
                <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-3.5 sm:p-4 space-y-3">
                  <div className="flex items-center justify-between lg:border-b-2 lg:border-slate-100 lg:pb-3">
                    <button
                      type="button"
                      onClick={() => setMobileChaptersOpen((v) => !v)}
                      className="lg:hidden flex-1 flex items-center justify-between gap-2 text-left min-w-0"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-extrabold text-emerald-700 uppercase tracking-wider block">
                          இலக்கணப் பாடங்கள் (19 Live)
                        </span>
                        <span className="text-sm font-extrabold text-slate-900 truncate block">
                          {TAMIL_CHAPTER_NAV.find((i) => i.id === activeLesson)?.title || 'பாடம் தேர்க'}
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-extrabold border border-emerald-200 shrink-0">
                        {mobileChaptersOpen ? 'மறை' : 'மாற்றுக'}
                      </span>
                    </button>

                    <h2 className="hidden lg:block text-sm font-extrabold text-slate-900">இலக்கணப் பாடங்கள்</h2>
                    <div className="hidden lg:flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold">
                        19 Live
                      </span>
                      <button
                        type="button"
                        onClick={() => setChaptersHidden(true)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                        title="பாடப் பட்டியலை மறை"
                        aria-label="Hide chapters"
                      >
                        <PanelLeftClose className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                <div className={`${mobileChaptersOpen ? 'block' : 'hidden'} lg:block space-y-2 max-h-[55vh] lg:max-h-[540px] overflow-y-auto pr-1 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100`}>
                  {TAMIL_CHAPTER_NAV.map((item) => {
                    const isSelected = activeLesson === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveLesson(item.id);
                          setMobileChaptersOpen(false);
                        }}
                        className={`w-full text-left p-3.5 rounded-xl border-2 transition ${
                          isSelected
                            ? 'bg-emerald-700 text-white border-emerald-800 shadow-md'
                            : 'bg-slate-50 text-slate-900 border-slate-200 hover:border-emerald-400'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-0.5">
                          <span
                            className={`text-[11px] font-extrabold uppercase tracking-wider ${
                              isSelected ? 'text-amber-300' : 'text-emerald-700'
                            }`}
                          >
                            {item.code}
                          </span>
                          <span
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                              isSelected
                                ? 'bg-white/20 text-white'
                                : 'bg-emerald-100 text-emerald-900'
                            }`}
                          >
                            LIVE
                          </span>
                        </div>
                        <p className="text-sm font-extrabold leading-snug">{item.title}</p>
                        <p
                          className={`text-xs font-bold mt-1 ${
                            isSelected ? 'text-emerald-100' : 'text-slate-600'
                          }`}
                        >
                          {item.sub}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setActiveTab('practice')}
                  className={`${mobileChaptersOpen ? 'flex' : 'hidden'} lg:flex w-full items-center justify-between px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-extrabold text-sm transition shadow-sm`}
                >
                  <span>பயிற்சி மையம் (650 MCQs)</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </aside>
            )}

            {/* Main Lesson Reader */}
            <div className={`${chaptersHidden ? 'lg:col-span-12' : 'lg:col-span-9'} space-y-4`}>
              {chaptersHidden && (
                <div className="flex items-center justify-between bg-white rounded-xl border border-slate-200 px-4 py-2.5 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setChaptersHidden(false)}
                    className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-emerald-700 transition-colors"
                  >
                    <PanelLeftOpen className="w-4 h-4" />
                    <span>இலக்கணப் பாடங்களைக் காட்டு</span>
                  </button>
                  <span className="text-xs font-semibold text-slate-500">Full-Screen Reading Mode</span>
                </div>
              )}
              {loadingChapter || !dbChapters[activeLesson] ? (
                <div className="bg-white rounded-2xl border-2 border-slate-200 p-12 flex flex-col items-center justify-center gap-3 text-emerald-900">
                  <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-700 rounded-full animate-spin" />
                  <p className="text-sm font-extrabold">பாடக் குறிப்புகள் ஏற்றப்படுகின்றன...</p>
                </div>
              ) : (
                <TamilChapterView
                  key={activeLesson}
                  chapter={dbChapters[activeLesson]}
                  onStartPractice={
                    dbChapters[activeLesson].question_count > 0
                      ? () => {
                          setPracticeSlug(activeLesson as PracticeSlug);
                          setActiveTab('practice');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }
                      : undefined
                  }
                  nextChapterLabel={nextNav ? `${nextNav.code}: ${nextNav.title}` : undefined}
                  onNextChapter={nextNav ? () => jumpToLesson(nextNav.id) : undefined}
                />
              )}
            </div>
          </div>
        )}

        {/* TAB 2: PRACTICE & 170 MCQs */}
        {activeTab === 'practice' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-5 space-y-3">
              <span className="text-xs sm:text-sm font-extrabold text-slate-900 uppercase tracking-wider block">
                பயிற்சிப் பாடத்தைத் தேர்ந்தெடுக்கவும் (மொத்தம் 650 புதிய பயிற்சி வினாக்கள்):
              </span>
              <div className="flex flex-wrap gap-2">
                {PRACTICE_CHAPTERS.map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => setPracticeSlug(ch.id)}
                    className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition ${
                      practiceSlug === ch.id
                        ? 'bg-emerald-700 text-white border-emerald-800 shadow'
                        : 'bg-slate-50 text-slate-900 border-slate-300 hover:border-emerald-400'
                    }`}
                  >
                    {ch.label}
                  </button>
                ))}
              </div>
            </div>

            {loadingQuestions || !dbQuestions[practiceSlug] ? (
              <div className="bg-white rounded-2xl border-2 border-slate-200 p-12 flex flex-col items-center justify-center gap-3 text-emerald-900">
                <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-700 rounded-full animate-spin" />
                <p className="text-sm font-extrabold">பயிற்சி வினாக்கள் ஏற்றப்படுகின்றன...</p>
              </div>
            ) : (
              <ChapterMcqPractice
                key={practiceSlug}
                title={`${TAMIL_CHAPTER_NAV.find((i) => i.id === practiceSlug)?.code}: ${
                  TAMIL_CHAPTER_NAV.find((i) => i.id === practiceSlug)?.title
                } – ${dbQuestions[practiceSlug].length} MCQs`}
                subtitle="அடிப்படை (Beginner) • இடைநிலை (Intermediate) • தேர்வு நிலை (Advanced). ஒவ்வொரு விடைக்கும் உடனடி விளக்கம்."
                questions={dbQuestions[practiceSlug]}
                showAssessmentRubric
              />
            )}
          </div>
        )}

        {/* TAB 3: SYLLABUS & PYQ ANALYSIS */}
        {activeTab === 'syllabus' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                  2026 அதிகாரப்பூர்வ பாடத்திட்டப் பகுப்பாய்வு
                </span>
                <h2 className="text-2xl font-extrabold text-slate-950 mt-1">
                  TNPSC பொதுத்தமிழ் – இலக்கணப் பாடத்திட்டம் (25 வினாக்கள்)
                </h2>
                <p className="text-sm font-bold text-slate-700 mt-1">
                  2026 Group II/IIA அறிவிப்பின்படி பொதுத்தமிழ் பகுதியில் 25 இலக்கண வினாக்கள் இடம்பெறும். Group IV தமிழ் தகுதி மற்றும் மதிப்பீட்டுத் தேர்விற்கும் எழுத்து மற்றும் சொல் இலக்கணம் மிக முக்கியம்.
                </p>
              </div>

              <div className="overflow-x-auto rounded-2xl border-2 border-slate-300">
                <table className="w-full text-left border-collapse text-sm sm:text-base">
                  <thead>
                    <tr className="bg-teal-900 text-white text-xs sm:text-sm">
                      <th className="py-3.5 px-4 font-extrabold w-40">முக்கியப் பகுதி</th>
                      <th className="py-3.5 px-4 font-extrabold">படிக்க வேண்டிய தலைப்புகள்</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-2 divide-slate-200">
                    {TAMIL_SYLLABUS_TOPICS_2026.map((row, i) => (
                      <tr key={i} className="bg-white hover:bg-emerald-50/50">
                        <td className="py-3 px-4 font-extrabold text-teal-900">{row.section}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">{row.topics}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {TAMIL_OFFICIAL_SOURCES.map((src) => (
                  <a
                    key={src.url}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 rounded-xl bg-emerald-50/70 hover:bg-emerald-100/70 border-2 border-emerald-200 transition flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-extrabold text-emerald-950">{src.label}</p>
                      <p className="text-xs font-bold text-slate-700 mt-0.5">{src.description}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-emerald-800 shrink-0" />
                  </a>
                ))}
              </div>
            </div>

            {/* 2025 PYQ Patterns & Question Bank Integrity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border-2 border-amber-200 shadow-sm p-6 space-y-4">
                <h3 className="text-lg font-extrabold text-slate-950">
                  2025 Group IV முந்தைய ஆண்டு வினாக்களில் காணப்படும் முறைகள்
                </h3>
                <div className="space-y-2.5">
                  {TAMIL_PYQ_PATTERNS_2025.map((pat, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-sm font-bold text-slate-900"
                    >
                      <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <span>{pat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-700" />
                  <h3 className="text-lg font-extrabold text-slate-950">
                    நமது கேள்வி வங்கி நம்பகத்தன்மை விதி
                  </h3>
                </div>
                <div className="space-y-3">
                  {TAMIL_QUESTION_BANK_RULES.map((rule) => (
                    <div
                      key={rule.type}
                      className="p-4 rounded-xl bg-slate-50 border-2 border-slate-200 space-y-1"
                    >
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-teal-800 text-white text-xs font-extrabold">
                          {rule.type}
                        </span>
                        <span className="text-sm font-extrabold text-slate-950">{rule.badge}</span>
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-slate-700 leading-relaxed">
                        {rule.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: 20-LESSON ROADMAP & QUALITY GUIDE */}
        {activeTab === 'roadmap' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                    பரிந்துரைக்கப்படும் கற்றல் வரிசை
                  </span>
                  <h2 className="text-2xl font-extrabold text-slate-950 mt-0.5">
                    தமிழ் இலக்கணம் – 20 பாடங்கள் முழுமையான பாதை
                  </h2>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={roadmapSearch}
                    onChange={(e) => setRoadmapSearch(e.target.value)}
                    placeholder="பாடம் தேடவும் (எ.கா. மயங்கொலி)..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-slate-300 text-sm font-bold text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredRoadmap.map((ch) => {
                  const isLive = ch.status === 'live' && ch.slug;
                  return (
                    <button
                      key={ch.number}
                      disabled={!isLive}
                      onClick={() => {
                        if (isLive && ch.slug) {
                          jumpToLesson(ch.slug as TamilLessonSlug);
                        }
                      }}
                      className={`text-left p-4 rounded-xl border-2 transition flex items-start justify-between gap-3 ${
                        isLive
                          ? 'bg-emerald-50 border-emerald-400 hover:bg-emerald-100 cursor-pointer'
                          : 'bg-slate-50 border-slate-200 cursor-default'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`w-8 h-8 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 ${
                            isLive ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-800'
                          }`}
                        >
                          {ch.number}
                        </span>
                        <div>
                          <p className="text-sm font-extrabold text-slate-950 leading-snug">{ch.title}</p>
                          <p className="text-xs font-bold text-slate-600 mt-1">{ch.section}</p>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                          isLive
                            ? 'bg-emerald-700 text-white'
                            : ch.status === 'next'
                            ? 'bg-amber-200 text-amber-950'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {isLive ? 'LIVE' : ch.status === 'next' ? 'NEXT' : 'SOON'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quality Control & Authoritative Sources */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border-2 border-emerald-200 shadow-sm p-6 space-y-3">
                <h3 className="text-lg font-extrabold text-emerald-950">
                  தரக் கட்டுப்பாடு – 7 சரிபார்ப்பு விதிகள்
                </h3>
                <div className="space-y-2">
                  {TAMIL_QUALITY_CHECKS.map((chk, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-bold text-slate-900"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{chk}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 space-y-3">
                <h3 className="text-lg font-extrabold text-slate-950">ஆதாரங்களுக்கான முன்னுரிமை</h3>
                <div className="space-y-2.5">
                  {TAMIL_SOURCE_PRIORITY.map((src, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 text-sm font-extrabold text-slate-900"
                    >
                      {src}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TamilGrammarPage;
