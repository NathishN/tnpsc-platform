import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Clock, CheckCircle2, AlertCircle, ArrowLeft, ArrowRight,
  RotateCcw, Flag, Award, Sparkles, RefreshCw, AlertTriangle,
  HelpCircle, ChevronLeft, ChevronRight, CheckCircle, XCircle,
  LayoutGrid, X
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { Question, ExamResult, StartAttemptData } from '../types';
import { LanguageToggle } from '../components/LanguageToggle';

type QuestionStatus = 'not_visited' | 'answered' | 'not_answered' | 'marked_for_review' | 'answered_and_marked';

interface ResponseState {
  selectedOption?: string;
  isMarkedForReview: boolean;
  status: QuestionStatus;
  timeSpentSeconds: number;
}

export const ExamEnginePage: React.FC = () => {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const { language, t } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [examData, setExamData] = useState<StartAttemptData | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, ResponseState>>({});
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(180 * 60);
  const [totalSecondsElapsed, setTotalSecondsElapsed] = useState<number>(0);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showMobilePalette, setShowMobilePalette] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [examResult, setExamResult] = useState<ExamResult | null>(null);

  // Initialize Exam Session
  useEffect(() => {
    const initExam = async () => {
      if (!testId) return;
      try {
        setLoading(true);
        const data = await api.startExam(testId);
        setExamData(data);

        // Compute remaining time accurately from server started_at on resume/reload
        const totalAllowedSec = data.duration_minutes * 60;
        let remainingSec = totalAllowedSec;
        if (data.started_at) {
          const startedIso = data.started_at.endsWith('Z') ? data.started_at : `${data.started_at}Z`;
          const elapsedSec = Math.max(0, Math.floor((Date.now() - new Date(startedIso).getTime()) / 1000));
          remainingSec = Math.max(0, totalAllowedSec - elapsedSec);
          setTotalSecondsElapsed(Math.min(elapsedSec, totalAllowedSec));
        }
        setTimeLeftSeconds(remainingSec);

        // Initialize responses map, restoring any server-saved answers for refresh recovery
        const savedMap = data.saved_responses || {};
        const initialResponses: Record<string, ResponseState> = {};
        data.questions.forEach((q, idx) => {
          const saved = savedMap[q.id];
          initialResponses[q.id] = {
            selectedOption: saved?.selected_option || undefined,
            isMarkedForReview: saved?.is_marked_for_review || false,
            status: (saved?.status as QuestionStatus) || (idx === 0 ? 'not_answered' : 'not_visited'),
            timeSpentSeconds: saved?.time_spent_seconds || 0,
          };
        });
        setResponses(initialResponses);
      } catch (err: any) {
        alert(err.message || 'Failed to start exam');
        navigate('/mock-tests');
      } finally {
        setLoading(false);
      }
    };

    initExam();
  }, [testId]);

  // Countdown Timer
  useEffect(() => {
    if (!examData || examResult) return;

    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinalSubmit(); // Auto-submit on time expiry!
          return 0;
        }
        return prev - 1;
      });

      setTotalSecondsElapsed((prev) => prev + 1);

      // Track time on active question
      if (examData.questions[currentIndex]) {
        const qId = examData.questions[currentIndex].id;
        setResponses((prev) => ({
          ...prev,
          [qId]: {
            ...prev[qId],
            timeSpentSeconds: (prev[qId]?.timeSpentSeconds || 0) + 1,
          },
        }));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [examData, currentIndex, examResult]);

  const currentQ = examData?.questions[currentIndex];
  const currentResp = currentQ ? responses[currentQ.id] : undefined;

  const handleSelectOption = (opt: string) => {
    if (!currentQ) return;
    const isMarked = currentResp?.isMarkedForReview || false;
    const newStatus: QuestionStatus = isMarked ? 'answered_and_marked' : 'answered';

    const updated = {
      ...currentResp,
      selectedOption: opt,
      isMarkedForReview: isMarked,
      status: newStatus,
      timeSpentSeconds: currentResp?.timeSpentSeconds || 0,
    };

    setResponses({
      ...responses,
      [currentQ.id]: updated,
    });

    // Auto-save to server
    api.saveResponse(examData!.attempt_id, {
      question_id: currentQ.id,
      selected_option: opt,
      is_marked_for_review: isMarked,
      status: newStatus,
      time_spent_seconds: updated.timeSpentSeconds,
    }).catch(console.error);
  };

  const handleClearResponse = () => {
    if (!currentQ) return;
    const isMarked = currentResp?.isMarkedForReview || false;
    const newStatus: QuestionStatus = isMarked ? 'marked_for_review' : 'not_answered';

    const updated = {
      ...currentResp,
      selectedOption: undefined,
      isMarkedForReview: isMarked,
      status: newStatus,
      timeSpentSeconds: currentResp?.timeSpentSeconds || 0,
    };

    setResponses({
      ...responses,
      [currentQ.id]: updated,
    });

    api.saveResponse(examData!.attempt_id, {
      question_id: currentQ.id,
      selected_option: undefined,
      is_marked_for_review: isMarked,
      status: newStatus,
      time_spent_seconds: updated.timeSpentSeconds,
    }).catch(console.error);
  };

  const handleMarkForReviewAndNext = () => {
    if (!currentQ) return;
    const hasAnswer = !!currentResp?.selectedOption;
    const newStatus: QuestionStatus = hasAnswer ? 'answered_and_marked' : 'marked_for_review';

    const updated = {
      ...currentResp,
      isMarkedForReview: true,
      status: newStatus,
      timeSpentSeconds: currentResp?.timeSpentSeconds || 0,
    };

    setResponses({
      ...responses,
      [currentQ.id]: updated,
    });

    api.saveResponse(examData!.attempt_id, {
      question_id: currentQ.id,
      selected_option: currentResp?.selectedOption,
      is_marked_for_review: true,
      status: newStatus,
      time_spent_seconds: updated.timeSpentSeconds,
    }).catch(console.error);

    goToNext();
  };

  const handleSaveAndNext = () => {
    if (!currentQ) return;
    goToNext();
  };

  const goToNext = () => {
    if (currentIndex < (examData?.questions.length || 0) - 1) {
      const nextIdx = currentIndex + 1;
      const nextQ = examData!.questions[nextIdx];
      // Mark as not_answered if it was not_visited
      if (responses[nextQ.id]?.status === 'not_visited') {
        setResponses((prev) => ({
          ...prev,
          [nextQ.id]: {
            ...prev[nextQ.id],
            status: 'not_answered',
          },
        }));
      }
      setCurrentIndex(nextIdx);
    }
  };

  const goToPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const jumpToQuestion = (idx: number) => {
    const targetQ = examData?.questions[idx];
    if (targetQ && responses[targetQ.id]?.status === 'not_visited') {
      setResponses((prev) => ({
        ...prev,
        [targetQ.id]: {
          ...prev[targetQ.id],
          status: 'not_answered',
        },
      }));
    }
    setCurrentIndex(idx);
  };

  const handleFinalSubmit = async () => {
    if (!examData) return;
    try {
      setSubmitting(true);
      setShowSubmitModal(false);

      const batchPayload = examData.questions.map((q) => {
        const r = responses[q.id];
        return {
          question_id: q.id,
          selected_option: r?.selectedOption,
          is_marked_for_review: r?.isMarkedForReview || false,
          status: r?.status || 'not_answered',
          time_spent_seconds: r?.timeSpentSeconds || 0,
        };
      });

      const result = await api.submitExam(examData.attempt_id, {
        time_spent_seconds: totalSecondsElapsed,
        responses: batchPayload,
      });

      setExamResult(result);
    } catch (err: any) {
      alert(err.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-10 h-10 text-secondary animate-spin" />
          <p className="text-sm font-semibold">Initializing CBT Exam Engine securely...</p>
        </div>
      </div>
    );
  }

  // 1. FINAL RESULT & DETAILED REPORT SCREEN
  if (examResult) {
    return (
      <div className="max-w-5xl mx-auto space-y-8 py-8 px-4 pb-20">
        {/* Result Header */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-premium text-center space-y-6">
          <div className="w-20 h-20 rounded-3xl bg-primary text-white flex items-center justify-center mx-auto shadow-md">
            <Award className="w-12 h-12 text-accent" />
          </div>

          <div>
            <span className="text-xs font-black uppercase text-secondary tracking-widest bg-secondary-light px-3 py-1 rounded-full">
              TNPSC Group 4 Evaluation Report
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-2">
              {examResult.test_title}
            </h1>
            <div className="flex flex-wrap items-center justify-center gap-3 mt-3">
              <span
                className={`text-xs sm:text-sm font-bold px-3.5 py-1.5 rounded-full ${
                  examResult.is_qualified
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-rose-100 text-rose-800 border border-rose-300'
                }`}
              >
                {examResult.is_qualified ? 'Overall Status: Qualified (தகுதி பெற்றுள்ளார்)' : 'Overall Status: Not Qualified (தேர்ச்சி பெறவில்லை)'}
              </span>

              {examResult.part_a_tamil_score !== undefined && (
                <span
                  className={`text-xs sm:text-sm font-bold px-3.5 py-1.5 rounded-full flex items-center gap-1.5 ${
                    examResult.part_a_tamil_qualified
                      ? 'bg-secondary-light text-secondary border border-secondary/30'
                      : 'bg-amber-100 text-amber-900 border border-amber-300'
                  }`}
                >
                  <span>Part A (Tamil Eligibility):</span>
                  <span>{examResult.part_a_tamil_score} Marks</span>
                  <span>•</span>
                  <span>{examResult.part_a_tamil_qualified ? 'PASS (>= 40%)' : 'FAIL (< 40%)'}</span>
                </span>
              )}
            </div>

            {examResult.evaluation_remarks && (
              <div className={`p-4 rounded-2xl text-xs text-left max-w-2xl mx-auto border ${
                examResult.part_a_tamil_qualified
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}>
                <div className="font-bold flex items-center gap-1.5 mb-1">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Official TNPSC Examination Evaluation Note:</span>
                </div>
                <p className="leading-relaxed">
                  {examResult.evaluation_remarks}
                </p>
              </div>
            )}
          </div>

          {/* 4 Core Score Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-primary text-white">
              <span className="text-xs text-slate-300 font-bold uppercase">Total Score</span>
              <div className="text-3xl font-black mt-1 text-accent">
                {examResult.score} <span className="text-sm font-normal text-slate-300">/ {examResult.total_marks}</span>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-900">
              <span className="text-xs font-bold uppercase">Correct Answers</span>
              <div className="text-3xl font-black mt-1">{examResult.correct_answers}</div>
            </div>
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100 text-rose-900">
              <span className="text-xs font-bold uppercase">Incorrect Answers</span>
              <div className="text-3xl font-black mt-1">{examResult.incorrect_answers}</div>
            </div>
            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100 text-blue-900">
              <span className="text-xs font-bold uppercase">Accuracy</span>
              <div className="text-3xl font-black mt-1">{examResult.accuracy_percentage}%</div>
            </div>
          </div>

          {/* Subject Breakdown Table */}
          {examResult.subject_breakdown && examResult.subject_breakdown.length > 0 && (
            <div className="pt-4 space-y-3 text-left">
              <h3 className="text-base font-bold text-slate-900">Subject-wise Score Breakdown</h3>
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-700 font-bold uppercase border-b border-slate-200">
                    <tr>
                      <th className="p-3">Subject</th>
                      <th className="p-3 text-center">Questions</th>
                      <th className="p-3 text-center text-emerald-600">Correct</th>
                      <th className="p-3 text-center text-rose-600">Wrong</th>
                      <th className="p-3 text-center">Accuracy</th>
                      <th className="p-3 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {examResult.subject_breakdown.map((sb, sIdx) => (
                      <tr key={sIdx} className="hover:bg-slate-50/50">
                        <td className="p-3 font-semibold text-slate-800">
                          {language === 'ta' ? sb.subject_title_ta : sb.subject_title_en}
                        </td>
                        <td className="p-3 text-center font-bold">{sb.total}</td>
                        <td className="p-3 text-center font-bold text-emerald-600">{sb.correct}</td>
                        <td className="p-3 text-center font-bold text-rose-600">{sb.incorrect}</td>
                        <td className="p-3 text-center font-bold">{sb.accuracy}%</td>
                        <td className="p-3 text-right font-black text-primary">{sb.score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4">
            <Link
              to="/dashboard"
              className="px-6 py-3 rounded-xl bg-primary text-white text-xs sm:text-sm font-bold shadow-md hover:bg-primary-hover transition text-center"
            >
              Back to Student Dashboard
            </Link>
            <Link
              to="/mock-tests"
              className="px-6 py-3 rounded-xl border border-slate-300 text-slate-700 text-xs sm:text-sm font-bold hover:bg-slate-50 transition text-center"
            >
              Explore More Mock Tests
            </Link>
          </div>
        </div>

        {/* Question by Question Comprehensive Review */}
        <div className="space-y-4">
          <h2 className="text-xl font-black text-slate-900">Question-by-Question Detailed Review</h2>
          {examResult.questions_review?.map((rev, idx) => {
            const q = rev.question;
            const isCorrect = rev.is_correct;
            return (
              <div
                key={q.id}
                className={`bg-white rounded-2xl p-6 border shadow-subtle space-y-4 ${
                  isCorrect ? 'border-emerald-200' : 'border-rose-200'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-500">
                    Question {idx + 1} • {q.subject_name_ta || q.subject_name_en || 'General'}
                  </span>
                  <span
                    className={`font-bold px-2 py-0.5 rounded flex items-center gap-1 ${
                      isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {isCorrect ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {isCorrect ? 'Correct (1.5 Marks)' : 'Incorrect (0 Marks)'}
                  </span>
                </div>

                <p className="text-sm font-bold text-slate-900 leading-snug">
                  {language === 'ta' ? q.question_text_ta : q.question_text_en}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {['A', 'B', 'C', 'D', 'E'].map((opt) => {
                    let optTextTa = '';
                    let optTextEn = '';
                    if (opt === 'E') {
                      optTextTa = q.option_e_ta || 'விடை தெரியவில்லை';
                      optTextEn = q.option_e_en || 'Answer not known';
                    } else {
                      optTextTa = (q as any)[`option_${opt.toLowerCase()}_ta`];
                      optTextEn = (q as any)[`option_${opt.toLowerCase()}_en`];
                    }
                    const isUserChoice = rev.selected_option === opt;
                    const isRightAnswer = rev.correct_option === opt;

                    let style = 'border-slate-200 bg-slate-50 text-slate-700';
                    if (isRightAnswer) {
                      style = 'border-2 border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                    } else if (isUserChoice && !isRightAnswer) {
                      style = 'border-2 border-rose-500 bg-rose-50 text-rose-900 line-through';
                    }

                    return (
                      <div key={opt} className={`p-3 rounded-xl border flex items-center gap-2 ${style}`}>
                        <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center font-bold">
                          {opt}
                        </span>
                        <span>{language === 'ta' ? optTextTa : optTextEn}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-1">
                  <span className="font-bold text-secondary">Explanation & Verified Reference:</span>
                  <p className="text-slate-700 leading-relaxed font-tamil">
                    {language === 'ta' ? q.explanation_ta : q.explanation_en}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 2. ACTIVE CBT EXAM ENGINE
  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) {
      return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Status counts for palette legend
  const statusCounts = {
    answered: Object.values(responses).filter((r) => r.status === 'answered').length,
    not_answered: Object.values(responses).filter((r) => r.status === 'not_answered').length,
    marked_for_review: Object.values(responses).filter((r) => r.status === 'marked_for_review').length,
    answered_and_marked: Object.values(responses).filter((r) => r.status === 'answered_and_marked').length,
    not_visited: Object.values(responses).filter((r) => r.status === 'not_visited').length,
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans select-none">
      {/* Top CBT Bar */}
      <header className="bg-primary text-white min-h-14 sm:h-16 px-3 sm:px-6 lg:px-8 py-2 sm:py-0 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 shadow-md sticky top-0 z-40">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="bg-secondary text-white text-[10px] sm:text-xs font-black px-2 py-0.5 sm:px-2.5 sm:py-1 rounded shrink-0">
            CBT
          </span>
          <span className="font-bold text-xs sm:text-sm truncate">
            {examData?.title}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 w-full sm:w-auto justify-between sm:justify-end">
          {/* Mobile Palette Quick Drawer Trigger */}
          <button
            type="button"
            onClick={() => setShowMobilePalette(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-[11px] font-bold"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-accent" />
            <span>Q {currentIndex + 1}/{examData?.questions.length}</span>
          </button>

          {/* Real-time Medium Switcher */}
          <LanguageToggle variant="navbar" className="bg-slate-900 border-slate-700 text-white" />

          {/* Synchronized Countdown Timer */}
          <div className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-accent font-mono font-black text-xs sm:text-base">
            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-accent animate-pulse shrink-0" />
            <span>{formatTime(timeLeftSeconds)}</span>
          </div>

          <button
            onClick={() => setShowSubmitModal(true)}
            className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-secondary hover:bg-secondary-hover text-white text-[11px] sm:text-xs font-bold shadow transition whitespace-nowrap"
          >
            {t('submitExam')}
          </button>
        </div>
      </header>

      {/* Main Examination Working Area */}
      <div className="flex-1 w-full p-3 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        {/* Left Column: Active Question Workspace (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-subtle p-4 sm:p-8 flex flex-col justify-between space-y-5 sm:space-y-6">
          <div className="space-y-5 sm:space-y-6">
            {/* Question Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 sm:pb-4 border-b border-slate-100">
              <span className="text-xs font-black uppercase text-secondary bg-secondary-light px-3 py-1 rounded-full">
                Question {currentIndex + 1} of {examData?.questions.length}
              </span>
              <div className="flex items-center gap-2 text-[11px] sm:text-xs text-slate-500 font-bold">
                <span>Marks: +1.5</span>
                <span>•</span>
                <span>Negative: 0.0</span>
              </div>
            </div>

            {/* Question Text */}
            <div className="space-y-3">
              <p className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                {language === 'ta' ? currentQ?.question_text_ta : (currentQ?.question_text_en || currentQ?.question_text_ta)}
              </p>
              {language === 'ta' && currentQ?.question_text_en && (
                <p className="text-xs text-slate-400 italic">
                  EN: {currentQ.question_text_en}
                </p>
              )}
              {language === 'en' && currentQ?.question_text_ta && (
                <p className="text-xs text-slate-400 italic font-tamil">
                  தமிழ்: {currentQ.question_text_ta}
                </p>
              )}
            </div>

            {/* Answer Options (Including Official Option E) */}
            <div className="space-y-3 pt-2">
              {['A', 'B', 'C', 'D', 'E'].map((opt) => {
                let optText = '';
                if (opt === 'E') {
                  optText = language === 'ta'
                    ? (currentQ?.option_e_ta || 'விடை தெரியவில்லை (Option E: Answer not known)')
                    : (currentQ?.option_e_en || 'Answer not known (Option E: விடை தெரியவில்லை)');
                } else {
                  const optTextTa = (currentQ as any)[`option_${opt.toLowerCase()}_ta`];
                  const optTextEn = (currentQ as any)[`option_${opt.toLowerCase()}_en`];
                  optText = language === 'ta' ? (optTextTa || optTextEn) : (optTextEn || optTextTa);
                }
                const isSelected = currentResp?.selectedOption === opt;

                return (
                  <button
                    key={opt}
                    onClick={() => handleSelectOption(opt)}
                    className={`w-full p-4 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                      isSelected
                        ? opt === 'E'
                          ? 'border-2 border-amber-500 bg-amber-50 text-amber-950 font-bold shadow-xs'
                          : 'border-2 border-secondary bg-secondary-light text-secondary font-bold shadow-xs'
                        : opt === 'E'
                        ? 'border-dashed border-amber-300 hover:bg-amber-50/50 text-slate-700'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-full border flex items-center justify-center font-bold text-xs shrink-0 ${
                        isSelected
                          ? opt === 'E'
                            ? 'bg-amber-500 text-white border-amber-500'
                            : 'bg-secondary text-white border-secondary'
                          : opt === 'E'
                          ? 'border-amber-400 text-amber-700 bg-amber-50'
                          : 'border-slate-300'
                      }`}
                    >
                      {opt}
                    </span>
                    <span className="text-sm">
                      {optText}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Question Controls */}
          <div className="pt-5 sm:pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="grid grid-cols-2 sm:flex items-center gap-2">
              <button
                onClick={handleMarkForReviewAndNext}
                className="px-3 sm:px-3.5 py-2.5 sm:py-2 rounded-xl bg-purple-50 text-purple-700 hover:bg-purple-100 text-xs font-bold transition border border-purple-200 text-center"
              >
                {t('markForReview')} & Next
              </button>
              <button
                onClick={handleClearResponse}
                className="px-3 sm:px-3.5 py-2.5 sm:py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold transition text-center"
              >
                {t('clearResponse')}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-2">
              <button
                onClick={goToPrev}
                disabled={currentIndex === 0}
                className="px-4 py-2.5 sm:py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 text-center"
              >
                {t('previous')}
              </button>
              <button
                onClick={handleSaveAndNext}
                className="px-4 sm:px-5 py-2.5 sm:py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow transition flex items-center justify-center gap-1.5"
              >
                <span>{currentIndex === (examData?.questions.length || 0) - 1 ? 'Last Question' : t('saveAndNext')}</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Question Palette & Official Status Legend (4 cols, desktop inline; mobile via slide-over sheet) */}
        <div
          className={`${
            showMobilePalette
              ? 'fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end lg:static lg:bg-transparent lg:backdrop-blur-none'
              : 'hidden lg:flex'
          } lg:col-span-4`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowMobilePalette(false);
          }}
        >
        <div className="w-full max-h-[82dvh] lg:max-h-none overflow-y-auto bg-white rounded-t-3xl lg:rounded-3xl border border-slate-200/80 shadow-subtle p-5 sm:p-6 space-y-5 flex flex-col justify-between pb-safe lg:pb-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                {t('questionPalette')}
              </h3>
              <button
                type="button"
                onClick={() => setShowMobilePalette(false)}
                className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close question palette"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Official 5 Statuses Legend */}
            <div className="grid grid-cols-2 gap-2 text-[11px] p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-emerald-500 text-white font-bold flex items-center justify-center text-[10px]">
                  {statusCounts.answered}
                </span>
                <span className="text-slate-700 font-medium">{t('answered')}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-rose-500 text-white font-bold flex items-center justify-center text-[10px]">
                  {statusCounts.not_answered}
                </span>
                <span className="text-slate-700 font-medium">{t('notAnswered')}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-purple-500 text-white font-bold flex items-center justify-center text-[10px]">
                  {statusCounts.marked_for_review}
                </span>
                <span className="text-slate-700 font-medium">{t('markedForReview')}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-indigo-600 text-white font-bold flex items-center justify-center text-[10px]">
                  {statusCounts.answered_and_marked}
                </span>
                <span className="text-slate-700 font-medium">Ans & Marked</span>
              </div>
              <div className="flex items-center gap-2 col-span-2 pt-1 border-t border-slate-200/60">
                <span className="w-5 h-5 rounded-md bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-[10px]">
                  {statusCounts.not_visited}
                </span>
                <span className="text-slate-700 font-medium">{t('notVisited')}</span>
              </div>
            </div>

            {/* Palette Grid Buttons */}
            <div className="max-h-64 overflow-y-auto p-1 grid grid-cols-5 gap-2 custom-scrollbar">
              {examData?.questions.map((q, idx) => {
                const r = responses[q.id];
                const status = r?.status || 'not_visited';
                const isCurrent = idx === currentIndex;

                let colorStyle = 'bg-slate-100 text-slate-700 hover:bg-slate-200';
                if (status === 'answered') {
                  colorStyle = 'bg-emerald-500 text-white font-bold';
                } else if (status === 'not_answered') {
                  colorStyle = 'bg-rose-500 text-white font-bold';
                } else if (status === 'marked_for_review') {
                  colorStyle = 'bg-purple-500 text-white font-bold';
                } else if (status === 'answered_and_marked') {
                  colorStyle = 'bg-indigo-600 text-white font-bold';
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => {
                      jumpToQuestion(idx);
                      setShowMobilePalette(false);
                    }}
                    className={`h-9 rounded-xl text-xs font-bold transition flex items-center justify-center relative ${colorStyle} ${
                      isCurrent ? 'ring-2 ring-primary ring-offset-2 scale-105' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => {
              setShowMobilePalette(false);
              setShowSubmitModal(true);
            }}
            className="w-full py-3 rounded-xl bg-secondary hover:bg-secondary-hover text-white text-xs font-bold shadow-md transition"
          >
            {t('submitExam')}
          </button>
        </div>
        </div>
      </div>

      {/* CONFIRMATION SUBMISSION MODAL */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-6 shadow-2xl border border-slate-100 animate-in zoom-in-95">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black text-slate-900">Confirm Exam Submission?</h3>
              <p className="text-xs text-slate-500">
                Are you sure you want to conclude this session? Answers will be evaluated server-side.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <div>
                <span className="text-slate-500">Answered:</span>
                <span className="font-bold text-slate-900 block text-sm mt-0.5">
                  {statusCounts.answered + statusCounts.answered_and_marked} Qs
                </span>
              </div>
              <div>
                <span className="text-slate-500">Unanswered:</span>
                <span className="font-bold text-rose-600 block text-sm mt-0.5">
                  {statusCounts.not_answered + statusCounts.not_visited} Qs
                </span>
              </div>
              <div className="col-span-2 pt-2 border-t border-slate-200">
                <span className="text-slate-500">Time Remaining:</span>
                <span className="font-bold text-primary block text-sm font-mono mt-0.5">
                  {formatTime(timeLeftSeconds)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 py-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
              >
                Resume Exam
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleFinalSubmit}
                className="flex-1 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold shadow-md transition"
              >
                {submitting ? 'Submitting...' : 'Yes, Submit Now'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
