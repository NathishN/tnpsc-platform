import React, { useState, useEffect } from 'react';
import {
  Clock,
  Target,
  Lightbulb,
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Search,
  BookOpen,
  Eye,
  EyeOff,
  Sparkles,
  Calendar,
  ListChecks,
} from 'lucide-react';
import { HistoryModule, HistoryCallout } from '../../data/tnHistoryTypes';

interface HistoryChapterViewProps {
  module: HistoryModule;
  onStartPractice: () => void;
  nextModuleLabel?: string;
  onNextModule?: () => void;
}

const CALLOUT_STYLES: Record<
  HistoryCallout['type'],
  { box: string; title: string; icon: React.ElementType }
> = {
  memory: {
    box: 'bg-amber-50/90 border-amber-300 text-amber-950',
    title: 'text-amber-950',
    icon: Lightbulb,
  },
  distinction: {
    box: 'bg-rose-50/85 border-rose-300 text-rose-950',
    title: 'text-rose-950',
    icon: AlertTriangle,
  },
  caution: {
    box: 'bg-orange-50/85 border-orange-300 text-orange-950',
    title: 'text-orange-950',
    icon: AlertTriangle,
  },
  pyq: {
    box: 'bg-indigo-50/85 border-indigo-300 text-indigo-950',
    title: 'text-indigo-950',
    icon: Award,
  },
  tip: {
    box: 'bg-emerald-50/85 border-emerald-300 text-emerald-950',
    title: 'text-emerald-950',
    icon: Sparkles,
  },
};

