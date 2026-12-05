import React, { useState, useEffect } from 'react';
import {
  Newspaper, Calendar, ShieldCheck, Sparkles, HelpCircle,
  ChevronRight, RefreshCw, CheckCircle2, XCircle, X,
  Bookmark, BookmarkCheck, Link2, FileText, Trophy
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { CurrentAffairsArticle } from '../types';
import { LanguageToggle } from '../components/LanguageToggle';

type ViewTab = 'feed' | 'weekly' | 'monthly' | 'exam';

export const CurrentAffairsPage: React.FC = () => {
  const { language } = useLanguage();
  const [articles, setArticles] = useState<CurrentAffairsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showDailyQuizModal, setShowDailyQuizModal] = useState(false);
  const [quizMCQs, setQuizMCQs] = useState<any[]>([]);
  const [activeQuizIndex, setActiveQuizIndex] = useState(0);
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<Record<number, string>>({});
  const [activeTab, setActiveTab] = useState<ViewTab>('feed');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  // All 10 categories from backend
  const [categories, setCategories] = useState([
    { key: 'all', label_en: 'All Updates', label_ta: 'அனைத்தும்' },
    { key: 'govt_schemes', label_en: 'Govt Schemes', label_ta: 'அரசுத் திட்டங்கள்' },
    { key: 'tamil_nadu', label_en: 'Tamil Nadu', label_ta: 'தமிழ்நாடு' },
    { key: 'national', label_en: 'National', label_ta: 'தேசியம்' },
    { key: 'international', label_en: 'International', label_ta: 'சர்வதேசம்' },
    { key: 'economy', label_en: 'Economy', label_ta: 'பொருளாதாரம்' },
    { key: 'science_tech', label_en: 'Science & Tech', label_ta: 'அறிவியல்' },
    { key: 'environment', label_en: 'Environment', label_ta: 'சுற்றுச்சூழல்' },
    { key: 'awards', label_en: 'Awards', label_ta: 'விருதுகள்' },
    { key: 'sports', label_en: 'Sports', label_ta: 'விளையாட்டு' },
    { key: 'appointments', label_en: 'Appointments', label_ta: 'நியமனங்கள்' },
  ]);

  // Compilation state
  const [compilationData, setCompilationData] = useState<any>(null);
  const [monthlyExamData, setMonthlyExamData] = useState<any>(null);
  const [examQuizIndex, setExamQuizIndex] = useState(0);
  const [examAnswers, setExamAnswers] = useState<Record<number, string>>({});

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const data = await api.getCurrentAffairs({
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        only_bookmarked: onlyBookmarked,
      });
      setArticles(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'feed') {
      fetchArticles();
    }
  }, [selectedCategory, onlyBookmarked, activeTab]);

  useEffect(() => {
    if (activeTab === 'weekly') {
      loadCompilation('weekly');
    } else if (activeTab === 'monthly') {
      loadCompilation('monthly');
    } else if (activeTab === 'exam') {
      loadMonthlyExam();
    }
  }, [activeTab]);

  const loadCompilation = async (period: 'weekly' | 'monthly') => {
    try {
      setLoading(true);
      const data = await api.getCACompilations(period);
      setCompilationData(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const loadMonthlyExam = async () => {
    try {
      setLoading(true);
      const data = await api.getCAMonthlyExam();
      setMonthlyExamData(data);
      setExamQuizIndex(0);
      setExamAnswers({});
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleLaunchDailyQuiz = async () => {
    try {
      const mcqs = await api.getDailyQuizMCQs();
      if (mcqs.length === 0) {
        alert('No daily quiz questions available for today yet.');
        return;
      }
      setQuizMCQs(mcqs);
      setActiveQuizIndex(0);
      setSelectedQuizAnswers({});
      setShowDailyQuizModal(true);
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleBookmark = async (articleId: string) => {
    try {
      const res = await api.toggleBookmarkArticle(articleId);
      setArticles(prev => prev.map(a =>
        a.id === articleId ? { ...a, is_bookmarked: res.is_bookmarked } : a
      ));
    } catch (e) {
      console.error(e);
    }
  };

  const tabs: { key: ViewTab; labelEn: string; labelTa: string }[] = [
    { key: 'feed', labelEn: 'Daily Feed', labelTa: 'தினசரி செய்திகள்' },
    { key: 'weekly', labelEn: 'Weekly Revision', labelTa: 'வார திருப்புதல்' },
    { key: 'monthly', labelEn: 'Monthly Compilation', labelTa: 'மாத தொகுப்பு' },
    { key: 'exam', labelEn: 'Monthly Exam', labelTa: 'மாதத் தேர்வு' },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Header Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-bold">
              <Newspaper className="w-3.5 h-3.5" />
              <span>TNPSC Examination Centric Daily Digest</span>
            </div>
            <LanguageToggle variant="navbar" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-primary tracking-tight">
            {language === 'ta' ? 'தினசரி நடப்பு நிகழ்வுகள்' : 'Daily Current Affairs & Schemes'}
          </h1>
          <p className="text-xs sm:text-sm text-text-muted max-w-xl">
            {language === 'ta'
              ? 'தமிழ்நாடு அரசின் புதிய திட்டங்கள், முக்கிய அரசாணைகள், மற்றும் தேர்வுக்கான முக்கிய குறிப்புகள்.'
              : 'Verified government notifications, Tamil Nadu welfare policies, and daily examination MCQs.'}
          </p>
        </div>

        <button
          onClick={handleLaunchDailyQuiz}
          className="px-6 py-3 rounded-xl bg-secondary hover:bg-secondary-hover text-white text-xs sm:text-sm font-bold shadow-md transition flex items-center gap-2 shrink-0"
        >
          <HelpCircle className="w-4 h-4 text-accent" />
          <span>{language === 'ta' ? 'இன்றைய நடப்பு நிகழ்வு வினாடி-வினா' : 'Take Daily Affairs Quiz'}</span>
        </button>
      </div>

      {/* View Tabs */}
      <div className="flex flex-wrap gap-2 items-center">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === tab.key
                ? 'bg-secondary text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {language === 'ta' ? tab.labelTa : tab.labelEn}
          </button>
        ))}
        <div className="ml-auto">
          <button
            onClick={() => setOnlyBookmarked(!onlyBookmarked)}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
              onlyBookmarked
                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                : 'bg-white border border-slate-200 text-slate-500 hover:bg-slate-50'
            }`}
          >
            {onlyBookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
            {language === 'ta' ? 'புக்மார்க்' : 'Bookmarked'}
          </button>
        </div>
      </div>

      {/* Feed Tab: Category Pills + Articles */}
      {activeTab === 'feed' && (
        <>
          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 sm:flex-wrap sm:overflow-visible sm:pb-0 no-scrollbar">
            {categories.map((c) => (
              <button
                key={c.key}
                onClick={() => setSelectedCategory(c.key)}
                className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap shrink-0 ${
                  selectedCategory === c.key
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {language === 'ta' ? c.label_ta : c.label_en}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <RefreshCw className="w-8 h-8 text-secondary animate-spin" />
            </div>
          ) : articles.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
              <Newspaper className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-base font-bold text-slate-700">No articles in this category</p>
            </div>
          ) : (
            <div className="space-y-6">
              {articles.map((art) => (
                <div
                  key={art.id}
                  className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-subtle space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold uppercase px-2.5 py-1 rounded bg-secondary-light text-secondary">
                      {art.category.replace('_', ' ')}
                    </span>
                    <div className="flex items-center gap-3 text-slate-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {art.publication_date}
                      </span>
                      <span>•</span>
                      <span className="truncate max-w-[200px]">{art.source}</span>
                      <button
                        onClick={() => handleToggleBookmark(art.id)}
                        className="ml-2 p-1 rounded-lg hover:bg-amber-50 transition"
                        title={art.is_bookmarked ? 'Remove Bookmark' : 'Bookmark'}
                      >
                        {art.is_bookmarked
                          ? <BookmarkCheck className="w-4 h-4 text-amber-500" />
                          : <Bookmark className="w-4 h-4 text-slate-400" />}
                      </button>
                    </div>
                  </div>

                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                    {language === 'ta' ? art.title_ta : art.title_en}
                  </h2>

                  <p className="text-sm text-slate-600 leading-relaxed font-tamil">
                    {language === 'ta' ? art.summary_ta : art.summary_en}
                  </p>

                  {/* TNPSC Relevance chip */}
                  {art.tnpsc_relevance && (
                    <div className="flex items-center gap-1.5 text-xs text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100">
                      <Link2 className="w-3.5 h-3.5" />
                      <span className="font-semibold">TNPSC Link:</span>
                      <span>{art.tnpsc_relevance}</span>
                    </div>
                  )}

                  {/* Key Examination Facts Box */}
                  {art.important_facts && art.important_facts.length > 0 && (
                    <div className="p-4 rounded-2xl bg-accent/10 border border-accent/20 space-y-2">
                      <span className="text-[11px] font-black uppercase text-amber-900 tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-accent" />
                        Important Points for Group 4 Exam:
                      </span>
                      <ul className="list-disc list-inside text-xs text-slate-800 space-y-1 font-tamil">
                        {art.important_facts.map((fact, fIdx) => (
                          <li key={fIdx}>{fact}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Weekly/Monthly Compilation Tab */}
      {(activeTab === 'weekly' || activeTab === 'monthly') && (
        <div>
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <RefreshCw className="w-8 h-8 text-secondary animate-spin" />
            </div>
          ) : compilationData ? (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-secondary uppercase">{compilationData.period} Compilation</span>
                  <p className="text-sm font-bold text-slate-700">{compilationData.count} articles</p>
                </div>
                <FileText className="w-6 h-6 text-secondary" />
              </div>
              <div className="space-y-4">
                {(compilationData.articles || []).map((a: any) => (
                  <div key={a.id} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold uppercase px-2 py-0.5 rounded bg-secondary-light text-secondary">{a.category?.replace('_', ' ')}</span>
                      <span className="text-slate-400">{a.publication_date}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">{language === 'ta' ? a.title_ta : a.title_en}</h3>
                    <p className="text-xs text-slate-600">{language === 'ta' ? a.summary_ta : a.summary_en}</p>
                    {a.important_facts && a.important_facts.length > 0 && (
                      <ul className="list-disc list-inside text-xs text-slate-700">
                        {a.important_facts.slice(0, 3).map((f: string, i: number) => <li key={i}>{f}</li>)}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
              {compilationData.count === 0 && (
                <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
                  <Newspaper className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-600">No articles for this period</p>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      {/* Monthly Exam Tab */}
      {activeTab === 'exam' && (
        <div>
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <RefreshCw className="w-8 h-8 text-secondary animate-spin" />
            </div>
          ) : monthlyExamData && monthlyExamData.questions.length > 0 ? (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-subtle space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <span className="text-xs font-bold text-secondary">
                    {language === 'ta' ? 'மாத நடப்பு நிகழ்வு தேர்வு' : 'Monthly Current Affairs Exam'}
                  </span>
                  <h3 className="text-base font-black text-slate-900">
                    {monthlyExamData.month} — {language === 'ta' ? `வினா ${examQuizIndex + 1} / ${monthlyExamData.total_questions}` : `Q ${examQuizIndex + 1} / ${monthlyExamData.total_questions}`}
                  </h3>
                </div>
                <Trophy className="w-6 h-6 text-amber-500" />
              </div>
              {(() => {
                const mcq = monthlyExamData.questions[examQuizIndex];
                const userChoice = examAnswers[examQuizIndex];
                const isAnswered = !!userChoice;
                return (
                  <div className="space-y-4">
                    <p className="text-sm font-bold text-slate-900 leading-snug">
                      {language === 'ta' ? (mcq.question_ta || mcq.question_en) : (mcq.question_en || mcq.question_ta)}
                    </p>
                    <div className="space-y-2">
                      {(mcq.options || []).map((opt: string, optIdx: number) => {
                        const isChosen = userChoice === opt;
                        const isRight = opt === mcq.correct;
                        let style = 'border-slate-200 hover:bg-slate-50 text-slate-800';
                        if (isAnswered) {
                          if (isRight) style = 'border-2 border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                          else if (isChosen && !isRight) style = 'border-2 border-rose-500 bg-rose-50 text-rose-900 line-through';
                        }
                        return (
                          <button
                            key={optIdx}
                            disabled={isAnswered}
                            onClick={() => setExamAnswers({ ...examAnswers, [examQuizIndex]: opt })}
                            className={`w-full p-3 rounded-xl border text-left text-xs flex items-center justify-between transition ${style}`}
                          >
                            <span>{opt}</span>
                            {isAnswered && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                            {isAnswered && isChosen && !isRight && <XCircle className="w-4 h-4 text-rose-600" />}
                          </button>
                        );
                      })}
                    </div>
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <button
                        disabled={examQuizIndex === 0}
                        onClick={() => setExamQuizIndex(prev => prev - 1)}
                        className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-40"
                      >Previous</button>
                      {examQuizIndex < monthlyExamData.questions.length - 1 ? (
                        <button
                          onClick={() => setExamQuizIndex(prev => prev + 1)}
                          className="px-5 py-2 rounded-xl bg-primary text-white text-xs font-bold"
                        >Next</button>
                      ) : (
                        <span className="text-xs font-bold text-emerald-600">
                          {language === 'ta' ? 'தேர்வு முடிந்தது!' : 'Exam Complete!'}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
              <Trophy className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-600">
                {language === 'ta' ? 'இந்த மாதத்திற்கான தேர்வு வினாக்கள் இல்லை' : 'No monthly exam questions available'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* DAILY CURRENT AFFAIRS QUIZ MODAL */}
      {showDailyQuizModal && quizMCQs.length > 0 && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-xl w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-8 space-y-5 sm:space-y-6 shadow-2xl border border-slate-100 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold text-secondary">Daily Current Affairs Quiz</span>
                <h3 className="text-base font-black text-slate-900">
                  Question {activeQuizIndex + 1} of {quizMCQs.length}
                </h3>
              </div>
              <button
                onClick={() => setShowDailyQuizModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* MCQ Body */}
            {(() => {
              const mcq = quizMCQs[activeQuizIndex];
              const userChoice = selectedQuizAnswers[activeQuizIndex];
              const isAnswered = !!userChoice;

              return (
                <div className="space-y-4">
                  <p className="text-sm font-bold text-slate-900 leading-snug">
                    {language === 'ta' ? mcq.question_ta : mcq.question_en}
                  </p>

                  <div className="space-y-2">
                    {mcq.options.map((opt: string, optIdx: number) => {
                      const isChosen = userChoice === opt;
                      const isRight = opt === mcq.correct;

                      let style = 'border-slate-200 hover:bg-slate-50 text-slate-800';
                      if (isAnswered) {
                        if (isRight) {
                          style = 'border-2 border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                        } else if (isChosen && !isRight) {
                          style = 'border-2 border-rose-500 bg-rose-50 text-rose-900 line-through';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          disabled={isAnswered}
                          onClick={() =>
                            setSelectedQuizAnswers({
                              ...selectedQuizAnswers,
                              [activeQuizIndex]: opt,
                            })
                          }
                          className={`w-full p-3 rounded-xl border text-left text-xs flex items-center justify-between transition ${style}`}
                        >
                          <span>{opt}</span>
                          {isAnswered && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                          {isAnswered && isChosen && !isRight && <XCircle className="w-4 h-4 text-rose-600" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                    <button
                      disabled={activeQuizIndex === 0}
                      onClick={() => setActiveQuizIndex((prev) => prev - 1)}
                      className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-40"
                    >
                      Previous
                    </button>

                    {activeQuizIndex < quizMCQs.length - 1 ? (
                      <button
                        onClick={() => setActiveQuizIndex((prev) => prev + 1)}
                        className="px-5 py-2 rounded-xl bg-primary text-white text-xs font-bold"
                      >
                        Next MCQ
                      </button>
                    ) : (
                      <button
                        onClick={() => setShowDailyQuizModal(false)}
                        className="px-5 py-2 rounded-xl bg-secondary text-white text-xs font-bold"
                      >
                        Complete Quiz
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
