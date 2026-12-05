import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import {
  Calendar,
  Clock,
  Compass,
  BookOpen,
  CheckCircle2,
  XCircle,
  HelpCircle,
  RefreshCw,
  Search,
  Filter,
  ArrowUpDown,
  Award,
  ChevronUp,
  ChevronDown,
  Layers,
  Sparkles,
  ListOrdered,
  BookMarked,
  Info
} from 'lucide-react';

interface HistoricalEventItem {
  id: string;
  year_display: string;
  year_numeric: number;
  era: string;
  event_en: string;
  event_ta: string;
  category: string;
  importance: string;
  associated_persons: string[];
  description_en?: string;
  description_ta?: string;
  tags?: string[];
}

interface ChronologyQuestion {
  id: string;
  question_text_en: string;
  question_text_ta: string;
  option_a_en: string;
  option_b_en: string;
  option_c_en: string;
  option_d_en: string;
  option_e_en: string;
  correct_option: string;
  explanation_en: string;
  explanation_ta: string;
  difficulty: string;
  tags: string[];
}

const CATEGORY_MAP: Record<string, { en: string; ta: string; color: string }> = {
  all: { en: 'All Eras & Topics', ta: 'அனைத்துப் பிரிவுகள்', color: 'bg-primary/10 text-primary' },
  ancient_india: { en: 'Ancient India & Sangam', ta: 'பண்டைய இந்தியா & சங்கம்', color: 'bg-amber-100 text-amber-800' },
  medieval_india: { en: 'Medieval India & Sultanates', ta: 'இடைக்கால இந்தியா & சுல்தான்கள்', color: 'bg-orange-100 text-orange-800' },
  modern_india: { en: 'Modern India (1498–1885)', ta: 'நவீன இந்தியா & பிரிட்டிஷ் ஆட்சி', color: 'bg-blue-100 text-blue-800' },
  freedom_movement: { en: 'Indian National Movement', ta: 'இந்திய விடுதலை இயக்கம்', color: 'bg-green-100 text-green-800' },
  tamil_nadu: { en: 'Tamil Nadu History & Reform', ta: 'தமிழ்நாடு வரலாறு & சீர்திருத்தம்', color: 'bg-rose-100 text-rose-800' },
  polity_constitution: { en: 'Polity & Constitution', ta: 'இந்திய அரசியல் & சாசனம்', color: 'bg-purple-100 text-purple-800' },
  economy: { en: 'Economy & 5-Year Plans', ta: 'பொருளாதாரம் & ஐந்தாண்டுத் திட்டம்', color: 'bg-emerald-100 text-emerald-800' },
  science_environment: { en: 'Science, ISRO & Ecology', ta: 'அறிவியல், இஸ்ரோ & சுற்றுச்சூழல்', color: 'bg-cyan-100 text-cyan-800' },
  world_history: { en: 'World History & Revolutions', ta: 'உலக வரலாறு & புரட்சிகள்', color: 'bg-slate-100 text-slate-800' },
};

