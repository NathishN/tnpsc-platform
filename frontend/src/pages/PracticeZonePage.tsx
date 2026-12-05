import React, { useState, useEffect } from 'react';
import {
  Target, Sparkles, CheckCircle2, XCircle, RotateCcw,
  HelpCircle, Bookmark, BookmarkCheck, ArrowRight, Clock,
  RefreshCw, Flag, Award
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { Question, Subject } from '../types';
import { LanguageToggle } from '../components/LanguageToggle';

export const PracticeZonePage: React.FC = () => {
  const { language, t } = useLanguage();

  // Configuration State
  const [mode, setMode] = useState<string>('quick_quiz');
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [difficulty, setDifficulty] = useState<string>('all');
  const [limit, setLimit] = useState<number>(10);

  // Active Session State
  const [inSession, setInSession] = useState<boolean>(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [secondsSpent, setSecondsSpent] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  // Finished Results State
  const [sessionFinished, setSessionFinished] = useState<boolean>(false);
  const [resultData, setResultData] = useState<any>(null);

  useEffect(() => {
    const loadSubjects = async () => {
      try {
        const subs = await api.getSyllabus();
        setSubjects(subs);
      } catch (e) {
        console.error(e);
      }
    };
    loadSubjects();
  }, []);

  // Timer while session active
  useEffect(() => {
    let timer: any;
    if (inSession && !sessionFinished) {
      timer = setInterval(() => {
        setSecondsSpent((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [inSession, sessionFinished]);

  const startSession = async (customMode?: string) => {
    const activeMode = customMode || mode;
    try {
      setLoading(true);
      const qList = await api.startPracticeSession({
        mode: activeMode,
        subject_id: selectedSubject || undefined,
        difficulty: difficulty !== 'all' ? difficulty : undefined,
        limit: activeMode === 'subject_practice' ? 25 : limit,
      });

      if (qList.length === 0) {
        alert('No questions found for the selected filter. Try another mode or reset filter.');
        return;
      }

      setQuestions(qList);
      setCurrentIndex(0);
      setSelectedAnswers({});
      setShowAnswer(false);
      setSecondsSpent(0);
      setSessionFinished(false);
      setResultData(null);
      setInSession(true);
    } catch (err: any) {
      alert(err.message || 'Failed to start session');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (optionKey: string) => {
    if (showAnswer) return; // locked once checked
    const currQ = questions[currentIndex];
    setSelectedAnswers({
      ...selectedAnswers,
      [currQ.id]: optionKey,
    });
    setShowAnswer(true);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setShowAnswer(!!selectedAnswers[questions[currentIndex + 1]?.id]);
    } else {
      finishPracticeSession();
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setShowAnswer(true);
    }
  };

  const finishPracticeSession = async () => {
    try {
      setLoading(true);
      const submission = {
        test_type: mode,
        answers: questions.map((q) => ({
          question_id: q.id,
          selected_option: selectedAnswers[q.id] || '',
          time_spent_seconds: Math.floor(secondsSpent / questions.length) || 10,
        })),
      };

      const res = await api.submitPractice(submission);
      setResultData(res);
      setSessionFinished(true);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBookmark = async (qId: string) => {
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
    const reason = prompt('Please specify the issue with this question:');
    if (reason) {
      await api.reportQuestion(qId, reason);
      alert('Question reported for admin verification. Thank you!');
    }
  };

  // 1. PRACTICE RESULT SCREEN
  if (sessionFinished && resultData) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 pb-12">
        <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-premium text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-secondary text-white flex items-center justify-center mx-auto shadow-md">
            <Award className="w-10 h-10" />
          </div>

          <div>
            <span className="text-xs font-bold text-secondary uppercase tracking-wider">
              Practice Completed
            </span>
            <h1 className="text-3xl font-black text-primary mt-1">
              Performance Summary
            </h1>
            <p className="text-xs text-text-muted mt-1">
              Time Spent: {Math.floor(resultData.time_spent_seconds / 60)}m {resultData.time_spent_seconds % 60}s
            </p>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-xs font-bold text-slate-500">Total Solved</span>
              <div className="text-2xl font-black text-slate-900 mt-1">{resultData.total_questions}</div>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-800">
              <span className="text-xs font-bold">Correct</span>
              <div className="text-2xl font-black mt-1">{resultData.correct_answers}</div>
            </div>
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100 text-rose-800">
              <span className="text-xs font-bold">Incorrect</span>
              <div className="text-2xl font-black mt-1">{resultData.incorrect_answers}</div>
            </div>
            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100 text-blue-800">
              <span className="text-xs font-bold">Accuracy</span>
              <div className="text-2xl font-black mt-1">{resultData.accuracy_percentage}%</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => startSession('incorrect_retry')}
              className="px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry Incorrect Questions</span>
            </button>
            <button
              onClick={() => {
                setInSession(false);
                setSessionFinished(false);
              }}
              className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold shadow-sm transition"
            >
              Back to Practice Zone
            </button>
          </div>
        </div>

        {/* Detailed Review of Each Question */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Detailed Question Explanations</h2>
          {resultData.results?.map((resItem: any, idx: number) => {
            const q = resItem.question;
            const isCorrect = resItem.is_correct;
            return (
              <div
                key={q.id}
                className={`bg-white rounded-2xl p-6 border shadow-subtle space-y-4 ${
                  isCorrect ? 'border-emerald-200' : 'border-rose-200'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-500">Q. {idx + 1}</span>
                  <span
                    className={`font-bold px-2 py-0.5 rounded flex items-center gap-1 ${
                      isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {isCorrect ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    {isCorrect ? 'Correct' : 'Incorrect'}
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
                    const isUserChoice = resItem.selected_option === opt;
                    const isRightAnswer = resItem.correct_option === opt;

                    let style = 'border-slate-200 bg-slate-50 text-slate-700';
                    if (isRightAnswer) {
                      style = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                    } else if (isUserChoice && !isRightAnswer) {
                      style = 'border-rose-500 bg-rose-50 text-rose-900 line-through';
                    }

                    return (
                      <div key={opt} className={`p-2.5 rounded-xl border flex items-center gap-2 ${style}`}>
                        <span className="font-mono font-bold">{opt}.</span>
                        <span>{language === 'ta' ? optTextTa : optTextEn}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Explanation */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-1">
                  <span className="font-bold text-secondary">Explanation / விளக்கம்:</span>
                  <p className="text-slate-700 leading-relaxed">
                    {language === 'ta' ? resItem.explanation_ta : resItem.explanation_en}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 2. ACTIVE PRACTICE ENGINE SCREEN
  if (inSession && questions.length > 0) {
    const currentQ = questions[currentIndex];
    const userPick = selectedAnswers[currentQ.id];

    return (
      <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6 pb-12">
        {/* Top Session Progress Bar */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-subtle flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="text-xs font-black uppercase text-secondary bg-secondary-light px-2.5 py-1 rounded whitespace-nowrap">
              Q {currentIndex + 1} / {questions.length}
            </span>
            <span className="text-xs text-slate-500 font-medium hidden sm:inline">
              {currentQ.subject_name_ta || currentQ.subject_name_en || 'General'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <LanguageToggle variant="navbar" />

            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2.5 sm:px-3 py-1 rounded-lg">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>{Math.floor(secondsSpent / 60).toString().padStart(2, '0')}:{(secondsSpent % 60).toString().padStart(2, '0')}</span>
            </div>

            <button
              onClick={() => handleToggleBookmark(currentQ.id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500 transition"
              title="Bookmark Question"
            >
              {currentQ.is_bookmarked ? (
                <BookmarkCheck className="w-5 h-5 text-accent fill-accent" />
              ) : (
                <Bookmark className="w-5 h-5" />
              )}
            </button>

            <button
              onClick={() => handleReport(currentQ.id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 transition"
              title="Report issue"
            >
              <Flag className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white p-4 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-subtle space-y-5 sm:space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                Difficulty: {currentQ.difficulty.toUpperCase()}
              </span>
              {currentQ.exam_year && (
                <span className="text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded">
                  TNPSC PYQ {currentQ.exam_year}
                </span>
              )}
            </div>

            <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              {language === 'ta' ? currentQ.question_text_ta : currentQ.question_text_en}
            </h2>
          </div>

          {/* Options (Including Official Option E) */}
          <div className="space-y-3">
            {['A', 'B', 'C', 'D', 'E'].map((opt) => {
              let optTextTa = '';
              let optTextEn = '';
              if (opt === 'E') {
                optTextTa = currentQ.option_e_ta || 'விடை தெரியவில்லை';
                optTextEn = currentQ.option_e_en || 'Answer not known';
              } else {
                optTextTa = (currentQ as any)[`option_${opt.toLowerCase()}_ta`];
                optTextEn = (currentQ as any)[`option_${opt.toLowerCase()}_en`];
              }
              const isSelected = userPick === opt;
              const isCorrectAnswer = currentQ.correct_option === opt;

              let btnStyle = 'border-slate-200 hover:bg-slate-50 text-slate-800';
              if (showAnswer) {
                if (isCorrectAnswer) {
                  btnStyle = 'border-2 border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                } else if (isSelected && !isCorrectAnswer) {
                  btnStyle = 'border-2 border-rose-500 bg-rose-50 text-rose-900 font-bold';
                }
              } else if (isSelected) {
                btnStyle = 'border-2 border-secondary bg-secondary-light text-secondary font-bold';
              }

              return (
                <button
                  key={opt}
                  onClick={() => handleSelectOption(opt)}
                  className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition-all ${btnStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full border border-current flex items-center justify-center font-bold text-xs shrink-0">
                      {opt}
                    </span>
                    <span className="text-sm">{language === 'ta' ? optTextTa : optTextEn}</span>
                  </div>
                  {showAnswer && isCorrectAnswer && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                  {showAnswer && isSelected && !isCorrectAnswer && (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Explanation Box when answered */}
          {showAnswer && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 animate-in fade-in-50">
              <div className="flex items-center gap-2 text-xs font-bold text-secondary">
                <Sparkles className="w-4 h-4 text-accent" />
                <span>Explanation & Notes:</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-tamil">
                {language === 'ta' ? currentQ.explanation_ta : currentQ.explanation_en}
              </p>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Previous
            </button>

            <button
              onClick={handleNext}
              className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-bold shadow-md transition flex items-center gap-2"
            >
              <span>{currentIndex === questions.length - 1 ? 'Finish Practice' : 'Next Question'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. PRACTICE SETUP SCREEN
  return (
    <div className="space-y-8 pb-12">
      {/* Setup Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-bold">
            <Target className="w-3.5 h-3.5" />
            <span>Flexible Practice Engines</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-primary tracking-tight">
            {language === 'ta' ? 'பயிற்சிக் களம் (Practice Zone)' : 'Question Bank & Practice Zone'}
          </h1>
          <p className="text-xs sm:text-sm text-text-muted max-w-xl">
            {language === 'ta'
              ? 'விரைவு வினாடி-வினா, பாடவாரியான பயிற்சி, மற்றும் தவறான வினாக்களுக்கு மீண்டும் விடையளிக்கும் களம்.'
              : 'Select your preferred practice mode, subject filter, and difficulty level.'}
          </p>
        </div>
        <LanguageToggle variant="banner" />
      </div>

      {/* Modes Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          {
            id: 'quick_quiz',
            titleEn: 'Quick Quiz (10 Qs)',
            titleTa: 'அதிவேக வினாடி-வினா (10 வினாக்கள்)',
            descEn: 'Rapid 10-question mixed quiz for your daily travel or quick breaks.',
            descTa: 'பயணத்தின் போதோ அல்லது ஓய்வு நேரத்திலோ பயிற்சி செய்ய 10 வினாக்கள்.',
            icon: Target,
            badge: '10 Qs'
          },
          {
            id: 'subject_practice',
            titleEn: 'Subject Practice (25 Qs)',
            titleTa: 'பாடவாரி பயிற்சி (25 வினாக்கள்)',
            descEn: 'Focused 25 questions on General Tamil, Polity or Aptitude.',
            descTa: 'பொதுத்தமிழ், ஆட்சியியல் அல்லது கணிதப் பகுதியில் 25 வினாக்கள்.',
            icon: HelpCircle,
            badge: '25 Qs'
          },
          {
            id: 'incorrect_retry',
            titleEn: 'Retry Incorrect Questions',
            titleTa: 'தவறான வினாக்கள் மறுபயிற்சி',
            descEn: 'Targets questions you answered wrongly in past mock exams.',
            descTa: 'நீங்கள் முந்தைய தேர்வுகளில் தவறாக விடையளித்த வினாக்களின் தொகுப்பு.',
            icon: RotateCcw,
            badge: 'Error Log'
          },
          {
            id: 'bookmarks',
            titleEn: 'Bookmarked Questions',
            titleTa: 'சேமிக்கப்பட்ட வினாக்கள்',
            descEn: 'Practice questions you have starred or bookmarked for later review.',
            descTa: 'நீங்கள் முக்கியமானவை எனக் குறித்து வைத்த வினாக்களின் மறுபயிற்சி.',
            icon: Bookmark,
            badge: 'Saved'
          },
          {
            id: 'mixed',
            titleEn: 'Mixed Comprehensive (30 Qs)',
            titleTa: 'கலவையான மாதிரிப் பயிற்சி (30 வினாக்கள்)',
            descEn: 'Balanced mix of Tamil Eligibility, General Studies and Aptitude.',
            descTa: 'பொதுத்தமிழ், பொது அறிவு மற்றும் கணிதம் உள்ளடக்கிய மாதிரி.',
            icon: Sparkles,
            badge: 'Mixed'
          }
        ].map((m) => {
          const Icon = m.icon;
          const isSelected = mode === m.id;
          return (
            <div
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`p-6 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'border-2 border-secondary bg-secondary-light/20 shadow-md ring-2 ring-secondary/20'
                  : 'border-slate-200 bg-white hover:border-slate-300 shadow-subtle'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isSelected ? 'bg-secondary text-white' : 'bg-slate-100 text-slate-700'}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {m.badge}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {language === 'ta' ? m.titleTa : m.titleEn}
                </h3>
                <p className="text-xs text-text-muted leading-relaxed">
                  {language === 'ta' ? m.descTa : m.descEn}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className={`text-xs font-bold ${isSelected ? 'text-secondary' : 'text-slate-400'}`}>
                  {isSelected ? 'Selected' : 'Click to select'}
                </span>
                <input
                  type="radio"
                  name="practice_mode"
                  checked={isSelected}
                  onChange={() => setMode(m.id)}
                  className="text-secondary focus:ring-secondary cursor-pointer"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter and Launch Bar */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-subtle flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-3 sm:gap-4 w-full md:w-auto">
          {mode === 'subject_practice' && (
            <div className="w-full sm:w-auto">
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Subject</label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full sm:w-auto px-3 py-2.5 sm:py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-secondary/50"
              >
                <option value="">All Subjects</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {language === 'ta' ? s.title_ta : s.title_en}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="w-full sm:w-auto">
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full sm:w-auto px-3 py-2.5 sm:py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-secondary/50"
            >
              <option value="all">All Difficulties</option>
              <option value="easy">Easy (எளியவை)</option>
              <option value="medium">Medium (நடுத்தர)</option>
              <option value="hard">Hard (கடினமானவை)</option>
            </select>
          </div>
        </div>

        <button
          onClick={() => startSession()}
          disabled={loading}
          className="w-full md:w-auto px-8 py-3.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-bold shadow-md transition flex items-center justify-center gap-2"
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <span>{language === 'ta' ? 'பயிற்சியைத் தொடங்குக' : 'Start Practice Session'}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
