import React, { useState, useMemo } from 'react';
import {
  Target,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  ExternalLink,
  Search,
  BookOpen,
  Award,
  Clock,
} from 'lucide-react';

const stripTamilText = (text: string): string => {
  if (!/[\u0B80-\u0BFF]/.test(text)) return text;
  return text
    .replace(/\s*\((?:Tamil:\s*)?[\u0B80-\u0BFF\s/!.,\-–—]+\)/g, '')
    .replace(/\(\s*[\u0B80-\u0BFF\s/!.,]+\s*[—–\-:]\s*/g, '(')
    .replace(/[\u0B80-\u0BFF]+/g, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
};

export interface StructuredLessonTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface StructuredLessonBlock {
  id: string;
  title: string;
  definition?: string;
  tamil?: string;
  notes?: string[];
  tables?: StructuredLessonTable[];
}

export interface StructuredChapterData {
  chapter_code: string;
  chapter_number: number;
  slug: string;
  title_en: string;
  title_ta?: string;
  level: number;
  difficulty: string;
  estimated_minutes: number;
  summary?: string;
  official_links_json?: { label: string; url: string }[];
  learning_objectives_json?: string[];
  lessons_json?: StructuredLessonBlock[];
  common_errors_json?: { incorrect: string; correct: string; reason?: string }[];
  quick_revision_json?: { key: string; value: string }[];
  checklist_json?: string[];
  extra_resources_json?: {
    searchable_table?: {
      title: string;
      note?: string;
      headers: string[];
      rows: string[][];
    };
    assessment_rubric?: { score: string; performance: string; recommendation: string }[];
    pass_threshold_note?: string;
  };
  metadata_json?: Record<string, any>;
  question_count: number;
}

interface StructuredChapterViewProps {
  chapter: StructuredChapterData;
  onStartPractice: () => void;
  nextChapterLabel?: string;
  onNextChapter?: () => void;
}

export const StructuredChapterView: React.FC<StructuredChapterViewProps> = ({
  chapter,
  onStartPractice,
  nextChapterLabel,
  onNextChapter,
}) => {
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const [tableSearch, setTableSearch] = useState('');

  const searchableTable = chapter.extra_resources_json?.searchable_table;
  const filteredExtraRows = useMemo(() => {
    if (!searchableTable) return [];
    const q = tableSearch.trim().toLowerCase();
    if (!q) return searchableTable.rows;
    return searchableTable.rows.filter((row) =>
      row.some((cell) => cell.toLowerCase().includes(q))
    );
  }, [searchableTable, tableSearch]);

  return (
    <div className="space-y-6">
      {/* CHAPTER HEADER */}
      <div className="bg-white rounded-2xl border-2 border-indigo-200 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-lg bg-indigo-700 text-white text-xs font-extrabold uppercase tracking-wider">
              CHAPTER {String(chapter.chapter_number).padStart(2, '0')} • {chapter.chapter_code}
            </span>
            <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-950 border border-emerald-300 text-xs font-extrabold">
              {chapter.difficulty}
            </span>
            <span className="px-3 py-1 rounded-lg bg-amber-100 text-amber-950 border border-amber-300 text-xs font-extrabold">
              {chapter.question_count} Practice MCQs
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-900 text-xs font-extrabold">
              <Clock className="w-3.5 h-3.5" />
              {chapter.estimated_minutes} min
            </span>
          </div>
        </div>

        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
            {stripTamilText(chapter.title_en)}
          </h2>
          {chapter.summary && (
            <p className="text-sm sm:text-base font-bold text-slate-800 mt-1.5 leading-relaxed">
              {stripTamilText(chapter.summary)}
            </p>
          )}
        </div>

        {chapter.official_links_json && chapter.official_links_json.length > 0 && (
          <div className="flex flex-wrap gap-2.5">
            {chapter.official_links_json.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-indigo-50 border-2 border-slate-300 hover:border-indigo-400 text-indigo-900 text-xs font-extrabold transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{link.label}</span>
              </a>
            ))}
          </div>
        )}

        {chapter.learning_objectives_json && chapter.learning_objectives_json.length > 0 && (
          <div className="p-5 rounded-xl bg-indigo-50 border-2 border-indigo-200 space-y-3">
            <div className="flex items-center gap-2 text-indigo-900">
              <Target className="w-5 h-5" />
              <h3 className="text-sm font-extrabold uppercase tracking-wider">Learning Objectives</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {chapter.learning_objectives_json.map((obj, idx) => (
                <div key={idx} className="flex items-start gap-2 text-sm font-extrabold text-slate-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* LESSON BLOCKS */}
      {(chapter.lessons_json || []).map((lesson) => (
        <div
          key={lesson.id}
          className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-5"
        >
          <h3 className="text-xl sm:text-2xl font-extrabold text-indigo-950 border-b-2 border-slate-100 pb-3">
            {stripTamilText(lesson.title)}
          </h3>

          {lesson.definition && (
            <div className="p-5 rounded-xl bg-slate-900 text-white border-l-4 border-amber-400">
              <p className="text-base sm:text-lg font-extrabold leading-relaxed">
                {stripTamilText(lesson.definition)}
              </p>
            </div>
          )}

          {lesson.notes && lesson.notes.length > 0 && (
            <div className="space-y-2.5">
              {lesson.notes.map((note, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-sm sm:text-base font-bold text-slate-900 leading-relaxed"
                >
                  {stripTamilText(note)}
                </div>
              ))}
            </div>
          )}

          {lesson.tables &&
            lesson.tables.map((tbl, tIdx) => (
              <div key={tIdx} className="space-y-2 pt-1">
                <h4 className="text-sm sm:text-base font-extrabold text-indigo-950">{tbl.title}</h4>
                <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-indigo-900 text-white uppercase text-xs">
                        {tbl.headers.map((h) => (
                          <th key={h} className="py-3 px-3.5 font-extrabold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white font-extrabold">
                      {tbl.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-indigo-50/50">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`py-2.5 px-3.5 ${
                                cIdx === 0 ? 'text-indigo-950' : 'text-slate-900 font-bold'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
        </div>
      ))}

      {/* SEARCHABLE EXTRA RESOURCE TABLE (e.g. 100 Irregular Verbs) */}
      {searchableTable && (
        <div className="bg-white rounded-2xl border-2 border-amber-300 shadow-sm p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
                High-Value TNPSC Revision Resource
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-950 mt-0.5">
                {searchableTable.title}
              </h3>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                placeholder="Search verb (e.g. Write, Go)..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-slate-300 text-xs sm:text-sm font-extrabold text-slate-900 focus:border-indigo-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border-2 border-slate-300 max-h-[440px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="sticky top-0 z-10">
                <tr className="bg-slate-900 text-white text-xs uppercase">
                  {searchableTable.headers.map((h) => (
                    <th key={h} className="py-3 px-4 font-extrabold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-extrabold">
                {filteredExtraRows.map((row, idx) => (
                  <tr key={idx} className="bg-white hover:bg-amber-50/60">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`py-2.5 px-4 ${
                          cIdx === 0
                            ? 'text-slate-600'
                            : cIdx === 1
                            ? 'text-slate-950'
                            : cIdx === 2
                            ? 'text-indigo-800'
                            : 'text-emerald-800'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {searchableTable.note && (
            <p className="text-xs sm:text-sm font-bold text-slate-800 bg-amber-50 border border-amber-300 p-3 rounded-xl">
              <strong>Note:</strong> {searchableTable.note}
            </p>
          )}
        </div>
      )}

      {/* COMMON ERRORS & QUICK REVISION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {chapter.common_errors_json && chapter.common_errors_json.length > 0 && (
          <div className="bg-white rounded-2xl border-2 border-rose-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <h3 className="text-lg font-extrabold text-rose-950">Common Examination Errors</h3>
            </div>
            <div className="space-y-2.5">
              {chapter.common_errors_json.map((err, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-xs sm:text-sm font-extrabold space-y-1"
                >
                  <p className="text-rose-700">✗ {err.incorrect}</p>
                  <p className="text-emerald-800">✓ {err.correct}</p>
                  {err.reason && <p className="text-xs font-bold text-slate-700">Rule: {err.reason}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {chapter.quick_revision_json && chapter.quick_revision_json.length > 0 && (
          <div className="bg-white rounded-2xl border-2 border-indigo-200 shadow-sm p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-indigo-950">Quick Revision Summary</h3>
            <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-indigo-900 text-white uppercase text-xs">
                    <th className="py-2.5 px-3 font-extrabold">Concept</th>
                    <th className="py-2.5 px-3 font-extrabold">Key Rule / Recall</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-extrabold">
                  {chapter.quick_revision_json.map((row) => (
                    <tr key={row.key} className="bg-white">
                      <td className="py-2.5 px-3 text-indigo-900">{row.key}</td>
                      <td className="py-2.5 px-3 text-slate-900 font-bold">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* CHECKLIST & ASSESSMENT */}
      <div
        className={`grid grid-cols-1 ${
          chapter.extra_resources_json?.assessment_rubric ? 'lg:grid-cols-2' : ''
        } gap-6`}
      >
        {chapter.checklist_json && chapter.checklist_json.length > 0 && (
          <div className="bg-white rounded-2xl border-2 border-emerald-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-emerald-950 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-700" />
                Chapter Completion Checklist
              </h3>
              <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900">
                {Object.values(checkedItems).filter(Boolean).length} / {chapter.checklist_json.length}
              </span>
            </div>
            <div className="space-y-2">
              {chapter.checklist_json.map((item, idx) => (
                <label
                  key={idx}
                  className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-emerald-50"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(checkedItems[idx])}
                    onChange={() => setCheckedItems((p) => ({ ...p, [idx]: !p[idx] }))}
                    className="w-4 h-4 accent-emerald-600 mt-0.5 shrink-0"
                  />
                  <span
                    className={`text-xs sm:text-sm font-extrabold ${
                      checkedItems[idx] ? 'line-through text-slate-500' : 'text-slate-900'
                    }`}
                  >
                    {item}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}

        {chapter.extra_resources_json?.assessment_rubric && (
          <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 space-y-3">
            <h3 className="text-base font-extrabold text-slate-950 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-600" />
              Self-Assessment Benchmark
            </h3>
            <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-900 text-white uppercase">
                    <th className="py-2 px-3 font-extrabold">Score</th>
                    <th className="py-2 px-3 font-extrabold">Level</th>
                    <th className="py-2 px-3 font-extrabold">Recommendation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-extrabold">
                  {chapter.extra_resources_json.assessment_rubric.map((r) => (
                    <tr key={r.score} className="bg-white">
                      <td className="py-2 px-3 text-indigo-900">{r.score}</td>
                      <td className="py-2 px-3 text-slate-950">{r.performance}</td>
                      <td className="py-2 px-3 text-slate-700 font-bold">{r.recommendation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* CTA BAR */}
      <div className="bg-gradient-to-r from-indigo-700 to-violet-700 rounded-2xl p-6 text-white flex flex-wrap items-center justify-between gap-4 shadow-md">
        <div>
          <p className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">
            Chapter {String(chapter.chapter_number).padStart(2, '0')} Lessons Complete!
          </p>
          <h4 className="text-xl font-extrabold mt-0.5">
            Attempt the {chapter.question_count}-Question {chapter.title_en} Practice Test
          </h4>
          {chapter.extra_resources_json?.pass_threshold_note && (
            <p className="text-xs sm:text-sm font-bold text-indigo-100 mt-1">
              {chapter.extra_resources_json.pass_threshold_note}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={onStartPractice}
            className="px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2 shadow transition"
          >
            <span>Start {chapter.question_count} MCQs</span>
            <ChevronRight className="w-4 h-4" />
          </button>
          {nextChapterLabel && onNextChapter && (
            <button
              onClick={onNextChapter}
              className="px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-extrabold text-sm inline-flex items-center gap-2 transition"
            >
              <span>Next: {nextChapterLabel}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
