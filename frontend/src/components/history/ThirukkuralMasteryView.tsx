import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  BookOpen,
  ListChecks,
  Sparkles,
  Eye,
  EyeOff,
  Award,
  Languages,
  Database,
  Lightbulb,
} from 'lucide-react';
import {
  THIRUKKURAL_THEMES,
  THIRUKKURAL_PYQ_2023,
  THIRUKKURAL_VOCABULARY,
  THIRUKKURAL_FALLBACK_COUPLETS,
  THIRUKKURAL_FALLBACK_MCQS,
  ThirukkuralCoupletItem,
} from '../../data/thirukkuralData';
import { ChapterMcq } from '../../data/pronounChapterData';
import { ChapterMcqPractice } from '../grammar/ChapterMcqPractice';

type KuralSubTab = 'couplets' | 'vocab-pyq' | 'practice';

export const ThirukkuralMasteryView: React.FC = () => {
  const [subTab, setSubTab] = useState<KuralSubTab>('couplets');
  const [couplets, setCouplets] = useState<ThirukkuralCoupletItem[]>(THIRUKKURAL_FALLBACK_COUPLETS);
  const [mcqs, setMcqs] = useState<ChapterMcq[]>(THIRUKKURAL_FALLBACK_MCQS);
  const [sourceMode, setSourceMode] = useState<'db' | 'local'>('local');

  const [selectedTheme, setSelectedTheme] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [vocabSearch, setVocabSearch] = useState('');
  const [hideMeanings, setHideMeanings] = useState(false);
  const [revealedKurals, setRevealedKurals] = useState<Record<number, boolean>>({});

  // Fetch live from FastAPI / SQLite DB, fallback seamlessly to local data if backend is offline
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch('/api/v1/thirukkural/couplets').then((r) => (r.ok ? r.json() : Promise.reject())),
      fetch('/api/v1/thirukkural/questions').then((r) => (r.ok ? r.json() : Promise.reject())),
    ])
      .then(([dbCouplets, dbQuestions]) => {
        if (cancelled) return;
        if (Array.isArray(dbCouplets) && dbCouplets.length > 0) {
          setCouplets(dbCouplets);
          setSourceMode('db');
        }
        if (Array.isArray(dbQuestions) && dbQuestions.length > 0) {
          setMcqs(dbQuestions);
        }
      })
      .catch(() => {
        // Keep seamless offline fallback
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredCouplets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return couplets.filter((c) => {
      if (selectedTheme !== 'all' && c.theme_key !== selectedTheme) return false;
      if (!q) return true;
      return (
        String(c.kural_number).includes(q) ||
        c.chapter_ta.toLowerCase().includes(q) ||
        (c.chapter_en || '').toLowerCase().includes(q) ||
        c.tamil_couplet.toLowerCase().includes(q) ||
        c.english_meaning.toLowerCase().includes(q) ||
        c.main_value.toLowerCase().includes(q)
      );
    });
  }, [couplets, selectedTheme, searchQuery]);

  const filteredVocab = useMemo(() => {
    const q = vocabSearch.trim().toLowerCase();
    if (!q) return THIRUKKURAL_VOCABULARY;
    return THIRUKKURAL_VOCABULARY.filter(
      (v) => v.tamil.toLowerCase().includes(q) || v.meaning.toLowerCase().includes(q)
    );
  }, [vocabSearch]);

  return (
    <div className="space-y-6 animate-page">
      {/* Sub-tab bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-2 rounded-2xl border border-amber-200/90 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          {(
            [
              { id: 'couplets', label: 'Curated Kurals & Meanings', badge: `${couplets.length} Kurals`, icon: BookOpen },
              { id: 'vocab-pyq', label: 'Tamil Vocab & 2023 PYQs', badge: '25 Words + PYQs', icon: Languages },
              { id: 'practice', label: 'Thirukkural MCQ Test', badge: `${mcqs.length} MCQs`, icon: ListChecks },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`btn-press flex-1 min-w-[170px] flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                  active
                    ? 'bg-gradient-to-r from-amber-600 to-rose-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-amber-50 hover:text-amber-950'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    active ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {t.badge}
                </span>
              </button>
            );
          })}
        </div>

        <span
          className={`hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-extrabold border ${
            sourceMode === 'db'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}
          title="Database-backed Thirukkural store with offline fallback"
        >
          <Database className="w-3.5 h-3.5" />
          {sourceMode === 'db' ? 'Live DB Synced' : 'DB Ready'}
        </span>
      </div>

      {/* TAB 1: CURATED KURAL CARDS */}
      {subTab === 'couplets' && (
        <div className="space-y-5">
          {/* Controls */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-3.5">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Kural number (e.g. 972), Tamil text, chapter (பெருமை), or value (charity, patience)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-amber-500 text-xs sm:text-sm text-slate-900"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setHideMeanings((v) => !v);
                  setRevealedKurals({});
                }}
                className="btn-press inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 text-xs font-extrabold hover:bg-amber-100 shrink-0"
              >
                {hideMeanings ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                <span>{hideMeanings ? 'Show All Meanings' : 'Self-Test: Hide Meanings'}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {THIRUKKURAL_THEMES.map((th) => {
                const active = selectedTheme === th.key;
                return (
                  <button
                    key={th.key}
                    type="button"
                    onClick={() => setSelectedTheme(th.key)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                      active
                        ? 'bg-slate-900 text-amber-300 border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-300 hover:bg-amber-50'
                    }`}
                  >
                    {th.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kural Cards Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredCouplets.map((k) => {
              const isHidden = hideMeanings && !revealedKurals[k.kural_number];
              return (
                <div
                  key={k.kural_number}
                  onClick={() =>
                    hideMeanings &&
                    setRevealedKurals((prev) => ({
                      ...prev,
                      [k.kural_number]: !prev[k.kural_number],
                    }))
                  }
                  className={`bg-white rounded-2xl border-2 border-amber-200/80 hover:border-amber-400 shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between gap-4 ${
                    hideMeanings ? 'cursor-pointer' : ''
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-amber-300 text-xs font-extrabold">
                          குறள் {k.kural_number}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-950 text-xs font-extrabold">
                          {k.chapter_ta}
                        </span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200 text-[11px] font-extrabold">
                        {k.main_value}
                      </span>
                    </div>

                    {/* Tamil Couplet Box */}
                    <div className="rounded-xl bg-gradient-to-br from-amber-50 via-orange-50/50 to-white border border-amber-200/90 p-4">
                      <p className="text-sm sm:text-base font-extrabold text-slate-950 whitespace-pre-line leading-relaxed tracking-wide">
                        {k.tamil_couplet}
                      </p>
                    </div>

                    {isHidden ? (
                      <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-center text-xs font-extrabold text-indigo-700">
                        Tap card to reveal Tamil &amp; English meanings
                      </div>
                    ) : (
                      <div className="space-y-2 text-xs sm:text-sm">
                        {k.simple_tamil_meaning && (
                          <p className="text-slate-800 leading-relaxed">
                            <strong className="text-amber-900">தமிழ் விளக்கம்: </strong>
                            {k.simple_tamil_meaning}
                          </p>
                        )}
                        <p className="text-slate-700 leading-relaxed">
                          <strong className="text-slate-900">Meaning: </strong>
                          {k.english_meaning}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 text-indigo-800 font-extrabold">
                      <Award className="w-3.5 h-3.5 text-indigo-600" />
                      {k.pyq_relevance || 'TNPSC Unit VIII'}
                    </span>
                    <span className="text-slate-500 font-bold">{k.exam_connection}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: VOCABULARY & 2023 PYQ ANALYSIS */}
      {subTab === 'vocab-pyq' && (
        <div className="space-y-6 animate-page">
          {/* 2023 PYQ Table */}
          <div className="bg-white rounded-2xl border border-indigo-200 shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <h3 className="text-lg font-extrabold text-slate-950">
                Actual PYQ Analysis — Group III-A (2023) &amp; Group IV Patterns
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              TNPSC tests meaning, Tamil vocabulary, similes, and ethical application — not just Kural numbers.
            </p>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white text-xs">
                    <th className="py-2.5 px-4">Exam</th>
                    <th className="py-2.5 px-4">Question Focus</th>
                    <th className="py-2.5 px-4">Correct Answer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {THIRUKKURAL_PYQ_2023.map((row, idx) => (
                    <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                      <td className="py-2.5 px-4 font-extrabold text-indigo-800 whitespace-nowrap">{row.exam}</td>
                      <td className="py-2.5 px-4 text-slate-800">{row.focus}</td>
                      <td className="py-2.5 px-4 font-extrabold text-emerald-900">{row.answer}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 3-Step Revision Method */}
          <div className="rounded-2xl bg-amber-50/90 border-2 border-amber-300 p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-amber-950">
              <Lightbulb className="w-4 h-4" />
              <span>3-Step Thirukkural Mastery Method (Identify → Understand → Apply)</span>
            </div>
            <p className="text-xs sm:text-sm text-amber-950 leading-relaxed">
              <strong>Kural 972</strong> → Equality by birth → Anti-caste dignity |{' '}
              <strong>Kural 129</strong> → Speech restraint → Emotional harm |{' '}
              <strong>Kural 221</strong> → Selfless charity → Social welfare |{' '}
              <strong>Kural 542</strong> → Just governance → Citizen welfare.
            </p>
          </div>

          {/* 25 Essential Tamil Vocabulary Words */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-slate-950">
                  25 Essential Thirukkural Tamil Vocabulary Words
                </h3>
                <p className="text-xs text-slate-600">
                  Single-word meaning questions appear frequently in TNPSC Group IV &amp; Group II.
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={vocabSearch}
                  onChange={(e) => setVocabSearch(e.target.value)}
                  placeholder="Search Tamil word or meaning..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:bg-white focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredVocab.map((v, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:border-amber-300 hover:bg-amber-50/40 transition flex items-center justify-between gap-2"
                >
                  <span className="text-sm font-extrabold text-slate-950">{v.tamil}</span>
                  <span className="text-xs font-bold text-indigo-800 text-right">{v.meaning}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: 25-MCQ PRACTICE ASSESSMENT */}
      {subTab === 'practice' && (
        <ChapterMcqPractice
          key="thirukkural-practice-25"
          title={`Thirukkural Advanced Practice Bank (${mcqs.length} MCQs)`}
          subtitle="Covers Kural identification, chapter matching, Tamil vocabulary, philosophical application, and statement-based questions (Q56–Q80)."
          questions={mcqs}
          showAssessmentRubric
        />
      )}
    </div>
  );
};