export const HistoryChapterView: React.FC<HistoryChapterViewProps> = ({
  module,
  onStartPractice,
  nextModuleLabel,
  onNextModule,
}) => {
  const storageKey = `tnpsc_hist_checklist_${module.id}`;
  const [checked, setChecked] = useState<Record<number, boolean>>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [tableSearches, setTableSearches] = useState<Record<string, string>>({});
  const [hideAnswers, setHideAnswers] = useState(false);
  const [revealedPairs, setRevealedPairs] = useState<Record<number, boolean>>({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setChecked(saved ? JSON.parse(saved) : {});
    } catch {
      setChecked({});
    }
    setTableSearches({});
    setRevealedPairs({});
  }, [module.id, storageKey]);

  const toggleCheck = (idx: number) => {
    setChecked((prev) => {
      const next = { ...prev, [idx]: !prev[idx] };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const completedCount = Object.values(checked).filter(Boolean).length;
  const checklistPct =
    module.checklist.length > 0
      ? Math.round((completedCount / module.checklist.length) * 100)
      : 0;

  const scrollToLesson = (lessonId: string) => {
    const el = document.getElementById(lessonId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-6 animate-page">
      {/* CHAPTER HEADER CARD */}
      <div className="bg-white rounded-2xl border-2 border-indigo-200/90 shadow-xs p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-lg bg-indigo-700 text-white text-xs font-extrabold uppercase tracking-wider">
              {module.code}
            </span>
            <span className="px-3 py-1 rounded-lg bg-amber-100 text-amber-950 border border-amber-300 text-xs font-extrabold">
              {module.period}
            </span>
            <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-950 border border-emerald-300 text-xs font-extrabold">
              {module.mcqs.length} Verified MCQs
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-extrabold">
              <Clock className="w-3.5 h-3.5" />
              {module.estimatedMinutes} min read
            </span>
          </div>

          <button
            type="button"
            onClick={onStartPractice}
            className="btn-press btn-shine inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-extrabold shadow-sm"
          >
            <ListChecks className="w-4 h-4" />
            <span>Practice {module.mcqs.length} MCQs</span>
          </button>
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            {module.title}
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">{module.tagline}</p>
        </div>

        {/* Date Convention Banner */}
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
          <Calendar className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-slate-900">Historical Date Convention: </strong>
            {module.dateConventionNote}
          </p>
        </div>

        {/* Learning Objectives */}
        <div className="rounded-xl bg-indigo-50/60 border border-indigo-100 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-indigo-900 uppercase tracking-wider">
            <Target className="w-4 h-4 text-indigo-600" />
            <span>What You Will Master in This Chapter</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {module.learningObjectives.map((obj, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{obj}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Lesson Jump Bar */}
        <div className="pt-1">
          <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">
            Jump Directly to Lesson
          </p>
          <div className="flex flex-wrap gap-2">
            {module.lessons.map((lesson) => (
              <button
                key={lesson.id}
                type="button"
                onClick={() => scrollToLesson(lesson.id)}
                className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 text-xs font-extrabold text-slate-800 transition"
              >
                <span className="text-indigo-600">{lesson.number}:</span>
                <span className="truncate max-w-[200px] sm:max-w-none">{lesson.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* LESSONS */}
      <div className="space-y-6">
        {module.lessons.map((lesson) => (
          <section
            key={lesson.id}
            id={lesson.id}
            className="scroll-mt-24 bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-7 space-y-5"
          >
            <div className="border-b border-slate-100 pb-4 space-y-1">
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-indigo-100 text-indigo-800 text-[11px] font-extrabold uppercase tracking-wider">
                {lesson.number}
              </span>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-950">{lesson.title}</h3>
              {lesson.subtitle && (
                <p className="text-xs sm:text-sm text-slate-500 font-bold">{lesson.subtitle}</p>
              )}
            </div>

            {lesson.overview && (
              <p className="text-sm text-slate-800 leading-relaxed">{lesson.overview}</p>
            )}

            {lesson.bullets && lesson.bullets.length > 0 && (
              <ul className="space-y-2 pl-1">
                {lesson.bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-800 leading-relaxed">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0 mt-2" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Key Date Chips */}
            {lesson.keyDates && lesson.keyDates.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {lesson.keyDates.map((kd, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 to-white p-3.5 space-y-1"
                  >
                    <span className="inline-block px-2 py-0.5 rounded-md bg-slate-900 text-amber-300 text-xs font-extrabold">
                      {kd.year}
                    </span>
                    <p className="text-sm font-extrabold text-slate-950">{kd.title}</p>
                    <p className="text-xs text-slate-600">{kd.detail}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Structured Tables */}
            {lesson.tables &&
              lesson.tables.map((tbl, tIdx) => {
                const searchKey = `${lesson.id}-${tIdx}`;
                const q = (tableSearches[searchKey] || '').trim().toLowerCase();
                const visibleRows = q
                  ? tbl.rows.filter((r) => r.some((c) => c.toLowerCase().includes(q)))
                  : tbl.rows;

                return (
                  <div key={tIdx} className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-indigo-600" />
                        {tbl.title}
                      </h4>
                      {tbl.searchable && (
                        <div className="relative w-full sm:w-64">
                          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={tableSearches[searchKey] || ''}
                            onChange={(e) =>
                              setTableSearches((prev) => ({ ...prev, [searchKey]: e.target.value }))
                            }
                            placeholder="Filter table..."
                            className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:bg-white focus:border-indigo-500"
                          />
                        </div>
                      )}
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-900 text-white text-xs">
                            {tbl.headers.map((h, hIdx) => (
                              <th key={hIdx} className="py-2.5 px-3.5 font-extrabold whitespace-nowrap">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                          {visibleRows.map((row, rIdx) => (
                            <tr
                              key={rIdx}
                              className={
                                rIdx % 2 === 0
                                  ? 'bg-white hover:bg-indigo-50/40'
                                  : 'bg-slate-50/70 hover:bg-indigo-50/40'
                              }
                            >
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`py-2.5 px-3.5 align-top leading-relaxed ${
                                    cIdx === 0 ? 'font-extrabold text-slate-950' : 'text-slate-700'
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                          {visibleRows.length === 0 && (
                            <tr>
                              <td
                                colSpan={tbl.headers.length}
                                className="py-6 text-center text-xs text-slate-500"
                              >
                                No matching rows found.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    {tbl.caption && (
                      <p className="text-xs text-slate-500 italic">{tbl.caption}</p>
                    )}
                  </div>
                );
              })}

            {/* Callouts (Memory Tricks, Distinctions, PYQs) */}
            {lesson.callouts &&
              lesson.callouts.map((c, cIdx) => {
                const style = CALLOUT_STYLES[c.type];
                const Icon = style.icon;
                return (
                  <div
                    key={cIdx}
                    className={`rounded-xl border-2 p-4 space-y-2 ${style.box}`}
                  >
                    <div className={`flex items-center gap-2 text-xs sm:text-sm font-extrabold ${style.title}`}>
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{c.title}</span>
                    </div>
                    <ul className="space-y-1.5 pl-4 list-disc text-xs sm:text-sm leading-relaxed">
                      {c.items.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
          </section>
        ))}
      </div>

      {/* FINAL RAPID REVISION SELF-TEST GRID */}
      <div className="bg-white rounded-2xl border-2 border-amber-200 shadow-xs p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-slate-950">
              Final Rapid Revision — One-Liner Recall
            </h3>
            <p className="text-xs text-slate-600">
              Toggle Hide Answers to quiz yourself before taking the MCQ test!
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setHideAnswers((v) => !v);
              setRevealedPairs({});
            }}
            className="btn-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 text-xs font-extrabold hover:bg-amber-100"
          >
            {hideAnswers ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            <span>{hideAnswers ? 'Show All Answers' : 'Hide Answers (Self-Test)'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {module.finalRevisionPairs.map((pair, idx) => {
            const isHidden = hideAnswers && !revealedPairs[idx];
            return (
              <div
                key={idx}
                onClick={() =>
                  hideAnswers && setRevealedPairs((prev) => ({ ...prev, [idx]: !prev[idx] }))
                }
                className={`p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-1.5 transition ${
                  hideAnswers ? 'cursor-pointer hover:border-indigo-300 hover:bg-indigo-50/40' : ''
                }`}
              >
                <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wide">
                  {pair.question}
                </span>
                <span
                  className={`text-sm font-extrabold transition ${
                    isHidden
                      ? 'text-indigo-600 bg-indigo-100/80 px-2.5 py-1 rounded-lg text-xs self-start'
                      : 'text-slate-950'
                  }`}
                >
                  {isHidden ? 'Tap to reveal answer' : pair.answer}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* MASTERY CHECKLIST + REFERENCES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-slate-950">Chapter Mastery Checklist</h3>
            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold">
              {checklistPct}% Ready
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300"
              style={{ width: `${checklistPct}%` }}
            />
          </div>
          <div className="space-y-2">
            {module.checklist.map((item, idx) => (
              <label
                key={idx}
                className="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer transition"
              >
                <input
                  type="checkbox"
                  checked={Boolean(checked[idx])}
                  onChange={() => toggleCheck(idx)}
                  className="mt-0.5 w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span
                  className={`text-xs sm:text-sm ${
                    checked[idx] ? 'line-through text-slate-400' : 'text-slate-800'
                  }`}
                >
                  {item}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
          <h3 className="text-base font-extrabold text-slate-950">Verified Reference Sources</h3>
          <div className="space-y-2.5">
            {module.references.map((ref, idx) => (
              <a
                key={idx}
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-3 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-indigo-700">
                  <span>{ref.label}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">{ref.note}</p>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* BOTTOM ACTION BAR */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-violet-950 text-white rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <p className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">
            Ready to test your memory?
          </p>
          <h3 className="text-lg sm:text-xl font-extrabold">
            Take the {module.code} Practice Assessment ({module.mcqs.length} MCQs)
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onStartPractice}
            className="btn-press btn-shine px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 text-xs sm:text-sm font-extrabold shadow"
          >
            Start {module.mcqs.length}-MCQ Test
          </button>
          {nextModuleLabel && onNextModule && (
            <button
              type="button"
              onClick={onNextModule}
              className="btn-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs sm:text-sm font-extrabold"
            >
              <span>Next: {nextModuleLabel}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
