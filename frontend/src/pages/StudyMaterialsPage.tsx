import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FileText, Search, Bookmark, Eye, Clock, CheckCircle2,
  BookmarkCheck, BookOpen, Download, X, Sparkles, RefreshCw,
  Printer, StickyNote, Plus, Trash2, Maximize2, Minimize2
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { StudyMaterial, StudentNote } from '../types';
import { LanguageToggle } from '../components/LanguageToggle';

export const StudyMaterialsPage: React.FC = () => {
  const { language } = useLanguage();
  const [searchParams] = useSearchParams();
  const initialChapterId = searchParams.get('chapter_id') || '';

  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [activeMaterial, setActiveMaterial] = useState<StudyMaterial | null>(null);

  // Student Personal Notes inside reader
  const [notes, setNotes] = useState<StudentNote[]>([]);
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [distractionFree, setDistractionFree] = useState(false);

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const data = await api.getMaterials({
        chapter_id: initialChapterId || undefined,
        material_type: selectedType !== 'all' ? selectedType : undefined,
        search: search || undefined,
      });
      setMaterials(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, [selectedType, initialChapterId]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMaterials();
  };

  const handleToggleBookmark = async (matId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await api.toggleBookmarkMaterial(matId);
      setMaterials((prev) =>
        prev.map((m) => (m.id === matId ? { ...m, is_bookmarked: res.is_bookmarked } : m))
      );
      if (activeMaterial && activeMaterial.id === matId) {
        setActiveMaterial({ ...activeMaterial, is_bookmarked: res.is_bookmarked });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenMaterial = async (m: StudyMaterial) => {
    try {
      const fullDetail = await api.getMaterialDetail(m.id);
      setActiveMaterial(fullDetail);
      // Fetch notes for this chapter
      if (fullDetail.chapter_id) {
        const noteList = await api.getStudentNotes(fullDetail.chapter_id).catch(() => []);
        setNotes(noteList);
      }
    } catch (e) {
      setActiveMaterial(m);
    }
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim() || !activeMaterial) return;
    try {
      setSavingNote(true);
      const newNote = await api.createStudentNote({
        chapter_id: activeMaterial.chapter_id,
        material_id: activeMaterial.id,
        title: noteTitle || 'My Revision Note',
        content: noteContent,
      });
      setNotes((prev) => [newNote, ...prev]);
      setNoteTitle('');
      setNoteContent('');
      setShowNoteForm(false);
    } catch (err: any) {
      alert(err.message || 'Failed to save note');
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    try {
      await api.deleteStudentNote(noteId);
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
    } catch (e) {
      console.error(e);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-subtle flex flex-col md:flex-row md:items-center justify-between gap-6 print:hidden">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-bold">
              <BookOpen className="w-3.5 h-3.5" />
              <span>TNPSC Digital Notes & Samacheer Kalvi Library</span>
            </div>
            <LanguageToggle variant="navbar" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-primary tracking-tight">
            {language === 'ta' ? 'பாடக் குறிப்புகள் & டிஜிட்டல் புத்தகங்கள்' : 'Study Materials & High-Yield Notes'}
          </h1>
          <p className="text-xs sm:text-sm text-text-muted">
            {language === 'ta'
              ? 'சமச்சீர் கல்வி 6 முதல் 10-ஆம் வகுப்பு பாடங்களின் சுருக்கக் குறிப்புகள், சூத்திரங்கள் மற்றும் திருக்குறள் உரை.'
              : 'Samacheer Kalvi aligned revision notes, formulas, memory shortcuts, and bilingual literature analysis.'}
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={language === 'ta' ? 'பாடக் குறிப்புகளைத் தேடுங்கள்...' : 'Search study materials...'}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition shadow-2xs"
          />
        </form>
      </div>

      {/* Type Filters */}
      <div className="flex flex-wrap gap-2 print:hidden">
        {[
          { key: 'all', label_en: 'All Materials', label_ta: 'அனைத்தும்' },
          { key: 'notes', label_en: 'Quick Revision Notes', label_ta: 'சுருக்கக் குறிப்புகள்' },
          { key: 'summary', label_en: 'Chapter Summaries', label_ta: 'பாடச் சுருக்கம்' },
          { key: 'pdf', label_en: 'Standard Reference', label_ta: 'பாடநூல் வழிகாட்டி' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setSelectedType(tab.key)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              selectedType === tab.key
                ? 'bg-primary text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {language === 'ta' ? tab.label_ta : tab.label_en}
          </button>
        ))}
      </div>

      {/* Materials Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="w-8 h-8 text-secondary animate-spin" />
        </div>
      ) : materials.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-subtle">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No study materials match your filter</h3>
          <p className="text-xs text-slate-400 mt-1">Try resetting the search query or select all categories.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {materials.map((m) => (
            <div
              key={m.id}
              onClick={() => handleOpenMaterial(m)}
              className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle hover:shadow-premium hover:border-secondary/30 transition cursor-pointer flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase px-2.5 py-1 rounded-md bg-secondary-light text-secondary">
                    {m.subject_title_ta && language === 'ta' ? m.subject_title_ta : (m.subject_title_en || 'General')}
                  </span>
                  <button
                    onClick={(e) => handleToggleBookmark(m.id, e)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-amber-500 hover:bg-slate-50 transition"
                  >
                    {m.is_bookmarked ? (
                      <BookmarkCheck className="w-5 h-5 text-accent fill-accent" />
                    ) : (
                      <Bookmark className="w-5 h-5" />
                    )}
                  </button>
                </div>

                <h3 className="text-base font-bold text-slate-900 group-hover:text-secondary transition line-clamp-2">
                  {language === 'ta' ? m.title_ta : m.title_en}
                </h3>

                <p className="text-xs text-text-muted line-clamp-3 leading-relaxed">
                  {language === 'ta' ? m.description_ta : m.description_en}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {m.estimated_read_minutes} mins read
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" />
                    {m.views_count} views
                  </span>
                </div>
                <span className="font-bold text-secondary group-hover:underline flex items-center gap-1">
                  Read Notes →
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* READING MODAL / DIGITAL READER WITH PERSONAL NOTES & PDF EXPORT */}
      {activeMaterial && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
          <div className={`bg-white rounded-3xl w-full flex flex-col shadow-2xl overflow-hidden border border-slate-100 transition-all ${
            distractionFree ? 'max-w-5xl h-[95vh]' : 'max-w-4xl max-h-[90vh]'
          }`}>
            {/* Modal Header */}
            <div className="p-4 sm:p-6 border-b border-slate-100 flex items-start justify-between gap-2 bg-slate-50/70">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs bg-secondary-light text-secondary font-bold px-2 py-0.5 rounded">
                    {activeMaterial.material_type.toUpperCase()}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {activeMaterial.estimated_read_minutes} mins reading time
                  </span>
                </div>
                <h2 className="text-base sm:text-xl font-black text-slate-900">
                  {language === 'ta' ? activeMaterial.title_ta : activeMaterial.title_en}
                </h2>
              </div>
              
              <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                <button
                  onClick={() => setDistractionFree(!distractionFree)}
                  className="p-2 rounded-xl text-slate-500 hover:bg-slate-200 transition"
                  title="Toggle Distraction-free Mode"
                >
                  {distractionFree ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  onClick={handlePrint}
                  className="p-2 rounded-xl text-slate-500 hover:bg-slate-200 transition"
                  title="Print / Save as PDF"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveMaterial(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body: Text + Personal Notes split layout */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
              <div className="text-sm text-slate-800 leading-relaxed font-sans whitespace-pre-line font-tamil prose max-w-none">
                {language === 'ta'
                  ? (activeMaterial.content_text_ta || activeMaterial.content_text_en)
                  : (activeMaterial.content_text_en || activeMaterial.content_text_ta)}
              </div>

              {/* Personal Notes Section */}
              <div className="pt-8 border-t border-slate-200 space-y-4 print:hidden">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <StickyNote className="w-4 h-4 text-accent" />
                    <h3 className="text-sm font-bold text-slate-900">
                      {language === 'ta' ? 'எனது தனிப்பட்ட குறிப்புகள் (My Personal Notes)' : 'My Personal Revision Notes'}
                    </h3>
                  </div>
                  <button
                    onClick={() => setShowNoteForm(!showNoteForm)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Note</span>
                  </button>
                </div>

                {showNoteForm && (
                  <form onSubmit={handleCreateNote} className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-3">
                    <input
                      type="text"
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      placeholder="Note Title / தலைப்பு..."
                      className="w-full p-2.5 rounded-xl border border-amber-200 text-xs bg-white focus:outline-hidden"
                    />
                    <textarea
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      placeholder="Write your personal mnemonics, formulas, or doubts..."
                      rows={3}
                      className="w-full p-2.5 rounded-xl border border-amber-200 text-xs bg-white focus:outline-hidden"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowNoteForm(false)}
                        className="px-3 py-1.5 text-xs text-slate-500 font-bold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingNote}
                        className="px-4 py-1.5 rounded-xl bg-primary text-white text-xs font-bold disabled:opacity-50"
                      >
                        {savingNote ? 'Saving...' : 'Save Personal Note'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Notes List */}
                {notes.length > 0 && (
                  <div className="space-y-2">
                    {notes.map((n) => (
                      <div key={n.id} className="p-3.5 rounded-xl bg-amber-50/40 border border-amber-200 flex items-start justify-between gap-3 text-xs">
                        <div>
                          <h4 className="font-bold text-slate-900">{n.title}</h4>
                          <p className="text-slate-700 mt-1">{n.content}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteNote(n.id)}
                          className="text-slate-400 hover:text-rose-600 transition"
                          title="Delete Note"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between print:hidden">
              <button
                onClick={(e) => handleToggleBookmark(activeMaterial.id, e)}
                className="flex items-center gap-2 text-xs font-bold text-slate-700 px-3 py-2 rounded-xl border border-slate-200 hover:bg-white"
              >
                {activeMaterial.is_bookmarked ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 text-accent fill-accent" />
                    <span>Bookmarked</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" />
                    <span>Bookmark Material</span>
                  </>
                )}
              </button>

              <button
                onClick={() => setActiveMaterial(null)}
                className="px-5 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover transition"
              >
                Done Reading
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
