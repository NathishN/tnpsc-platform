import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FileText, Search, Bookmark, Eye, Clock,
  BookmarkCheck, BookOpen, Download, X, RefreshCw,
  Printer, StickyNote, Plus, Trash2, Maximize2, Minimize2,
  ExternalLink, Calendar, Layers, Award, Filter, FolderOpen,
  PlayCircle, Youtube, CheckCircle2
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { StudyMaterial, StudentNote } from '../types';
import { LanguageToggle } from '../components/LanguageToggle';
import {
  OFFICIAL_QUESTION_PAPERS,
  OfficialQuestionPaper,
} from '../data/officialQuestionPapers';
import { YOUTUBE_STUDY_CHANNELS } from '../data/youtubeChannelsData';

type HubSection = 'question_papers' | 'videos' | 'notes';
type GroupFilter = 'ALL' | 'GROUP_1' | 'GROUP_2' | 'GROUP_4';
type StageFilter = 'ALL' | 'Prelims' | 'Mains' | 'Single Stage';
type OrganizeMode = 'group_wise' | 'year_wise';

const GROUP_META: Record<
  'GROUP_1' | 'GROUP_2' | 'GROUP_4',
  {
    titleEn: string;
    titleTa: string;
    subtitleEn: string;
    subtitleTa: string;
    badgeCls: string;
    barCls: string;
    borderHoverCls: string;
    btnCls: string;
  }
> = {
  GROUP_1: {
    titleEn: 'TNPSC Group 1 Services (CCSE-I)',
    titleTa: 'டிஎன்பிஎஸ்சி குரூப் 1 தேர்வுகள் (CCSE-I)',
    subtitleEn: 'Deputy Collector, DSP, Assistant Commissioner • Degree Standard Prelims & Descriptive Mains Papers',
    subtitleTa: 'துணை ஆட்சியர், டிஎஸ்பி, உதவி ஆணையர் • பட்டப்படிப்பு தரம் முதல்நிலை & முதன்மைத் தேர்வு வினாத்தாள்கள்',
    badgeCls: 'bg-amber-50 text-amber-900 border-amber-200',
    barCls: 'from-amber-400 to-orange-500',
    borderHoverCls: 'hover:border-amber-300',
    btnCls: 'bg-amber-600 hover:bg-amber-700 text-white',
  },
  GROUP_2: {
    titleEn: 'TNPSC Group 2 & 2A Services (CCSE-II)',
    titleTa: 'டிஎன்பிஎஸ்சி குரூப் 2 & 2A தேர்வுகள் (CCSE-II)',
    subtitleEn: 'Sub-Registrar, Municipal Commissioner, ASO • Prelims (GS + Language) & Descriptive Mains Papers',
    subtitleTa: 'சார்பதிவாளர், நகராட்சி ஆணையர், உதவி பிரிவு அலுவலர் • முதல்நிலை & முதன்மைத் தேர்வு வினாத்தாள்கள்',
    badgeCls: 'bg-indigo-50 text-indigo-900 border-indigo-200',
    barCls: 'from-indigo-500 to-violet-600',
    borderHoverCls: 'hover:border-indigo-300',
    btnCls: 'bg-indigo-600 hover:bg-indigo-700 text-white',
  },
  GROUP_4: {
    titleEn: 'TNPSC Group 4 & VAO Services (CCSE-IV)',
    titleTa: 'டிஎன்பிஎஸ்சி குரூப் 4 & VAO தேர்வுகள் (CCSE-IV)',
    subtitleEn: 'VAO, Junior Assistant, Typist • SSLC Standard General Tamil, General English & General Studies Papers',
    subtitleTa: 'கிராம நிர்வாக அலுவலர், இளநிலை உதவியாளர் • பொதுத் தமிழ், பொது ஆங்கிலம் & பொது அறிவு வினாத்தாள்கள்',
    badgeCls: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    barCls: 'from-emerald-500 to-teal-600',
    borderHoverCls: 'hover:border-emerald-300',
    btnCls: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  },
};

