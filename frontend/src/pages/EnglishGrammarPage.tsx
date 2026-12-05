import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpen,
  GraduationCap,
  CheckCircle2,
  XCircle,
  Sparkles,
  FileText,
  Layers,
  Target,
  ExternalLink,
  Search,
  RotateCcw,
  Award,
  AlertTriangle,
  Eye,
  EyeOff,
  Copy,
  Check,
  ChevronRight,
  Compass,
  Lightbulb,
  ListChecks,
  BookMarked,
  ShieldCheck,
  Code2,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import {
  PROGRAMME_OVERVIEW,
  EXAM_DISTINCTIONS,
  OFFICIAL_SYLLABUS_SOURCES,
  SYLLABUS_WEIGHTAGE,
  UNIT_1_GRAMMAR_TOPICS,
  UNIT_2_VOCABULARY_TOPICS,
  PYQ_REFERENCES,
  COMMON_PYQ_PATTERNS,
  NOUN_EXAM_SKILLS,
  ROADMAP_LEVELS,
  LESSON_BLUEPRINT_12_STEPS,
  QUESTION_BANK_SCHEMA_SAMPLE,
  PLATFORM_STRUCTURE_TREE,
  QUESTION_BANK_TARGETS,
  PLATFORM_FEATURES,
  TEACHING_SEQUENCE,
  CHAPTER_01,
  CHAPTER_02_NOUN,
  NOUN_PRACTICE_QUESTIONS,
  NOUN_TYPE_DRILL,
  NOUN_TYPES_LIST,
  NounDrillItem,
} from '../data/englishGrammarData';
import { PRONOUN_MCQS, ChapterMcq } from '../data/pronounChapterData';
import { ADJECTIVE_MCQS } from '../data/adjectiveChapterData';
import { PronounLessonView } from '../components/grammar/PronounLessonView';
import { AdjectiveLessonView } from '../components/grammar/AdjectiveLessonView';
import { ChapterMcqPractice } from '../components/grammar/ChapterMcqPractice';
import {
  StructuredChapterView,
  StructuredChapterData,
} from '../components/grammar/StructuredChapterView';

type MainTab = 'learn' | 'practice' | 'syllabus' | 'roadmap';
type ActiveLesson =
  | 'ch1'
  | 'sentence-formation'
  | 'ch2-noun'
  | 'pronoun'
  | 'verb'
  | 'adjective'
  | 'adverb'
  | 'preposition'
  | 'conjunction'
  | 'interjection'
  | 'articles'
  | 'singular-and-plural'
  | 'tenses'
  | 'tenses-past'
  | 'tenses-future'
  | 'auxiliary-and-modal-verbs'
  | 'regular-and-irregular-verbs'
  | 'subject-verb-agreement'
  | 'active-and-passive-voice'
  | 'direct-and-indirect-speech'
  | 'types-of-sentences'
  | 'question-tags';
type PracticeChapter =
  | 'sentence-formation'
  | 'noun'
  | 'pronoun'
  | 'verb'
  | 'adjective'
  | 'adverb'
  | 'preposition'
  | 'conjunction'
  | 'interjection'
  | 'articles'
  | 'singular-and-plural'
  | 'tenses'
  | 'tenses-past'
  | 'tenses-future'
  | 'auxiliary-and-modal-verbs'
  | 'regular-and-irregular-verbs'
  | 'subject-verb-agreement'
  | 'active-and-passive-voice'
  | 'direct-and-indirect-speech'
  | 'types-of-sentences'
  | 'question-tags';

type DbChapterBundle = StructuredChapterData & { questions: ChapterMcq[] };

const DB_SLUGS: string[] = [
  'sentence-formation',
  'verb',
  'adverb',
  'preposition',
  'conjunction',
  'interjection',
  'articles',
  'singular-and-plural',
  'tenses',
  'tenses-past',
  'tenses-future',
  'auxiliary-and-modal-verbs',
  'regular-and-irregular-verbs',
  'subject-verb-agreement',
  'active-and-passive-voice',
  'direct-and-indirect-speech',
  'types-of-sentences',
  'question-tags',
];

const CHAPTER_NAV_ITEMS: {
  id: ActiveLesson;
  code: string;
  title: string;
  sub: string;
  badge: string;
}[] = [
  { id: 'ch1', code: 'Chapter 01', title: 'Grammar Fundamentals', sub: 'Intro • 8 Parts of Speech', badge: 'LIVE' },
  { id: 'sentence-formation', code: 'Chapter 02', title: 'Sentence Formation', sub: 'SVO & 5 Patterns • 50 MCQs', badge: 'DB' },
  { id: 'ch2-noun', code: 'Chapter 03', title: 'Noun', sub: '5 Types • 10 MCQs + Drill', badge: 'LIVE' },
  { id: 'pronoun', code: 'Chapter 04', title: 'Pronoun', sub: '10 Types • 40 MCQs', badge: 'LIVE' },
  { id: 'verb', code: 'Chapter 05', title: 'Verb', sub: '100 Verbs • 50 MCQs', badge: 'DB' },
  { id: 'adjective', code: 'Chapter 06', title: 'Adjective', sub: 'Degrees • 50 MCQs', badge: 'LIVE' },
  { id: 'adverb', code: 'Chapter 07', title: 'Adverb', sub: '8 Types • 50 MCQs', badge: 'DB' },
  { id: 'preposition', code: 'Chapter 08', title: 'Preposition', sub: 'Time/Place • 50 MCQs', badge: 'DB' },
  { id: 'conjunction', code: 'Chapter 09', title: 'Conjunction', sub: 'FANBOYS & Pairs • 50 MCQs', badge: 'DB' },
  { id: 'interjection', code: 'Chapter 10', title: 'Interjection', sub: '9 Emotions • 50 MCQs', badge: 'DB' },
  { id: 'articles', code: 'Chapter 10', title: 'Articles (A, An, The)', sub: 'Sound & Zero • 50 MCQs', badge: 'DB' },
  { id: 'singular-and-plural', code: 'Level 2 • Ch 11', title: 'Singular and Plural', sub: '10 Rules & Foreign • 50 MCQs', badge: 'DB' },
  { id: 'subject-verb-agreement', code: 'Level 2 • Ch 12', title: 'Concord (S-V Agreement)', sub: '25 Rules • 50 MCQs', badge: 'DB' },
  { id: 'tenses', code: 'Level 2 • Ch 13', title: 'Tenses (All 12 Forms)', sub: 'Present/Past/Future • 50', badge: 'DB' },
  { id: 'tenses-past', code: 'Level 2 • Ch 14', title: 'Tenses – Past', sub: '4 Past Forms • 50 MCQs', badge: 'DB' },
  { id: 'tenses-future', code: 'Level 2 • Ch 15', title: 'Tenses – Future', sub: '4 Future Forms • 50 MCQs', badge: 'DB' },
  { id: 'auxiliary-and-modal-verbs', code: 'Level 2 • Ch 16', title: 'Auxiliary & Modal Verbs', sub: 'Primary & Modals • 60 MCQs', badge: 'DB' },
  { id: 'regular-and-irregular-verbs', code: 'Level 2 • Ch 17', title: 'Regular & Irregular Verbs', sub: 'V1/V2/V3 & Pairs • 40 MCQs', badge: 'DB' },
  { id: 'active-and-passive-voice', code: 'Level 3 • Ch 19', title: 'Active & Passive Voice', sub: 'Formulas • 50 MCQs', badge: 'DB' },
  { id: 'question-tags', code: 'Level 3 • Ch 20', title: 'Question Tags', sub: '16 Rules • 50 MCQs', badge: 'DB' },
  { id: 'types-of-sentences', code: 'Level 3 • Ch 21', title: 'Types of Sentences', sub: 'Clauses • 50 MCQs', badge: 'DB' },
  { id: 'direct-and-indirect-speech', code: 'Level 3 • Ch 26', title: 'Direct & Indirect Speech', sub: 'Reported • 50 MCQs', badge: 'DB' },
];

