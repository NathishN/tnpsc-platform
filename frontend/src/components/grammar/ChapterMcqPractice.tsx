import React, { useState, useMemo, useCallback, memo } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Eye,
  EyeOff,
  Award,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { ChapterMcq } from '../../data/pronounChapterData';

interface ChapterMcqPracticeProps {
  title: string;
  subtitle: string;
  questions: ChapterMcq[];
  showAssessmentRubric?: boolean;
}

const PAGE_SIZE = 10;

interface McqCardProps {
  q: ChapterMcq;
  chosen?: 'A' | 'B' | 'C' | 'D';
  onSelect: (qId: number, key: 'A' | 'B' | 'C' | 'D') => void;
}

const McqCard = memo<McqCardProps>(({ q, chosen, onSelect }) => {
  const isAnswered = Boolean(chosen);
  const isCorrect = chosen === q.correctAnswer;

  return (
    <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-xs p-5 flex flex-col justify-between space-y-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="px-3 py-1 rounded-lg bg-slate-900 text-white text-xs font-extrabold">
            Q{q.id}
          </span>
          <span
            className={`px-3 py-1 rounded-full text-xs font-extrabold ${
              q.level === 'Beginner'
                ? 'bg-emerald-100 text-emerald-950 border border-emerald-300'
                : q.level === 'Intermediate'
                ? 'bg-amber-100 text-amber-950 border border-amber-300'
                : 'bg-rose-100 text-rose-950 border border-rose-300'
            }`}
          >
            {q.level}
          </span>
        </div>

        <h3 className="text-sm sm:text-base font-extrabold text-slate-950 leading-snug whitespace-pre-line">
          {q.question}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
                type="button"
                onClick={() => onSelect(q.id, opt.key)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 text-left text-xs sm:text-sm font-extrabold transition-colors duration-150 ${btnClass}`}
              >
                <span className="w-6 h-6 rounded-md bg-white border border-slate-300 flex items-center justify-center text-xs font-extrabold shrink-0 text-slate-950">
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
          className={`p-3.5 rounded-xl border-2 text-xs sm:text-sm font-extrabold space-y-1 ${
            isCorrect
              ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
              : 'bg-rose-50 border-rose-400 text-rose-950'
          }`}
        >
          <div className="flex items-center gap-1.5">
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
          {q.explanation && <p className="text-slate-900 font-bold">{q.explanation}</p>}
        </div>
      )}
    </div>
  );
});

McqCard.displayName = 'McqCard';

export const ChapterMcqPractice: React.FC<ChapterMcqPracticeProps> = ({
  title,
  subtitle,
  questions,
  showAssessmentRubric = false,
}) => {
  const [levelFilter, setLevelFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [selected, setSelected] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [showKey, setShowKey] = useState(false);
  const [page, setPage] = useState(1);

  const counts = useMemo(
    () => ({
      Beginner: questions.filter((q) => q.level === 'Beginner').length,
      Intermediate: questions.filter((q) => q.level === 'Intermediate').length,
      Advanced: questions.filter((q) => q.level === 'Advanced').length,
    }),
    [questions]
  );

  const filtered = useMemo(() => {
    if (levelFilter === 'All') return questions;
    return questions.filter((q) => q.level === levelFilter);
  }, [questions, levelFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const visibleQuestions = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  const handleSelect = useCallback((qId: number, key: 'A' | 'B' | 'C' | 'D') => {
    setSelected((prev) => ({ ...prev, [qId]: key }));
  }, []);

  const handleFilterChange = (lvl: 'All' | 'Beginner' | 'Intermediate' | 'Advanced') => {
    setLevelFilter(lvl);
    setPage(1);
  };

  const stats = useMemo(() => {
    const ids = Object.keys(selected).map(Number);
    const correct = ids.filter((id) => {
      const q = questions.find((item) => item.id === id);
      return q && selected[id] === q.correctAnswer;
    }).length;
    const pct = ids.length > 0 ? Math.round((correct / questions.length) * 100) : 0;
    let band = { label: 'Start Practicing', rec: 'Attempt questions to evaluate your readiness.' };
    if (ids.length > 0) {
      if (pct >= 90) band = { label: 'Excellent (90–100%)', rec: 'Advanced practice' };
      else if (pct >= 75) band = { label: 'Very Good (75–89%)', rec: 'Mixed practice' };
      else if (pct >= 60) band = { label: 'Good (60–74%)', rec: 'Revise incorrect answers' };
      else if (pct >= 40) band = { label: 'Needs Improvement (40–59%)', rec: 'Repeat lessons' };
      else band = { label: 'Beginner (<40%)', rec: 'Restart foundational lessons' };
    }
    return { attempted: ids.length, correct, total: questions.length, pct, band };
  }, [selected, questions]);

  const advancedWithExplanations = useMemo(
    () => questions.filter((q) => q.explanation),
    [questions]
  );

  const PaginationBar = () =>
    totalPages > 1 ? (
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl border-2 border-slate-200 px-4 py-3">
        <span className="text-xs sm:text-sm font-extrabold text-slate-800">
          Showing Q{(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of{' '}
          {filtered.length}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border-2 border-slate-300 bg-white text-xs font-extrabold text-slate-900 disabled:opacity-40 hover:border-indigo-500"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pNum) => (
            <button
              key={pNum}
              type="button"
              onClick={() => setPage(pNum)}
              className={`w-8 h-8 rounded-lg text-xs font-extrabold border-2 transition-colors ${
                pNum === safePage
                  ? 'bg-indigo-700 text-white border-indigo-800'
                  : 'bg-slate-50 text-slate-900 border-slate-300 hover:border-indigo-400'
              }`}
            >
              {pNum}
            </button>
          ))}
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border-2 border-slate-300 bg-white text-xs font-extrabold text-slate-900 disabled:opacity-40 hover:border-indigo-500"
          >
            Next
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    ) : null;

  return (
    <div className="space-y-5">
      {/* Header & Live Score */}
      <div className="bg-white rounded-2xl border-2 border-indigo-200 shadow-xs p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-950 text-xs font-extrabold">
              {title}
            </span>
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-300 text-xs font-extrabold">
              Original TNPSC-Style Practice (Not Claimed PYQs)
            </span>
          </div>
          <p className="text-sm font-bold text-slate-800 pt-1">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-extrabold">
            Score: <span className="text-amber-300">{stats.correct}</span> / {stats.total}
            <span className="text-xs text-slate-300 ml-2">
              ({stats.attempted} attempted • {stats.pct}%)
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSelected({})}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border-2 border-slate-300 bg-white hover:bg-slate-100 text-slate-900 text-xs font-extrabold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Live Assessment Band */}
      {showAssessmentRubric && stats.attempted > 0 && (
        <div className="p-4 rounded-2xl bg-indigo-50 border-2 border-indigo-300 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5 text-indigo-700" />
            <span className="text-sm font-extrabold text-indigo-950">
              Current Performance: {stats.band.label}
            </span>
          </div>
          <span className="px-3 py-1 rounded-lg bg-white border border-indigo-300 text-xs sm:text-sm font-extrabold text-indigo-900">
            Recommendation: {stats.band.rec}
          </span>
        </div>
      )}

      {/* Filter Bar & Answer Key Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => handleFilterChange(lvl)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-colors ${
                levelFilter === lvl
                  ? 'bg-indigo-700 text-white border-indigo-800'
                  : 'bg-white text-slate-900 border-slate-300 hover:border-indigo-400'
              }`}
            >
              {lvl === 'All' ? `All (${questions.length})` : `${lvl} (${counts[lvl]})`}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowKey((p) => !p)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-extrabold"
        >
          {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          {showKey ? 'Hide Answer Key & Explanations' : 'Show Full Answer Key & Explanations'}
        </button>
      </div>

      <PaginationBar />

      {/* Paginated MCQ Cards (only 10 rendered at a time for instant 60fps smoothness!) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {visibleQuestions.map((q) => (
          <McqCard key={q.id} q={q} chosen={selected[q.id]} onSelect={handleSelect} />
        ))}
      </div>

      <PaginationBar />

      {/* Full Answer Key & Advanced Explanations */}
      {showKey && (
        <div className="bg-white rounded-2xl border-2 border-emerald-300 shadow-xs p-6 space-y-6">
          <h3 className="text-xl font-extrabold text-emerald-950">
            Complete Answer Key ({questions.length} Questions)
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
            {questions.map((q) => (
              <div
                key={q.id}
                className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-center text-xs sm:text-sm font-extrabold"
              >
                <span className="text-slate-700">Q{q.id}:</span>{' '}
                <span className="text-emerald-900">{q.correctAnswer}</span>
              </div>
            ))}
          </div>

          {advancedWithExplanations.length > 0 && (
            <div className="space-y-3 pt-2 border-t-2 border-slate-100">
              <h4 className="text-lg font-extrabold text-slate-950">
                Detailed Explanations for Advanced Questions
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {advancedWithExplanations.map((q) => (
                  <div
                    key={q.id}
                    className="p-3.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-xs sm:text-sm font-bold text-slate-900"
                  >
                    <span className="font-extrabold text-indigo-900">
                      Q{q.id} ({q.correctAnswer}):{' '}
                    </span>
                    {q.explanation}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
