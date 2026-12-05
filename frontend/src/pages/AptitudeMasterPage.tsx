import React, { useState, useEffect, useMemo } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import {
  Calculator,
  Clock,
  Sparkles,
  BookOpen,
  Award,
  CheckCircle2,
  XCircle,
  HelpCircle,
  RefreshCw,
  Search,
  Filter,
  ArrowRight,
  Zap,
  Timer,
  ChevronDown,
  ChevronUp,
  Brain,
  Percent,
  Compass,
  Copy,
  Check,
  Eye,
  EyeOff,
  Printer,
  ListOrdered,
  Layers,
  ArrowUp
} from 'lucide-react';

interface AptitudeFormulaItem {
  id: string;
  stage: number;
  topic_key: string;
  title_en: string;
  title_ta: string;
  formula: string;
  explanation_en: string;
  explanation_ta: string;
  shortcut_tip_en?: string;
  shortcut_tip_ta?: string;
  example_problem_en?: string;
  example_problem_ta?: string;
  importance: string;
  order: number;
  tags: string[];
}

interface AptitudeQuestionItem {
  id: string;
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
  option_e_en: string;
  option_e_ta: string;
  correct_option: string;
  explanation_en: string;
  explanation_ta: string;
  difficulty: string;
  tags: string[];
  official_key_ref?: string;
}

const STAGES = [
  { stage: 1, labelEn: 'Stage 1: Foundations & Divisibility', labelTa: 'அலகு 1: எண்கள் & வகுபடும் தன்மை', color: 'from-blue-600 to-indigo-600' },
  { stage: 2, labelEn: 'Stage 2: Percentages & Commercial Maths', labelTa: 'அலகு 2: சதவீதம் & வணிகக் கணிதம்', color: 'from-emerald-600 to-teal-600' },
  { stage: 3, labelEn: 'Stage 3: Simple & Compound Interest', labelTa: 'அலகு 3: தனிவட்டி & கூட்டுவட்டி', color: 'from-amber-600 to-orange-600' },
  { stage: 4, labelEn: 'Stage 4: Work, Speed & Trains', labelTa: 'அலகு 4: வேலை, வேகம் & இரயில்கள்', color: 'from-rose-600 to-pink-600' },
  { stage: 5, labelEn: 'Stage 5: Mensuration & Geometry', labelTa: 'அலகு 5: அளவியல் & வடிவவியல்', color: 'from-purple-600 to-violet-600' },
  { stage: 6, labelEn: 'Stage 6: Clocks, Calendar & Reasoning', labelTa: 'அலகு 6: கடிகாரம், நாள்காட்டி & தர்க்கவியல்', color: 'from-cyan-600 to-sky-600' }
];

