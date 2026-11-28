import React, { useState } from 'react';
import {
  Target,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  ExternalLink,
  BookOpen,
  Award,
  Clock,
  Sparkles,
} from 'lucide-react';
import { StructuredChapterData } from './StructuredChapterView';

interface TamilChapterViewProps {
  chapter: StructuredChapterData;
  onStartPractice?: () => void;
  nextChapterLabel?: string;
  onNextChapter?: () => void;
}

export const TamilChapterView: React.FC<TamilChapterViewProps> = ({
  chapter,
  onStartPractice,
  nextChapterLabel,
  onNextChapter,
}) => {
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const hasRubric = Boolean(chapter.extra_resources_json?.assessment_rubric?.length);

  return (
    <div className="space-y-6">
      {/* CHAPTER HEADER */}
      <div className="bg-white rounded-2xl border-2 border-emerald-200 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded-lg bg-emerald-700 text-white text-xs font-extrabold uppercase tracking-wider">
            பாடம் {String(chapter.chapter_number).padStart(2, '0')} • {chapter.chapter_code}
          </span>
          <span className="px-3 py-1 rounded-lg bg-teal-50 text-teal-950 border border-teal-300 text-xs font-extrabold">
            {chapter.difficulty}
          </span>
          {chapter.question_count > 0 && (
            <span className="px-3 py-1 rounded-lg bg-amber-100 text-amber-950 border border-amber-300 text-xs font-extrabold">
              {chapter.question_count} பயிற்சி வினாக்கள் (MCQs)
            </span>
          )}
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-900 text-xs font-extrabold">
            <Clock className="w-3.5 h-3.5" />
            {chapter.estimated_minutes} நிமிடம்
          </span>
        </div>

        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 leading-snug">
            {chapter.title_ta || chapter.title_en}
          </h2>
          {chapter.summary && (
            <p className="text-sm sm:text-base font-bold text-slate-700 mt-2 leading-relaxed">
              {chapter.summary}
            </p>
          )}
        </div>

        {chapter.official_links_json && chapter.official_links_json.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {chapter.official_links_json.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-emerald-50 border-2 border-slate-200 hover:border-emerald-400 text-emerald-900 text-xs font-extrabold transition"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span>{link.label}</span>
              </a>
            ))}
          </div>
        )}

        {chapter.learning_objectives_json && chapter.learning_objectives_json.length > 0 && (
          <div className="p-5 rounded-xl bg-emerald-50/70 border-2 border-emerald-200 space-y-3">
            <div className="flex items-center gap-2 text-emerald-950">
              <Target className="w-5 h-5 text-emerald-700" />
              <h3 className="text-sm font-extrabold uppercase tracking-wider">
                பாடத்தின் கற்றல் நோக்கங்கள்
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {chapter.learning_objectives_json.map((obj, idx) => (
                <div key={idx} className="flex items-start gap-2 text-sm font-bold text-slate-900 leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-1" />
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
          <h3 className="text-xl sm:text-2xl font-extrabold text-teal-950 border-b-2 border-slate-100 pb-3">
            {lesson.title}
          </h3>

          {lesson.definition && (
            <div className="p-5 rounded-xl bg-slate-900 text-white border-l-4 border-amber-400">
              <p className="text-xs font-extrabold text-amber-300 uppercase tracking-wider mb-1.5">
                முக்கிய வரையறை &amp; விளக்கம்
              </p>
              <p className="text-base sm:text-lg font-extrabold leading-relaxed">
                {lesson.definition}
              </p>
            </div>
          )}

          {lesson.notes && lesson.notes.length > 0 && (
            <div className="space-y-2.5">
              {lesson.notes.map((note, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-sm sm:text-base font-bold text-slate-900 leading-relaxed"
                >
                  <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-1" />
                  <span>{note}</span>
                </div>
              ))}
            </div>
          )}

          {lesson.tables &&
            lesson.tables.map((tbl, tIdx) => (
              <div key={tIdx} className="space-y-2.5 pt-1">
                <h4 className="text-sm sm:text-base font-extrabold text-teal-950">{tbl.title}</h4>
                <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-teal-900 text-white">
                        {tbl.headers.map((h) => (
                          <th key={h} className="py-3 px-4 font-extrabold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {tbl.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-emerald-50/50 transition-colors">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`py-2.5 px-4 leading-relaxed ${
                                cIdx === 0 ? 'font-extrabold text-teal-950' : 'font-bold text-slate-900'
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

      {/* COMMON ERRORS & QUICK REVISION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {chapter.common_errors_json && chapter.common_errors_json.length > 0 && (
          <div className="bg-white rounded-2xl border-2 border-rose-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <h3 className="text-lg font-extrabold text-rose-950">மாணவர்கள் அடிக்கடி செய்யும் தவறுகள்</h3>
            </div>
            <div className="space-y-3">
              {chapter.common_errors_json.map((err, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-xs sm:text-sm space-y-1.5"
                >
                  <p className="text-rose-700 font-extrabold">✗ தவறு: {err.incorrect}</p>
                  <p className="text-emerald-800 font-extrabold">✓ சரி: {err.correct}</p>
                  {err.reason && <p className="text-xs font-bold text-slate-700">விதி: {err.reason}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {chapter.quick_revision_json && chapter.quick_revision_json.length > 0 && (
          <div className="bg-white rounded-2xl border-2 border-teal-200 shadow-sm p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-teal-950">விரைவான திருப்புதல் (Quick Revision)</h3>
            <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-teal-900 text-white">
                    <th className="py-2.5 px-3.5 font-extrabold">பகுதி</th>
                    <th className="py-2.5 px-3.5 font-extrabold">முக்கியக் குறிப்பு</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {chapter.quick_revision_json.map((row) => (
                    <tr key={row.key} className="bg-white">
                      <td className="py-2.5 px-3.5 font-extrabold text-teal-900">{row.key}</td>
                      <td className="py-2.5 px-3.5 font-bold text-slate-900">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* CHECKLIST & ASSESSMENT */}
      <div className={`grid grid-cols-1 ${hasRubric ? 'lg:grid-cols-2' : ''} gap-6`}>
        {chapter.checklist_json && chapter.checklist_json.length > 0 && (
          <div className="bg-white rounded-2xl border-2 border-emerald-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-extrabold text-emerald-950 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-700" />
                பாட நிறைவு சரிபார்ப்புப் பட்டியல்
              </h3>
              <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900">
                {Object.values(checkedItems).filter(Boolean).length} / {chapter.checklist_json.length}
              </span>
            </div>
            <div className="space-y-2">
              {chapter.checklist_json.map((item, idx) => (
                <label
                  key={idx}
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-emerald-50 transition"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(checkedItems[idx])}
                    onChange={() => setCheckedItems((p) => ({ ...p, [idx]: !p[idx] }))}
                    className="w-4 h-4 accent-emerald-600 mt-0.5 shrink-0"
                  />
                  <span
                    className={`text-xs sm:text-sm font-bold leading-relaxed ${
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

        {hasRubric && chapter.extra_resources_json?.assessment_rubric && (
          <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 space-y-3">
            <h3 className="text-base sm:text-lg font-extrabold text-slate-950 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-600" />
              மாணவர் செயல்திறன் மதிப்பீட்டு அளவுகோல்
            </h3>
            <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="py-2.5 px-3 font-extrabold">மதிப்பெண்</th>
                    <th className="py-2.5 px-3 font-extrabold">மதிப்பீடு</th>
                    <th className="py-2.5 px-3 font-extrabold">அடுத்த நடவடிக்கை</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {chapter.extra_resources_json.assessment_rubric.map((r) => (
                    <tr key={r.score} className="bg-white">
                      <td className="py-2.5 px-3 font-extrabold text-teal-900">{r.score}</td>
                      <td className="py-2.5 px-3 font-extrabold text-slate-950">{r.performance}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-700">{r.recommendation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* CTA BAR */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-700 rounded-2xl p-6 text-white flex flex-wrap items-center justify-between gap-4 shadow-md">
        <div>
          <p className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">
            பாடம் {String(chapter.chapter_number).padStart(2, '0')} கற்றல் நிறைவடைந்தது!
          </p>
          <h4 className="text-xl font-extrabold mt-0.5">
            {chapter.question_count > 0
              ? `${chapter.question_count} பயிற்சி வினாக்களை முயற்சி செய்து பாருங்கள்`
              : 'அடுத்த பாடத்திற்குத் தொடரவும்'}
          </h4>
          {chapter.extra_resources_json?.pass_threshold_note && (
            <p className="text-xs sm:text-sm font-bold text-emerald-100 mt-1">
              {chapter.extra_resources_json.pass_threshold_note}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2.5">
          {chapter.question_count > 0 && onStartPractice && (
            <button
              onClick={onStartPractice}
              className="px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2 shadow transition"
            >
              <span>{chapter.question_count} MCQs பயிற்சி தொடங்கு</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
          {nextChapterLabel && onNextChapter && (
            <button
              onClick={onNextChapter}
              className="px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-extrabold text-sm inline-flex items-center gap-2 transition"
            >
              <span>அடுத்து: {nextChapterLabel}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
