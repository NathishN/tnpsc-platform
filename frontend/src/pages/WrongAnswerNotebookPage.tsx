import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon, CheckCircle2, RotateCcw, Flame, Filter, RefreshCw, Sparkles, ArrowRight
} from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { WrongAnswerEntry, WrongAnswerStats } from '../types';

export const WrongAnswerNotebookPage: React.FC = () => {
  const { language } = useLanguage();
  const [entries, setEntries] = useState<WrongAnswerEntry[]>([]);
  const [stats, setStats] = useState<WrongAnswerStats | null>(null);
  const [statusFilter, setStatusFilter] = useState<'unresolved' | 'resolved' | 'all'>('unresolved');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [repeatedOnly, setRepeatedOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  const [retryState, setRetryState] = useState<Record<string, { selected: string; result?: any; submitting?: boolean }>>({});

  const loadData = async () => {
    setLoading(true);
    try {
      const [list, st] = await Promise.all([
        api.getWrongAnswers({
          status: statusFilter,
          subject_id: subjectFilter !== 'all' ? subjectFilter : undefined,
          repeated_only: repeatedOnly,
        }),
        api.getWrongAnswerStats(),
      ]);
      setEntries(list);
      setStats(st);
    } catch (err) {
      console.error('Failed to load wrong answers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, subjectFilter, repeatedOnly]);

  const handleRetrySubmit = async (entryId: string, opt: string) => {
    setRetryState((prev) => ({ ...prev, [entryId]: { selected: opt, submitting: true } }));
    try {
      const res = await api.retryWrongAnswer(entryId, opt, 20);
      setRetryState((prev) => ({ ...prev, [entryId]: { selected: opt, result: res, submitting: false } }));
      const st = await api.getWrongAnswerStats();
      setStats(st);
    } catch (err: any) {
      setRetryState((prev) => ({ ...prev, [entryId]: { selected: opt, submitting: false } }));
      alert(err.message || 'Retry failed');
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold">
            <AlertOctagon className="w-3.5 h-3.5" />
            <span>{language === 'ta' ? 'தவறு திருத்தும் குறிப்பேடு' : 'Wrong Answer Notebook & Mastery Tracker'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {language === 'ta' ? 'தவறான விடைகளின் குறிப்பேடு' : 'Wrong Answer Notebook'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl">
            Every incorrect answer from practice, mock tests, and chapter tests is tracked here and synced with Spaced Revision. Answer correctly {stats?.mastery_threshold || 2} times in a row to resolve a mistake.
          </p>
        </div>

        <Link
          to="/revision"
          className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-2 hover:bg-slate-800 transition shrink-0 self-start md:self-auto"
        >
          <RotateCcw className="w-4 h-4 text-teal-400" />
          <span>Open Smart Revision</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-[11px] font-bold uppercase text-slate-500">Total Logged</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{stats?.total ?? 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-[11px] font-bold uppercase text-rose-600">Unresolved</p>
          <p className="text-2xl font-black text-rose-600 mt-1">{stats?.unresolved ?? 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-[11px] font-bold uppercase text-amber-600">Repeated Mistakes</p>
          <p className="text-2xl font-black text-amber-600 mt-1">{stats?.repeated_mistakes ?? 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-[11px] font-bold uppercase text-emerald-600">Resolved</p>
          <p className="text-2xl font-black text-emerald-600 mt-1">{stats?.resolved ?? 0}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(['unresolved', 'resolved', 'all'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition ${
                statusFilter === st ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {stats && stats.by_subject.length > 0 && (
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold"
            >
              <option value="all">All Subjects</option>
              {stats.by_subject.map((s) => (
                <option key={s.subject_id} value={s.subject_id}>
                  {language === 'ta' ? s.title_ta : s.title_en} ({s.unresolved} open)
                </option>
              ))}
            </select>
          )}
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={repeatedOnly}
              onChange={(e) => setRepeatedOnly(e.target.checked)}
              className="rounded border-slate-300"
            />
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span>Repeated Mistakes Only</span>
          </label>
        </div>
      </div>

      {/* Entries */}
      {loading ? (
        <div className="py-12 flex justify-center">
          <RefreshCw className="w-6 h-6 text-slate-400 animate-spin" />
        </div>
      ) : entries.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No mistakes in this view</h3>
          <p className="text-xs text-slate-500">
            Keep practicing in Practice Zone or Mock Tests. Any incorrect answers will be logged automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {entries.map((entry) => {
            const q = entry.question;
            const rState = retryState[entry.id];
            const options = [
              { key: 'A', text: language === 'ta' ? q.option_a_ta : q.option_a_en },
              { key: 'B', text: language === 'ta' ? q.option_b_ta : q.option_b_en },
              { key: 'C', text: language === 'ta' ? q.option_c_ta : q.option_c_en },
              { key: 'D', text: language === 'ta' ? q.option_d_ta : q.option_d_en },
            ];

            return (
              <div key={entry.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {q.subject_name_en || 'General Studies'}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700">
                      Wrong {entry.mistake_count}× (Last chose: {entry.selected_option || '—'})
                    </span>
                    <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                      Source: {entry.source_type}
                    </span>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      (rState?.result?.is_resolved ?? entry.is_resolved)
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {(rState?.result?.is_resolved ?? entry.is_resolved)
                      ? 'Resolved'
                      : `Mastery ${rState?.result?.consecutive_correct_count ?? entry.consecutive_correct_count}/${stats?.mastery_threshold || 2}`}
                  </span>
                </div>

                <p className="text-sm font-bold text-slate-900 leading-relaxed">
                  {language === 'ta' ? q.question_text_ta : q.question_text_en}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {options.map((opt) => {
                    const chosen = rState?.selected === opt.key;
                    const res = rState?.result;
                    let cls = 'border-slate-200 hover:border-indigo-300 bg-white text-slate-800';
                    if (res) {
                      if (opt.key === res.correct_option) {
                        cls = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                      } else if (chosen && !res.is_correct) {
                        cls = 'border-rose-400 bg-rose-50 text-rose-900';
                      }
                    }
                    return (
                      <button
                        key={opt.key}
                        disabled={rState?.submitting}
                        onClick={() => handleRetrySubmit(entry.id, opt.key)}
                        className={`text-left px-3.5 py-2.5 rounded-xl border text-xs transition ${cls}`}
                      >
                        <span className="font-black mr-2">{opt.key}.</span>
                        <span>{opt.text}</span>
                      </button>
                    );
                  })}
                </div>

                {rState?.result && (
                  <div
                    className={`p-3 rounded-xl text-xs border ${
                      rState.result.is_correct
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    <p className="font-bold">
                      {rState.result.is_correct
                        ? rState.result.is_resolved
                          ? 'Mastered & Resolved! Synced with Smart Revision.'
                          : `Correct! (${rState.result.consecutive_correct_count}/${rState.result.mastery_threshold} needed to resolve)`
                        : `Incorrect — Correct option is ${rState.result.correct_option}.`}
                    </p>
                    {(rState.result.explanation_en || rState.result.explanation_ta) && (
                      <p className="mt-1 text-slate-700">
                        {language === 'ta'
                          ? rState.result.explanation_ta || rState.result.explanation_en
                          : rState.result.explanation_en || rState.result.explanation_ta}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