export const EnglishGrammarPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<MainTab>('learn');
  const [activeLesson, setActiveLesson] = useState<ActiveLesson>('ch1');
  const [practiceChapter, setPracticeChapter] = useState<PracticeChapter>('noun');
  const [liveDbChapters, setLiveDbChapters] = useState<Record<string, StructuredChapterData>>({});
  const [liveDbQuestions, setLiveDbQuestions] = useState<Record<string, ChapterMcq[]>>({});
  const [loadingChapter, setLoadingChapter] = useState<boolean>(false);
  const [loadingQuestions, setLoadingQuestions] = useState<boolean>(false);
  const [chaptersHidden, setChaptersHidden] = useState<boolean>(false);
  const [mobileChaptersOpen, setMobileChaptersOpen] = useState<boolean>(false);

  // Fetch DB-backed chapter on demand (API first, dynamic JSON fallback only if offline)
  useEffect(() => {
    if (!DB_SLUGS.includes(activeLesson) || liveDbChapters[activeLesson]) return;
    let cancelled = false;
    setLoadingChapter(true);
    fetch(`/api/v1/grammar/chapters/${activeLesson}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (!cancelled && data?.slug) {
          setLiveDbChapters((prev) => ({ ...prev, [data.slug]: data }));
        }
      })
      .catch(async () => {
        const mod = await import('../data/grammarDbChapters.json');
        const fallback = (mod.default as unknown as Record<string, DbChapterBundle>)[activeLesson];
        if (!cancelled && fallback) {
          setLiveDbChapters((prev) => ({ ...prev, [activeLesson]: fallback }));
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingChapter(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeLesson, liveDbChapters]);

  // Fetch DB-backed practice MCQs on demand (API first, dynamic JSON fallback only if offline)
  useEffect(() => {
    if (activeTab !== 'practice' || !DB_SLUGS.includes(practiceChapter) || liveDbQuestions[practiceChapter]) {
      return;
    }
    let cancelled = false;
    setLoadingQuestions(true);
    fetch(`/api/v1/grammar/questions?chapter_slug=${practiceChapter}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          setLiveDbQuestions((prev) => ({ ...prev, [practiceChapter]: data }));
        }
      })
      .catch(async () => {
        const mod = await import('../data/grammarDbChapters.json');
        const fallback = (mod.default as unknown as Record<string, DbChapterBundle>)[practiceChapter];
        if (!cancelled && fallback?.questions) {
          setLiveDbQuestions((prev) => ({ ...prev, [practiceChapter]: fallback.questions }));
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingQuestions(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, practiceChapter, liveDbQuestions]);

  // Practice Quiz state (Q1-Q10)
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Beginner' | 'Intermediate'>('All');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [showAnswerKeyTable, setShowAnswerKeyTable] = useState<boolean>(false);

  // Noun Type Drill state (10 words)
  const [drillSelections, setDrillSelections] = useState<Record<string, NounDrillItem['answer']>>({});
  const [revealAllDrill, setRevealAllDrill] = useState<boolean>(false);

  // Roadmap filter & search
  const [roadmapLevelFilter, setRoadmapLevelFilter] = useState<number | 'all'>('all');
  const [roadmapSearch, setRoadmapSearch] = useState<string>('');
  const [copiedSchema, setCopiedSchema] = useState<boolean>(false);

  const filteredQuestions = useMemo(() => {
    if (difficultyFilter === 'All') return NOUN_PRACTICE_QUESTIONS;
    return NOUN_PRACTICE_QUESTIONS.filter((q) => q.level === difficultyFilter);
  }, [difficultyFilter]);

  const quizStats = useMemo(() => {
    const answeredIds = Object.keys(selectedAnswers).map(Number);
    const correct = answeredIds.filter((id) => {
      const q = NOUN_PRACTICE_QUESTIONS.find((item) => item.id === id);
      return q && selectedAnswers[id] === q.correctAnswer;
    }).length;
    return {
      attempted: answeredIds.length,
      correct,
      total: NOUN_PRACTICE_QUESTIONS.length,
    };
  }, [selectedAnswers]);

  const drillStats = useMemo(() => {
    const words = Object.keys(drillSelections);
    const correct = words.filter((word) => {
      const item = NOUN_TYPE_DRILL.find((d) => d.word === word);
      return item && drillSelections[word] === item.answer;
    }).length;
    return { attempted: words.length, correct, total: NOUN_TYPE_DRILL.length };
  }, [drillSelections]);

  const filteredRoadmap = useMemo(() => {
    const query = roadmapSearch.trim().toLowerCase();
    return ROADMAP_LEVELS.filter((lvl) => roadmapLevelFilter === 'all' || lvl.level === roadmapLevelFilter)
      .map((lvl) => ({
        ...lvl,
        chapters: lvl.chapters.filter(
          (ch) =>
            !query ||
            ch.title.toLowerCase().includes(query) ||
            ch.number.includes(query)
        ),
      }))
      .filter((lvl) => lvl.chapters.length > 0);
  }, [roadmapLevelFilter, roadmapSearch]);

  const jumpToLesson = (lesson: ActiveLesson) => {
    setActiveLesson(lesson);
    setActiveTab('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopySchema = () => {
    navigator.clipboard.writeText(QUESTION_BANK_SCHEMA_SAMPLE);
    setCopiedSchema(true);
    setTimeout(() => setCopiedSchema(false), 2000);
  };

  const tabs: { id: MainTab; label: string; badge: string; icon: React.ElementType }[] = [
    { id: 'learn', label: 'Chapter-Wise Learning', badge: '20 Chapters Live', icon: BookOpen },
    { id: 'practice', label: 'Practice & Drill', badge: '900 MCQs + Drill', icon: ListChecks },
    { id: 'syllabus', label: 'Syllabus & PYQ Analysis', badge: 'Unit I & II', icon: FileText },
    { id: 'roadmap', label: '42-Chapter Roadmap', badge: '4 Levels', icon: Compass },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-bold pb-16">
      {/* HERO HEADER */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 text-white border-b-4 border-amber-400">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1.5px,transparent_1.5px)] [background-size:22px_22px]" />
        <div className="relative w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs sm:text-sm font-extrabold uppercase tracking-wide shadow">
              <Award className="w-4 h-4" />
              150 Marks Scoring Mastery • 100 Questions
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 border border-white/25 text-white text-xs sm:text-sm font-bold">
              <GraduationCap className="w-4 h-4 text-amber-300" />
              Group 2, 2A &amp; Group 4 General English
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/25 border border-emerald-400/40 text-emerald-100 text-xs sm:text-sm font-bold">
              <Sparkles className="w-4 h-4 text-emerald-300" />
              Zero to TNPSC Exam Level
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white">
                {PROGRAMME_OVERVIEW.title}
              </h1>
              <p className="text-sm sm:text-base font-bold text-indigo-100 leading-relaxed max-w-3xl">
                {PROGRAMME_OVERVIEW.objective}
              </p>
            </div>

            {/* Quick Summary Stat Box */}
            <div className="lg:col-span-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 p-4">
                <p className="text-xs font-bold text-amber-300 uppercase tracking-wider">Language Paper</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-white mt-1">150 Marks</p>
                <p className="text-xs font-bold text-indigo-200 mt-0.5">100 Qs × 1.5 Marks</p>
              </div>
              <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 p-4">
                <p className="text-xs font-bold text-emerald-300 uppercase tracking-wider">Curriculum</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-white mt-1">42 Chapters</p>
                <p className="text-xs font-bold text-indigo-200 mt-0.5">4 Progressive Levels</p>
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
                      ? 'bg-white text-indigo-950 border-amber-400 shadow-lg scale-[1.01]'
                      : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
                  }`}
                >
                  <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 ${
                        isActive ? 'bg-indigo-600 text-white' : 'bg-white/15 text-amber-300'
                      }`}
                    >
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-extrabold truncate">{tab.label}</p>
                      <p
                        className={`text-[11px] font-bold truncate ${
                          isActive ? 'text-indigo-700' : 'text-indigo-200'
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
        {/* ================================================================ */}
        {/* TAB 1: CHAPTER-WISE LEARNING (CH 01 & CH 02 LESSON 2.1 NOUN)     */}
        {/* ================================================================ */}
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
                        <span className="text-[10px] font-extrabold text-indigo-700 uppercase tracking-wider block">
                          Course Chapters (20 Live)
                        </span>
                        <span className="text-sm font-extrabold text-slate-900 truncate block">
                          {CHAPTER_NAV_ITEMS.find((i) => i.id === activeLesson)?.title || 'Select Chapter'}
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-800 text-xs font-extrabold border border-indigo-200 shrink-0">
                        {mobileChaptersOpen ? 'Hide' : 'Change'}
                      </span>
                    </button>

                    <h2 className="hidden lg:block text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                      Course Chapters
                    </h2>
                    <div className="hidden lg:flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold">
                        20 Live
                      </span>
                      <button
                        type="button"
                        onClick={() => setChaptersHidden(true)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                        title="Hide chapter list for full-width reading"
                        aria-label="Hide chapters"
                      >
                        <PanelLeftClose className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                <div className={`${mobileChaptersOpen ? 'block' : 'hidden'} lg:block space-y-2 max-h-[55vh] lg:max-h-[540px] overflow-y-auto pr-1 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100`}>
                  {CHAPTER_NAV_ITEMS.map((item) => {
                    const isSelected = activeLesson === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveLesson(item.id);
                          setMobileChaptersOpen(false);
                        }}
                        className={`w-full text-left p-3 rounded-xl border-2 transition ${
                          isSelected
                            ? 'bg-indigo-600 text-white border-indigo-700 shadow-md'
                            : 'bg-slate-50 text-slate-900 border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-0.5">
                          <span
                            className={`text-[11px] font-extrabold uppercase tracking-wider ${
                              isSelected ? 'text-amber-300' : 'text-indigo-700'
                            }`}
                          >
                            {item.code}
                          </span>
                          <span
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                              isSelected
                                ? 'bg-white/20 text-white'
                                : item.badge === 'DB'
                                ? 'bg-indigo-100 text-indigo-900'
                                : 'bg-emerald-100 text-emerald-900'
                            }`}
                          >
                            {item.badge}
                          </span>
                        </div>
                        <p className="text-sm font-extrabold leading-snug">{item.title}</p>
                        <p
                          className={`text-xs font-bold mt-0.5 ${
                            isSelected ? 'text-indigo-100' : 'text-slate-700'
                          }`}
                        >
                          {item.sub}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Quick Jump to Practice */}
                <button
                  onClick={() => setActiveTab('practice')}
                  className={`${mobileChaptersOpen ? 'flex' : 'hidden'} lg:flex w-full items-center justify-between px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-extrabold text-sm transition shadow-sm`}
                >
                  <span>Practice Centre (900 MCQs)</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Upcoming Sequence Preview */}
              <div className="hidden lg:block bg-white rounded-2xl border-2 border-slate-200 p-4 space-y-2.5">
                <p className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                  Coming Next in Sequence
                </p>
                <div className="space-y-1.5">
                  {TEACHING_SEQUENCE.slice(1, 5).map((item) => (
                    <div
                      key={item.lesson}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
                    >
                      <span>
                        Lesson {item.lesson}: {item.topic}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-900 text-[10px] font-extrabold">
                        {item.priority}
                      </span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setActiveTab('roadmap')}
                  className="text-xs font-extrabold text-indigo-700 hover:underline inline-flex items-center gap-1 pt-1"
                >
                  View all 42 chapters <ChevronRight className="w-3.5 h-3.5" />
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
                    className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-indigo-700 transition-colors"
                  >
                    <PanelLeftOpen className="w-4 h-4" />
                    <span>Show Course Chapters</span>
                  </button>
                  <span className="text-xs font-semibold text-slate-500">Full-Screen Reading Mode</span>
                </div>
              )}
              {DB_SLUGS.includes(activeLesson) ? (
                loadingChapter || !liveDbChapters[activeLesson] ? (
                  <div className="bg-white rounded-2xl border-2 border-slate-200 p-12 flex flex-col items-center justify-center gap-3 text-indigo-900">
                    <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                    <p className="text-sm font-extrabold">Loading chapter notes from database...</p>
                  </div>
                ) : (
                  <StructuredChapterView
                    key={activeLesson}
                    chapter={liveDbChapters[activeLesson]}
                    onStartPractice={() => {
                      setPracticeChapter(activeLesson as PracticeChapter);
                      setActiveTab('practice');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    nextChapterLabel={(() => {
                      const idx = CHAPTER_NAV_ITEMS.findIndex((i) => i.id === activeLesson);
                      return idx >= 0 && idx < CHAPTER_NAV_ITEMS.length - 1
                        ? `${CHAPTER_NAV_ITEMS[idx + 1].code}: ${CHAPTER_NAV_ITEMS[idx + 1].title}`
                        : undefined;
                    })()}
                    onNextChapter={(() => {
                      const idx = CHAPTER_NAV_ITEMS.findIndex((i) => i.id === activeLesson);
                      return idx >= 0 && idx < CHAPTER_NAV_ITEMS.length - 1
                        ? () => jumpToLesson(CHAPTER_NAV_ITEMS[idx + 1].id)
                        : undefined;
                    })()}
                  />
                )
              ) : activeLesson === 'pronoun' ? (
                <PronounLessonView
                  onStartPractice={() => {
                    setPracticeChapter('pronoun');
                    setActiveTab('practice');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onJumpToAdjective={() => jumpToLesson('verb')}
                />
              ) : activeLesson === 'adjective' ? (
                <AdjectiveLessonView
                  onStartPractice={() => {
                    setPracticeChapter('adjective');
                    setActiveTab('practice');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              ) : activeLesson === 'ch1' ? (
                <>
                  {/* CHAPTER 01 HEADER */}
                  <div className="bg-white rounded-2xl border-2 border-indigo-200 shadow-sm p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 rounded-lg bg-indigo-700 text-white text-xs font-extrabold uppercase tracking-wider">
                          {CHAPTER_01.code}
                        </span>
                        <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-950 border border-emerald-300 text-xs font-extrabold">
                          Level: {CHAPTER_01.level}
                        </span>
                      </div>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
                      {CHAPTER_01.title}
                    </h2>
                    <div className="mt-4 p-4 rounded-xl bg-indigo-50 border-2 border-indigo-200 flex items-start gap-3">
                      <Target className="w-5 h-5 text-indigo-700 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-xs font-extrabold text-indigo-800 uppercase tracking-wider">
                          Learning Objective
                        </p>
                        <p className="text-base font-extrabold text-slate-950 mt-0.5">
                          {CHAPTER_01.objective}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* LESSON 1.1 – WHAT IS GRAMMAR? */}
                  <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
                    <div className="border-b-2 border-slate-100 pb-4">
                      <h3 className="text-xl sm:text-2xl font-extrabold text-indigo-950">
                        {CHAPTER_01.lesson1_1.title}
                      </h3>
                    </div>

                    <div className="space-y-3">
                      <div className="p-5 rounded-xl bg-slate-900 text-white border-l-4 border-amber-400">
                        <p className="text-xs font-extrabold text-amber-300 uppercase tracking-wider mb-1">
                          Core Definition
                        </p>
                        <p className="text-lg font-extrabold leading-relaxed">
                          {CHAPTER_01.lesson1_1.definition}
                        </p>
                      </div>

                      <div className="p-4 rounded-xl bg-emerald-50 border-2 border-emerald-200">
                        <p className="text-xs font-extrabold text-emerald-900 uppercase tracking-wider mb-1">
                          In Simple Words
                        </p>
                        <p className="text-base font-extrabold text-slate-900">
                          {CHAPTER_01.lesson1_1.simpleWords}
                        </p>
                      </div>
                    </div>

                    {/* Sentence A vs Sentence B Comparison */}
                    <div className="space-y-3">
                      <h4 className="text-base font-extrabold text-slate-950">
                        Consider these two sentences:
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-5 rounded-xl bg-emerald-50 border-2 border-emerald-400">
                          <div className="flex items-center gap-2 text-emerald-900 text-xs font-extrabold uppercase mb-2">
                            <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                            {CHAPTER_01.lesson1_1.sentenceComparison.correct.label}
                          </div>
                          <p className="text-xl font-extrabold text-slate-950">
                            “{CHAPTER_01.lesson1_1.sentenceComparison.correct.text}”
                          </p>
                        </div>

                        <div className="p-5 rounded-xl bg-rose-50 border-2 border-rose-400">
                          <div className="flex items-center gap-2 text-rose-900 text-xs font-extrabold uppercase mb-2">
                            <XCircle className="w-5 h-5 text-rose-700" />
                            {CHAPTER_01.lesson1_1.sentenceComparison.incorrect.label}
                          </div>
                          <p className="text-xl font-extrabold text-slate-950 line-through decoration-rose-500 decoration-2">
                            “{CHAPTER_01.lesson1_1.sentenceComparison.incorrect.text}”
                          </p>
                        </div>
                      </div>
                      <p className="text-sm sm:text-base font-bold text-slate-800 bg-slate-100 p-4 rounded-xl border border-slate-300">
                        <span className="text-indigo-800 font-extrabold">Why? </span>
                        {CHAPTER_01.lesson1_1.sentenceComparison.reason}
                      </p>
                    </div>

                    {/* Why should we learn grammar? */}
                    <div className="space-y-3">
                      <h4 className="text-lg font-extrabold text-slate-950">
                        Why should we learn grammar?
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {CHAPTER_01.lesson1_1.whyLearn.map((reason, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-3 p-3.5 rounded-xl bg-indigo-50/70 border-2 border-indigo-100"
                          >
                            <span className="w-7 h-7 rounded-lg bg-indigo-700 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <span className="text-sm sm:text-base font-extrabold text-slate-900">
                              {reason}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* LESSON 1.2 – WHAT IS A WORD? & 8 PARTS OF SPEECH */}
                  <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
                    <div className="border-b-2 border-slate-100 pb-4">
                      <h3 className="text-xl sm:text-2xl font-extrabold text-indigo-950">
                        {CHAPTER_01.lesson1_2.title}
                      </h3>
                    </div>

                    <div className="p-5 rounded-xl bg-slate-900 text-white border-l-4 border-emerald-400">
                      <p className="text-xs font-extrabold text-emerald-300 uppercase tracking-wider mb-1">
                        Definition
                      </p>
                      <p className="text-lg font-extrabold">{CHAPTER_01.lesson1_2.definition}</p>
                    </div>

                    {/* Example Words */}
                    <div>
                      <p className="text-sm font-extrabold text-slate-800 uppercase tracking-wider mb-2.5">
                        Word Examples
                      </p>
                      <div className="flex flex-wrap gap-2.5">
                        {CHAPTER_01.lesson1_2.examples.map((word) => (
                          <span
                            key={word}
                            className="px-4 py-2 rounded-xl bg-indigo-50 border-2 border-indigo-200 text-indigo-950 text-base font-extrabold"
                          >
                            {word}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* 8 Traditional Parts of Speech Table */}
                    <div className="space-y-3">
                      <p className="text-base font-extrabold text-slate-900">
                        {CHAPTER_01.lesson1_2.introToPos}
                      </p>

                      <div className="overflow-x-auto rounded-2xl border-2 border-slate-300">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-indigo-900 text-white text-xs sm:text-sm uppercase tracking-wider">
                              <th className="py-3.5 px-4 font-extrabold">No.</th>
                              <th className="py-3.5 px-4 font-extrabold">Part of Speech</th>
                              <th className="py-3.5 px-4 font-extrabold">Meaning / Function</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y-2 divide-slate-200 text-sm sm:text-base">
                            {CHAPTER_01.lesson1_2.partsOfSpeech.map((pos) => (
                              <tr key={pos.no} className="bg-white hover:bg-indigo-50/70 transition">
                                <td className="py-3.5 px-4 font-extrabold text-indigo-800">
                                  0{pos.no}
                                </td>
                                <td className="py-3.5 px-4 font-extrabold text-slate-950">
                                  {pos.name}
                                </td>
                                <td className="py-3.5 px-4 font-bold text-slate-800">
                                  {pos.meaning}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Next Chapter CTA */}
                    <div className="pt-4 border-t-2 border-slate-100 flex flex-wrap items-center justify-between gap-4">
                      <p className="text-sm font-extrabold text-slate-800">
                        Completed Chapter 01? Continue to Chapter 02: Parts of Speech – Noun!
                      </p>
                      <button
                        onClick={() => jumpToLesson('ch2-noun')}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-extrabold shadow-md transition"
                      >
                        <span>Next: Chapter 02 – Noun</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* ========================================================== */}
                  {/* CHAPTER 02 – PARTS OF SPEECH: LESSON 2.1 – NOUN            */}
                  {/* ========================================================== */}
                  <div className="bg-white rounded-2xl border-2 border-indigo-200 shadow-sm p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 rounded-lg bg-indigo-700 text-white text-xs font-extrabold uppercase tracking-wider">
                          {CHAPTER_02_NOUN.code}
                        </span>
                        <span className="px-3 py-1 rounded-lg bg-amber-100 text-amber-950 border border-amber-300 text-xs font-extrabold">
                          {CHAPTER_02_NOUN.level}
                        </span>
                      </div>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
                      {CHAPTER_02_NOUN.title}
                    </h2>
                  </div>

                  {/* 1. What is a Noun? */}
                  <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
                    <h3 className="text-xl sm:text-2xl font-extrabold text-indigo-950 border-b-2 border-slate-100 pb-3">
                      1. What is a Noun?
                    </h3>

                    <div className="p-5 rounded-xl bg-slate-900 text-white border-l-4 border-amber-400">
                      <p className="text-xs font-extrabold text-amber-300 uppercase tracking-wider mb-1">
                        Definition
                      </p>
                      <p className="text-lg font-extrabold">{CHAPTER_02_NOUN.definition}</p>
                    </div>

                    {/* Category Examples Table */}
                    <div className="overflow-x-auto rounded-2xl border-2 border-slate-300">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-indigo-900 text-white text-xs sm:text-sm uppercase tracking-wider">
                            <th className="py-3.5 px-4 font-extrabold">Category</th>
                            <th className="py-3.5 px-4 font-extrabold">Examples</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y-2 divide-slate-200 text-sm sm:text-base">
                          {CHAPTER_02_NOUN.categories.map((row) => (
                            <tr key={row.category} className="bg-white hover:bg-indigo-50/50">
                              <td className="py-3.5 px-4 font-extrabold text-indigo-900">
                                {row.category}
                              </td>
                              <td className="py-3.5 px-4 font-extrabold text-slate-900">
                                {row.examples}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Observe Sentences */}
                    <div className="space-y-2.5">
                      <h4 className="text-base font-extrabold text-slate-950">
                        Observe (Highlighted words are Nouns):
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {CHAPTER_02_NOUN.observeSentences.map((s, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-xl bg-slate-50 border-2 border-slate-200 text-base font-extrabold text-slate-900"
                          >
                            {s.before}
                            <span className="px-2 py-0.5 rounded-md bg-amber-300 text-slate-950 font-extrabold">
                              {s.highlight}
                            </span>
                            {s.after}
                          </div>
                        ))}
                      </div>
                      <p className="text-sm font-extrabold text-indigo-900">
                        Words such as Ram, Chennai, dog, and honesty are nouns.
                      </p>
                    </div>
                  </div>

                  {/* 2. FIVE TYPES OF NOUNS */}
                  <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-8">
                    <h3 className="text-xl sm:text-2xl font-extrabold text-indigo-950 border-b-2 border-slate-100 pb-3">
                      2. Types of Nouns (5 Essential Categories)
                    </h3>

                    {/* A. Proper Noun */}
                    <div className="p-5 rounded-2xl bg-indigo-50/60 border-2 border-indigo-200 space-y-4">
                      <h4 className="text-lg sm:text-xl font-extrabold text-indigo-950">
                        {CHAPTER_02_NOUN.properNoun.title}
                      </h4>
                      <p className="text-base font-extrabold text-slate-900">
                        {CHAPTER_02_NOUN.properNoun.definition}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {CHAPTER_02_NOUN.properNoun.examples.map((ex) => (
                          <span
                            key={ex}
                            className="px-3.5 py-1.5 rounded-lg bg-white border-2 border-indigo-200 text-indigo-950 text-sm font-extrabold"
                          >
                            {ex}
                          </span>
                        ))}
                      </div>
                      <div className="p-4 rounded-xl bg-white border-2 border-indigo-300 space-y-2">
                        <p className="text-sm font-extrabold text-indigo-900">
                          Rule: {CHAPTER_02_NOUN.properNoun.rule}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm font-extrabold">
                          <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-900">
                            ✗ Incorrect: {CHAPTER_02_NOUN.properNoun.incorrect}
                          </div>
                          <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900">
                            ✓ Correct: {CHAPTER_02_NOUN.properNoun.correct}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* B. Common Noun */}
                    <div className="p-5 rounded-2xl bg-sky-50/60 border-2 border-sky-200 space-y-4">
                      <h4 className="text-lg sm:text-xl font-extrabold text-sky-950">
                        {CHAPTER_02_NOUN.commonNoun.title}
                      </h4>
                      <p className="text-base font-extrabold text-slate-900">
                        {CHAPTER_02_NOUN.commonNoun.definition}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {CHAPTER_02_NOUN.commonNoun.examples.map((ex) => (
                          <span
                            key={ex}
                            className="px-3.5 py-1.5 rounded-lg bg-white border-2 border-sky-200 text-sky-950 text-sm font-extrabold"
                          >
                            {ex}
                          </span>
                        ))}
                      </div>
                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-wider text-sky-900 mb-2">
                          Understand the Difference: Proper Noun vs Common Noun
                        </p>
                        <div className="overflow-x-auto rounded-xl border-2 border-sky-300">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-sky-900 text-white text-xs sm:text-sm uppercase">
                                <th className="py-2.5 px-4 font-extrabold">Proper Noun</th>
                                <th className="py-2.5 px-4 font-extrabold">Common Noun</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-sky-200 bg-white text-sm sm:text-base font-extrabold">
                              {CHAPTER_02_NOUN.commonNoun.comparison.map((row) => (
                                <tr key={row.proper}>
                                  <td className="py-2.5 px-4 text-indigo-950">{row.proper}</td>
                                  <td className="py-2.5 px-4 text-slate-800">{row.common}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>

                    {/* C. Collective Noun */}
                    <div className="p-5 rounded-2xl bg-emerald-50/60 border-2 border-emerald-200 space-y-4">
                      <h4 className="text-lg sm:text-xl font-extrabold text-emerald-950">
                        {CHAPTER_02_NOUN.collectiveNoun.title}
                      </h4>
                      <p className="text-base font-extrabold text-slate-900">
                        {CHAPTER_02_NOUN.collectiveNoun.definition}
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {CHAPTER_02_NOUN.collectiveNoun.pairs.map((pair) => (
                          <div
                            key={pair.noun}
                            className="p-3 rounded-xl bg-white border-2 border-emerald-200 text-center"
                          >
                            <p className="text-base font-extrabold text-emerald-950">{pair.noun}</p>
                            <p className="text-xs font-bold text-slate-700 mt-0.5">
                              Group of {pair.group}
                            </p>
                          </div>
                        ))}
                      </div>
                      <div className="p-3.5 rounded-xl bg-white border-2 border-emerald-300 text-sm sm:text-base font-extrabold text-slate-900">
                        Example: “{CHAPTER_02_NOUN.collectiveNoun.exampleSentence}” —{' '}
                        <span className="text-emerald-800">
                          {CHAPTER_02_NOUN.collectiveNoun.exampleNote}
                        </span>
                      </div>
                    </div>

                    {/* D. Abstract Noun */}
                    <div className="p-5 rounded-2xl bg-violet-50/60 border-2 border-violet-200 space-y-4">
                      <h4 className="text-lg sm:text-xl font-extrabold text-violet-950">
                        {CHAPTER_02_NOUN.abstractNoun.title}
                      </h4>
                      <p className="text-base font-extrabold text-slate-900">
                        {CHAPTER_02_NOUN.abstractNoun.definition}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {CHAPTER_02_NOUN.abstractNoun.examples.map((ex) => (
                          <span
                            key={ex}
                            className="px-3.5 py-1.5 rounded-lg bg-white border-2 border-violet-200 text-violet-950 text-sm font-extrabold"
                          >
                            {ex}
                          </span>
                        ))}
                      </div>
                      <div className="p-3.5 rounded-xl bg-white border-2 border-violet-300 text-sm sm:text-base font-extrabold text-slate-900">
                        Example: “{CHAPTER_02_NOUN.abstractNoun.exampleSentence}” —{' '}
                        <span className="text-violet-800">
                          {CHAPTER_02_NOUN.abstractNoun.exampleNote}
                        </span>
                      </div>
                    </div>

                    {/* E. Material Noun */}
                    <div className="p-5 rounded-2xl bg-amber-50/70 border-2 border-amber-300 space-y-4">
                      <h4 className="text-lg sm:text-xl font-extrabold text-amber-950">
                        {CHAPTER_02_NOUN.materialNoun.title}
                      </h4>
                      <p className="text-base font-extrabold text-slate-900">
                        {CHAPTER_02_NOUN.materialNoun.definition}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {CHAPTER_02_NOUN.materialNoun.examples.map((ex) => (
                          <span
                            key={ex}
                            className="px-3.5 py-1.5 rounded-lg bg-white border-2 border-amber-300 text-amber-950 text-sm font-extrabold"
                          >
                            {ex}
                          </span>
                        ))}
                      </div>
                      <div className="p-3.5 rounded-xl bg-white border-2 border-amber-400 text-sm sm:text-base font-extrabold text-slate-900">
                        Example: “{CHAPTER_02_NOUN.materialNoun.exampleSentence}” —{' '}
                        <span className="text-amber-900">
                          {CHAPTER_02_NOUN.materialNoun.exampleNote}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 3. IMPORTANT TNPSC EXAM POINTS & 4. COMMON MISTAKES */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl border-2 border-indigo-200 shadow-sm p-6 space-y-4">
                      <div className="flex items-center gap-2">
                        <Lightbulb className="w-5 h-5 text-amber-600" />
                        <h3 className="text-lg font-extrabold text-indigo-950">
                          3. Important TNPSC Exam Points
                        </h3>
                      </div>
                      <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
                        <table className="w-full text-left border-collapse text-sm">
                          <thead>
                            <tr className="bg-slate-900 text-white uppercase text-xs">
                              <th className="py-3 px-3.5 font-extrabold">Question Clue</th>
                              <th className="py-3 px-3.5 font-extrabold">Answer</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y-2 divide-slate-200 font-extrabold">
                            {CHAPTER_02_NOUN.tnpscExamPoints.map((pt) => (
                              <tr key={pt.question} className="bg-white">
                                <td className="py-3 px-3.5 text-slate-900">{pt.question}</td>
                                <td className="py-3 px-3.5 text-indigo-800">{pt.answer}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl border-2 border-rose-200 shadow-sm p-6 space-y-4">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-rose-600" />
                        <h3 className="text-lg font-extrabold text-rose-950">
                          4. Common Mistakes to Avoid
                        </h3>
                      </div>
                      <div className="space-y-3">
                        {CHAPTER_02_NOUN.commonMistakes.map((m, i) => (
                          <div
                            key={i}
                            className="p-3.5 rounded-xl bg-slate-50 border-2 border-slate-200 space-y-1.5 text-sm font-extrabold"
                          >
                            <p className="text-rose-700 flex items-center gap-2">
                              <XCircle className="w-4 h-4 shrink-0" />
                              <span>Incorrect: {m.incorrect}</span>
                            </p>
                            <p className="text-emerald-800 flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 shrink-0" />
                              <span>Correct: {m.correct}</span>
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* CTA to Practice */}
                  <div className="bg-gradient-to-r from-indigo-700 to-violet-700 rounded-2xl p-6 text-white flex flex-wrap items-center justify-between gap-4 shadow-md">
                    <div>
                      <p className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">
                        Learn Before Practice — Step Complete!
                      </p>
                      <h4 className="text-xl font-extrabold mt-1">
                        Ready to test your Noun mastery?
                      </h4>
                      <p className="text-sm font-bold text-indigo-100 mt-0.5">
                        Attempt 10 Beginner &amp; Intermediate MCQs + 10 Noun Type Identification Drills.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setActiveTab('practice');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2 shadow transition"
                    >
                      <span>Start Noun Practice Now</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 2: PRACTICE CENTRE (NOUN 10, PRONOUN 40, ADJECTIVE 50)       */}
        {/* ================================================================ */}
        {activeTab === 'practice' && (
          <div className="space-y-8">
            {/* Chapter Practice Switcher */}
            <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                  Select Chapter Practice Test (1,000 Total MCQs):
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'sentence-formation', label: 'Ch 02: Sentence Formation (50)' },
                    { id: 'noun', label: 'Ch 03: Noun (10 + Drill)' },
                    { id: 'pronoun', label: 'Ch 04: Pronoun (40)' },
                    { id: 'verb', label: 'Ch 05: Verb (50)' },
                    { id: 'adjective', label: 'Ch 06: Adjective (50)' },
                    { id: 'adverb', label: 'Ch 07: Adverb (50)' },
                    { id: 'preposition', label: 'Ch 08: Preposition (50)' },
                    { id: 'conjunction', label: 'Ch 09: Conjunction (50)' },
                    { id: 'interjection', label: 'Ch 10: Interjection (50)' },
                    { id: 'articles', label: 'Ch 10: Articles (50)' },
                    { id: 'singular-and-plural', label: 'Ch 11: Singular & Plural (50)' },
                    { id: 'subject-verb-agreement', label: 'Ch 12: Concord (50)' },
                    { id: 'tenses', label: 'Ch 13: All 12 Tenses (50)' },
                    { id: 'tenses-past', label: 'Ch 14: Tenses – Past (50)' },
                    { id: 'tenses-future', label: 'Ch 15: Tenses – Future (50)' },
                    { id: 'auxiliary-and-modal-verbs', label: 'Ch 16: Aux & Modals (60)' },
                    { id: 'regular-and-irregular-verbs', label: 'Ch 17: Reg & Irreg Verbs (40)' },
                    { id: 'active-and-passive-voice', label: 'Ch 19: Voice (50)' },
                    { id: 'question-tags', label: 'Ch 20: Question Tags (50)' },
                    { id: 'types-of-sentences', label: 'Ch 21: Sentences (50)' },
                    { id: 'direct-and-indirect-speech', label: 'Ch 26: Speech (50)' },
                  ] as const
                ).map((ch) => (
                  <button
                    key={ch.id}
                    onClick={() => setPracticeChapter(ch.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition ${
                      practiceChapter === ch.id
                        ? 'bg-indigo-700 text-white border-indigo-800 shadow'
                        : 'bg-slate-50 text-slate-900 border-slate-300 hover:border-indigo-400'
                    }`}
                  >
                    {ch.label}
                  </button>
                ))}
              </div>
            </div>

            {DB_SLUGS.includes(practiceChapter) ? (
              loadingQuestions || !liveDbQuestions[practiceChapter] ? (
                <div className="bg-white rounded-2xl border-2 border-slate-200 p-12 flex flex-col items-center justify-center gap-3 text-indigo-900">
                  <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                  <p className="text-sm font-extrabold">Loading practice MCQs from database...</p>
                </div>
              ) : (
                <ChapterMcqPractice
                  key={practiceChapter}
                  title={`${CHAPTER_NAV_ITEMS.find((i) => i.id === practiceChapter)?.code || ''}: ${
                    CHAPTER_NAV_ITEMS.find((i) => i.id === practiceChapter)?.title || practiceChapter
                  } – ${liveDbQuestions[practiceChapter].length} MCQs`}
                  subtitle="Beginner • Intermediate • Advanced. Paginated 10 per page for instant, lag-free practice."
                  questions={liveDbQuestions[practiceChapter]}
                  showAssessmentRubric
                />
              )
            ) : practiceChapter === 'pronoun' ? (
              <ChapterMcqPractice
                title="Chapter 02: Pronoun – 40 MCQs"
                subtitle="Beginner (1–15) • Intermediate (16–30) • Advanced (31–40). Click any option for instant verification and explanations."
                questions={PRONOUN_MCQS}
              />
            ) : practiceChapter === 'adjective' ? (
              <ChapterMcqPractice
                title="Chapter 05: Adjective – 50 MCQs"
                subtitle="Beginner (1–20) • Intermediate (21–40) • Advanced (41–50). Includes live student performance assessment."
                questions={ADJECTIVE_MCQS}
                showAssessmentRubric
              />
            ) : (
            <>
            {/* Integrity Notice & Live Score Bar */}
            <div className="bg-white rounded-2xl border-2 border-indigo-200 shadow-sm p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-950 text-xs font-extrabold">
                    Practice Questions – Noun (Beginner to Intermediate)
                  </span>
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-300 text-xs font-extrabold">
                    TNPSC-Style Practice (Not Claimed PYQs)
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-800 pt-1">
                  Try answering every question before checking the answer key. Click any option to get instant explanation.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-extrabold">
                  Score: <span className="text-amber-300">{quizStats.correct}</span> / {quizStats.total}
                  <span className="text-xs text-slate-300 ml-2">({quizStats.attempted} attempted)</span>
                </div>
                <button
                  onClick={() => setSelectedAnswers({})}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border-2 border-slate-300 bg-white hover:bg-slate-100 text-slate-900 text-xs font-extrabold"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Quiz
                </button>
              </div>
            </div>

            {/* Difficulty Filter & Answer Key Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {(['All', 'Beginner', 'Intermediate'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setDifficultyFilter(lvl)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition ${
                      difficultyFilter === lvl
                        ? 'bg-indigo-700 text-white border-indigo-800 shadow-sm'
                        : 'bg-white text-slate-900 border-slate-300 hover:border-indigo-400'
                    }`}
                  >
                    {lvl === 'All'
                      ? 'All Questions (10)'
                      : lvl === 'Beginner'
                      ? 'Beginner Level (Q1–Q5)'
                      : 'Intermediate Level (Q6–Q10)'}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setShowAnswerKeyTable((p) => !p)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-extrabold shadow-sm"
              >
                {showAnswerKeyTable ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showAnswerKeyTable ? 'Hide Full Answer Key Table' : 'Show Full Answer Key Table'}
              </button>
            </div>

            {/* Interactive MCQ Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filteredQuestions.map((q) => {
                const chosen = selectedAnswers[q.id];
                const isAnswered = Boolean(chosen);
                const isCorrect = chosen === q.correctAnswer;

                return (
                  <div
                    key={q.id}
                    className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-5 sm:p-6 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-lg bg-slate-900 text-white text-xs font-extrabold">
                          Q{q.id}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                            q.level === 'Beginner'
                              ? 'bg-emerald-100 text-emerald-950 border border-emerald-300'
                              : 'bg-amber-100 text-amber-950 border border-amber-300'
                          }`}
                        >
                          {q.level} Level
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-extrabold text-slate-950 leading-snug">
                        {q.question}
                      </h3>

                      {q.sentence && (
                        <div className="p-3.5 rounded-xl bg-indigo-50 border-2 border-indigo-200 text-base font-extrabold text-indigo-950">
                          “{q.sentence}”
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        {q.options.map((opt) => {
                          const isSelected = chosen === opt.key;
                          const isRightOpt = opt.key === q.correctAnswer;

                          let btnClass =
                            'bg-slate-50 border-slate-300 text-slate-900 hover:border-indigo-500 hover:bg-indigo-50';
                          if (isAnswered) {
                            if (isRightOpt) {
                              btnClass = 'bg-emerald-100 border-emerald-600 text-emerald-950';
                            } else if (isSelected && !isRightOpt) {
                              btnClass = 'bg-rose-100 border-rose-600 text-rose-950';
                            } else {
                              btnClass = 'bg-slate-50 border-slate-200 text-slate-600 opacity-80';
                            }
                          }

                          return (
                            <button
                              key={opt.key}
                              onClick={() =>
                                setSelectedAnswers((prev) => ({ ...prev, [q.id]: opt.key }))
                              }
                              className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border-2 text-left text-sm font-extrabold transition ${btnClass}`}
                            >
                              <span className="w-7 h-7 rounded-lg bg-white border border-slate-300 flex items-center justify-center text-xs font-extrabold shrink-0 text-slate-950">
                                {opt.key}
                              </span>
                              <span>{opt.text}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {isAnswered && (
                      <div
                        className={`p-4 rounded-xl border-2 text-sm font-extrabold space-y-1.5 ${
                          isCorrect
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                            : 'bg-rose-50 border-rose-400 text-rose-950'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-700 shrink-0" />
                          )}
                          <span>
                            {isCorrect
                              ? `Correct! Answer: (${q.correctAnswer})`
                              : `Incorrect. Correct Answer: (${q.correctAnswer})`}
                          </span>
                        </div>
                        <p className="text-slate-900 font-bold">{q.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Section 7: Full Answer Key with Explanations Table */}
            {showAnswerKeyTable && (
              <div className="bg-white rounded-2xl border-2 border-emerald-300 shadow-sm p-6 space-y-4">
                <h3 className="text-xl font-extrabold text-emerald-950">
                  Answer Key with Explanations (Q1 – Q10)
                </h3>
                <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
                  <table className="w-full text-left border-collapse text-sm sm:text-base">
                    <thead>
                      <tr className="bg-emerald-900 text-white uppercase text-xs sm:text-sm">
                        <th className="py-3 px-4 font-extrabold">Q.No.</th>
                        <th className="py-3 px-4 font-extrabold">Answer</th>
                        <th className="py-3 px-4 font-extrabold">Explanation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-slate-200 font-extrabold">
                      {NOUN_PRACTICE_QUESTIONS.map((q) => (
                        <tr key={q.id} className="bg-white hover:bg-emerald-50/50">
                          <td className="py-3 px-4 text-slate-900">{q.id}</td>
                          <td className="py-3 px-4 text-emerald-800">{q.correctAnswer}</td>
                          <td className="py-3 px-4 text-slate-900 font-bold">{q.explanation}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Section 8: Additional Practice – Identify the Type of Noun (10 Words) */}
            <div className="bg-white rounded-2xl border-2 border-indigo-200 shadow-sm p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                    Additional Practice Drill
                  </span>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-slate-950 mt-0.5">
                    Identify the Type of Noun (10 Words)
                  </h3>
                  <p className="text-sm font-bold text-slate-700 mt-1">
                    Select the exact noun category for each word below, or reveal all answers to revise.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-extrabold">
                    Drill Score: <span className="text-amber-300">{drillStats.correct}</span> / {drillStats.total}
                  </span>
                  <button
                    onClick={() => setRevealAllDrill((p) => !p)}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold"
                  >
                    {revealAllDrill ? 'Hide Answers' : 'Reveal All Answers'}
                  </button>
                  <button
                    onClick={() => {
                      setDrillSelections({});
                      setRevealAllDrill(false);
                    }}
                    className="px-3.5 py-2 rounded-xl border-2 border-slate-300 bg-white text-slate-900 text-xs font-extrabold"
                  >
                    Reset Drill
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {NOUN_TYPE_DRILL.map((item) => {
                  const picked = drillSelections[item.word];
                  const isCorrect = picked === item.answer;

                  return (
                    <div
                      key={item.word}
                      className="p-4 rounded-xl bg-slate-50 border-2 border-slate-200 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-extrabold text-slate-950">{item.word}</span>
                        {(picked || revealAllDrill) && (
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                              revealAllDrill || isCorrect
                                ? 'bg-emerald-100 text-emerald-950 border border-emerald-400'
                                : 'bg-rose-100 text-rose-950 border border-rose-400'
                            }`}
                          >
                            {revealAllDrill
                              ? item.answer
                              : isCorrect
                              ? `✓ ${item.answer}`
                              : `✗ Correct: ${item.answer}`}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {NOUN_TYPES_LIST.map((typeOption) => {
                          const active = picked === typeOption;
                          return (
                            <button
                              key={typeOption}
                              onClick={() =>
                                setDrillSelections((prev) => ({ ...prev, [item.word]: typeOption }))
                              }
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold border-2 transition ${
                                active
                                  ? typeOption === item.answer
                                    ? 'bg-emerald-600 text-white border-emerald-700'
                                    : 'bg-rose-600 text-white border-rose-700'
                                  : 'bg-white text-slate-800 border-slate-300 hover:border-indigo-500'
                              }`}
                            >
                              {typeOption.replace(' Noun', '')}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            </>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 3: OFFICIAL SYLLABUS & PREVIOUS-YEAR QUESTION (PYQ) ANALYSIS */}
        {/* ================================================================ */}
        {activeTab === 'syllabus' && (
          <div className="space-y-8">
            {/* 1. Exam Distinction */}
            <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                  Section 01 • Official Examination Structure
                </span>
                <h2 className="text-2xl font-extrabold text-slate-950 mt-1">
                  Understand the TNPSC General English Syllabus (150 Marks)
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {EXAM_DISTINCTIONS.map((item) => (
                  <div
                    key={item.exam}
                    className={`p-5 rounded-2xl border-2 ${
                      item.tone === 'indigo'
                        ? 'bg-indigo-50 border-indigo-300'
                        : 'bg-amber-50 border-amber-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="text-lg font-extrabold text-slate-950">{item.exam}</h3>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${
                          item.tone === 'indigo'
                            ? 'bg-indigo-700 text-white'
                            : 'bg-amber-500 text-slate-950'
                        }`}
                      >
                        {item.badge}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>

              {/* Official Sources */}
              <div className="space-y-2.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  Official TNPSC Reference Sources
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {OFFICIAL_SYLLABUS_SOURCES.map((src) => (
                    <a
                      key={src.url}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-4 rounded-xl bg-slate-50 hover:bg-indigo-50 border-2 border-slate-200 hover:border-indigo-400 transition group"
                    >
                      <div className="flex items-center justify-between gap-2 text-indigo-900 font-extrabold text-sm">
                        <span>{src.label}</span>
                        <ExternalLink className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                      <p className="text-xs font-bold text-slate-700 mt-1">{src.description}</p>
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* A. Official General English Weightage & Unit I / Unit II */}
            <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-extrabold text-slate-950">
                  Official General English Syllabus Breakdown
                </h3>
                <span className="px-3.5 py-1.5 rounded-xl bg-indigo-900 text-amber-300 text-xs sm:text-sm font-extrabold">
                  Complete Language Paper: 100 Questions (150 Marks)
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
                <table className="w-full text-left border-collapse text-sm sm:text-base">
                  <thead>
                    <tr className="bg-slate-900 text-white uppercase text-xs sm:text-sm">
                      <th className="py-3 px-4 font-extrabold">Section</th>
                      <th className="py-3 px-4 font-extrabold">Topics</th>
                      <th className="py-3 px-4 font-extrabold">Questions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-2 divide-slate-200 font-extrabold">
                    {SYLLABUS_WEIGHTAGE.map((row) => (
                      <tr key={row.section} className="bg-white">
                        <td className="py-3 px-4 text-indigo-900">{row.section}</td>
                        <td className="py-3 px-4 text-slate-950">{row.topics}</td>
                        <td className="py-3 px-4 text-emerald-800">{row.questions}</td>
                      </tr>
                    ))}
                    <tr className="bg-amber-50">
                      <td className="py-3 px-4 text-slate-950">Total (Grammar + Vocabulary)</td>
                      <td className="py-3 px-4 text-slate-900">
                        Remaining 60 Qs cover prescribed literature &amp; related topics
                      </td>
                      <td className="py-3 px-4 text-indigo-950">40 Qs (60 Marks)</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Unit I & Unit II Side-by-Side */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl bg-indigo-50/60 border-2 border-indigo-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-lg font-extrabold text-indigo-950">
                      Unit I – Grammar (19 Topics)
                    </h4>
                    <span className="px-2.5 py-1 rounded-lg bg-indigo-700 text-white text-xs font-extrabold">
                      25 Questions
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {UNIT_1_GRAMMAR_TOPICS.map((topic, idx) => (
                      <div
                        key={topic}
                        className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-indigo-200 text-sm font-extrabold text-slate-900"
                      >
                        <span className="w-6 h-6 rounded-md bg-indigo-100 text-indigo-900 text-xs font-extrabold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span>{topic}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-emerald-50/60 border-2 border-emerald-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-lg font-extrabold text-emerald-950">
                      Unit II – Vocabulary (17 Topics)
                    </h4>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-xs font-extrabold">
                      15 Questions
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {UNIT_2_VOCABULARY_TOPICS.map((topic, idx) => (
                      <span
                        key={topic}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-emerald-300 text-sm font-extrabold text-slate-900"
                      >
                        <span className="text-emerald-700 text-xs font-extrabold">{idx + 1}.</span>
                        {topic}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm font-extrabold text-emerald-950 bg-emerald-100/80 p-3 rounded-xl border border-emerald-300">
                    Our TNPSC Academy course covers BOTH Unit I (Grammar) and Unit II (Vocabulary) completely.
                  </p>
                </div>
              </div>
            </div>

            {/* Section 2: PYQ Analysis */}
            <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                  Section 02 • Previous-Year Examination Intelligence
                </span>
                <h2 className="text-2xl font-extrabold text-slate-950 mt-1">
                  Analysis of Previous-Year TNPSC English Questions (Including 2025 Group 2/2A)
                </h2>
                <p className="text-sm sm:text-base font-bold text-slate-800 mt-1">
                  Knowing the syllabus alone is insufficient — aspirants must understand how TNPSC converts grammar rules into examination questions.
                </p>
              </div>

              {/* PYQ References */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {PYQ_REFERENCES.map((ref) => (
                  <a
                    key={ref.url}
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-4 rounded-xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 transition flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-extrabold text-amber-950">{ref.label}</p>
                      <p className="text-xs font-bold text-slate-800 mt-0.5">{ref.description}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-amber-900 shrink-0" />
                  </a>
                ))}
              </div>

              {/* Common Question Patterns Table */}
              <div className="overflow-x-auto rounded-2xl border-2 border-slate-300">
                <table className="w-full text-left border-collapse text-sm sm:text-base">
                  <thead>
                    <tr className="bg-indigo-950 text-white uppercase text-xs sm:text-sm">
                      <th className="py-3.5 px-4 font-extrabold">Grammar Topic</th>
                      <th className="py-3.5 px-4 font-extrabold">How Questions Are Framed</th>
                      <th className="py-3.5 px-4 font-extrabold">Exam Example</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-2 divide-slate-200 font-extrabold">
                    {COMMON_PYQ_PATTERNS.map((p) => (
                      <tr key={p.topic} className="bg-white hover:bg-indigo-50/50">
                        <td className="py-3.5 px-4 text-indigo-900">{p.topic}</td>
                        <td className="py-3.5 px-4 text-slate-900 font-bold">{p.framing}</td>
                        <td className="py-3.5 px-4 text-slate-950 font-extrabold">“{p.example}”</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Important Observation */}
              <div className="p-5 rounded-2xl bg-indigo-50 border-2 border-indigo-200 space-y-3">
                <h4 className="text-lg font-extrabold text-indigo-950">
                  Important Observation: Go Beyond Memorising Definitions
                </h4>
                <p className="text-sm font-bold text-slate-900">
                  Learning that a noun is the name of a person, place, or thing is not enough. For TNPSC exams, students must master all 6 testing angles:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {NOUN_EXAM_SKILLS.map((skill, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-indigo-200 text-sm font-extrabold text-slate-900"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{skill}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Transparency Note */}
              <div className="p-4 rounded-xl bg-slate-100 border-2 border-slate-300 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-slate-800 shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm font-bold text-slate-800">
                  <span className="font-extrabold text-slate-950">Transparency Note: </span>
                  The patterns above are a syllabus-based and available-paper-based analysis, not statistically verified frequency rankings across every historical TNPSC paper.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* TAB 4: 42-CHAPTER ROADMAP, LESSON BLUEPRINT & PLATFORM ARCHITECTURE */}
        {/* ================================================================ */}
        {activeTab === 'roadmap' && (
          <div className="space-y-8">
            {/* Search & Level Filters */}
            <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
                    Section 03 • Complete Curriculum
                  </span>
                  <h2 className="text-2xl font-extrabold text-slate-950 mt-0.5">
                    42-Chapter English Grammar &amp; Vocabulary Roadmap
                  </h2>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={roadmapSearch}
                    onChange={(e) => setRoadmapSearch(e.target.value)}
                    placeholder="Search chapter (e.g. Tenses, Noun)..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-slate-300 text-sm font-extrabold text-slate-900 focus:border-indigo-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {(['all', 1, 2, 3, 4] as const).map((lvl) => (
                  <button
                    key={String(lvl)}
                    onClick={() => setRoadmapLevelFilter(lvl)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition ${
                      roadmapLevelFilter === lvl
                        ? 'bg-indigo-700 text-white border-indigo-800'
                        : 'bg-slate-50 text-slate-900 border-slate-300 hover:border-indigo-400'
                    }`}
                  >
                    {lvl === 'all'
                      ? 'All 4 Levels (42 Chapters)'
                      : lvl === 1
                      ? 'Level 1: Fundamentals (01–10)'
                      : lvl === 2
                      ? 'Level 2: Essential (11–18)'
                      : lvl === 3
                      ? 'Level 3: Exam Grammar (19–30)'
                      : 'Level 4: Vocabulary (31–42)'}
                  </button>
                ))}
              </div>

              <p className="text-xs sm:text-sm font-bold text-slate-800 bg-amber-50 border-2 border-amber-200 p-3.5 rounded-xl">
                <span className="font-extrabold text-amber-950">Curriculum Note: </span>
                Articles and prepositions are included in foundational teaching because students need them for sentence construction and error correction, and they appear in earlier TNPSC formats.
              </p>
            </div>

            {/* 4-Level Roadmap Cards */}
            <div className="space-y-6">
              {filteredRoadmap.map((lvl) => {
                const headerTone =
                  lvl.tone === 'indigo'
                    ? 'bg-indigo-900 text-white'
                    : lvl.tone === 'emerald'
                    ? 'bg-emerald-900 text-white'
                    : lvl.tone === 'amber'
                    ? 'bg-amber-600 text-slate-950'
                    : 'bg-rose-900 text-white';

                return (
                  <div
                    key={lvl.level}
                    className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm overflow-hidden"
                  >
                    <div className={`px-6 py-4 ${headerTone}`}>
                      <h3 className="text-lg sm:text-xl font-extrabold">{lvl.title}</h3>
                      <p className="text-xs sm:text-sm font-bold opacity-90 mt-0.5">
                        {lvl.subtitle}
                      </p>
                    </div>
                    <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {lvl.chapters.map((ch) => {
                        const isLive = ch.status === 'live' && ch.targetLessonId;
                        return (
                          <button
                            key={ch.number}
                            disabled={!isLive}
                            onClick={() => {
                              const validLessons = CHAPTER_NAV_ITEMS.map((i) => i.id);
                              if (
                                ch.targetLessonId &&
                                validLessons.includes(ch.targetLessonId as ActiveLesson)
                              ) {
                                jumpToLesson(ch.targetLessonId as ActiveLesson);
                              }
                            }}
                            className={`text-left p-4 rounded-xl border-2 transition flex items-start justify-between gap-3 ${
                              isLive
                                ? 'bg-emerald-50 border-emerald-400 hover:bg-emerald-100 cursor-pointer shadow-xs'
                                : 'bg-slate-50 border-slate-200 cursor-default'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <span
                                className={`w-8 h-8 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 ${
                                  isLive
                                    ? 'bg-emerald-700 text-white'
                                    : 'bg-slate-200 text-slate-900'
                                }`}
                              >
                                {ch.number}
                              </span>
                              <div>
                                <p className="text-sm font-extrabold text-slate-950 leading-snug">
                                  {ch.title}
                                </p>
                                <p className="text-xs font-bold mt-1 text-slate-700">
                                  {isLive
                                    ? 'Click to start reading →'
                                    : ch.status === 'next'
                                    ? 'Up Next in Series'
                                    : 'Scheduled Chapter'}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                                isLive
                                  ? 'bg-emerald-700 text-white'
                                  : ch.status === 'next'
                                  ? 'bg-amber-200 text-amber-950'
                                  : 'bg-slate-200 text-slate-800'
                              }`}
                            >
                              {isLive ? 'LIVE' : ch.status === 'next' ? 'NEXT' : 'SOON'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Section 4: Standard 12-Section Lesson Blueprint & JSON Schema */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <BookMarked className="w-5 h-5 text-indigo-700" />
                  <h3 className="text-xl font-extrabold text-slate-950">
                    Standard 12-Section Chapter Structure
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {LESSON_BLUEPRINT_12_STEPS.map((item) => (
                    <div
                      key={item.step}
                      className="p-3 rounded-xl bg-slate-50 border-2 border-slate-200"
                    >
                      <p className="text-sm font-extrabold text-indigo-900">{item.step}</p>
                      <p className="text-xs font-bold text-slate-800 mt-0.5">{item.content}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-slate-950 text-white rounded-2xl border-2 border-slate-800 shadow-sm p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Code2 className="w-5 h-5 text-amber-400" />
                    <h3 className="text-lg font-extrabold">Question Bank JSON Schema</h3>
                  </div>
                  <button
                    onClick={handleCopySchema}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-extrabold"
                  >
                    {copiedSchema ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedSchema ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="text-xs font-mono text-emerald-300 bg-slate-900 p-4 rounded-xl overflow-x-auto border border-slate-800 leading-relaxed">
                  {QUESTION_BANK_SCHEMA_SAMPLE}
                </pre>
                <div className="p-3.5 rounded-xl bg-amber-400/15 border border-amber-400/40 text-xs font-bold text-amber-200">
                  <span className="font-extrabold text-amber-300">Data Integrity Rule: </span>
                  Never label an AI-generated question as an actual TNPSC previous-year question. Always keep verified PYQs and newly generated practice questions separate.
                </div>
              </div>
            </div>

            {/* Section 9: Platform Organisation Tree & Targets */}
            <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-700" />
                <h3 className="text-xl font-extrabold text-slate-950">
                  Platform Section Organisation &amp; Question-Bank Targets
                </h3>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {PLATFORM_STRUCTURE_TREE.map((branch) => (
                  <div
                    key={branch.unit}
                    className="p-5 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-3"
                  >
                    <h4
                      className={`text-sm font-extrabold uppercase tracking-wider px-3 py-1.5 rounded-lg inline-block ${
                        branch.tone === 'indigo'
                          ? 'bg-indigo-700 text-white'
                          : branch.tone === 'emerald'
                          ? 'bg-emerald-700 text-white'
                          : 'bg-amber-400 text-slate-950'
                      }`}
                    >
                      {branch.unit}
                    </h4>
                    <ul className="space-y-1.5 text-xs sm:text-sm font-extrabold text-slate-900">
                      {branch.modules.map((mod) => (
                        <li key={mod} className="flex items-start gap-2">
                          <span className="text-indigo-600">•</span>
                          <span>{mod}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Targets Table & Teaching Sequence */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                <div className="space-y-3">
                  <h4 className="text-base font-extrabold text-slate-950">
                    Recommended Question-Bank Targets (v1)
                  </h4>
                  <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="bg-slate-900 text-white text-xs uppercase">
                          <th className="py-3 px-4 font-extrabold">Content Type</th>
                          <th className="py-3 px-4 font-extrabold">Target</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y-2 divide-slate-200 font-extrabold">
                        {QUESTION_BANK_TARGETS.map((t) => (
                          <tr key={t.content} className="bg-white">
                            <td className="py-3 px-4 text-slate-900">{t.content}</td>
                            <td className="py-3 px-4 text-indigo-800">{t.target}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-base font-extrabold text-slate-950">
                    Parts of Speech Teaching Sequence
                  </h4>
                  <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="bg-indigo-900 text-white text-xs uppercase">
                          <th className="py-3 px-3.5 font-extrabold">Lesson</th>
                          <th className="py-3 px-3.5 font-extrabold">Topic</th>
                          <th className="py-3 px-3.5 font-extrabold">Priority</th>
                          <th className="py-3 px-3.5 font-extrabold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 font-extrabold">
                        {TEACHING_SEQUENCE.map((row) => (
                          <tr key={row.lesson} className="bg-white">
                            <td className="py-2.5 px-3.5 text-slate-900">{row.lesson}</td>
                            <td className="py-2.5 px-3.5 text-slate-950">{row.topic}</td>
                            <td className="py-2.5 px-3.5">
                              <span
                                className={`px-2 py-0.5 rounded text-xs font-extrabold ${
                                  row.priority === 'Very High'
                                    ? 'bg-rose-100 text-rose-900'
                                    : row.priority === 'High'
                                    ? 'bg-indigo-100 text-indigo-900'
                                    : 'bg-slate-100 text-slate-800'
                                }`}
                              >
                                {row.priority}
                              </span>
                            </td>
                            <td className="py-2.5 px-3.5 text-xs text-emerald-800">{row.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 10: 5 Platform Features */}
            <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                  Section 10 • Smart Learning Design
                </span>
                <h3 className="text-xl font-extrabold text-slate-950 mt-0.5">
                  5 Platform Features Built for TNPSC Aspirants
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {PLATFORM_FEATURES.map((feat) => (
                  <div
                    key={feat.number}
                    className="p-5 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-2"
                  >
                    <span className="inline-block px-2.5 py-1 rounded-lg bg-indigo-700 text-white text-xs font-extrabold">
                      Feature {feat.number}
                    </span>
                    <h4 className="text-base font-extrabold text-slate-950">{feat.title}</h4>
                    <p className="text-sm font-bold text-slate-800 leading-relaxed">
                      {feat.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnglishGrammarPage;
