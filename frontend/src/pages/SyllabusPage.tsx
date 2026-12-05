import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen, CheckCircle2, Circle, ChevronDown, ChevronUp,
  FileText, RefreshCw, ArrowRight, Layers, GraduationCap,
  Sparkles, Check, Clock
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { Subject, Chapter, SyllabusUnit } from '../types';

export const SyllabusPage: React.FC = () => {
  const { language } = useLanguage();
  const [currentExam, setCurrentExam] = useState<string>(() => localStorage.getItem('tnpsc_target_exam') || 'GROUP_1');
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [units, setUnits] = useState<SyllabusUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'units' | 'chapters'>('units');

  const fetchSyllabusData = async (examCode: string) => {
    try {
      setLoading(true);
      const [subs, uList] = await Promise.all([
        api.getSyllabus(),
        api.getSyllabusUnits(examCode).catch(() => []),
      ]);
      setSubjects(subs);
      setUnits(uList);
      if (subs.length > 0) {
        setExpandedSubject(subs[0].id);
      }
    } catch (err) {
      console.error('Failed to load syllabus:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSyllabusData(currentExam);
  }, [currentExam]);

  const handleExamChange = (examCode: string) => {
    setCurrentExam(examCode);
    localStorage.setItem('tnpsc_target_exam', examCode);
    window.dispatchEvent(new Event('targetExamChanged'));
  };

  const handleToggleChapter = async (chapId: string) => {
    try {
      const res = await api.toggleChapterComplete(chapId);
      setSubjects((prev) =>
        prev.map((sub) => ({
          ...sub,
          chapters: sub.chapters.map((c) =>
            c.id === chapId ? { ...c, is_completed: res.is_completed } : c
          ),
          completed_chapters: sub.chapters.reduce((acc, c) => {
            if (c.id === chapId) return acc + (res.is_completed ? 1 : -1);
            return acc + (c.is_completed ? 1 : 0);
          }, 0),
        }))
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 pb-12 w-full">
      {/* 1. CLEAN TOP TITLE & EXAM SELECTOR */}
      <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold border border-slate-200/70">
            <GraduationCap className="w-3.5 h-3.5 text-slate-500" />
            <span>Official Commission Curriculum</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {currentExam === 'GROUP_1'
              ? language === 'ta'
                ? 'டிஎன்பிஎஸ்சி குரூப் 1 அதிகாரப்பூர்வ பாடத்திட்டம்'
                : 'TNPSC Group 1 Examination Syllabus'
              : currentExam === 'GROUP_2'
              ? language === 'ta'
                ? 'டிஎன்பிஎஸ்சி குரூப் 2 & 2A அதிகாரப்பூர்வ பாடத்திட்டம்'
                : 'TNPSC Group 2 & 2A Examination Syllabus'
              : language === 'ta'
              ? 'டிஎன்பிஎஸ்சி குரூப் 4 அதிகாரப்பூர்வ பாடத்திட்டம்'
              : 'TNPSC Group 4 Examination Syllabus'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl">
            {currentExam === 'GROUP_1'
              ? 'Degree Standard curriculum covering 10 units for Prelims (200 Qs / 300 Marks) & Mains descriptive structure.'
              : currentExam === 'GROUP_2'
              ? 'Degree Standard curriculum covering 8 units: Part A GS (75Q), Part B Aptitude (25Q) & Part C Language (100Q).'
              : 'SSLC Standard curriculum covering Part A General Tamil (100Q), Part B GS (75Q) & Part C Aptitude (25Q).'}
          </p>
        </div>

        {/* Clean Segmented Exam Switcher */}
        <div className="grid grid-cols-3 md:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80 shrink-0 w-full md:w-auto">
          <button
            onClick={() => handleExamChange('GROUP_1')}
            className={`px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg transition whitespace-nowrap ${
              currentExam === 'GROUP_1'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Group 1
          </button>
          <button
            onClick={() => handleExamChange('GROUP_2')}
            className={`px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg transition whitespace-nowrap ${
              currentExam === 'GROUP_2'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Group 2 & 2A
          </button>
          <button
            onClick={() => handleExamChange('GROUP_4')}
            className={`px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg transition whitespace-nowrap ${
              currentExam === 'GROUP_4'
                ? 'bg-white text-slate-900 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Group 4 & VAO
          </button>
        </div>
      </div>

      {/* 2. ACADEMIC EXAMINATION SCHEME (EDITORIAL TABLE) */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {language === 'ta' ? 'தேர்வு முறை மற்றும் மதிப்பெண் பங்கீடு' : 'Scheme of Examination & Marks Distribution'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Duration: 3 Hours (180 Minutes) • 200 Questions • 300 Marks (1 Question = 1.5 Marks) • Minimum Qualifying: 90 / 300
            </p>
          </div>
          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200/60 self-start sm:self-auto">
            Option E Mandatory
          </span>
        </div>

        {/* Exam Breakdown Cards */}
        {currentExam === 'GROUP_1' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-gradient-to-br from-white to-indigo-50/70 border border-indigo-100 card-lift space-y-2">
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span>Preliminary Examination (Objective CBT)</span>
                <span className="text-slate-600">200 Qs / 300 Marks</span>
              </div>
              <ul className="space-y-1.5 text-slate-600 text-[11px]">
                <li>• <strong>General Studies (Units 1 to 9):</strong> 175 Questions (Degree Standard)</li>
                <li>• <strong>Aptitude and Mental Ability (Unit 10):</strong> 25 Questions (SSLC Standard)</li>
                <li>• <strong>Mandatory Option E:</strong> Answer not known / விடை தெரியவில்லை</li>
              </ul>
            </div>
            <div className="p-4 rounded-xl bg-gradient-to-br from-white to-indigo-50/70 border border-indigo-100 card-lift space-y-2">
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span>Main Written Examination (Descriptive)</span>
                <span className="text-slate-600">750 M + 100 M Viva</span>
              </div>
              <ul className="space-y-1.5 text-slate-600 text-[11px]">
                <li>• <strong>Paper I (TET):</strong> Compulsory Tamil Language Eligibility (100 Marks, Min 40%)</li>
                <li>• <strong>Paper II, III, IV:</strong> General Studies (250 Marks each)</li>
                <li>• <strong>Selection:</strong> Written Marks (750) + Interview (100) = 850 Marks</li>
              </ul>
            </div>
          </div>
        ) : currentExam === 'GROUP_2' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-gradient-to-br from-white to-indigo-50/70 border border-indigo-100 card-lift space-y-1.5">
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span>Part A: General Studies</span>
                <span className="text-slate-600">75 Qs</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Degree Standard: Science (~5Q), Geography (~5Q), History (~10Q), Polity (~15Q), Economy & TN Admin (~20Q), TN Culture (~20Q).
              </p>
            </div>
            <div className="p-4 rounded-xl bg-gradient-to-br from-white to-indigo-50/70 border border-indigo-100 card-lift space-y-1.5">
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span>Part B: Aptitude & Mental Ability</span>
                <span className="text-slate-600">25 Qs</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                SSLC Standard: Simplification, Percentages, HCF/LCM, Ratio, Compound Interest, Time & Work, Visual Reasoning.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-gradient-to-br from-white to-indigo-50/70 border border-indigo-100 card-lift space-y-1.5">
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span>Part C: General Tamil / English</span>
                <span className="text-slate-600">100 Qs</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                SSLC Standard: Grammar, Literature, Authors, Figures of Speech, Vocabulary (100 Questions / 150 Marks).
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-gradient-to-br from-white to-indigo-50/70 border border-indigo-100 card-lift space-y-1.5">
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span>Part A: General Tamil</span>
                <span className="text-slate-600">100 Qs / 150 M</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Mandatory Qualifying Gate: Minimum 60.0 / 150 Marks (40%). Grammar, Literature, Tamil Scholars.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-gradient-to-br from-white to-indigo-50/70 border border-indigo-100 card-lift space-y-1.5">
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span>Part B: General Studies</span>
                <span className="text-slate-600">75 Qs / 112.5 M</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                SSLC Standard: History, Polity, Economy, Science, Geography, Current Events.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-gradient-to-br from-white to-indigo-50/70 border border-indigo-100 card-lift space-y-1.5">
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span>Part C: Aptitude & Mental Ability</span>
                <span className="text-slate-600">25 Qs / 37.5 M</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                SSLC Standard: Simplification, HCF/LCM, Ratio, Compound Interest, Area, Volume, Time & Work.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 3. SYLLABUS UNITS & CHAPTER TRACKER */}
      <div className="space-y-4">
        {/* Sub-header & View Toggle */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="grid grid-cols-2 sm:flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80">
            <button
              onClick={() => setViewMode('units')}
              className={`px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg transition ${
                viewMode === 'units'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {currentExam === 'GROUP_1'
                ? 'Official 10 Units'
                : currentExam === 'GROUP_2'
                ? 'Official 8 Units'
                : 'Curriculum Units'}
            </button>
            <button
              onClick={() => setViewMode('chapters')}
              className={`px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg transition ${
                viewMode === 'chapters'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Chapters & Checklist
            </button>
          </div>

          <Link
            to="/mock-tests"
            className="btn-press btn-shine inline-flex items-center justify-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-lg bg-gradient-to-r from-rose-500 to-orange-500 text-white text-xs font-semibold shadow-glow-rose"
          >
            <span>Take Full Mock Test (200Q)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <RefreshCw className="w-6 h-6 text-slate-400 animate-spin" />
          </div>
        ) : viewMode === 'units' && units.length > 0 ? (
          /* UNITS GRID */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger">
            {units.map((unit, ui) => {
              const tone = [
                { bar: 'from-violet-500 to-indigo-500', chip: 'text-violet-700 bg-violet-50', link: 'text-violet-700' },
                { bar: 'from-rose-500 to-orange-500', chip: 'text-rose-700 bg-rose-50', link: 'text-rose-700' },
                { bar: 'from-amber-400 to-orange-500', chip: 'text-amber-800 bg-amber-50', link: 'text-amber-700' },
                { bar: 'from-emerald-400 to-teal-500', chip: 'text-emerald-700 bg-emerald-50', link: 'text-emerald-700' },
                { bar: 'from-sky-400 to-blue-500', chip: 'text-sky-700 bg-sky-50', link: 'text-sky-700' },
                { bar: 'from-fuchsia-500 to-pink-500', chip: 'text-fuchsia-700 bg-fuchsia-50', link: 'text-fuchsia-700' },
              ][ui % 6];
              return (
              <div
                key={unit.id}
                className="group card-lift relative overflow-hidden bg-white rounded-2xl p-5 pl-6 border border-slate-200/80 shadow-xs space-y-3 flex flex-col justify-between"
              >
                <span className={`absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b ${tone.bar} transition-all duration-300 group-hover:w-2`} />
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${tone.chip}`}>
                      Unit {unit.unit_number} ({unit.unit_code})
                    </span>
                    <span className="text-[11px] sm:text-xs font-semibold text-slate-700 bg-slate-50 px-2 py-0.5 rounded border border-slate-200/60">
                      ~{unit.allocated_questions} Qs ({unit.allocated_questions * 1.5} M)
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">
                    {language === 'ta' ? unit.title_ta : unit.title_en}
                  </h3>

                  <p className="text-xs text-slate-500 leading-relaxed">
                    {language === 'ta' ? unit.description_ta || unit.description_en : unit.description_en}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium">
                  <Link
                    to={`/pyq?exam_name=${
                      currentExam === 'GROUP_1'
                        ? 'TNPSC Group 1'
                        : currentExam === 'GROUP_2'
                        ? 'TNPSC Group 2 / 2A'
                        : 'TNPSC Group 4'
                    }`}
                    className={`${tone.link} font-semibold flex items-center gap-1`}
                  >
                    <span>Practice Unit PYQs</span>
                    <ArrowRight className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                  <Link
                    to="/materials"
                    className="link-underline text-slate-400 hover:text-sky-600 text-[11px]"
                  >
                    Study Notes →
                  </Link>
                </div>
              </div>
              );
            })}
          </div>
        ) : (
          /* CHAPTERS CHECKLIST */
          <div className="space-y-3">
            {subjects.map((sub) => {
              const isExpanded = expandedSubject === sub.id;
              const completedCount = sub.chapters.filter((c) => c.is_completed).length;
              return (
                <div
                  key={sub.id}
                  className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden"
                >
                  <button
                    onClick={() => setExpandedSubject(isExpanded ? null : sub.id)}
                    className="group w-full px-5 py-4 flex items-center justify-between hover:bg-indigo-50/40 transition text-left"
                  >
                    <div className="space-y-0.5">
                      <h3 className="text-sm font-bold text-slate-900">
                        {language === 'ta' ? sub.title_ta : sub.title_en}
                      </h3>
                      <p className="text-xs text-slate-400">
                        {completedCount} of {sub.chapters.length} chapters completed
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-24 bg-slate-100 rounded-full h-1.5 overflow-hidden hidden sm:block">
                        <div
                          className="bg-gradient-to-r from-emerald-400 to-teal-500 h-full rounded-full transition-all duration-700 ease-out"
                          style={{
                            width: `${sub.chapters.length > 0 ? (completedCount / sub.chapters.length) * 100 : 0}%`,
                          }}
                        />
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-indigo-500 transition-transform" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 transition-transform group-hover:translate-y-0.5" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-5 pb-4 pt-1 border-t border-slate-100 space-y-2 bg-slate-50/40 stagger">
                      {sub.chapters.map((ch) => (
                        <div
                          key={ch.id}
                          onClick={() => handleToggleChapter(ch.id)}
                          className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 sm:p-2.5 rounded-lg border transition-all duration-200 cursor-pointer active:scale-[0.99] ${
                            ch.is_completed
                              ? 'bg-emerald-50/60 border-emerald-200/70'
                              : 'bg-white border-slate-200/70 hover:border-indigo-200 hover:bg-indigo-50/30'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all duration-300 shrink-0 ${
                                ch.is_completed
                                  ? 'bg-gradient-to-br from-emerald-500 to-teal-500 border-emerald-500 text-white scale-110 shadow-glow-teal'
                                  : 'border-slate-300 text-transparent group-hover:border-indigo-400'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </div>
                            <span className={`text-xs font-medium ${ch.is_completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                              {language === 'ta' ? ch.title_ta : ch.title_en}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 pl-8 sm:pl-0 shrink-0">
                            <Link
                              to={`/learn/${ch.id}`}
                              onClick={(e) => e.stopPropagation()}
                              className="text-[11px] font-bold text-indigo-600 hover:underline"
                            >
                              Open LMS
                            </Link>
                            <Link
                              to={`/materials?chapter_id=${ch.id}`}
                              onClick={(e) => e.stopPropagation()}
                              className="text-[11px] font-semibold text-slate-500 hover:text-slate-900 hover:underline"
                            >
                              Read Notes
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