export const StudyMaterialsPage: React.FC = () => {
  const { language } = useLanguage();
  const [searchParams] = useSearchParams();
  const initialChapterId = searchParams.get('chapter_id') || '';

  // Primary section switcher (defaults to Official Question Papers unless deep-linked from a syllabus chapter)
  const [activeSection, setActiveSection] = useState<HubSection>(
    initialChapterId ? 'notes' : 'question_papers'
  );

  // ==================== OFFICIAL QUESTION PAPERS STATE ====================
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('ALL');
  const [yearFilter, setYearFilter] = useState<number | 'ALL'>('ALL');
  const [stageFilter, setStageFilter] = useState<StageFilter>('ALL');
  const [organizeMode, setOrganizeMode] = useState<OrganizeMode>('group_wise');
  const [paperSearch, setPaperSearch] = useState('');
  const [previewPaper, setPreviewPaper] = useState<OfficialQuestionPaper | null>(null);
  const [pdfFullscreen, setPdfFullscreen] = useState(false);

  // ==================== DIGITAL STUDY NOTES STATE ====================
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
      // Filter out seeded question_paper & video items in the Notes tab so they don't duplicate the dedicated hubs
      setMaterials(data.filter((m) => m.material_type !== 'question_paper' && m.material_type !== 'video'));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, [selectedType, initialChapterId]);

  useEffect(() => {
    if (initialChapterId) {
      setActiveSection('notes');
    }
  }, [initialChapterId]);

  // Available years dynamically computed from selected group
  const availableYears = useMemo(() => {
    const base =
      groupFilter === 'ALL'
        ? OFFICIAL_QUESTION_PAPERS
        : OFFICIAL_QUESTION_PAPERS.filter((p) => p.group === groupFilter);
    return Array.from(new Set(base.map((p) => p.year))).sort((a, b) => b - a);
  }, [groupFilter]);

  // Reset year filter if switching to a group that doesn't have that year
  useEffect(() => {
    if (yearFilter !== 'ALL' && !availableYears.includes(yearFilter)) {
      setYearFilter('ALL');
    }
  }, [availableYears, yearFilter]);

  const groupCounts = useMemo(
    () => ({
      ALL: OFFICIAL_QUESTION_PAPERS.length,
      GROUP_1: OFFICIAL_QUESTION_PAPERS.filter((p) => p.group === 'GROUP_1').length,
      GROUP_2: OFFICIAL_QUESTION_PAPERS.filter((p) => p.group === 'GROUP_2').length,
      GROUP_4: OFFICIAL_QUESTION_PAPERS.filter((p) => p.group === 'GROUP_4').length,
    }),
    []
  );

  const filteredPapers = useMemo(() => {
    const q = paperSearch.trim().toLowerCase();
    return OFFICIAL_QUESTION_PAPERS.filter((p) => {
      if (groupFilter !== 'ALL' && p.group !== groupFilter) return false;
      if (yearFilter !== 'ALL' && p.year !== yearFilter) return false;
      if (stageFilter !== 'ALL' && p.stage !== stageFilter) return false;
      if (!q) return true;
      return (
        p.titleEn.toLowerCase().includes(q) ||
        p.titleTa.toLowerCase().includes(q) ||
        p.paperCode.toLowerCase().includes(q) ||
        p.descriptionEn.toLowerCase().includes(q) ||
        String(p.year).includes(q) ||
        p.medium.toLowerCase().includes(q)
      );
    });
  }, [groupFilter, yearFilter, stageFilter, paperSearch]);

  // Group-wise -> Year-wise nested structure
  const groupedByExamAndYear = useMemo(() => {
    const groups: ('GROUP_1' | 'GROUP_2' | 'GROUP_4')[] = ['GROUP_1', 'GROUP_2', 'GROUP_4'];
    return groups
      .map((g) => {
        const items = filteredPapers.filter((p) => p.group === g);
        const years = Array.from(new Set(items.map((i) => i.year))).sort((a, b) => b - a);
        return {
          group: g,
          total: items.length,
          yearBuckets: years.map((yr) => ({
            year: yr,
            papers: items.filter((i) => i.year === yr),
          })),
        };
      })
      .filter((g) => g.total > 0);
  }, [filteredPapers]);

  // Year-wise chronological structure across groups
  const groupedByYearOnly = useMemo(() => {
    const years = Array.from(new Set(filteredPapers.map((p) => p.year))).sort((a, b) => b - a);
    return years.map((yr) => ({
      year: yr,
      papers: filteredPapers.filter((p) => p.year === yr),
    }));
  }, [filteredPapers]);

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
      if (fullDetail.chapter_id) {
        const noteList = await api.getStudentNotes(fullDetail.chapter_id).catch(() => []);
        setNotes(noteList);
      }
    } catch {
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

  const renderPaperCard = (paper: OfficialQuestionPaper) => {
    const meta = GROUP_META[paper.group];
    return (
      <div
        key={paper.id}
        className={`group relative overflow-hidden bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 ${meta.borderHoverCls} shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-4`}
      >
        <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${meta.barCls}`} />

        <div className="space-y-2.5">
          {/* Badges Row */}
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md border ${meta.badgeCls}`}>
                {language === 'ta' ? paper.groupLabelTa : paper.groupLabelEn}
              </span>
              <span className="text-[11px] font-black px-2 py-0.5 rounded-md bg-slate-900 text-amber-300 font-mono">
                {paper.year}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                  paper.stage === 'Mains'
                    ? 'bg-purple-50 text-purple-800 border-purple-200'
                    : 'bg-sky-50 text-sky-800 border-sky-200'
                }`}
              >
                {language === 'ta' ? paper.stageTa : paper.stage}
              </span>
            </div>

            <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
              {paper.paperCode}
            </span>
          </div>

          {/* Title & Description */}
          <div>
            <h4 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug group-hover:text-indigo-900 transition-colors">
              {language === 'ta' ? paper.titleTa : paper.titleEn}
            </h4>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2">
              {language === 'ta' ? paper.descriptionTa : paper.descriptionEn}
            </p>
          </div>

          {/* Metadata Spec Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-600">
            <span className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200/80 font-semibold">
              {paper.pages} {language === 'ta' ? 'பக்கங்கள்' : 'Pages'}
            </span>
            {paper.questionsCount ? (
              <span className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200/80 font-semibold">
                {paper.questionsCount} {language === 'ta' ? 'வினாக்கள்' : 'MCQs'}
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200/80 font-semibold">
                {language === 'ta' ? 'விரிவான தாள்' : 'Descriptive'}
              </span>
            )}
            <span className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200/80 font-semibold">
              {paper.maxMarks} {language === 'ta' ? 'மதிப்பெண்கள்' : 'Marks'}
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200/80 text-slate-500">
              {paper.sizeMb} MB PDF
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setPreviewPaper(paper)}
            className="btn-press px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
          >
            <Eye className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>{language === 'ta' ? 'வினாத்தாள் பார்' : 'View PDF'}</span>
          </button>

          <a
            href={paper.fileUrl}
            download
            className="btn-press px-3 py-2 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span>{language === 'ta' ? 'பதிவிறக்கம்' : 'Download'}</span>
          </a>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-12 w-full">
      {/* 1. HERO HEADER */}
      <div className="bg-white p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-subtle flex flex-col lg:flex-row lg:items-center justify-between gap-5 print:hidden">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-bold">
              <BookOpen className="w-3.5 h-3.5" />
              <span>TNPSC Official Question Bank & Digital Library</span>
            </div>
            <LanguageToggle variant="navbar" />
          </div>
          <h1 className="text-xl sm:text-3xl font-black text-primary tracking-tight">
            {language === 'ta'
              ? 'அதிகாரப்பூர்வ வினாத்தாள்கள் & பாடக் குறிப்புகள்'
              : 'Study Materials & Official Question Papers'}
          </h1>
          <p className="text-xs sm:text-sm text-text-muted max-w-2xl">
            {language === 'ta'
              ? 'குரூப் 1, குரூப் 2/2A மற்றும் குரூப் 4 (2011–2026) அசல் TNPSC வினாத்தாள்கள் (PDF), தேர்ந்தெடுக்கப்பட்ட YouTube வீடியோ பாடத்தொகுப்புகள் மற்றும் சமச்சீர் கல்வி பாடக் குறிப்புகள்.'
              : 'Browse 46 authentic TNPSC Group 1, Group 2/2A & Group 4 previous year question paper PDFs (2011–2026), curated YouTube video coaching playlists, and Samacheer Kalvi study notes.'}
          </p>
        </div>

        {/* Primary Hub Section Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => setActiveSection('question_papers')}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition whitespace-nowrap ${
              activeSection === 'question_papers'
                ? 'bg-primary text-white shadow-sm'
                : 'text-slate-700 hover:bg-white/70'
            }`}
          >
            <FolderOpen className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              {language === 'ta'
                ? `அசல் வினாத்தாள்கள் (${OFFICIAL_QUESTION_PAPERS.length})`
                : `Question Papers (${OFFICIAL_QUESTION_PAPERS.length})`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('videos')}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition whitespace-nowrap ${
              activeSection === 'videos'
                ? 'bg-primary text-white shadow-sm'
                : 'text-slate-700 hover:bg-white/70'
            }`}
          >
            <PlayCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>
              {language === 'ta'
                ? `வீடியோ வகுப்புகள் (${YOUTUBE_STUDY_CHANNELS.length})`
                : `Video Playlists (${YOUTUBE_STUDY_CHANNELS.length})`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('notes')}
            className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition whitespace-nowrap ${
              activeSection === 'notes'
                ? 'bg-primary text-white shadow-sm'
                : 'text-slate-700 hover:bg-white/70'
            }`}
          >
            <FileText className="w-4 h-4 text-teal-400 shrink-0" />
            <span>
              {language === 'ta' ? 'பாடக் குறிப்புகள்' : 'Study Notes'}
            </span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          SECTION A: OFFICIAL TNPSC PREVIOUS YEAR QUESTION PAPERS (46 PDFs)
         ===================================================================== */}
      {activeSection === 'question_papers' && (
        <div className="space-y-6">
          {/* Group-wise Quick Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              {
                key: 'ALL' as GroupFilter,
                labelEn: 'All TNPSC Groups',
                labelTa: 'அனைத்துத் தேர்வுகள்',
                subEn: '2011 – 2026 Archive',
                subTa: '2011 – 2026 தொகுப்பு',
                count: groupCounts.ALL,
                activeCls: 'border-slate-900 bg-slate-900 text-white',
                pillCls: 'bg-white/15 text-amber-300',
              },
              {
                key: 'GROUP_1' as GroupFilter,
                labelEn: 'Group 1 (CCSE-I)',
                labelTa: 'குரூப் 1 தேர்வு',
                subEn: 'Prelims & Mains (2011–2026)',
                subTa: 'முதல்நிலை & முதன்மை',
                count: groupCounts.GROUP_1,
                activeCls: 'border-amber-600 bg-amber-600 text-white',
                pillCls: 'bg-amber-50 text-amber-800',
              },
              {
                key: 'GROUP_2' as GroupFilter,
                labelEn: 'Group 2 & 2A (CCSE-II)',
                labelTa: 'குரூப் 2 & 2A தேர்வு',
                subEn: 'Prelims & Mains (2011–2026)',
                subTa: 'முதல்நிலை & முதன்மை',
                count: groupCounts.GROUP_2,
                activeCls: 'border-indigo-600 bg-indigo-600 text-white',
                pillCls: 'bg-indigo-50 text-indigo-800',
              },
              {
                key: 'GROUP_4' as GroupFilter,
                labelEn: 'Group 4 & VAO',
                labelTa: 'குரூப் 4 & VAO',
                subEn: 'GT, GE & GS (2011–2025)',
                subTa: 'தமிழ், ஆங்கிலம் & பொது அறிவு',
                count: groupCounts.GROUP_4,
                activeCls: 'border-emerald-600 bg-emerald-600 text-white',
                pillCls: 'bg-emerald-50 text-emerald-800',
              },
            ].map((card) => {
              const isSelected = groupFilter === card.key;
              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => setGroupFilter(card.key)}
                  className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2 ${
                    isSelected
                      ? `${card.activeCls} shadow-md`
                      : 'bg-white border-slate-200 hover:border-slate-300 text-slate-900 shadow-2xs'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="text-xs sm:text-sm font-extrabold truncate">
                      {language === 'ta' ? card.labelTa : card.labelEn}
                    </span>
                    <span
                      className={`text-[11px] font-black px-2 py-0.5 rounded-full shrink-0 ${
                        isSelected ? 'bg-white/20 text-white' : card.pillCls
                      }`}
                    >
                      {card.count} PDFs
                    </span>
                  </div>
                  <span className={`text-[11px] ${isSelected ? 'text-white/80' : 'text-slate-500'}`}>
                    {language === 'ta' ? card.subTa : card.subEn}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search + Stage + View Mode + Year Filter Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Search Input */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={paperSearch}
                  onChange={(e) => setPaperSearch(e.target.value)}
                  placeholder={
                    language === 'ta'
                      ? 'ஆண்டு (2025), தேர்வு குறியீடு (CCSE4GT), பொதுத் தமிழ், Mains தேடுக...'
                      : 'Search by year (2026, 2024), code (CCSEI-P26, GS1902), Prelims, Mains, Tamil...'
                  }
                  className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                {paperSearch && (
                  <button
                    type="button"
                    onClick={() => setPaperSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Stage Filter & Organize Mode */}
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={stageFilter}
                  onChange={(e) => setStageFilter(e.target.value as StageFilter)}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 focus:outline-none"
                >
                  <option value="ALL">{language === 'ta' ? 'அனைத்து நிலைகள்' : 'All Exam Stages'}</option>
                  <option value="Prelims">{language === 'ta' ? 'முதல்நிலை (Prelims)' : 'Prelims (Objective)'}</option>
                  <option value="Mains">{language === 'ta' ? 'முதன்மை (Mains)' : 'Mains (Descriptive)'}</option>
                  <option value="Single Stage">{language === 'ta' ? 'ஒற்றை நிலை (Group 4)' : 'Single Stage (Group 4)'}</option>
                </select>

                <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setOrganizeMode('group_wise')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
                      organizeMode === 'group_wise'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{language === 'ta' ? 'குரூப் வாரி' : 'Group-wise'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrganizeMode('year_wise')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
                      organizeMode === 'year_wise'
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5 text-amber-600" />
                    <span>{language === 'ta' ? 'ஆண்டு வாரி' : 'Year-wise'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Year-wise Horizontal Pill Rail */}
            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span className="font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Filter className="w-3 h-3 text-indigo-600" />
                  {language === 'ta' ? 'ஆண்டு வாரியாக வடிகட்டுக:' : 'Filter by Examination Year:'}
                </span>
                <span className="font-semibold text-slate-700">
                  {language === 'ta'
                    ? `${filteredPapers.length} வினாத்தாள்கள்`
                    : `Showing ${filteredPapers.length} of ${OFFICIAL_QUESTION_PAPERS.length} papers`}
                </span>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                <button
                  type="button"
                  onClick={() => setYearFilter('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap shrink-0 ${
                    yearFilter === 'ALL'
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {language === 'ta' ? 'அனைத்து ஆண்டுகள்' : 'All Years'}
                </button>
                {availableYears.map((yr) => {
                  const yrCount = OFFICIAL_QUESTION_PAPERS.filter(
                    (p) => (groupFilter === 'ALL' || p.group === groupFilter) && p.year === yr
                  ).length;
                  return (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setYearFilter(yr)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition whitespace-nowrap shrink-0 flex items-center gap-1 ${
                        yearFilter === yr
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-800'
                      }`}
                    >
                      <span>{yr}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                          yearFilter === yr ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                        }`}
                      >
                        {yrCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Question Paper Results */}
          {filteredPapers.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 space-y-3">
              <FileText className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">
                {language === 'ta' ? 'வினாத்தாள்கள் எதுவும் கிடைக்கவில்லை' : 'No question papers match your filter'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setGroupFilter('ALL');
                  setYearFilter('ALL');
                  setStageFilter('ALL');
                  setPaperSearch('');
                }}
                className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold"
              >
                {language === 'ta' ? 'வடிகட்டிகளை மீட்டமை' : 'Reset All Filters'}
              </button>
            </div>
          ) : organizeMode === 'group_wise' ? (
            /* GROUP-WISE -> YEAR-WISE NESTED DISPLAY */
            <div className="space-y-8">
              {groupedByExamAndYear.map((section) => {
                const gMeta = GROUP_META[section.group];
                return (
                  <section
                    key={section.group}
                    className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 p-4 sm:p-6 shadow-2xs space-y-6"
                  >
                    {/* Group Section Banner */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Award className="w-5 h-5 text-amber-500 shrink-0" />
                          <h2 className="text-lg sm:text-xl font-black text-slate-900">
                            {language === 'ta' ? gMeta.titleTa : gMeta.titleEn}
                          </h2>
                          <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${gMeta.badgeCls}`}>
                            {section.total} {language === 'ta' ? 'வினாத்தாள்கள்' : 'Official Papers'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {language === 'ta' ? gMeta.subtitleTa : gMeta.subtitleEn}
                        </p>
                      </div>
                    </div>

                    {/* Year Sub-sections inside each Group */}
                    <div className="space-y-6">
                      {section.yearBuckets.map((yb) => (
                        <div key={`${section.group}-${yb.year}`} className="space-y-3">
                          <div className="flex items-center gap-2.5">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 text-white text-xs font-black font-mono">
                              <Calendar className="w-3.5 h-3.5 text-amber-400" />
                              {yb.year} {language === 'ta' ? 'தேர்வு வினாத்தாள்கள்' : 'Examination'}
                            </span>
                            <span className="text-xs font-semibold text-slate-400">
                              ({yb.papers.length} {yb.papers.length === 1 ? 'Paper' : 'Papers'})
                            </span>
                            <div className="flex-1 h-px bg-slate-100" />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {yb.papers.map((paper) => renderPaperCard(paper))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            /* YEAR-WISE CHRONOLOGICAL ARCHIVE DISPLAY */
            <div className="space-y-6">
              {groupedByYearOnly.map((yb) => (
                <section
                  key={yb.year}
                  className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 p-4 sm:p-6 shadow-2xs space-y-4"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 text-amber-300 text-sm font-black font-mono">
                        <Calendar className="w-4 h-4" />
                        {yb.year}
                      </span>
                      <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                        {language === 'ta'
                          ? `${yb.year} அதிகாரப்பூர்வ TNPSC வினாத்தாள்கள்`
                          : `${yb.year} Official TNPSC Question Papers`}
                      </h2>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                      {yb.papers.length} {yb.papers.length === 1 ? 'PDF' : 'PDFs'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {yb.papers.map((paper) => renderPaperCard(paper))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          SECTION B: CURATED YOUTUBE VIDEO COACHING CHANNELS & PLAYLISTS
         ===================================================================== */}
      {activeSection === 'videos' && (
        <div className="space-y-6 animate-page">
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/30 text-rose-200 text-[11px] font-extrabold uppercase tracking-wider">
                <Youtube className="w-3.5 h-3.5 text-rose-400" />
                <span>{language === 'ta' ? 'இலவச வீடியோ பயிற்சித் தொகுப்புகள்' : 'Curated Free Video Coaching Channels'}</span>
              </div>
              <h2 className="text-lg sm:text-2xl font-black tracking-tight">
                {language === 'ta'
                  ? 'TNPSC YouTube பாடத்திட்ட வீடியோ வகுப்புகள் & Playlists'
                  : 'TNPSC YouTube Video Lecture Playlists (6th–12th Samacheer)'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                {language === 'ta'
                  ? 'குரூப் 1, குரூப் 2/2A மற்றும் குரூப் 4 தேர்வுகளுக்கான சமச்சீர் பாடப்புத்தக வகுப்புகள், One-Shot மாரத்தான் திருப்புதல் மற்றும் PYQ விளக்க வீடியோக்கள்.'
                  : 'Direct access to structured Samacheer Kalvi video playlists, full-subject marathon revisions, and PYQ walkthroughs for Group 1, Group 2/2A, and Group 4.'}
              </p>
            </div>
            <span className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-extrabold text-amber-300 shrink-0 self-start sm:self-center">
              {YOUTUBE_STUDY_CHANNELS.length} {language === 'ta' ? 'சிறப்பு சேனல்கள்' : 'Verified Channels'}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
            {YOUTUBE_STUDY_CHANNELS.map((ch) => (
              <div
                key={ch.id}
                className="group relative overflow-hidden bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 hover:border-slate-300 shadow-subtle hover:shadow-premium transition-all p-5 sm:p-6 flex flex-col justify-between gap-5"
              >
                <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${ch.accentBarCls}`} />

                <div className="space-y-4">
                  {/* Channel Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-2xl bg-rose-600 text-white flex items-center justify-center shadow-xs shrink-0">
                        <PlayCircle className="w-6 h-6" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug truncate">
                          {language === 'ta' ? ch.nameTa : ch.nameEn}
                        </h3>
                        <p className="text-xs font-mono font-bold text-slate-500 truncate">{ch.handle}</p>
                      </div>
                    </div>
                  </div>

                  {/* Educator & Exam Chips */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-md border ${ch.badgeCls}`}>
                      {language === 'ta' ? ch.languageMediumTa : ch.languageMediumEn}
                    </span>
                    {ch.targetExams.map((ex) => (
                      <span
                        key={ex}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700"
                      >
                        {ex}
                      </span>
                    ))}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {language === 'ta' ? ch.descriptionTa : ch.descriptionEn}
                  </p>

                  {/* Key Playlists Covered */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      {language === 'ta' ? 'முக்கிய வீடியோ தொகுப்புகள்:' : 'Key Playlists Available:'}
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-800">
                      {(language === 'ta' ? ch.keyPlaylistsTa : ch.keyPlaylistsEn).map((pl, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{pl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Action Links */}
                <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <a
                    href={ch.playlistsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-press px-3.5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-2xs transition"
                  >
                    <PlayCircle className="w-4 h-4 shrink-0" />
                    <span>{language === 'ta' ? 'Playlists திற' : 'Open Playlists'}</span>
                    <ExternalLink className="w-3 h-3 shrink-0 opacity-80" />
                  </a>

                  <a
                    href={ch.channelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-press px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
                  >
                    <Youtube className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>{language === 'ta' ? 'சேனல் பக்கம்' : 'Visit Channel'}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          SECTION C: DIGITAL STUDY NOTES & SAMACHEER SUMMARIES
         ===================================================================== */}
      {activeSection === 'notes' && (
        <div className="space-y-6">
          {/* Search + Type Filters */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
              {[
                { key: 'all', label_en: 'All Notes', label_ta: 'அனைத்தும்' },
                { key: 'notes', label_en: 'Quick Revision Notes', label_ta: 'சுருக்கக் குறிப்புகள்' },
                { key: 'summary', label_en: 'Chapter Summaries', label_ta: 'பாடச் சுருக்கம்' },
                { key: 'pdf', label_en: 'Standard Reference', label_ta: 'பாடநூல் வழிகாட்டி' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setSelectedType(tab.key)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap shrink-0 ${
                    selectedType === tab.key
                      ? 'bg-primary text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {language === 'ta' ? tab.label_ta : tab.label_en}
                </button>
              ))}
            </div>

            <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={language === 'ta' ? 'பாடக் குறிப்புகளைத் தேடுங்கள்...' : 'Search study notes...'}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-secondary/20 focus:border-secondary transition shadow-2xs"
              />
            </form>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <RefreshCw className="w-8 h-8 text-secondary animate-spin" />
            </div>
          ) : materials.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-subtle space-y-3">
              <FileText className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">No study notes match your filter</h3>
              <p className="text-xs text-slate-400">
                Try resetting the search query or switch to the Official Question Papers tab above.
              </p>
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
        </div>
      )}

      {/* =====================================================================
          INLINE PDF VIEWER MODAL FOR OFFICIAL QUESTION PAPERS
         ===================================================================== */}
      {previewPaper && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
          <div
            className={`bg-white rounded-2xl sm:rounded-3xl w-full flex flex-col shadow-2xl overflow-hidden border border-slate-200 transition-all ${
              pdfFullscreen ? 'max-w-7xl h-[96dvh]' : 'max-w-5xl h-[90dvh]'
            }`}
          >
            {/* PDF Viewer Header */}
            <div className="p-3.5 sm:p-5 border-b border-slate-200 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-400 text-slate-950">
                    {previewPaper.groupLabelEn} • {previewPaper.year}
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white/15 text-slate-200">
                    {previewPaper.paperCode}
                  </span>
                  <span className="text-[10px] text-slate-300 hidden sm:inline">
                    {previewPaper.pages} Pages • {previewPaper.sizeMb} MB
                  </span>
                </div>
                <h2 className="text-xs sm:text-base font-extrabold truncate">
                  {language === 'ta' ? previewPaper.titleTa : previewPaper.titleEn}
                </h2>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={previewPaper.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1 transition"
                  title="Open PDF in new browser tab"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{language === 'ta' ? 'புதிய தாவல்' : 'New Tab'}</span>
                </a>
                <a
                  href={previewPaper.fileUrl}
                  download
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{language === 'ta' ? 'பதிவிறக்கம்' : 'Download'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPdfFullscreen((v) => !v)}
                  className="hidden sm:inline-flex p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
                  title="Toggle Fullscreen"
                >
                  {pdfFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewPaper(null)}
                  className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
                  aria-label="Close PDF viewer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Embedded PDF Frame */}
            <div className="flex-1 bg-slate-100 relative">
              <iframe
                src={previewPaper.fileUrl}
                title={previewPaper.titleEn}
                className="w-full h-full border-0"
              />
            </div>

            {/* Mobile-friendly bottom bar fallback if mobile browser doesn't inline large PDFs */}
            <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-500 text-[11px]">
                {language === 'ta'
                  ? 'மொபைலில் PDF முழுத்திரையில் திறக்க "புதிய தாவல்" அல்லது "பதிவிறக்கம்" பயன்படுத்தவும்.'
                  : 'Tip: On mobile browsers, tap "Open Full PDF" or "Download" for native pinch-to-zoom.'}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={previewPaper.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center gap-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{language === 'ta' ? 'முழு PDF திற' : 'Open Full PDF'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewPaper(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 font-bold text-xs"
                >
                  {language === 'ta' ? 'மூடுக' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          DIGITAL STUDY NOTES READER MODAL WITH PERSONAL NOTES & PRINT
         ===================================================================== */}
      {activeMaterial && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
          <div
            className={`bg-white rounded-3xl w-full flex flex-col shadow-2xl overflow-hidden border border-slate-100 transition-all ${
              distractionFree ? 'max-w-5xl h-[95vh]' : 'max-w-4xl max-h-[90vh]'
            }`}
          >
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

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
              {activeMaterial.file_url && activeMaterial.file_url.endsWith('.pdf') && (
                <div className="h-[60vh] rounded-2xl overflow-hidden border border-slate-200">
                  <iframe
                    src={activeMaterial.file_url}
                    title={activeMaterial.title_en}
                    className="w-full h-full border-0"
                  />
                </div>
              )}

              <div className="text-sm text-slate-800 leading-relaxed font-sans whitespace-pre-line font-tamil prose max-w-none">
                {language === 'ta'
                  ? activeMaterial.content_text_ta || activeMaterial.content_text_en
                  : activeMaterial.content_text_en || activeMaterial.content_text_ta}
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

                {notes.length > 0 && (
                  <div className="space-y-2">
                    {notes.map((n) => (
                      <div
                        key={n.id}
                        className="p-3.5 rounded-xl bg-amber-50/40 border border-amber-200 flex items-start justify-between gap-3 text-xs"
                      >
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
            <div className="p-4 border-t border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2 print:hidden">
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