export const AptitudeMasterPage: React.FC = () => {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'all_400' | 'roadmap' | 'quiz_mode' | 'sprint' | 'shortcuts'>('all_400');

  // Stats
  const [stats, setStats] = useState<{
    total_questions: number;
    total_formulas: number;
    topics: Record<string, number>;
    difficulties: Record<string, number>;
    sets: Record<string, number>;
  } | null>(null);

  // All 400 questions state
  const [allQuestions, setAllQuestions] = useState<AptitudeQuestionItem[]>([]);
  const [loadingAllQuestions, setLoadingAllQuestions] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSet, setSelectedSet] = useState<string>('all');
  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [revealAllAnswers, setRevealAllAnswers] = useState(false);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [expandedExplanations, setExpandedExplanations] = useState<Record<string, boolean>>({});

  // Single question card quiz mode state
  const [quizIndex, setQuizIndex] = useState(0);

  // Formulas state
  const [formulas, setFormulas] = useState<AptitudeFormulaItem[]>([]);
  const [loadingFormulas, setLoadingFormulas] = useState(false);
  const [selectedStage, setSelectedStage] = useState<number | 'all'>('all');
  const [formulaSearch, setFormulaSearch] = useState<string>('');
  const [copiedFormulaId, setCopiedFormulaId] = useState<string | null>(null);

  // Sprint state
  const [sprintQuestions, setSprintQuestions] = useState<any[]>([]);
  const [sprintAnswers, setSprintAnswers] = useState<Record<string, string>>({});
  const [sprintTimer, setSprintTimer] = useState<number>(300);
  const [sprintActive, setSprintActive] = useState<boolean>(false);
  const [sprintResult, setSprintResult] = useState<any | null>(null);
  const [loadingSprint, setLoadingSprint] = useState(false);

  useEffect(() => {
    loadStats();
    loadAll400Questions();
    loadFormulas();
  }, []);

  useEffect(() => {
    loadFormulas();
  }, [selectedStage]);

  // Sprint Timer
  useEffect(() => {
    let interval: any = null;
    if (sprintActive && sprintTimer > 0 && !sprintResult) {
      interval = setInterval(() => {
        setSprintTimer((prev) => {
          if (prev <= 1) {
            handleAutoSubmitSprint();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [sprintActive, sprintTimer, sprintResult]);

  const loadStats = async () => {
    try {
      const data = await api.getAptitudeStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load aptitude stats', err);
    }
  };

  const loadAll400Questions = async () => {
    setLoadingAllQuestions(true);
    try {
      const data = await api.getAptitudeQuestions({
        limit: 400,
        randomize: false,
      });
      setAllQuestions(data);
    } catch (err) {
      console.error('Failed to load 400 questions', err);
    } finally {
      setLoadingAllQuestions(false);
    }
  };

  const loadFormulas = async () => {
    setLoadingFormulas(true);
    try {
      const data = await api.getAptitudeFormulas({
        stage: selectedStage !== 'all' ? selectedStage : undefined,
        search: formulaSearch.trim() || undefined,
      });
      setFormulas(data);
    } catch (err) {
      console.error('Failed to load formulas', err);
    } finally {
      setLoadingFormulas(false);
    }
  };

  // Filtered 400 questions
  const filteredQuestions = useMemo(() => {
    return allQuestions.filter((q) => {
      // Set filter
      if (selectedSet !== 'all') {
        const ref = q.official_key_ref || '';
        if (selectedSet === 'Probable_100' && !ref.includes('Probable')) return false;
        if (selectedSet === 'Set_1' && !ref.includes('Set 1')) return false;
        if (selectedSet === 'Set_3' && !ref.includes('Set 3')) return false;
        if (selectedSet === 'Set_5' && !ref.includes('Set 5')) return false;
      }
      // Topic filter
      if (selectedTopic !== 'all' && q.tags) {
        if (!q.tags.includes(selectedTopic)) return false;
      }
      // Difficulty filter
      if (selectedDifficulty !== 'all' && q.difficulty !== selectedDifficulty) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchEn = q.question_text_en.toLowerCase().includes(query);
        const matchTa = q.question_text_ta.toLowerCase().includes(query);
        const matchRef = (q.official_key_ref || '').toLowerCase().includes(query);
        const matchExp = (q.explanation_en || '').toLowerCase().includes(query);
        if (!matchEn && !matchTa && !matchRef && !matchExp) return false;
      }
      return true;
    });
  }, [allQuestions, selectedSet, selectedTopic, selectedDifficulty, searchQuery]);

  // Answer handler for single page interactive mode
  const handleAnswerSelect = (qId: string, opt: string) => {
    setUserAnswers((prev) => ({ ...prev, [qId]: opt }));
    setExpandedExplanations((prev) => ({ ...prev, [qId]: true }));
  };

  const toggleExplanation = (qId: string) => {
    setExpandedExplanations((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  // Sprint methods
  const startSprint = async () => {
    setLoadingSprint(true);
    setSprintResult(null);
    setSprintAnswers({});
    setSprintTimer(300);
    try {
      const res = await api.getAptitudeChallenge(5);
      setSprintQuestions(res.questions || []);
      setSprintActive(true);
    } catch (err) {
      console.error('Failed to start sprint', err);
    } finally {
      setLoadingSprint(false);
    }
  };

  const handleSelectSprintAnswer = (qId: string, opt: string) => {
    if (sprintResult) return;
    setSprintAnswers((prev) => ({ ...prev, [qId]: opt }));
  };

  const handleSubmitSprint = async () => {
    if (Object.keys(sprintAnswers).length === 0) return;
    try {
      const res = await api.verifyAptitudeChallenge(sprintAnswers);
      setSprintResult(res);
      setSprintActive(false);
    } catch (err) {
      console.error('Failed to verify sprint', err);
    }
  };

  const handleAutoSubmitSprint = async () => {
    if (Object.keys(sprintAnswers).length > 0) {
      await handleSubmitSprint();
    } else {
      setSprintActive(false);
    }
  };

  const copyFormula = (formulaText: string, id: string) => {
    navigator.clipboard.writeText(formulaText);
    setCopiedFormulaId(id);
    setTimeout(() => setCopiedFormulaId(null), 2000);
  };

  const scrollToSet = (setNumber: number) => {
    const el = document.getElementById(`set-anchor-${setNumber}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-3 sm:px-5 lg:px-6">
      <div className="w-full space-y-6">
        {/* Header Hero Banner */}
        <div className="relative overflow-hidden bg-gradient-to-br from-white via-white to-emerald-50 rounded-2xl border border-emerald-100 p-6 sm:p-8 shadow-premium animate-fade-up">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500" />
          <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-emerald-200/40 blur-3xl animate-blob" />
          <div className="relative space-y-4">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-md text-xs font-semibold border border-emerald-200/70">
              <Calculator className="w-3.5 h-3.5 text-emerald-700" />
              TNPSC 25/25 TARGET APTITUDE SUITE
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {language === 'ta'
                  ? 'திறனறிவும் மனக்கணக்கு நுண்ணறிவும்: முழு 400 வினாக்கள்'
                  : 'Aptitude & Mental Ability: All 400 Questions'}
              </h1>
              <p className="text-slate-600 text-xs sm:text-sm mt-1.5 max-w-3xl leading-relaxed">
                {language === 'ta'
                  ? 'அனைத்து 400 தேர்வு மாதிரி வினாக்கள், விரிவான படிமுறை கணித தீர்வுகள், மற்றும் 17+ அத்தியாவசிய சூத்திர வரைபடம். குரூப் 4, 2/2A, 1 மற்றும் வங்கித் தேர்வுகளுக்கு.'
                  : 'Complete collection of all 400 exam questions in a single unified page with step-by-step mathematical workings, instant answer reveals, and official Option E.'}
              </p>
            </div>

            {/* Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5 text-emerald-600" />
                  Total Exam MCQs
                </div>
                <div className="text-lg font-bold text-slate-900 mt-1">400 Questions</div>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                  Formula Roadmap
                </div>
                <div className="text-lg font-bold text-slate-900 mt-1">17+ Shortcuts</div>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-teal-600" />
                  Target Score
                </div>
                <div className="text-lg font-bold text-slate-900 mt-1">25 / 25 Marks</div>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
                  <Brain className="w-3.5 h-3.5 text-indigo-600" />
                  Standard
                </div>
                <div className="text-lg font-bold text-slate-900 mt-1">SSLC + Speed Maths</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-white rounded-xl shadow-sm px-2 sm:px-4 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('all_400')}
            className={`flex items-center gap-2 py-4 px-4 font-semibold text-sm border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'all_400'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" />
            {language === 'ta' ? 'முழு 400 வினாக்கள் (ஒற்றைப் பக்கம்)' : 'All 400 Questions (Single Page View)'}
          </button>
          <button
            onClick={() => setActiveTab('roadmap')}
            className={`flex items-center gap-2 py-4 px-4 font-semibold text-sm border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'roadmap'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Compass className="w-4 h-4" />
            {language === 'ta' ? 'சூத்திர வரைபடம் (Formula Roadmap)' : 'Formula Roadmap & Timeline'}
          </button>
          <button
            onClick={() => setActiveTab('quiz_mode')}
            className={`flex items-center gap-2 py-4 px-4 font-semibold text-sm border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'quiz_mode'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            {language === 'ta' ? 'வினாடி வினா அட்டை முறை' : '1-by-1 Quiz Card Mode'}
          </button>
          <button
            onClick={() => {
              setActiveTab('sprint');
              if (!sprintActive && sprintQuestions.length === 0) startSprint();
            }}
            className={`flex items-center gap-2 py-4 px-4 font-semibold text-sm border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'sprint'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Zap className="w-4 h-4 text-amber-500" />
            {language === 'ta' ? '5-நிமிட வேகப் பயிற்சி (Speed Sprint)' : 'Speed Sprint Challenge'}
          </button>
          <button
            onClick={() => setActiveTab('shortcuts')}
            className={`flex items-center gap-2 py-4 px-4 font-semibold text-sm border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'shortcuts'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Percent className="w-4 h-4" />
            {language === 'ta' ? 'மனக்கணக்கு குறுக்குவழிகள்' : 'Mental Math Cheatsheet'}
          </button>
        </div>

        {/* =========================================================================
            TAB 1: ALL 400 QUESTIONS ON A SINGLE UNIFIED PAGE
           ========================================================================= */}
        {activeTab === 'all_400' && (
          <div className="space-y-6">
            {/* Sticky Control & Jump Bar (sticky on desktop; inline on mobile to preserve reading viewport) */}
            <div className="lg:sticky lg:top-20 z-20 bg-white/95 backdrop-blur-md p-3.5 sm:p-4 rounded-2xl shadow-md border border-slate-200/90 space-y-3">
              <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3">
                {/* Search Bar */}
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={language === 'ta' ? '400 வினாக்களில் தேடுக...' : 'Search in all 400 questions...'}
                    className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                  <select
                    value={selectedSet}
                    onChange={(e) => setSelectedSet(e.target.value)}
                    className="flex-1 sm:flex-none px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white font-medium outline-none"
                  >
                    <option value="all">All 4 Sets (400 MCQs)</option>
                    <option value="Probable_100">Q1–Q100: Probable 100 MCQs</option>
                    <option value="Set_1">Q101–Q200: Set 1 Arithmetic</option>
                    <option value="Set_3">Q201–Q300: Set 3 Work & Speed</option>
                    <option value="Set_5">Q301–Q400: Set 5 Calendar & DI</option>
                  </select>

                  <select
                    value={selectedDifficulty}
                    onChange={(e) => setSelectedDifficulty(e.target.value)}
                    className="flex-1 sm:flex-none px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white font-medium outline-none"
                  >
                    <option value="all">All Difficulties</option>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>

                  {/* Toggle All Answers */}
                  <button
                    onClick={() => setRevealAllAnswers((prev) => !prev)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                      revealAllAnswers
                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                    }`}
                  >
                    {revealAllAnswers ? (
                      <>
                        <EyeOff className="w-4 h-4" />
                        {language === 'ta' ? 'விடைகளை மறை' : 'Hide All Answers'}
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4" />
                        {language === 'ta' ? 'அனைத்து விடைகளையும் காட்டு' : 'Reveal All Answers & Solutions'}
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => window.print()}
                    className="p-2 border border-slate-300 hover:bg-slate-50 rounded-xl text-slate-700"
                    title="Print / Save as PDF"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Fast Jump Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pt-1 text-xs font-semibold text-slate-600">
                <span className="text-slate-400 whitespace-nowrap">Fast Jump:</span>
                <button
                  onClick={() => scrollToSet(1)}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 rounded-lg whitespace-nowrap transition"
                >
                  Q1–100 (Probable)
                </button>
                <button
                  onClick={() => scrollToSet(101)}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 rounded-lg whitespace-nowrap transition"
                >
                  Q101–200 (Set 1)
                </button>
                <button
                  onClick={() => scrollToSet(201)}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 rounded-lg whitespace-nowrap transition"
                >
                  Q201–300 (Set 3)
                </button>
                <button
                  onClick={() => scrollToSet(301)}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 rounded-lg whitespace-nowrap transition"
                >
                  Q301–400 (Set 5)
                </button>

                <span className="ml-auto text-emerald-800 font-bold whitespace-nowrap">
                  Showing {filteredQuestions.length} of {allQuestions.length} Questions
                </span>
              </div>
            </div>

            {loadingAllQuestions ? (
              <div className="text-center py-24 bg-white rounded-2xl shadow-sm border border-slate-200">
                <RefreshCw className="w-10 h-10 text-emerald-600 animate-spin mx-auto mb-3" />
                <p className="text-base text-slate-600 font-bold">Loading all 400 questions on a single page...</p>
                <p className="text-xs text-slate-400 mt-1">Formatting mathematical options, solutions, and Option E</p>
              </div>
            ) : filteredQuestions.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-slate-200">
                <p className="text-base text-slate-600 font-bold">No questions matched your search criteria.</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedSet('all');
                    setSelectedDifficulty('all');
                  }}
                  className="mt-3 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              /* Continuous Single Page List of Questions */
              <div className="space-y-6">
                {filteredQuestions.map((q, idx) => {
                  const qNum = idx + 1;
                  const isAnswerRevealed = revealAllAnswers || !!userAnswers[q.id];
                  const chosenOpt = userAnswers[q.id];
                  const isCorrect = chosenOpt === q.correct_option;
                  const showExplanation = revealAllAnswers || expandedExplanations[q.id];

                  // Anchor points every 100 questions for instant scrolling
                  const isSetAnchor = qNum === 1 || qNum === 101 || qNum === 201 || qNum === 301;

                  return (
                    <div
                      key={q.id}
                      id={isSetAnchor ? `set-anchor-${qNum}` : undefined}
                      className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition space-y-4"
                    >
                      {/* Set Divider Header if anchor */}
                      {isSetAnchor && (
                        <div className="p-3 bg-gradient-to-r from-emerald-900 to-teal-900 text-white rounded-xl font-bold text-sm flex items-center justify-between mb-4 shadow">
                          <span>
                            {qNum === 1
                              ? '📌 SECTION 1: 100 PROBABLE TNPSC APTITUDE MCQS (Q1–Q100)'
                              : qNum === 101
                              ? '📌 SECTION 2: SET 1 – ARITHMETIC FOUNDATION (Q101–Q200)'
                              : qNum === 201
                              ? '📌 SECTION 3: SET 3 – WORK, PIPES, SPEED, TRAINS & BOATS (Q201–Q300)'
                              : '📌 SECTION 4: SET 5 – CALENDAR, CLOCKS, PROBABILITY & DATA INTERPRETATION (Q301–Q400)'}
                          </span>
                          <span className="text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-mono">
                            {qNum} to {qNum + 99}
                          </span>
                        </div>
                      )}

                      {/* Question Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-900 font-black text-sm flex items-center justify-center font-mono">
                            #{qNum}
                          </span>
                          <span className="text-xs font-bold text-slate-500 font-mono">
                            {q.official_key_ref}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold uppercase px-2.5 py-0.5 bg-slate-100 text-slate-700 rounded-md">
                            {q.difficulty}
                          </span>
                          {q.tags && q.tags.length > 1 && (
                            <span className="text-[11px] font-semibold px-2.5 py-0.5 bg-teal-50 text-teal-800 rounded-md">
                              {q.tags[1]}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Question Text */}
                      <div className="space-y-2">
                        <p className="text-base font-bold text-slate-900 font-mono whitespace-pre-line leading-relaxed">
                          {q.question_text_en}
                        </p>
                        <p className="text-sm font-medium text-slate-600 whitespace-pre-line">
                          {q.question_text_ta}
                        </p>
                      </div>

                      {/* Options A to E */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                        {[
                          { key: 'A', text: q.option_a_en },
                          { key: 'B', text: q.option_b_en },
                          { key: 'C', text: q.option_c_en },
                          { key: 'D', text: q.option_d_en },
                          { key: 'E', text: `${q.option_e_en || 'Answer not known'} / விடை தெரியவில்லை` },
                        ].map((opt) => {
                          const isSelected = chosenOpt === opt.key;
                          const isCorrectOpt = opt.key === q.correct_option;

                          let optStyle = 'bg-slate-50/70 hover:bg-slate-100 border-slate-200 text-slate-800';

                          if (isAnswerRevealed) {
                            if (isCorrectOpt) {
                              optStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold ring-1 ring-emerald-500';
                            } else if (isSelected) {
                              optStyle = 'bg-rose-50 border-rose-400 text-rose-950';
                            } else {
                              optStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
                            }
                          }

                          return (
                            <button
                              key={opt.key}
                              onClick={() => handleAnswerSelect(q.id, opt.key)}
                              className={`flex items-center gap-3 p-3 rounded-xl border text-left text-sm transition font-mono ${optStyle} ${
                                opt.key === 'E' ? 'sm:col-span-2' : ''
                              }`}
                            >
                              <span
                                className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                                  isAnswerRevealed && isCorrectOpt
                                    ? 'bg-emerald-600 text-white'
                                    : isAnswerRevealed && isSelected
                                    ? 'bg-rose-600 text-white'
                                    : 'bg-white text-slate-700 border border-slate-200'
                                }`}
                              >
                                {opt.key}
                              </span>
                              <span className="flex-1 text-xs sm:text-sm">{opt.text}</span>
                              {isAnswerRevealed && isCorrectOpt && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              )}
                              {isAnswerRevealed && isSelected && !isCorrectOpt && (
                                <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Explanation Dropdown / Reveal Box */}
                      <div className="pt-2">
                        <button
                          onClick={() => toggleExplanation(q.id)}
                          className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 transition"
                        >
                          {showExplanation ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          {showExplanation ? 'Hide Solution' : 'View Step-by-Step Mathematical Solution'}
                        </button>

                        {showExplanation && (
                          <div className="mt-3 p-4 bg-teal-50/70 border border-teal-200/80 rounded-xl space-y-1.5 text-xs sm:text-sm">
                            <div className="font-bold text-teal-950 flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-teal-600" />
                              Correct Option: ({q.correct_option})
                            </div>
                            <p className="font-mono text-slate-800 font-semibold">{q.explanation_en}</p>
                            <p className="text-slate-600 text-xs">{q.explanation_ta}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 2: FORMULA ROADMAP & CONCEPT TIMELINE
           ========================================================================= */}
        {activeTab === 'roadmap' && (
          <div className="space-y-6">
            {/* Toolbar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4 justify-between items-center">
              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={formulaSearch}
                    onChange={(e) => setFormulaSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && loadFormulas()}
                    placeholder={language === 'ta' ? 'சூத்திரம் அல்லது தலைப்பைத் தேடுக...' : 'Search formula, topic...'}
                    className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <select
                  value={selectedStage}
                  onChange={(e) => setSelectedStage(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                >
                  <option value="all">All 6 Learning Stages</option>
                  {STAGES.map((s) => (
                    <option key={s.stage} value={s.stage}>
                      {language === 'ta' ? s.labelTa : s.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <span className="text-xs text-slate-500 self-end md:self-center">
                Showing {formulas.length} essential aptitude formulas
              </span>
            </div>

            {loadingFormulas ? (
              <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-slate-200">
                <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mx-auto mb-3" />
                <p className="text-sm text-slate-500 font-medium">Loading aptitude formulas and concepts...</p>
              </div>
            ) : formulas.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-slate-200">
                <p className="text-sm text-slate-500">No formulas found matching your filter.</p>
              </div>
            ) : (
              <div className="relative border-l-2 border-emerald-200 ml-4 sm:ml-6 pl-6 space-y-8">
                {formulas.map((item) => (
                  <div key={item.id} className="relative group">
                    <div className="absolute -left-[31px] top-4 w-4 h-4 rounded-full border-2 border-white bg-emerald-600 shadow" />

                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                            Stage {item.stage}
                          </span>
                          <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-slate-100 text-slate-700">
                            {item.topic_key.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>

                        {item.importance === 'essential' && (
                          <span className="text-xs font-semibold px-2 py-0.5 bg-rose-50 text-rose-700 rounded border border-rose-200">
                            🔥 Must-Know Formula
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-extrabold text-slate-900">{item.title_en}</h3>
                      <p className="text-sm font-semibold text-slate-600 mt-0.5">{item.title_ta}</p>

                      <div className="mt-4 p-4 bg-slate-900 text-emerald-300 rounded-xl font-mono text-base sm:text-lg font-bold flex items-center justify-between shadow-inner">
                        <div className="overflow-x-auto">{item.formula}</div>
                        <button
                          onClick={() => copyFormula(item.formula, item.id)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition ml-3 shrink-0"
                          title="Copy Formula"
                        >
                          {copiedFormulaId === item.id ? (
                            <Check className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      <div className="mt-4 space-y-2 text-sm">
                        <p className="text-slate-700 font-medium">
                          <strong className="text-slate-900">Concept: </strong>
                          {language === 'ta' ? item.explanation_ta : item.explanation_en}
                        </p>

                        {item.shortcut_tip_en && (
                          <div className="p-3 bg-amber-50/80 border border-amber-200/80 rounded-xl text-amber-900 text-xs sm:text-sm">
                            <strong>⚡ Shortcut Tip: </strong>
                            {language === 'ta' && item.shortcut_tip_ta ? item.shortcut_tip_ta : item.shortcut_tip_en}
                          </div>
                        )}

                        {item.example_problem_en && (
                          <div className="p-3 bg-emerald-50/60 border border-emerald-100 rounded-xl text-emerald-950 text-xs sm:text-sm font-mono">
                            <strong>Worked Example: </strong>
                            {language === 'ta' && item.example_problem_ta ? item.example_problem_ta : item.example_problem_en}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 3: 1-BY-1 CARD QUIZ MODE
           ========================================================================= */}
        {activeTab === 'quiz_mode' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-emerald-600" />
                  1-by-1 Quiz Card Practice
                </h2>
                <p className="text-xs text-slate-500">
                  Question {quizIndex + 1} of {allQuestions.length}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  disabled={quizIndex === 0}
                  onClick={() => setQuizIndex((prev) => Math.max(0, prev - 1))}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-bold disabled:opacity-30"
                >
                  Previous
                </button>
                <button
                  disabled={quizIndex >= allQuestions.length - 1}
                  onClick={() => setQuizIndex((prev) => Math.min(allQuestions.length - 1, prev + 1))}
                  className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold disabled:opacity-30"
                >
                  Next
                </button>
              </div>
            </div>

            {allQuestions[quizIndex] && (
              <div className="space-y-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="text-base font-bold text-slate-900 font-mono">
                    {allQuestions[quizIndex].question_text_en}
                  </p>
                  <p className="text-sm font-medium text-slate-600 mt-2">
                    {allQuestions[quizIndex].question_text_ta}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {['A', 'B', 'C', 'D'].map((opt) => (
                    <div
                      key={opt}
                      className="p-3 bg-white border border-slate-200 rounded-xl text-sm font-mono flex items-center gap-3"
                    >
                      <span className="w-6 h-6 rounded bg-slate-100 font-bold flex items-center justify-center text-xs">
                        {opt}
                      </span>
                      <span>{allQuestions[quizIndex][`option_${opt.toLowerCase()}_en` as keyof AptitudeQuestionItem]}</span>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <div className="text-xs font-bold text-emerald-950">
                    Correct Option: ({allQuestions[quizIndex].correct_option})
                  </div>
                  <p className="text-xs font-mono text-emerald-900 mt-1">
                    {allQuestions[quizIndex].explanation_en}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 4: SPEED SPRINT CHALLENGE
           ========================================================================= */}
        {activeTab === 'sprint' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4 mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Timer className="w-5 h-5 text-amber-500" />
                  5-Minute Aptitude Speed Sprint
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Solve 5 mixed questions under time pressure. Emulates real TNPSC examination pace.
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 font-mono text-base font-bold px-3 py-1.5 bg-amber-50 text-amber-800 rounded-lg border border-amber-200">
                  <Clock className="w-4 h-4 text-amber-600" />
                  {Math.floor(sprintTimer / 60)}:{(sprintTimer % 60).toString().padStart(2, '0')}
                </div>
                <button
                  onClick={startSprint}
                  className="px-4 py-2 bg-slate-900 text-white hover:bg-slate-800 rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Restart Sprint
                </button>
              </div>
            </div>

            {loadingSprint ? (
              <div className="text-center py-16">
                <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mx-auto mb-2" />
                <p className="text-sm text-slate-500 font-medium">Assembling 5-question sprint...</p>
              </div>
            ) : sprintQuestions.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-sm text-slate-500">Ready to test your calculation speed?</p>
                <button
                  onClick={startSprint}
                  className="mt-3 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold shadow"
                >
                  Start 5-Minute Sprint
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {sprintQuestions.map((q, idx) => (
                  <div key={q.id} className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                    <div className="flex justify-between items-center text-xs font-bold text-slate-500">
                      <span>Sprint Q#{idx + 1}</span>
                      <span className="uppercase px-2 py-0.5 bg-white border border-slate-200 rounded">
                        {q.difficulty}
                      </span>
                    </div>
                    <p className="text-base font-bold text-slate-900 font-mono">
                      {q.question_text_en}
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                      {['A', 'B', 'C', 'D'].map((opt) => {
                        const isChosen = sprintAnswers[q.id] === opt;
                        return (
                          <button
                            key={opt}
                            disabled={sprintResult !== null}
                            onClick={() => handleSelectSprintAnswer(q.id, opt)}
                            className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                              isChosen
                                ? 'bg-emerald-600 text-white border-emerald-600 shadow'
                                : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                            }`}
                          >
                            ({opt}) {q[`option_${opt.toLowerCase()}_en`]}
                          </button>
                        );
                      })}
                    </div>

                    {sprintResult && (
                      <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs mt-2">
                        {sprintResult.results.find((r: any) => r.question_id === q.id)?.is_correct ? (
                          <span className="text-emerald-700 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" /> Correct Answer!
                          </span>
                        ) : (
                          <span className="text-rose-700 font-bold flex items-center gap-1">
                            <XCircle className="w-4 h-4" /> Correct was (
                            {sprintResult.results.find((r: any) => r.question_id === q.id)?.correct_option}
                            ).
                          </span>
                        )}
                        <p className="text-slate-600 font-mono mt-1">
                          {sprintResult.results.find((r: any) => r.question_id === q.id)?.explanation_en}
                        </p>
                      </div>
                    )}
                  </div>
                ))}

                {!sprintResult ? (
                  <button
                    onClick={handleSubmitSprint}
                    disabled={Object.keys(sprintAnswers).length === 0}
                    className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-2xl font-bold text-sm transition shadow"
                  >
                    Submit Sprint Answers ({Object.keys(sprintAnswers).length} / {sprintQuestions.length})
                  </button>
                ) : (
                  <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-2">
                    <h3 className="text-xl font-extrabold text-emerald-950">
                      Sprint Score: {sprintResult.score} / {sprintResult.total} ({sprintResult.percentage}%)
                    </h3>
                    <button
                      onClick={startSprint}
                      className="mt-2 px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow hover:bg-emerald-700 transition"
                    >
                      Try Another Sprint
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 5: MENTAL MATH SHORTCUTS
           ========================================================================= */}
        {activeTab === 'shortcuts' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex items-center gap-2">
                <Percent className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Fraction to Percentage Equivalents
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 bg-slate-50 rounded-lg">1/2 = 50%</div>
                <div className="p-2.5 bg-slate-50 rounded-lg">1/3 = 33.33%</div>
                <div className="p-2.5 bg-slate-50 rounded-lg">1/4 = 25%</div>
                <div className="p-2.5 bg-slate-50 rounded-lg">1/5 = 20%</div>
                <div className="p-2.5 bg-slate-50 rounded-lg">1/6 = 16.67%</div>
                <div className="p-2.5 bg-slate-50 rounded-lg">1/7 = 14.28%</div>
                <div className="p-2.5 bg-slate-50 rounded-lg">1/8 = 12.5%</div>
                <div className="p-2.5 bg-slate-50 rounded-lg">1/9 = 11.11%</div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Clock Angle Mental Shortcuts
                </h3>
              </div>
              <div className="space-y-2 text-xs font-mono">
                <div className="p-2.5 bg-amber-50/70 rounded-lg">Formula: |30H - 5.5M|</div>
                <div className="p-2.5 bg-amber-50/70 rounded-lg">At 3:00 = 90° | At 6:00 = 180°</div>
                <div className="p-2.5 bg-amber-50/70 rounded-lg">Hands coincide 11 times in 12 hours</div>
                <div className="p-2.5 bg-amber-50/70 rounded-lg">Right angles 22 times in 12 hours</div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Calendar Odd Days Rules
                </h3>
              </div>
              <div className="space-y-2 text-xs font-mono">
                <div className="p-2.5 bg-blue-50/70 rounded-lg">Ordinary year (365 days) = 1 odd day</div>
                <div className="p-2.5 bg-blue-50/70 rounded-lg">Leap year (366 days) = 2 odd days</div>
                <div className="p-2.5 bg-blue-50/70 rounded-lg">100 years = 5 odd days</div>
                <div className="p-2.5 bg-blue-50/70 rounded-lg">400 years = 0 odd days (exact)</div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 space-y-4">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-purple-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Speed & Relative Velocity
                </h3>
              </div>
              <div className="space-y-2 text-xs font-mono">
                <div className="p-2.5 bg-purple-50/70 rounded-lg">km/h to m/s: Multiply by 5/18</div>
                <div className="p-2.5 bg-purple-50/70 rounded-lg">m/s to km/h: Multiply by 18/5</div>
                <div className="p-2.5 bg-purple-50/70 rounded-lg">Equal distance avg speed = 2S1*S2 / (S1 + S2)</div>
                <div className="p-2.5 bg-purple-50/70 rounded-lg">Opposite trains: Add speeds | Same: Subtract</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AptitudeMasterPage;
