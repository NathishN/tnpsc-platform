import React, { useEffect, useState } from 'react';
import {
  BookOpen, Plus, CheckCircle2, Globe, EyeOff, History, Edit3, Search, X, ShieldCheck
} from 'lucide-react';
import { api } from '../../services/api';
import { EducationalChapter, ContentVersion } from '../../types';

const SUBJECT_CODES = [
  'GENERAL_TAMIL',
  'GENERAL_ENGLISH',
  'GENERAL_SCIENCE',
  'GEOGRAPHY',
  'HISTORY',
  'INDIAN_POLITY',
  'INDIAN_ECONOMY',
  'TN_DEVELOPMENT',
  'APTITUDE',
];

export const AdminContentPage: React.FC = () => {
  const [chapters, setChapters] = useState<EducationalChapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [showEditor, setShowEditor] = useState(false);
  const [editingChapter, setEditingChapter] = useState<EducationalChapter | null>(null);
  const [versionsModal, setVersionsModal] = useState<{ title: string; versions: ContentVersion[] } | null>(null);

  const [form, setForm] = useState({
    subject_code: 'INDIAN_POLITY',
    unit_code: 'UNIT_5_POLITY',
    chapter_number: 1,
    topic: '',
    title_en: '',
    title_ta: '',
    beginner_explanation_en: '',
    beginner_explanation_ta: '',
    detailed_notes_en: '',
    detailed_notes_ta: '',
    important_facts_text: '',
    revision_summary_en: '',
    difficulty: 'beginner',
    learning_duration_minutes: 30,
    change_summary: 'Initial chapter draft',
  });

  const loadChapters = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getAdminChapters({
        status: statusFilter !== 'all' ? statusFilter : undefined,
        search: search.trim() || undefined,
      });
      setChapters(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load content chapters');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChapters();
  }, [statusFilter]);

  const openCreate = () => {
    setEditingChapter(null);
    setForm({
      subject_code: 'INDIAN_POLITY',
      unit_code: 'UNIT_5_POLITY',
      chapter_number: 1,
      topic: '',
      title_en: '',
      title_ta: '',
      beginner_explanation_en: '',
      beginner_explanation_ta: '',
      detailed_notes_en: '',
      detailed_notes_ta: '',
      important_facts_text: '',
      revision_summary_en: '',
      difficulty: 'beginner',
      learning_duration_minutes: 30,
      change_summary: 'Initial chapter draft',
    });
    setShowEditor(true);
  };

  const openEdit = (ch: EducationalChapter) => {
    setEditingChapter(ch);
    setForm({
      subject_code: ch.subject_code,
      unit_code: ch.unit_code || '',
      chapter_number: ch.chapter_number,
      topic: ch.topic || '',
      title_en: ch.title_en,
      title_ta: ch.title_ta,
      beginner_explanation_en: ch.beginner_explanation_en || '',
      beginner_explanation_ta: ch.beginner_explanation_ta || '',
      detailed_notes_en: ch.detailed_notes_en || '',
      detailed_notes_ta: ch.detailed_notes_ta || '',
      important_facts_text: (ch.important_facts || []).join('\n'),
      revision_summary_en: ch.revision_summary_en || '',
      difficulty: ch.difficulty,
      learning_duration_minutes: ch.learning_duration_minutes,
      change_summary: 'Updated chapter notes',
    });
    setShowEditor(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const payload = {
      subject_code: form.subject_code,
      unit_code: form.unit_code || undefined,
      chapter_number: Number(form.chapter_number) || 1,
      topic: form.topic || undefined,
      title_en: form.title_en,
      title_ta: form.title_ta,
      beginner_explanation_en: form.beginner_explanation_en || undefined,
      beginner_explanation_ta: form.beginner_explanation_ta || undefined,
      detailed_notes_en: form.detailed_notes_en || undefined,
      detailed_notes_ta: form.detailed_notes_ta || undefined,
      important_facts: form.important_facts_text
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      revision_summary_en: form.revision_summary_en || undefined,
      difficulty: form.difficulty,
      learning_duration_minutes: Number(form.learning_duration_minutes) || 30,
      change_summary: form.change_summary || 'Updated chapter',
    };

    try {
      if (editingChapter) {
        await api.updateAdminChapter(editingChapter.id, payload);
      } else {
        await api.createAdminChapter(payload);
      }
      setShowEditor(false);
      await loadChapters();
    } catch (err: any) {
      setError(err.message || 'Failed to save chapter');
    }
  };

  const handleVerify = async (ch: EducationalChapter) => {
    try {
      await api.verifyAdminChapter(ch.id);
      await loadChapters();
    } catch (err: any) {
      setError(err.message || 'Verification failed');
    }
  };

  const handlePublish = async (ch: EducationalChapter) => {
    try {
      await api.publishAdminChapter(ch.id);
      await loadChapters();
    } catch (err: any) {
      setError(err.message || 'Publish failed');
    }
  };

  const handleUnpublish = async (ch: EducationalChapter) => {
    try {
      await api.unpublishAdminChapter(ch.id);
      await loadChapters();
    } catch (err: any) {
      setError(err.message || 'Unpublish failed');
    }
  };

  const handleShowVersions = async (ch: EducationalChapter) => {
    try {
      const versions = await api.getChapterVersions(ch.id);
      setVersionsModal({ title: ch.title_en, versions });
    } catch (err: any) {
      setError(err.message || 'Failed to fetch version history');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-amber-500" />
            <span>Centralized Content CMS</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Author, verify, version, and publish official bilingual TNPSC chapters. Unverified or AI-generated content cannot be published until verified.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-2 hover:bg-slate-800 transition"
        >
          <Plus className="w-4 h-4" />
          <span>New Chapter</span>
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadChapters()}
            placeholder="Search chapters by title or slug..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
        >
          <option value="all">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="unpublished">Unpublished</option>
        </select>
        <button
          onClick={loadChapters}
          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
        >
          Search
        </button>
      </div>

      {/* Chapters List */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500">Loading centralized chapters...</div>
        ) : chapters.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No centralized chapters created yet. Click &quot;New Chapter&quot; to add official content.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {chapters.map((ch) => (
              <div key={ch.id} className="p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/70">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                      {ch.subject_code}
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      v{ch.current_version}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                        ch.verification_status === 'verified'
                          ? 'bg-emerald-50 text-emerald-700'
                          : ch.verification_status === 'ai_generated'
                          ? 'bg-purple-50 text-purple-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {ch.verification_status}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                        ch.status === 'published'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {ch.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{ch.title_en}</h3>
                  <p className="text-xs text-slate-600">{ch.title_ta}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => openEdit(ch)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => handleShowVersions(ch)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-1"
                  >
                    <History className="w-3.5 h-3.5" /> History
                  </button>
                  {ch.verification_status !== 'verified' && (
                    <button
                      onClick={() => handleVerify(ch)}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 flex items-center gap-1"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" /> Verify
                    </button>
                  )}
                  {ch.status !== 'published' ? (
                    <button
                      onClick={() => handlePublish(ch)}
                      className="px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 flex items-center gap-1"
                    >
                      <Globe className="w-3.5 h-3.5" /> Publish
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUnpublish(ch)}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-100 text-amber-800 text-xs font-bold hover:bg-amber-200 flex items-center gap-1"
                    >
                      <EyeOff className="w-3.5 h-3.5" /> Unpublish
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showEditor && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-slate-900">
                {editingChapter ? `Edit Chapter (v${editingChapter.current_version})` : 'Create Educational Chapter'}
              </h2>
              <button type="button" onClick={() => setShowEditor(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Subject Code</label>
                <select
                  value={form.subject_code}
                  onChange={(e) => setForm({ ...form, subject_code: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                >
                  {SUBJECT_CODES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Chapter #</label>
                <input
                  type="number"
                  min={1}
                  value={form.chapter_number}
                  onChange={(e) => setForm({ ...form, chapter_number: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Duration (mins)</label>
                <input
                  type="number"
                  min={5}
                  value={form.learning_duration_minutes}
                  onChange={(e) => setForm({ ...form, learning_duration_minutes: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Title (English)</label>
                <input
                  required
                  value={form.title_en}
                  onChange={(e) => setForm({ ...form, title_en: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Title (Tamil)</label>
                <input
                  required
                  value={form.title_ta}
                  onChange={(e) => setForm({ ...form, title_ta: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Beginner Explanation (English)</label>
              <textarea
                rows={3}
                value={form.beginner_explanation_en}
                onChange={(e) => setForm({ ...form, beginner_explanation_en: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Detailed Notes (English)</label>
              <textarea
                rows={4}
                value={form.detailed_notes_en}
                onChange={(e) => setForm({ ...form, detailed_notes_en: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Important Facts (one per line)</label>
              <textarea
                rows={3}
                value={form.important_facts_text}
                onChange={(e) => setForm({ ...form, important_facts_text: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Change Summary (for Version History)</label>
              <input
                required
                value={form.change_summary}
                onChange={(e) => setForm({ ...form, change_summary: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{editingChapter ? 'Save New Version' : 'Create Draft'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Version History Modal */}
      {versionsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-slate-900">Version History: {versionsModal.title}</h2>
              <button onClick={() => setVersionsModal(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2">
              {versionsModal.versions.map((v) => (
                <div key={v.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span>Version {v.version_number}</span>
                    <span className="text-[11px] font-normal text-slate-500">
                      {new Date(v.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{v.change_summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