export const HistoricalChronologyPage: React.FC = () => {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'timeline' | 'challenge' | 'mcq' | 'matching'>('timeline');

  // Stats state
  const [stats, setStats] = useState<{
    total_events: number;
    total_questions: number;
    categories: Record<string, number>;
  } | null>(null);

  // Timeline state
  const [events, setEvents] = useState<HistoricalEventItem[]>([]);
  const [loadingTimeline, setLoadingTimeline] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedImportance, setSelectedImportance] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  // Challenge state
  const [challengeItems, setChallengeItems] = useState<any[]>([]);
  const [challengeCategory, setChallengeCategory] = useState<string>('all');
  const [loadingChallenge, setLoadingChallenge] = useState(false);
  const [challengeResult, setChallengeResult] = useState<any | null>(null);

  // MCQ state
  const [questions, setQuestions] = useState<ChronologyQuestion[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Matching state
  const [matchPairs, setMatchPairs] = useState<{ event: HistoricalEventItem; year: string }[]>([]);
  const [selectedMatchEvent, setSelectedMatchEvent] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});
  const [matchFeedback, setMatchFeedback] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
    loadTimeline();
  }, []);

  useEffect(() => {
    loadTimeline();
  }, [selectedCategory, selectedImportance, sortDirection]);

  const loadStats = async () => {
    try {
      const data = await api.getChronologyStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load chronology stats', err);
    }
  };

  const loadTimeline = async () => {
    setLoadingTimeline(true);
    try {
      const data = await api.getTimelineEvents({
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        importance: selectedImportance !== 'all' ? selectedImportance : undefined,
        search: searchQuery.trim() || undefined,
        limit: 500,
        sort_dir: sortDirection,
      });
      setEvents(data);
    } catch (err) {
      console.error('Failed to load timeline events', err);
    } finally {
      setLoadingTimeline(false);
    }
  };

  const loadChallenge = async () => {
    setLoadingChallenge(true);
    setChallengeResult(null);
    try {
      const res = await api.getChronologyChallenge(challengeCategory !== 'all' ? challengeCategory : undefined, 4);
      setChallengeItems(res.items || []);
    } catch (err) {
      console.error('Failed to load challenge', err);
    } finally {
      setLoadingChallenge(false);
    }
  };

  const handleMoveChallengeItem = (index: number, direction: 'up' | 'down') => {
    if (challengeResult) return;
    const newItems = [...challengeItems];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newItems.length) return;
    const temp = newItems[index];
    newItems[index] = newItems[targetIdx];
    newItems[targetIdx] = temp;
    setChallengeItems(newItems);
  };

  const handleSubmitChallenge = async () => {
    if (challengeItems.length === 0) return;
    try {
      const ids = challengeItems.map((item) => item.id);
      const res = await api.verifyChronologyOrder(ids);
      setChallengeResult(res);
    } catch (err) {
      console.error('Failed to verify order', err);
    }
  };

  const loadMCQPractice = async () => {
    setLoadingQuestions(true);
    setCurrentQIndex(0);
    setSelectedOption(null);
    setShowExplanation(false);
    setQuizScore(0);
    try {
      const data = await api.getChronologyQuestions({
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        limit: 25,
      });
      setQuestions(data);
    } catch (err) {
      console.error('Failed to load chronology MCQs', err);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleSelectMCQOption = (opt: string) => {
    if (selectedOption) return; // prevent changing
    setSelectedOption(opt);
    setShowExplanation(true);
    if (opt === questions[currentQIndex]?.correct_option) {
      setQuizScore((prev) => prev + 1);
    }
  };

  const handleNextMCQ = () => {
    setSelectedOption(null);
    setShowExplanation(false);
    setCurrentQIndex((prev) => Math.min(prev + 1, questions.length - 1));
  };

  const loadMatchingQuiz = () => {
    if (events.length < 4) return;
    // pick 4 random events
    const shuffled = [...events].sort(() => 0.5 - Math.random()).slice(0, 4);
    setMatchPairs(shuffled.map((ev) => ({ event: ev, year: ev.year_display })));
    setMatchedPairs({});
    setSelectedMatchEvent(null);
    setMatchFeedback(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-3 sm:px-5 lg:px-6">
      <div className="w-full space-y-6">
        {/* Header Banner */}
        <div className="relative overflow-hidden bg-gradient-to-br from-white via-white to-orange-50 rounded-2xl border border-orange-100 p-6 sm:p-8 shadow-premium animate-fade-up">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500" />
          <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-amber-200/40 blur-3xl animate-blob" />
          <div className="relative space-y-4">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-amber-50 text-amber-900 rounded-md text-xs font-semibold border border-amber-200/70">
              <Calendar className="w-3.5 h-3.5 text-amber-700" />
              TNPSC & UPSC MASTER YEAR BOOK
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {language === 'ta'
                  ? 'வரலாற்று ஆண்டு மாஸ்டர் & காலவரிசை பயிற்சி'
                  : 'Historical Year Master & Chronology Hub'}
              </h1>
              <p className="text-slate-600 text-xs sm:text-sm mt-1.5 max-w-3xl leading-relaxed">
                {language === 'ta'
                  ? '500+ முதன்மையான வரலாற்று நிகழ்வுகள், காலவரிசை வரைபடம், மற்றும் 770+ முந்தைய தேர்வு பாணி பயிற்சி வினாக்கள். தமிழ் & ஆங்கிலத்தில்.'
                  : 'Master 500+ essential historical milestones, interactive BCE/CE timeline, and 770+ PYQ-pattern chronology practice MCQs with official Option E.'}
              </p>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-amber-600" />
                  Historical Years
                </div>
                <div className="text-lg font-bold text-slate-900 mt-1">
                  {stats ? `${stats.total_events}+` : '500+'}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
                  Practice MCQs
                </div>
                <div className="text-lg font-bold text-slate-900 mt-1">
                  {stats ? `${stats.total_questions}+` : '770+'}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-blue-600" />
                  Coverage
                </div>
                <div className="text-lg font-bold text-slate-900 mt-1">
                  7000 BCE – 2025 CE
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                <div className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-purple-600" />
                  Exam Target
                </div>
                <div className="text-lg font-bold text-slate-900 mt-1">
                  Group 1, 2, 4 + UPSC
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-white rounded-xl shadow-sm px-2 sm:px-4 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('timeline')}
            className={`flex items-center gap-2 py-4 px-4 font-semibold text-sm border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'timeline'
                ? 'border-primary text-primary'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            {language === 'ta' ? 'காலவரிசை நினைவகம் (500+ ஆண்டுகள்)' : 'Chronology Timeline & Memory Map'}
          </button>
          <button
            onClick={() => {
              setActiveTab('challenge');
              if (challengeItems.length === 0) loadChallenge();
            }}
            className={`flex items-center gap-2 py-4 px-4 font-semibold text-sm border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'challenge'
                ? 'border-primary text-primary'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ListOrdered className="w-4 h-4" />
            {language === 'ta' ? 'காலவரிசை சவால் (வரிசைப்படுத்துக)' : 'Chronology Challenge (Order Events)'}
          </button>
          <button
            onClick={() => {
              setActiveTab('mcq');
              if (questions.length === 0) loadMCQPractice();
            }}
            className={`flex items-center gap-2 py-4 px-4 font-semibold text-sm border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'mcq'
                ? 'border-primary text-primary'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BookMarked className="w-4 h-4" />
            {language === 'ta' ? 'தேர்வு வினாடி வினா (770+ வினாக்கள்)' : 'Year MCQ Practice Bank'}
          </button>
          <button
            onClick={() => {
              setActiveTab('matching');
              loadMatchingQuiz();
            }}
            className={`flex items-center gap-2 py-4 px-4 font-semibold text-sm border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'matching'
                ? 'border-primary text-primary'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" />
            {language === 'ta' ? 'பொருத்துக வினாடி வினா' : 'Match the Following Quiz'}
          </button>
        </div>

        {/* =========================================================================
            TAB 1: INTERACTIVE TIMELINE & MEMORY MAP
           ========================================================================= */}
        {activeTab === 'timeline' && (
          <div className="space-y-6">
            {/* Filter Toolbar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4 justify-between items-center">
              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                {/* Search */}
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && loadTimeline()}
                    placeholder={language === 'ta' ? 'ஆண்டு அல்லது நிகழ்வை தேடுக...' : 'Search year, event, person...'}
                    className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none"
                  />
                </div>

                {/* Category Filter */}
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full sm:w-auto px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary outline-none"
                >
                  {Object.entries(CATEGORY_MAP).map(([key, val]) => (
                    <option key={key} value={key}>
                      {language === 'ta' ? val.ta : val.en}
                    </option>
                  ))}
                </select>

                {/* Importance Filter */}
                <select
                  value={selectedImportance}
                  onChange={(e) => setSelectedImportance(e.target.value)}
                  className="w-full sm:w-auto px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary outline-none"
                >
                  <option value="all">{language === 'ta' ? 'அனைத்து முக்கியத்துவமும்' : 'All Priority Levels'}</option>
                  <option value="must_remember">🔥 {language === 'ta' ? 'கட்டாயம் நினைவில் கொள்ளவேண்டியவை' : 'Must Remember (High Priority)'}</option>
                  <option value="important">⭐ {language === 'ta' ? 'முக்கிய நிகழ்வுகள்' : 'Important Events'}</option>
                </select>
              </div>

              {/* View & Sort Controls */}
              <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 w-full md:w-auto">
                <button
                  onClick={() => setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm font-medium flex items-center gap-1.5 hover:bg-slate-50 transition"
                  title="Toggle Chronological Direction"
                >
                  <ArrowUpDown className="w-4 h-4 text-slate-600" />
                  {sortDirection === 'asc'
                    ? language === 'ta' ? 'பழையது முதல் புதியது' : 'Oldest First (BCE → CE)'
                    : language === 'ta' ? 'புதியது முதல் பழையது' : 'Newest First (CE → BCE)'}
                </button>

                <div className="flex bg-slate-100 rounded-lg p-1 border border-slate-200">
                  <button
                    onClick={() => setViewMode('cards')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                      viewMode === 'cards' ? 'bg-white shadow text-primary' : 'text-slate-600'
                    }`}
                  >
                    {language === 'ta' ? 'அட்டைகள்' : 'Cards'}
                  </button>
                  <button
                    onClick={() => setViewMode('table')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                      viewMode === 'table' ? 'bg-white shadow text-primary' : 'text-slate-600'
                    }`}
                  >
                    {language === 'ta' ? 'பட்டியல்' : 'Table'}
                  </button>
                </div>
              </div>
            </div>

            {/* Results Count */}
            <div className="flex justify-between items-center text-xs text-slate-500 px-1">
              <span>
                {language === 'ta'
                  ? `மொத்தம் ${events.length} வரலாற்று நிகழ்வுகள் காட்டப்படுகின்றன`
                  : `Showing ${events.length} chronological historical milestones`}
              </span>
              <span>Sorted by Year: {sortDirection === 'asc' ? 'Ascending' : 'Descending'}</span>
            </div>

            {loadingTimeline ? (
              <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-slate-200">
                <RefreshCw className="w-8 h-8 text-primary animate-spin mx-auto mb-3" />
                <p className="text-sm text-slate-500 font-medium">Loading historical chronological events...</p>
              </div>
            ) : events.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-slate-200">
                <Info className="w-8 h-8 text-slate-400 mx-auto mb-3" />
                <p className="text-sm text-slate-600 font-medium">No historical events found matching your filter.</p>
              </div>
            ) : viewMode === 'cards' ? (
              /* Timeline Visual Cards */
              <div className="relative border-l-2 border-indigo-200 ml-4 sm:ml-6 pl-6 space-y-6">
                {events.map((ev, idx) => {
                  const catInfo = CATEGORY_MAP[ev.category] || {
                    en: ev.category,
                    ta: ev.category,
                    color: 'bg-slate-100 text-slate-800',
                  };
                  return (
                    <div key={ev.id} className="relative group">
                      {/* Timeline Dot */}
                      <div className="absolute -left-[31px] top-4 w-4 h-4 rounded-full border-2 border-white bg-primary shadow" />

                      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-base sm:text-lg font-black text-indigo-950 font-mono bg-indigo-50 px-2.5 py-0.5 rounded border border-indigo-100">
                              {ev.year_display}
                            </span>
                            <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${catInfo.color}`}>
                              {language === 'ta' ? catInfo.ta : catInfo.en}
                            </span>
                          </div>

                          {ev.importance === 'must_remember' && (
                            <span className="text-xs font-semibold px-2 py-0.5 bg-rose-50 text-rose-700 rounded border border-rose-200">
                              🔥 Must Remember
                            </span>
                          )}
                        </div>

                        {/* Title & Tamil Version */}
                        <h3 className="text-base sm:text-lg font-bold text-slate-900">
                          {ev.event_en}
                        </h3>
                        <p className="text-sm font-medium text-slate-600 mt-0.5">
                          {ev.event_ta}
                        </p>

                        {/* Associated Personalities */}
                        {ev.associated_persons && ev.associated_persons.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5 items-center">
                            <span className="text-xs text-slate-400 font-medium mr-1">Personalities:</span>
                            {ev.associated_persons.map((person, pIdx) => (
                              <span
                                key={pIdx}
                                className="text-xs px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md font-medium"
                              >
                                {person}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Compact Reference Table View */
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead className="bg-slate-100 text-slate-700 uppercase text-xs font-bold tracking-wider">
                      <tr>
                        <th className="py-3 px-4 border-b">Year / Period</th>
                        <th className="py-3 px-4 border-b">Historical Event (English)</th>
                        <th className="py-3 px-4 border-b">வரலாற்று நிகழ்வு (தமிழ்)</th>
                        <th className="py-3 px-4 border-b">Category</th>
                        <th className="py-3 px-4 border-b">Key Personalities</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {events.map((ev) => (
                        <tr key={ev.id} className="hover:bg-slate-50 transition">
                          <td className="py-3 px-4 font-mono font-bold text-primary whitespace-nowrap">
                            {ev.year_display}
                          </td>
                          <td className="py-3 px-4 font-medium text-slate-900">{ev.event_en}</td>
                          <td className="py-3 px-4 text-slate-600 font-medium">{ev.event_ta}</td>
                          <td className="py-3 px-4">
                            <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-700 rounded whitespace-nowrap">
                              {ev.category.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-500">
                            {ev.associated_persons?.join(', ') || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =========================================================================
            TAB 2: CHRONOLOGY CHALLENGE
           ========================================================================= */}
        {activeTab === 'challenge' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <ListOrdered className="w-5 h-5 text-primary" />
                    {language === 'ta' ? 'காலவரிசை சவால்: நிகழ்வுகளை வரிசைப்படுத்துக' : 'Chronology Challenge: Arrange Events in Order'}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    {language === 'ta'
                      ? 'கீழே கொடுக்கப்பட்டுள்ள நிகழ்வுகளை அவற்றின் காலவரிசைப்படி (பழையது முதல் புதியது) வரிசைப்படுத்தி சரிபார்க்கவும்.'
                      : 'Use the Up/Down buttons to reorder the events from earliest to latest, then click Check Order.'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={challengeCategory}
                    onChange={(e) => setChallengeCategory(e.target.value)}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white outline-none"
                  >
                    {Object.entries(CATEGORY_MAP).map(([key, val]) => (
                      <option key={key} value={key}>
                        {language === 'ta' ? val.ta : val.en}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={loadChallenge}
                    className="px-3 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition"
                  >
                    <RefreshCw className="w-4 h-4" />
                    {language === 'ta' ? 'புதிய சவால்' : 'New Challenge'}
                  </button>
                </div>
              </div>

              {loadingChallenge ? (
                <div className="text-center py-12">
                  <RefreshCw className="w-8 h-8 text-primary animate-spin mx-auto mb-2" />
                  <p className="text-sm text-slate-500">Generating dynamic chronology challenge...</p>
                </div>
              ) : challengeItems.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-sm text-slate-500">Click below to generate a new chronology challenge.</p>
                  <button
                    onClick={loadChallenge}
                    className="mt-3 px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold"
                  >
                    Start Challenge
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-3">
                    {challengeItems.map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200 transition-all hover:bg-slate-100/70"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <div>
                            <div className="text-sm sm:text-base font-bold text-slate-900">
                              {item.event_en}
                            </div>
                            <div className="text-xs sm:text-sm text-slate-600 font-medium">
                              {item.event_ta}
                            </div>
                          </div>
                        </div>

                        {!challengeResult && (
                          <div className="flex items-center gap-1">
                            <button
                              disabled={idx === 0}
                              onClick={() => handleMoveChallengeItem(idx, 'up')}
                              className="p-1.5 text-slate-600 hover:bg-white rounded-lg border border-slate-200 disabled:opacity-30 disabled:hover:bg-transparent"
                              title="Move Earlier"
                            >
                              <ChevronUp className="w-4 h-4" />
                            </button>
                            <button
                              disabled={idx === challengeItems.length - 1}
                              onClick={() => handleMoveChallengeItem(idx, 'down')}
                              className="p-1.5 text-slate-600 hover:bg-white rounded-lg border border-slate-200 disabled:opacity-30 disabled:hover:bg-transparent"
                              title="Move Later"
                            >
                              <ChevronDown className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Submission and Evaluation */}
                  {!challengeResult ? (
                    <button
                      onClick={handleSubmitChallenge}
                      className="w-full py-3 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary/90 transition shadow-sm"
                    >
                      {language === 'ta' ? 'வரிசையை சரிபார்க்கவும் (Check Order)' : 'Check Chronological Order'}
                    </button>
                  ) : (
                    <div className="space-y-4 pt-2">
                      <div
                        className={`p-4 rounded-xl border ${
                          challengeResult.is_correct
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : 'bg-amber-50 border-amber-200 text-amber-900'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-bold text-base mb-1">
                          {challengeResult.is_correct ? (
                            <>
                              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                              🎉 Perfect! Chronological order is 100% correct!
                            </>
                          ) : (
                            <>
                              <Info className="w-5 h-5 text-amber-600" />
                              Score: {challengeResult.score} / {challengeResult.total} Correct Positions
                            </>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm whitespace-pre-line font-mono mt-2 bg-white/70 p-3 rounded-lg border border-slate-200">
                          {challengeResult.explanation}
                        </p>
                      </div>

                      <button
                        onClick={loadChallenge}
                        className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition"
                      >
                        {language === 'ta' ? 'அடுத்த சவால் முயற்சி செய்' : 'Try Another Challenge'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 3: MCQ PRACTICE BANK (770+ MCQs)
           ========================================================================= */}
        {activeTab === 'mcq' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <BookMarked className="w-5 h-5 text-primary" />
                    {language === 'ta' ? 'ஆண்டு வினா வங்கி (770+ MCQs with Option E)' : 'Important Historical Years MCQ Practice'}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Sets 1–11 covering Ancient, Medieval, Modern, Freedom Movement, TN History, Polity, Economy, ISRO & World History.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-xs font-semibold px-3 py-1 bg-primary/10 text-primary rounded-full">
                    Score: {quizScore} / {questions.length > 0 ? currentQIndex + (selectedOption ? 1 : 0) : 0}
                  </div>
                  <button
                    onClick={loadMCQPractice}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg flex items-center gap-1 transition"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    {language === 'ta' ? 'புதிய தொகுப்பு' : 'New Set'}
                  </button>
                </div>
              </div>

              {loadingQuestions ? (
                <div className="text-center py-16">
                  <RefreshCw className="w-8 h-8 text-primary animate-spin mx-auto mb-2" />
                  <p className="text-sm text-slate-500 font-medium">Loading year practice questions...</p>
                </div>
              ) : questions.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-sm text-slate-500">No questions loaded.</p>
                  <button
                    onClick={loadMCQPractice}
                    className="mt-3 px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold"
                  >
                    Load Questions
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Current Question Progress */}
                  <div className="flex justify-between items-center text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">
                      Question {currentQIndex + 1} of {questions.length}
                    </span>
                    <span className="uppercase px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                      {questions[currentQIndex]?.difficulty}
                    </span>
                  </div>

                  {/* Question Prompt */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <p className="text-base sm:text-lg font-bold text-slate-900 whitespace-pre-line">
                      {questions[currentQIndex]?.question_text_en}
                    </p>
                    <p className="text-sm font-medium text-slate-600 mt-2 whitespace-pre-line border-t border-slate-200/60 pt-2">
                      {questions[currentQIndex]?.question_text_ta}
                    </p>
                  </div>

                  {/* Options A, B, C, D, and Official Option E */}
                  <div className="grid grid-cols-1 gap-3">
                    {[
                      { key: 'A', text: questions[currentQIndex]?.option_a_en },
                      { key: 'B', text: questions[currentQIndex]?.option_b_en },
                      { key: 'C', text: questions[currentQIndex]?.option_c_en },
                      { key: 'D', text: questions[currentQIndex]?.option_d_en },
                      { key: 'E', text: `${questions[currentQIndex]?.option_e_en || 'Answer not known'} / விடை தெரியவில்லை` },
                    ].map((opt) => {
                      const isSelected = selectedOption === opt.key;
                      const isCorrect = opt.key === questions[currentQIndex]?.correct_option;
                      let btnStyle = 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800';

                      if (selectedOption) {
                        if (isCorrect) {
                          btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-bold';
                        } else if (isSelected) {
                          btnStyle = 'bg-rose-50 border-rose-500 text-rose-950';
                        } else {
                          btnStyle = 'bg-slate-50/50 border-slate-200 text-slate-400 opacity-60';
                        }
                      }

                      return (
                        <button
                          key={opt.key}
                          disabled={selectedOption !== null}
                          onClick={() => handleSelectMCQOption(opt.key)}
                          className={`flex items-center gap-3 p-3.5 rounded-xl border text-left text-sm transition ${btnStyle}`}
                        >
                          <span
                            className={`w-7 h-7 rounded-lg font-bold flex items-center justify-center text-xs ${
                              selectedOption && isCorrect
                                ? 'bg-emerald-600 text-white'
                                : selectedOption && isSelected
                                ? 'bg-rose-600 text-white'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {opt.key}
                          </span>
                          <span className="flex-1">{opt.text}</span>
                          {selectedOption && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                          {selectedOption && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-600" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation Section */}
                  {showExplanation && (
                    <div className="p-4 bg-indigo-50/70 rounded-xl border border-indigo-100 space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
                        <Info className="w-4 h-4 text-indigo-600" />
                        Explanation & Historical Reference
                      </div>
                      <p className="text-sm font-semibold text-slate-900">
                        {questions[currentQIndex]?.explanation_en}
                      </p>
                      <p className="text-xs text-slate-600">
                        {questions[currentQIndex]?.explanation_ta}
                      </p>
                    </div>
                  )}

                  {/* Navigation Footer */}
                  {selectedOption && currentQIndex < questions.length - 1 && (
                    <button
                      onClick={handleNextMCQ}
                      className="w-full py-3 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary/90 transition shadow-sm"
                    >
                      {language === 'ta' ? 'அடுத்த வினா (Next Question)' : 'Next Question →'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 4: MATCH THE FOLLOWING QUIZ
           ========================================================================= */}
        {activeTab === 'matching' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Layers className="w-5 h-5 text-primary" />
                    {language === 'ta' ? 'பொருத்துக: நிகழ்வு மற்றும் ஆண்டு' : 'Match the Following: Events & Years'}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Select an event on the left, then click its corresponding year on the right.
                  </p>
                </div>
                <button
                  onClick={loadMatchingQuiz}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg flex items-center gap-1 transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {language === 'ta' ? 'புதிய வினாடி வினா' : 'Shuffle Pairs'}
                </button>
              </div>

              {matchPairs.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-sm text-slate-500">Click below to generate match pairs.</p>
                  <button
                    onClick={loadMatchingQuiz}
                    className="mt-3 px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold"
                  >
                    Start Matching
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left Column: Events */}
                    <div className="space-y-3">
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        Events
                      </div>
                      {matchPairs.map((p, idx) => {
                        const isSelected = selectedMatchEvent === p.event.id;
                        const isMatched = !!matchedPairs[p.event.id];
                        return (
                          <button
                            key={p.event.id}
                            disabled={isMatched}
                            onClick={() => setSelectedMatchEvent(p.event.id)}
                            className={`w-full p-3.5 rounded-xl border text-left transition ${
                              isMatched
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-950 opacity-80'
                                : isSelected
                                ? 'bg-primary/10 border-primary text-primary font-bold shadow-sm'
                                : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-800'
                            }`}
                          >
                            <div className="text-sm font-semibold">{p.event.event_en}</div>
                            <div className="text-xs text-slate-500 mt-0.5">{p.event.event_ta}</div>
                            {isMatched && (
                              <div className="text-xs font-mono font-bold text-emerald-700 mt-1">
                                ✓ Matched with {matchedPairs[p.event.id]}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Right Column: Years (Shuffled) */}
                    <div className="space-y-3">
                      <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        Years
                      </div>
                      {[...matchPairs]
                        .sort(() => 0.5 - Math.random())
                        .map((p, idx) => {
                          const yearVal = p.year;
                          return (
                            <button
                              key={idx}
                              onClick={() => {
                                if (!selectedMatchEvent) return;
                                const targetEvent = matchPairs.find((m) => m.event.id === selectedMatchEvent);
                                if (targetEvent && targetEvent.year === yearVal) {
                                  setMatchedPairs((prev) => ({ ...prev, [selectedMatchEvent]: yearVal }));
                                  setSelectedMatchEvent(null);
                                  setMatchFeedback('✓ Correct Match!');
                                } else {
                                  setMatchFeedback('✗ Incorrect pair! Try again.');
                                }
                              }}
                              className="w-full p-3.5 bg-indigo-50/50 hover:bg-indigo-100 border border-indigo-200 rounded-xl text-center font-mono font-bold text-base text-indigo-950 transition"
                            >
                              {yearVal}
                            </button>
                          );
                        })}
                    </div>
                  </div>

                  {matchFeedback && (
                    <div
                      className={`text-center py-2 text-sm font-bold rounded-lg ${
                        matchFeedback.startsWith('✓') ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'
                      }`}
                    >
                      {matchFeedback}
                    </div>
                  )}

                  {Object.keys(matchedPairs).length === matchPairs.length && matchPairs.length > 0 && (
                    <div className="text-center p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 font-bold">
                      🎉 All 4 pairs matched correctly!
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoricalChronologyPage;
