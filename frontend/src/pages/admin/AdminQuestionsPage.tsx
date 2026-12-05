import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Search, HelpCircle, X, CheckCircle2, RefreshCw, Filter, Sparkles, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';

export const AdminQuestionsPage: React.FC = () => {
  const [questions, setQuestions] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [subjects, setSubjects] = useState<any[]>([]);

  // Filters
  const [verificationFilter, setVerificationFilter] = useState<string>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');

  // Add form fields
  const [subjectId, setSubjectId] = useState('');
  const [questionTextTa, setQuestionTextTa] = useState('');
  const [questionTextEn, setQuestionTextEn] = useState('');
  const [optATa, setOptATa] = useState('');
  const [optAEn, setOptAEn] = useState('');
  const [optBTa, setOptBTa] = useState('');
  const [optBEn, setOptBEn] = useState('');
  const [optCTa, setOptCTa] = useState('');
  const [optCEn, setOptCEn] = useState('');
  const [optDTa, setOptDTa] = useState('');
  const [optDEn, setOptDEn] = useState('');
  const [optETa, setOptETa] = useState('விடை தெரியவில்லை');
  const [optEEn, setOptEEn] = useState('Answer not known');
  const [correctOpt, setCorrectOpt] = useState('A');
  const [expTa, setExpTa] = useState('');
  const [expEn, setExpEn] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [source, setSource] = useState('practice');
  const [examYear, setExamYear] = useState<number | undefined>(2024);
  const [submitting, setSubmitting] = useState(false);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const filters: any = {};
      if (verificationFilter !== 'all') filters.verification_status = verificationFilter;
      if (subjectFilter !== 'all') filters.subject_id = subjectFilter;
      if (sourceFilter !== 'all') filters.source = sourceFilter;

      const [res, sList] = await Promise.all([
        api.getAdminQuestions(page, 20, filters),
        api.getSyllabus(),
      ]);
      setQuestions(res.items || []);
      setTotal(res.total || 0);
      setSubjects(sList);
      if (sList.length > 0 && !subjectId) {
        setSubjectId(sList[0].id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [page, verificationFilter, subjectFilter, sourceFilter]);

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.addQuestion({
        subject_id: subjectId,
        question_text_ta: questionTextTa,
        question_text_en: questionTextEn,
        option_a_ta: optATa, option_a_en: optAEn,
        option_b_ta: optBTa, option_b_en: optBEn,
        option_c_ta: optCTa, option_c_en: optCEn,
        option_d_ta: optDTa, option_d_en: optDEn,
        option_e_ta: optETa, option_e_en: optEEn,
        correct_option: correctOpt,
        explanation_ta: expTa,
        explanation_en: expEn,
        difficulty,
        question_source: source,
        exam_year: examYear,
      });
      setShowAddModal(false);
      // Reset
      setQuestionTextTa('');
      setQuestionTextEn('');
      setOptATa(''); setOptAEn('');
      setOptBTa(''); setOptBEn('');
      setOptCTa(''); setOptCEn('');
      setOptDTa(''); setOptDEn('');
      setExpTa(''); setExpEn('');
      fetchQuestions();
    } catch (err: any) {
      alert(err.message || 'Failed to add question');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      setActionInProgress(id);
      await api.approveQuestion(id);
      await fetchQuestions();
    } catch (err: any) {
      alert(err.message || 'Failed to approve question');
    } finally {
      setActionInProgress(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this question permanently?')) {
      await api.deleteQuestion(id);
      fetchQuestions();
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Question Bank & Verification Workflow</h1>
          <p className="text-xs text-slate-500">
            Total questions matching filters: <span className="font-bold text-slate-800">{total}</span>
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold shadow transition flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Bilingual Question</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-500 font-bold">
          <Filter className="w-4 h-4" />
          <span>Filters:</span>
        </div>

        {/* Verification Status */}
        <select
          value={verificationFilter}
          onChange={(e) => { setVerificationFilter(e.target.value); setPage(1); }}
          className="px-3 py-1.5 rounded-xl border border-slate-200 font-semibold text-slate-700 bg-slate-50 focus:bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="verified">Verified Official</option>
          <option value="ai_generated">AI Generated (Pending Review)</option>
          <option value="unverified">Unverified Imports</option>
        </select>

        {/* Subject Filter */}
        <select
          value={subjectFilter}
          onChange={(e) => { setSubjectFilter(e.target.value); setPage(1); }}
          className="px-3 py-1.5 rounded-xl border border-slate-200 font-semibold text-slate-700 bg-slate-50 focus:bg-white"
        >
          <option value="all">All Subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>{s.title_en}</option>
          ))}
        </select>

        {/* Source Filter */}
        <select
          value={sourceFilter}
          onChange={(e) => { setSourceFilter(e.target.value); setPage(1); }}
          className="px-3 py-1.5 rounded-xl border border-slate-200 font-semibold text-slate-700 bg-slate-50 focus:bg-white"
        >
          <option value="all">All Sources</option>
          <option value="pyq">Official PYQ</option>
          <option value="practice">Practice Zone</option>
          <option value="samacheer">Samacheer Kalvi</option>
          <option value="ai_generator">AI Generator</option>
        </select>
      </div>

      {/* Questions Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-subtle overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
          </div>
        ) : questions.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <HelpCircle className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p className="font-semibold text-slate-600">No questions found</p>
            <p className="text-xs">Try selecting a different filter or adding a new question.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-700 font-bold uppercase border-b border-slate-200">
                <tr>
                  <th className="p-3 w-12">#</th>
                  <th className="p-3">Question Text (Tamil & English)</th>
                  <th className="p-3">Subject</th>
                  <th className="p-3 text-center">Correct</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-center">Difficulty</th>
                  <th className="p-3 text-center">Source</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {questions.map((q, idx) => (
                  <tr key={q.id} className="hover:bg-slate-50/50">
                    <td className="p-3 text-slate-400 font-mono">{(page - 1) * 20 + idx + 1}</td>
                    <td className="p-3 font-semibold text-slate-900 max-w-md">
                      <p className="font-tamil line-clamp-1">{q.question_text_ta}</p>
                      <p className="text-slate-400 font-normal line-clamp-1">{q.question_text_en}</p>
                    </td>
                    <td className="p-3 text-slate-600 font-medium">{q.subject_title || 'General'}</td>
                    <td className="p-3 text-center font-bold text-emerald-600">{q.correct_option}</td>
                    <td className="p-3 text-center">
                      {q.verification_status === 'verified' || q.is_verified ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[10px]">
                          <CheckCircle2 className="w-3 h-3" />
                          Verified
                        </span>
                      ) : q.verification_status === 'ai_generated' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 font-bold text-[10px]">
                          <Sparkles className="w-3 h-3" />
                          AI Generated
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-bold text-[10px]">
                          <AlertCircle className="w-3 h-3" />
                          Unverified
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-bold uppercase text-[10px]">
                        {q.difficulty}
                      </span>
                    </td>
                    <td className="p-3 text-center font-bold text-slate-500">{q.source}</td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {q.verification_status !== 'verified' && !q.is_verified && (
                          <button
                            onClick={() => handleApprove(q.id)}
                            disabled={actionInProgress === q.id}
                            className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg font-bold border border-emerald-200 transition text-[11px] flex items-center gap-1"
                            title="Verify and Approve Question"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(q.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition"
                          title="Delete Question"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Showing {questions.length} of {total}</span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50"
            >
              Previous
            </button>
            <span className="px-3 py-1.5 font-bold text-slate-800">Page {page}</span>
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={page * 20 >= total}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* ADD QUESTION MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-lg font-black text-slate-900">Add New Bilingual Question (with Option E)</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateQuestion} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Subject</label>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.title_ta} ({s.title_en})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Question Text (Tamil)</label>
                <textarea
                  required
                  rows={2}
                  value={questionTextTa}
                  onChange={(e) => setQuestionTextTa(e.target.value)}
                  placeholder="எ.கா: 'ஓடினான்' - என்ற சொல்லின் வேர்ச்சொல்லைத் தேர்ந்தெடுக்கவும்."
                  className="w-full p-3 rounded-xl border border-slate-200 font-tamil"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Question Text (English)</label>
                <textarea
                  required
                  rows={2}
                  value={questionTextEn}
                  onChange={(e) => setQuestionTextEn(e.target.value)}
                  placeholder="Identify root word for 'Odinaan'..."
                  className="w-full p-3 rounded-xl border border-slate-200"
                />
              </div>

              {/* 5 Options including Option E */}
              <div className="space-y-2">
                <span className="font-bold text-slate-700 block">Answer Options (A - E):</span>
                {[
                  { opt: 'A', ta: optATa, setTa: setOptATa, en: optAEn, setEn: setOptAEn },
                  { opt: 'B', ta: optBTa, setTa: setOptBTa, en: optBEn, setEn: setOptBEn },
                  { opt: 'C', ta: optCTa, setTa: setOptCTa, en: optCEn, setEn: setOptCEn },
                  { opt: 'D', ta: optDTa, setTa: setOptDTa, en: optDEn, setEn: setOptDEn },
                  { opt: 'E', ta: optETa, setTa: setOptETa, en: optEEn, setEn: setOptEEn },
                ].map((row) => (
                  <div key={row.opt} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      required
                      type="text"
                      placeholder={`Option ${row.opt} (Tamil)`}
                      value={row.ta}
                      onChange={(e) => row.setTa(e.target.value)}
                      className="p-2.5 rounded-xl border border-slate-200 font-tamil"
                    />
                    <input
                      required
                      type="text"
                      placeholder={`Option ${row.opt} (English)`}
                      value={row.en}
                      onChange={(e) => row.setEn(e.target.value)}
                      className="p-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Correct Answer</label>
                  <select
                    value={correctOpt}
                    onChange={(e) => setCorrectOpt(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 font-bold"
                  >
                    <option value="A">Option A</option>
                    <option value="B">Option B</option>
                    <option value="C">Option C</option>
                    <option value="D">Option D</option>
                    <option value="E">Option E (Answer not known)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 font-semibold"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Exam Year (PYQ)</label>
                  <input
                    type="number"
                    value={examYear}
                    onChange={(e) => setExamYear(parseInt(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Explanation (Tamil)</label>
                <textarea
                  rows={2}
                  value={expTa}
                  onChange={(e) => setExpTa(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 font-tamil"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold shadow"
                >
                  {submitting ? 'Saving...' : 'Add Question'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
