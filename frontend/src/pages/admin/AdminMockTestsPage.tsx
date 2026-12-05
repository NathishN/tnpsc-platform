import React, { useState, useEffect } from 'react';
import { Plus, FileCheck2, Clock, Award, X, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';

export const AdminMockTestsPage: React.FC = () => {
  const [tests, setTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form
  const [titleTa, setTitleTa] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [descTa, setDescTa] = useState('');
  const [descEn, setDescEn] = useState('');
  const [examType, setExamType] = useState('TNPSC Group 4 Full Mock');
  const [duration, setDuration] = useState(180);
  const [totalQuestions, setTotalQuestions] = useState(200);
  const [totalMarks, setTotalMarks] = useState(300.0);
  const [passMarks, setPassMarks] = useState(90.0);
  const [negativeMarking, setNegativeMarking] = useState(0.0);
  const [submitting, setSubmitting] = useState(false);

  const fetchTests = async () => {
    try {
      setLoading(true);
      const data = await api.getMockTests();
      setTests(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTests();
  }, []);

  const handleCreateTest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await api.createMockTest({
        title_ta: titleTa,
        title_en: titleEn,
        description_ta: descTa,
        description_en: descEn,
        exam_type: examType,
        duration_minutes: duration,
        total_questions: totalQuestions,
        total_marks: totalMarks,
        pass_marks: passMarks,
        negative_marking: negativeMarking,
        marks_per_question: totalMarks / totalQuestions,
        is_free: true,
      });
      setShowCreateModal(false);
      fetchTests();
    } catch (err: any) {
      alert(err.message || 'Failed to create mock test');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Mock Examination Engine Settings</h1>
          <p className="text-xs text-slate-500">Configure examination duration, negative marking, and question sets.</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold shadow transition flex items-center justify-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create Mock Examination</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tests.map((t) => (
          <div key={t.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-subtle space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded">
                {t.exam_type}
              </span>
              <span className="text-xs font-bold text-emerald-600">Active</span>
            </div>
            <h2 className="text-base font-bold text-slate-900">{t.title_ta || t.title_en}</h2>
            <p className="text-xs text-slate-500">{t.description_ta || t.description_en}</p>

            <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 text-center text-xs">
              <div>
                <span className="text-slate-400 block text-[10px]">Duration</span>
                <span className="font-bold">{t.duration_minutes}m</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Questions</span>
                <span className="font-bold">{t.total_questions} Qs</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Total Marks</span>
                <span className="font-bold">{t.total_marks} Marks</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl border border-slate-100 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">Create Mock Examination</h2>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTest} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Title (Tamil)</label>
                <input
                  required
                  type="text"
                  value={titleTa}
                  onChange={(e) => setTitleTa(e.target.value)}
                  placeholder="TNPSC குரூப் 4 மாதிரித் தேர்வு - 02"
                  className="w-full p-2.5 rounded-xl border border-slate-200 font-tamil"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Title (English)</label>
                <input
                  required
                  type="text"
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  placeholder="TNPSC Group 4 Full Mock Test - 02"
                  className="w-full p-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Duration (Minutes)</label>
                  <input
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(parseInt(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Total Questions</label>
                  <input
                    type="number"
                    value={totalQuestions}
                    onChange={(e) => setTotalQuestions(parseInt(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Total Marks</label>
                  <input
                    type="number"
                    value={totalMarks}
                    onChange={(e) => setTotalMarks(parseFloat(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Pass Marks Threshold</label>
                  <input
                    type="number"
                    value={passMarks}
                    onChange={(e) => setPassMarks(parseFloat(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold shadow"
                >
                  {submitting ? 'Creating...' : 'Create Test'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
