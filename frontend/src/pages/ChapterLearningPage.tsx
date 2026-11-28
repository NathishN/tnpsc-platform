import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  BookOpen, CheckCircle2, Clock, ArrowLeft, PlayCircle, RotateCcw, Award, RefreshCw
} from 'lucide-react';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

export const ChapterLearningPage: React.FC = () => {
  const { chapterId } = useParams<{ chapterId: string }>();
  const { language } = useLanguage();

  const [bundle, setBundle] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [secondsStudied, setSecondsStudied] = useState(0);
  const [testAnswers, setTestAnswers] = useState<Record<string, string>>({});
  const [testResult, setTestResult] = useState<any>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const loadChapter = async () => {
    if (!chapterId) return;
    setLoading(true);
    setError(null);
    try {
      await api.startLMSChapter(chapterId);
      const data = await api.getLMSChapter(chapterId);
      setBundle(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load chapter');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChapter();
  }, [chapterId]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsStudied((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleLogLessonRead = async () => {
    if (!chapterId) return;
    setActionMsg(null);
    try {
      const res = await api.updateLMSChapterProgress(chapterId, {
        time_spent_seconds: Math.max(60, secondsStudied),
        lessons_completed_delta: 1,
      });
      setActionMsg(
        res.eligible_for_completion
          ? 'Lesson progress saved! You now meet the criteria to mark this chapter complete.'
          : 'Lesson progress saved.'
      );
      const data = await api.getLMSChapter(chapterId);
      setBundle(data);
    } catch (err: any) {
      setActionMsg(err.message || 'Failed to update progress');
    }
  };

  const handleCompleteChapter = async () => {
    if (!chapterId) return;
    setActionMsg(null);
    try {
      await api.completeLMSChapter(chapterId);
      setActionMsg('Chapter completed and scheduled for SM-2 Spaced Revision!');
      const data = await api.getLMSChapter(chapterId);
      setBundle(data);
    } catch (err: any) {
      setActionMsg(err.message || 'Complete at least one lesson or pass the chapter test first.');
    }
  };

  const handleSubmitChapterTest = async () => {
    if (!chapterId || !bundle?.practice_questions?.length) return;
    const answers = bundle.practice_questions
      .filter((q: any) => testAnswers[q.id])
      .map((q: any) => ({ question_id: q.id, selected_option: testAnswers[q.id] }));

    if (answers.length === 0) {
      setActionMsg('Select at least one answer to submit the chapter test.');
      return;
    }

    try {
      const res = await api.submitLMSChapterTest(chapterId, answers, Math.max(30, secondsStudied));
      setTestResult(res);
      const data = await api.getLMSChapter(chapterId);
      setBundle(data);
    } catch (err: any) {
      setActionMsg(err.message || 'Failed to submit chapter test');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <RefreshCw className="w-7 h-7 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (error || !bundle) {
    return (
      <div className="max-w-3xl mx-auto p-6 bg-white rounded-2xl border border-slate-200 text-center space-y-3">
        <p className="text-sm font-bold text-rose-600">{error || 'Chapter not found'}</p>
        <Link to="/syllabus" className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Syllabus
        </Link>
      </div>
    );
  }

  const ch = bundle.chapter;
  const prog = bundle.progress;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/syllabus" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900">
            <ArrowLeft className="w-4 h-4" /> Back to Syllabus
          </Link>
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Session: {secondsStudied}s
            </span>
            <span
              className={`px-2.5 py-1 rounded-full ${
                prog.is_completed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}
            >
              {prog.is_completed ? 'Completed (100%)' : `${prog.progress_percentage}% (${prog.status})`}
            </span>
          </div>
        </div>

        <div>
          <p className="text-xs font-bold text-indigo-600 uppercase">
            {language === 'ta' ? ch.subject_title_ta : ch.subject_title_en}
          </p>
          <h1 className="text-2xl font-black text-slate-900 mt-1">
            {language === 'ta' ? ch.title_ta : ch.title_en}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {language === 'ta' ? ch.description_ta || ch.description_en : ch.description_en}
          </p>
        </div>

        {actionMsg && (
          <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-semibold">
            {actionMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={handleLogLessonRead}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition"
          >
            Record Lesson Study Progress
          </button>
          {!prog.is_completed && (
            <button
              onClick={handleCompleteChapter}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" /> Complete Chapter & Schedule Revision
            </button>
          )}
          <Link
            to="/revision"
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{bundle.revision_status.scheduled ? 'Scheduled in Revision' : 'Revision Engine'}</span>
          </Link>
        </div>
      </div>

      {/* Topics & Study Notes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
          <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-600" />
            <span>Topics & Important Facts</span>
          </h2>
          {bundle.topics.length > 0 && (
            <ul className="space-y-2 text-xs text-slate-700">
              {bundle.topics.map((t: any) => (
                <li key={t.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 font-semibold">
                  {language === 'ta' ? t.title_ta : t.title_en}
                </li>
              ))}
            </ul>
          )}
          {ch.important_points?.length > 0 && (
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600">
              {ch.important_points.map((pt: string, i: number) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
          )}
          {ch.samacheer_book_ref && (
            <p className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg">
              Reference: {ch.samacheer_book_ref}
            </p>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3">
          <h2 className="text-sm font-black text-slate-900">Study Materials</h2>
          {bundle.materials.length === 0 && !bundle.cms_content ? (
            <p className="text-xs text-slate-500">
              No attached lesson notes yet. Browse{' '}
              <Link to="/materials" className="text-indigo-600 font-bold underline">Study Materials</Link>.
            </p>
          ) : (
            <div className="space-y-3 text-xs text-slate-700">
              {bundle.cms_content?.beginner_explanation_en && (
                <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-100">
                  <p className="font-bold text-indigo-900 mb-1">Beginner Explanation</p>
                  <p>{language === 'ta' ? bundle.cms_content.beginner_explanation_ta || bundle.cms_content.beginner_explanation_en : bundle.cms_content.beginner_explanation_en}</p>
                </div>
              )}
              {bundle.materials.map((m: any) => (
                <div key={m.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <p className="font-bold text-slate-900">{language === 'ta' ? m.title_ta : m.title_en}</p>
                  <p className="text-slate-600 whitespace-pre-line">
                    {(language === 'ta' ? m.content_text_ta || m.content_text_en : m.content_text_en) || ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Chapter Test */}
      {bundle.practice_questions.length > 0 && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <PlayCircle className="w-5 h-5 text-rose-500" />
              <span>Chapter Test ({bundle.practice_questions.length} Verified Questions)</span>
            </h2>
            {prog.chapter_test_score !== null && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                Best Score: {prog.chapter_test_score}%
              </span>
            )}
          </div>

          <div className="space-y-4">
            {bundle.practice_questions.slice(0, 5).map((q: any, idx: number) => (
              <div key={q.id} className="p-4 rounded-xl border border-slate-200 space-y-2">
                <p className="text-xs font-bold text-slate-900">
                  {idx + 1}. {language === 'ta' ? q.question_text_ta : q.question_text_en}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(['A', 'B', 'C', 'D'] as const).map((k) => {
                    const txt = q[`option_${k.toLowerCase()}_${language === 'ta' ? 'ta' : 'en'}`];
                    const active = testAnswers[q.id] === k;
                    return (
                      <button
                        key={k}
                        onClick={() => setTestAnswers({ ...testAnswers, [q.id]: k })}
                        className={`text-left px-3 py-2 rounded-lg border text-xs ${
                          active ? 'border-indigo-600 bg-indigo-50 font-bold text-indigo-900' : 'border-slate-200 text-slate-700'
                        }`}
                      >
                        {k}. {txt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={handleSubmitChapterTest}
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition flex items-center gap-2"
          >
            <Award className="w-4 h-4 text-amber-400" /> Submit Chapter Test
          </button>

          {testResult && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-semibold">
              Score: {testResult.correct_answers}/{testResult.total_questions} ({testResult.score_percentage}%) —{' '}
              {testResult.passed ? 'Passed! Chapter marked complete & scheduled for revision.' : 'Below 60% pass mark — mistakes added to Wrong Answer Notebook.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
