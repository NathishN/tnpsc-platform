import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Clock, Search, CheckCircle2, RefreshCw, Bookmark,
  BookmarkCheck, ChevronDown, ChevronUp, Flag, Check,
  ShieldCheck, HelpCircle, AlertCircle
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { Question, Subject } from '../types';

export const PYQPage: React.FC = () => {
  const { language } = useLanguage();
  const [searchParams] = useSearchParams();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [years, setYears] = useState<number[]>([]);
  const [selectedExam, setSelectedExam] = useState<string>(() => searchParams.get('exam_name') || 'all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [pyqMode, setPyqMode] = useState<'all' | 'unattempted' | 'incorrect' | 'bookmarked'>('all');
  const [pyqAnalytics, setPyqAnalytics] = useState<any>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [relatedMap, setRelatedMap] = useState<Record<string, { official_pyqs: Question[]; practice_questions: Question[] }>>({});
  const [loading, setLoading] = useState(true);
  const [expandedExplanations, setExpandedExplanations] = useState<Record<string, boolean>>({});
  const [currentPage, setCurrentPage] = useState<number>(1);
  const PAGE_SIZE = 20;

  useEffect(() => {
    const init = async () => {
      try {
        const [yList, sList] = await Promise.all([
          api.getPYQYears(),
          api.getSyllabus(),
        ]);
        setYears(yList);
        setSubjects(sList);
      } catch (e) {
        console.error(e);
      }
    };
    init();
  }, []);

  const fetchPYQs = async () => {
    try {
      setLoading(true);
      const [data, analyticsData] = await Promise.all([
        api.getPYQs({
          year: selectedYear !== 'all' ? parseInt(selectedYear) : undefined,
          subject_id: selectedSubject !== 'all' ? selectedSubject : undefined,
          exam_name: selectedExam !== 'all' ? selectedExam : undefined,
          question_type: selectedType !== 'all' ? selectedType : undefined,
          only_unattempted: pyqMode === 'unattempted',
          only_incorrect: pyqMode === 'incorrect',
          only_bookmarked: pyqMode === 'bookmarked',
        }),
        api.getPYQAnalytics(selectedExam).catch(() => null),
      ]);
      setQuestions(data);
      if (analyticsData) setPyqAnalytics(analyticsData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
    fetchPYQs();
  }, [selectedExam, selectedYear, selectedSubject, selectedType, pyqMode]);

  const handleLoadRelated = async (qId: string) => {
    if (relatedMap[qId]) return;
    try {
      const rel = await api.getRelatedQuestions(qId);
      setRelatedMap((prev) => ({ ...prev, [qId]: rel }));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const toggleExplanation = (qId: string) => {
    setExpandedExplanations((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const handleBookmark = async (qId: string) => {
    try {
      const res = await api.toggleBookmarkQuestion(qId);
      setQuestions((prev) =>
        prev.map((q) => (q.id === qId ? { ...q, is_bookmarked: res.is_bookmarked } : q))
      );
    } catch (e) {
      console.error(e);
    }
  };

  const handleReport = async (qId: string) => {
    const reason = prompt('Specify any discrepancy in this question:');
    if (reason) {
      await api.reportQuestion(qId, reason);
      alert('Report submitted for admin review.');
    }
  };

  const filteredQuestions = questions.filter((q) => {
    if (!searchQuery.trim()) return true;
    const q_en = q.question_text_en?.toLowerCase() || '';
    const q_ta = q.question_text_ta?.toLowerCase() || '';
    const term = searchQuery.toLowerCase();
    return q_en.includes(term) || q_ta.includes(term);
  });

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      {/* 1. CLEAN TOP HEADER */}
      <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold border border-slate-200/70">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
            <span>Official Commission Master Keys</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {language === 'ta' ? 'அசல் முந்தைய ஆண்டு வினா வங்கி' : 'Solved Question Bank (PYQ)'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl">
            Authentic papers covering Group 1, Group 2 & 2A, and Group 4 with official master answer keys and explanations.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={language === 'ta' ? 'வினாக்களைத் தேடுக...' : 'Search questions...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900 bg-slate-50/50"
          />
        </div>
      </div>

      {/* 2. FILTER CONTROLS */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
        {/* Examination Selector */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-500 mr-1.5">Exam:</span>
          {[
            { id: 'all', label: 'All Exams' },
            { id: 'TNPSC Group 1', label: 'Group 1' },
            { id: 'TNPSC Group 2 / 2A', label: 'Group 2 & 2A' },
            { id: 'TNPSC Group 4', label: 'Group 4 & VAO' },
          ].map((ex) => (
            <button
              key={ex.id}
              onClick={() => setSelectedExam(ex.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                selectedExam === ex.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900'
              }`}
            >
              {ex.label}
            </button>
          ))}
        </div>

        {/* Sub-Filters: Type, Year, Subject */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-xs">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Format</label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900"
            >
              <option value="all">All Formats (MCQs & Descriptive)</option>
              <option value="mcq">Objective MCQs (Prelims Standard)</option>
              <option value="descriptive">Descriptive Questions (Mains Standard)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Examination Year</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900"
            >
              <option value="all">All Years</option>
              {years.map((y) => (
                <option key={y} value={y.toString()}>
                  {y} Paper
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Subject Domain</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900"
            >
              <option value="all">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {language === 'ta' ? s.title_ta : s.title_en}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* PYQ Mode & Analytics Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {([
              { id: 'all', label: 'All Official PYQs' },
              { id: 'unattempted', label: 'Unattempted' },
              { id: 'incorrect', label: 'Incorrect PYQs' },
              { id: 'bookmarked', label: 'Bookmarked' },
            ] as const).map((m) => (
              <button
                key={m.id}
                onClick={() => setPyqMode(m.id)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                  pyqMode === m.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          {pyqAnalytics && (
            <button
              onClick={() => setShowAnalytics((v) => !v)}
              className="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold hover:bg-emerald-100 transition"
            >
              {showAnalytics ? 'Hide PYQ Insights' : `PYQ Analytics (${pyqAnalytics.total_verified_pyqs} Verified)`}
            </button>
          )}
        </div>

        {showAnalytics && pyqAnalytics && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <p className="font-bold text-slate-800 mb-1.5">Year Distribution (Verified DB)</p>
              <div className="space-y-1">
                {(pyqAnalytics.year_distribution || []).slice(0, 5).map((y: any) => (
                  <div key={y.year} className="flex justify-between text-slate-600">
                    <span>{y.year}</span>
                    <span className="font-bold text-slate-900">{y.count} Qs</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="font-bold text-slate-800 mb-1.5">Top Subjects</p>
              <div className="space-y-1">
                {(pyqAnalytics.subject_distribution || []).slice(0, 5).map((s: any, idx: number) => (
                  <div key={idx} className="flex justify-between text-slate-600">
                    <span className="truncate pr-2">{language === 'ta' ? s.title_ta : s.title_en}</span>
                    <span className="font-bold text-slate-900 shrink-0">{s.count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="font-bold text-slate-800 mb-1.5">Difficulty Breakdown</p>
              <div className="space-y-1 text-slate-600">
                <div className="flex justify-between"><span>Easy</span><span className="font-bold">{pyqAnalytics.difficulty_distribution?.easy ?? 0}</span></div>
                <div className="flex justify-between"><span>Medium</span><span className="font-bold">{pyqAnalytics.difficulty_distribution?.medium ?? 0}</span></div>
                <div className="flex justify-between"><span>Hard</span><span className="font-bold">{pyqAnalytics.difficulty_distribution?.hard ?? 0}</span></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. QUESTIONS LIST */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <RefreshCw className="w-6 h-6 text-slate-400 animate-spin" />
        </div>
      ) : filteredQuestions.length === 0 ? (
        <div className="bg-white rounded-xl p-10 text-center border border-slate-200">
          <Clock className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-700">No questions match the selected filter</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-xl border border-slate-200 px-4 py-3 text-xs font-extrabold text-slate-800">
            <span>
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredQuestions.length)} of {filteredQuestions.length} verified questions
            </span>
            {filteredQuestions.length > PAGE_SIZE && (
              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage <= 1}
                  onClick={() => {
                    setCurrentPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-indigo-50 disabled:opacity-40"
                >
                  ← Prev
                </button>
                <span className="text-indigo-800">
                  Page {currentPage} / {Math.ceil(filteredQuestions.length / PAGE_SIZE)}
                </span>
                <button
                  disabled={currentPage >= Math.ceil(filteredQuestions.length / PAGE_SIZE)}
                  onClick={() => {
                    setCurrentPage((p) => Math.min(Math.ceil(filteredQuestions.length / PAGE_SIZE), p + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-indigo-50 disabled:opacity-40"
                >
                  Next →
                </button>
              </div>
            )}
          </div>

          {filteredQuestions.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE).map((q, idx) => (
            <div
              key={q.id}
              className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200/90 shadow-xs space-y-4"
            >
              {/* Question Header Meta */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 bg-slate-100 px-2.5 py-0.5 rounded text-[11px]">
                    Q{(currentPage - 1) * PAGE_SIZE + idx + 1}
                  </span>
                  <span className="font-medium text-slate-600">
                    {q.exam_name} {q.exam_year && `(${q.exam_year})`}
                  </span>
                  {q.official_key_ref && (
                    <span className="text-[11px] text-slate-400 hidden sm:inline">
                      • {q.official_key_ref}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleBookmark(q.id)}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-700 transition"
                    title="Bookmark Question"
                  >
                    {q.is_bookmarked ? (
                      <BookmarkCheck className="w-4 h-4 text-emerald-600 fill-emerald-600" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={() => handleReport(q.id)}
                    className="p-1 rounded-md text-slate-400 hover:text-rose-600 transition"
                    title="Report Discrepancy"
                  >
                    <Flag className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Question Text */}
              <div className="space-y-2 text-slate-900 text-sm leading-relaxed font-medium">
                <p>{q.question_text_en}</p>
                {q.question_text_ta && (
                  <p className="text-xs text-slate-600 leading-relaxed pt-1">
                    {q.question_text_ta}
                  </p>
                )}
              </div>

              {/* Options (If MCQ) */}
              {q.question_type !== 'descriptive' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                  {[
                    { key: 'A', textEn: q.option_a_en, textTa: q.option_a_ta },
                    { key: 'B', textEn: q.option_b_en, textTa: q.option_b_ta },
                    { key: 'C', textEn: q.option_c_en, textTa: q.option_c_ta },
                    { key: 'D', textEn: q.option_d_en, textTa: q.option_d_ta },
                    { key: 'E', textEn: q.option_e_en || 'Answer not known', textTa: q.option_e_ta || 'விடை தெரியவில்லை' },
                  ].map((opt) => {
                    const isCorrect = q.correct_option?.toUpperCase() === opt.key;
                    return (
                      <div
                        key={opt.key}
                        className={`p-3 rounded-lg border flex items-start gap-2.5 transition ${
                          isCorrect
                            ? 'bg-emerald-50/60 border-emerald-300 text-emerald-950 font-semibold'
                            : 'bg-slate-50/50 border-slate-200/70 text-slate-700'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                            isCorrect
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {opt.key}
                        </span>
                        <div className="space-y-0.5 leading-snug">
                          <p>{opt.textEn}</p>
                          {opt.textTa && language === 'ta' && (
                            <p className="text-[11px] text-slate-500">{opt.textTa}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                  <div className="font-semibold text-slate-800">Descriptive Mains Question:</div>
                  <p>Refer to the official model answer and evaluation guidelines below.</p>
                </div>
              )}

              {/* Explanation Accordion */}
              <div className="pt-2 border-t border-slate-100">
                <button
                  onClick={() => toggleExplanation(q.id)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950"
                >
                  <span>{expandedExplanations[q.id] ? 'Hide Answer Key & Explanation' : 'View Verified Answer Key & Reference'}</span>
                  {expandedExplanations[q.id] ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                {expandedExplanations[q.id] && (
                  <div className="mt-2.5 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-2 animate-in fade-in-50">
                    <div className="font-bold text-slate-900">
                      Correct Option: ({q.correct_option})
                    </div>
                    {q.explanation_en && (
                      <p className="text-slate-600 leading-relaxed">{q.explanation_en}</p>
                    )}
                    {q.explanation_ta && language === 'ta' && (
                      <p className="text-slate-600 leading-relaxed">{q.explanation_ta}</p>
                    )}
                    <div className="pt-1">
                      <button
                        onClick={() => handleLoadRelated(q.id)}
                        className="text-[11px] font-bold text-indigo-600 hover:underline"
                      >
                        Show Related PYQs & Practice Questions
                      </button>
                      {relatedMap[q.id] && (
                        <div className="mt-2 space-y-1 text-[11px] text-slate-700">
                          {relatedMap[q.id].official_pyqs.map((rq) => (
                            <p key={rq.id}>• [Official PYQ {rq.exam_year || ''}] {rq.question_text_en}</p>
                          ))}
                          {relatedMap[q.id].practice_questions.map((pq) => (
                            <p key={pq.id}>• [Practice] {pq.question_text_en}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
