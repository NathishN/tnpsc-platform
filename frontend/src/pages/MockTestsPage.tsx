import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileCheck2, Clock, CheckCircle2, Sliders, RefreshCw,
  X, ArrowRight, Award, BarChart3, ShieldCheck
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { MockTest, Subject, MockComparisonItem } from '../types';

export const MockTestsPage: React.FC = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();

  const [tests, setTests] = useState<MockTest[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [historyAttempts, setHistoryAttempts] = useState<MockComparisonItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'official' | 'history'>('official');
  const [selectedExamFilter, setSelectedExamFilter] = useState<string>('all');

  // Custom Mock Modal
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customExamCode, setCustomExamCode] = useState('GROUP_1');
  const [customTestMode, setCustomTestMode] = useState('subject');
  const [customQuestionsCount, setCustomQuestionsCount] = useState(30);
  const [customDurationMinutes, setCustomDurationMinutes] = useState(45);
  const [customDifficulty, setCustomDifficulty] = useState('medium');
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([]);
  const [generatingCustom, setGeneratingCustom] = useState(false);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [tList, sList, compList] = await Promise.all([
        api.getMockTests(),
        api.getSyllabus(),
        api.getMockComparison().catch(() => []),
      ]);
      setTests(tList);
      setSubjects(sList);
      setHistoryAttempts(compList);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const handleStartExam = (testId: string) => {
    navigate(`/exam/${testId}`);
  };

  const handleLaunchCustomMock = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setGeneratingCustom(true);
      const sessionData = await api.generateCustomMockTest({
        examination_code: customExamCode,
        test_mode: customTestMode,
        subject_ids: selectedSubjectIds.length > 0 ? selectedSubjectIds : undefined,
        difficulty: customDifficulty,
        total_questions: customQuestionsCount,
        duration_minutes: customDurationMinutes,
      });
      navigate(`/exam/${sessionData.attempt_id}`);
    } catch (err: any) {
      alert(err.message || 'Failed to generate custom test');
    } finally {
      setGeneratingCustom(false);
    }
  };

  const toggleSubjectSelect = (subId: string) => {
    setSelectedSubjectIds((prev) =>
      prev.includes(subId) ? prev.filter((id) => id !== subId) : [...prev, subId]
    );
  };

  const filteredTests = tests.filter((t) => {
    if (selectedExamFilter === 'GROUP_1') return t.exam_type?.includes('Group 1') || t.title_en?.includes('Group 1');
    if (selectedExamFilter === 'GROUP_2') return t.exam_type?.includes('Group 2') || t.title_en?.includes('Group 2');
    if (selectedExamFilter === 'GROUP_4') return t.exam_type?.includes('Group 4') || t.title_en?.includes('Group 4');
    return true;
  });

  return (
    <div className="space-y-6 pb-12 w-full">
      {/* 1. CLEAN TOP HEADER */}
      <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold border border-slate-200/70">
            <FileCheck2 className="w-3.5 h-3.5 text-slate-500" />
            <span>Official CBT Examination Engine</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {language === 'ta' ? 'மாதிரித் தேர்வுகள் மையம்' : 'Mock Examination Center'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl">
            {language === 'ta'
              ? 'அசல் தேர்வு முறையில் 3 மணி நேரம், 200 வினாக்கள், 300 மதிப்பெண்கள் மற்றும் விடை தெரியவில்லை (Option E) தேர்வு முறை.'
              : 'Full-length 200 Questions / 300 Marks examinations with timer countdown, official question palette, and Option E.'}
          </p>
        </div>

        <button
          onClick={() => setShowCustomModal(true)}
          className="btn-press px-4 py-2.5 rounded-xl bg-white hover:bg-violet-50 text-slate-700 hover:text-violet-700 text-xs font-semibold border border-slate-200 hover:border-violet-200 shadow-xs flex items-center gap-2 self-start md:self-auto"
        >
          <Sliders className="w-3.5 h-3.5 text-violet-500" />
          <span>{language === 'ta' ? 'விருப்பத் தேர்வு உருவாக்குக' : 'Build Custom Mock Test'}</span>
        </button>
      </div>

      {/* 2. TABS & FILTER BAR */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('official')}
            className={`px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap shrink-0 ${
              activeTab === 'official'
                ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-glow-rose'
                : 'text-slate-600 hover:bg-rose-50 hover:text-rose-700'
            }`}
          >
            {language === 'ta' ? 'அதிகாரப்பூர்வ மாதிரித் தேர்வுகள்' : 'Official Full Mock Tests'}
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap shrink-0 ${
              activeTab === 'history'
                ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-glow-rose'
                : 'text-slate-600 hover:bg-rose-50 hover:text-rose-700'
            }`}
          >
            {language === 'ta' ? 'முந்தைய தேர்வு முடிவுகள்' : 'Attempt History & Scores'}
          </button>
        </div>

        {activeTab === 'official' && (
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80 overflow-x-auto no-scrollbar max-w-full">
            {[
              { id: 'all', label: 'All Exams' },
              { id: 'GROUP_1', label: 'Group 1' },
              { id: 'GROUP_2', label: 'Group 2 & 2A' },
              { id: 'GROUP_4', label: 'Group 4' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedExamFilter(f.id)}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition whitespace-nowrap shrink-0 ${
                  selectedExamFilter === f.id
                    ? 'bg-white text-slate-900 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3. TESTS GRID */}
      {activeTab === 'official' && (
        <>
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <RefreshCw className="w-6 h-6 text-slate-400 animate-spin" />
            </div>
          ) : filteredTests.length === 0 ? (
            <div className="bg-white rounded-xl p-10 text-center border border-slate-200">
              <FileCheck2 className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No mock tests available currently</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger">
              {filteredTests.map((test) => {
                const et = String(test.exam_type || '').toUpperCase();
                const tone = et.includes('1')
                  ? { bar: 'from-amber-400 to-orange-500', chip: 'text-amber-800 bg-amber-50', glow: 'hover:shadow-glow-amber hover:border-amber-200', btn: 'from-amber-500 to-orange-500 shadow-glow-amber' }
                  : et.includes('2')
                  ? { bar: 'from-indigo-500 to-violet-500', chip: 'text-indigo-800 bg-indigo-50', glow: 'hover:shadow-glow-indigo hover:border-indigo-200', btn: 'from-indigo-600 to-violet-600 shadow-glow-indigo' }
                  : { bar: 'from-emerald-400 to-teal-500', chip: 'text-emerald-800 bg-emerald-50', glow: 'hover:shadow-glow-teal hover:border-emerald-200', btn: 'from-emerald-500 to-teal-600 shadow-glow-teal' };
                return (
                <div
                  key={test.id}
                  className={`group card-lift relative overflow-hidden bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4 ${tone.glow}`}
                >
                  <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${tone.bar}`} />
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${tone.chip}`}>
                        {test.exam_type}
                      </span>
                      <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/50">
                        CBT Standard
                      </span>
                    </div>

                    <div>
                      <h2 className="text-base font-bold text-slate-900 leading-snug">
                        {language === 'ta' ? test.title_ta : test.title_en}
                      </h2>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2">
                        {language === 'ta' ? test.description_ta : test.description_en}
                      </p>
                    </div>

                    {/* Parameters Bar */}
                    <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-gradient-to-br from-slate-50 to-white border border-slate-100 text-center text-xs">
                      <div>
                        <div className="font-extrabold text-indigo-700">{test.total_questions}</div>
                        <span className="text-[10px] text-slate-400 font-medium">Questions</span>
                      </div>
                      <div>
                        <div className="font-extrabold text-emerald-700">{test.total_marks}</div>
                        <span className="text-[10px] text-slate-400 font-medium">Marks</span>
                      </div>
                      <div>
                        <div className="font-extrabold text-rose-600">{test.duration_minutes}m</div>
                        <span className="text-[10px] text-slate-400 font-medium">Duration</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="text-[11px] text-slate-400">
                      Option E included • 0 Negative Marks
                    </div>
                    <button
                      onClick={() => handleStartExam(test.id)}
                      className={`btn-press btn-shine px-4 py-2 rounded-lg bg-gradient-to-r ${tone.btn} text-white text-xs font-semibold flex items-center gap-1.5 shrink-0`}
                    >
                      <span>Start Exam</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* 4. ATTEMPT HISTORY TAB */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Past Examinations History</h2>
          {historyAttempts.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No examination attempts logged yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {historyAttempts.map((att, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900">{att.mock_title || att.test_title_en || 'Mock Examination'}</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">{att.attempt_date || att.completed_at || ''}</p>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-slate-900">{att.score} / {att.total_marks}</div>
                    <span className="text-[10px] text-emerald-600 font-medium">{att.accuracy_percentage}% Accuracy</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 5. CUSTOM MOCK MODAL */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 space-y-5 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Custom Mock Test Generator</h3>
              <button onClick={() => setShowCustomModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLaunchCustomMock} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Test Mode</label>
                <select
                  value={customTestMode}
                  onChange={(e) => setCustomTestMode(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold"
                >
                  <option value="full_length">Full-Length Mock Test</option>
                  <option value="subject">Subject-wise Test</option>
                  <option value="chapter">Chapter-wise Test</option>
                  <option value="topic">Topic-wise Test</option>
                  <option value="pyq">Previous Year Examination Mode</option>
                  <option value="daily">Daily Practice Test</option>
                  <option value="weak_area">Weak-Area Mastery Test</option>
                  <option value="revision">Smart Revision Test</option>
                  <option value="speed">Timed Speed Test</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Target Examination</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'GROUP_1', label: 'Group 1' },
                    { id: 'GROUP_2', label: 'Group 2 & 2A' },
                    { id: 'GROUP_4', label: 'Group 4' },
                  ].map((ex) => (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => setCustomExamCode(ex.id)}
                      className={`py-2 px-2 rounded-lg font-semibold border text-center transition ${
                        customExamCode === ex.id
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {ex.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Questions Count</label>
                <div className="grid grid-cols-4 gap-2">
                  {[20, 30, 50, 100].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => {
                        setCustomQuestionsCount(count);
                        setCustomDurationMinutes(Math.round(count * 1.5));
                      }}
                      className={`py-2 rounded-lg font-semibold border text-center transition ${
                        customQuestionsCount === count
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {count} Qs
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Duration</label>
                <input
                  type="number"
                  value={customDurationMinutes}
                  onChange={(e) => setCustomDurationMinutes(parseInt(e.target.value) || 30)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Difficulty</label>
                <div className="grid grid-cols-3 gap-2">
                  {['easy', 'medium', 'hard'].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setCustomDifficulty(d)}
                      className={`py-2 rounded-lg font-semibold border capitalize transition ${
                        customDifficulty === d
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={generatingCustom}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold transition"
                >
                  {generatingCustom ? 'Generating...' : 'Launch Test'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
