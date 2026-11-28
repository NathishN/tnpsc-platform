import React, { useState, useMemo } from 'react';
import {
  Search,
  Clock,
  Sparkles,
  Filter,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Layers,
  Zap,
  ShieldCheck,
  User,
  Calendar,
} from 'lucide-react';
import {
  TIMELINE_PARTS,
  MASTER_TIMELINE_EVENTS,
  QUICK_REVISION_DATES,
  VERIFICATION_CORRECTIONS_LOG,
} from '../../data/tnHistoryTimelineData';
import { DateConfidence } from '../../data/tnHistoryTypes';

type SubMode = 'timeline' | 'quick-sheet' | 'flashcards';

const CONFIDENCE_STYLES: Record<DateConfidence, { badge: string; icon: React.ElementType }> = {
  Exact: {
    badge: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    icon: CheckCircle2,
  },
  Approximate: {
    badge: 'bg-amber-100 text-amber-950 border-amber-300',
    icon: AlertCircle,
  },
  Debated: {
    badge: 'bg-violet-100 text-violet-950 border-violet-300',
    icon: HelpCircle,
  },
};

export const ChronologicalTimelineView: React.FC = () => {
  const [subMode, setSubMode] = useState<SubMode>('timeline');
  const [selectedPart, setSelectedPart] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [highPriorityOnly, setHighPriorityOnly] = useState(false);
  const [exactOnly, setExactOnly] = useState(false);
  const [showAuditLog, setShowAuditLog] = useState(false);

  // Flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownCards, setKnownCards] = useState<Record<number, boolean>>({});

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MASTER_TIMELINE_EVENTS.filter((ev) => {
      if (selectedPart !== 'all' && ev.partId !== selectedPart) return false;
      if (highPriorityOnly && ev.priority !== 'High') return false;
      if (exactOnly && ev.confidence !== 'Exact') return false;
      if (!q) return true;
      return (
        ev.year.toLowerCase().includes(q) ||
        ev.event.toLowerCase().includes(q) ||
        ev.fact.toLowerCase().includes(q) ||
        (ev.personality && ev.personality.toLowerCase().includes(q)) ||
        ev.category.toLowerCase().includes(q)
      );
    });
  }, [selectedPart, searchQuery, highPriorityOnly, exactOnly]);

  const filteredQuickDates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return QUICK_REVISION_DATES;
    return QUICK_REVISION_DATES.filter(
      (d) =>
        d.year.toLowerCase().includes(q) ||
        d.event.toLowerCase().includes(q) ||
        d.era.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const activePartMeta = useMemo(
    () => TIMELINE_PARTS.find((p) => p.id === selectedPart),
    [selectedPart]
  );

  const currentCard = QUICK_REVISION_DATES[cardIdx] || QUICK_REVISION_DATES[0];
  const knownCount = Object.values(knownCards).filter(Boolean).length;

  const handleNextCard = () => {
    setFlipped(false);
    setCardIdx((prev) => (prev + 1) % QUICK_REVISION_DATES.length);
  };

  const handlePrevCard = () => {
    setFlipped(false);
    setCardIdx((prev) => (prev - 1 + QUICK_REVISION_DATES.length) % QUICK_REVISION_DATES.length);
  };

  return (
    <div className="space-y-6 animate-page">
      {/* Sub-mode switcher + Verification badge */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'timeline', label: 'Chronological Timeline', count: `${MASTER_TIMELINE_EVENTS.length} Events`, icon: Clock },
                { id: 'quick-sheet', label: 'Quick Revision Sheet', count: `${QUICK_REVISION_DATES.length} Must-Know`, icon: Zap },
                { id: 'flashcards', label: 'Active Recall Flashcards', count: `${knownCount}/${QUICK_REVISION_DATES.length} Mastered`, icon: Layers },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              const active = subMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSubMode(m.id)}
                  className={`btn-press inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border transition-all ${
                    active
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white border-transparent shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-indigo-50 hover:border-indigo-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{m.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-slate-600 border border-slate-200'
                    }`}
                  >
                    {m.count}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowAuditLog((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold hover:bg-emerald-100 transition"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Fact-Checked &amp; Verified ({VERIFICATION_CORRECTIONS_LOG.length} fixes)</span>
          </button>
        </div>

        {showAuditLog && (
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-2 animate-page">
            <p className="text-xs font-extrabold text-emerald-950 uppercase tracking-wider">
              Historical Accuracy &amp; Date Verification Audit
            </p>
            <ul className="space-y-1.5 text-xs text-emerald-950 list-disc pl-4">
              {VERIFICATION_CORRECTIONS_LOG.map((item, i) => (
                <li key={i} className="leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Search & Filters for Timeline / Quick Sheet */}
        {subMode !== 'flashcards' && (
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search year, king, movement, event, or site (e.g., 1925, Rajaraja, Keeladi, Vedaranyam)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-indigo-500 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 transition"
              />
            </div>

            {subMode === 'timeline' && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHighPriorityOnly((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-extrabold transition ${
                    highPriorityOnly
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-rose-50'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  High Priority
                </button>
                <button
                  type="button"
                  onClick={() => setExactOnly((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-extrabold transition ${
                    exactOnly
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Exact Dates Only
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* MODE 1: CHRONOLOGICAL TIMELINE */}
      {subMode === 'timeline' && (
        <div className="space-y-5">
          {/* Era / Part Horizontal Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedPart('all')}
              className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${
                selectedPart === 'all'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50'
              }`}
            >
              All Periods ({MASTER_TIMELINE_EVENTS.length})
            </button>
            {TIMELINE_PARTS.map((part) => {
              const active = selectedPart === part.id;
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => setSelectedPart(part.id)}
                  className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition text-left ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50'
                  }`}
                >
                  <span className="opacity-80 mr-1">{part.code}:</span>
                  <span>{part.title.split('&')[0].trim()}</span>
                </button>
              );
            })}
          </div>

          {/* Selected Part Summary Banner */}
          {activePartMeta && (
            <div className="bg-gradient-to-r from-indigo-50 via-white to-amber-50/70 rounded-2xl border border-indigo-200 p-4 sm:p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-extrabold">
                    {activePartMeta.code}
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-950">
                    {activePartMeta.title}
                  </h3>
                </div>
                <span className="px-3 py-1 rounded-full bg-white border border-indigo-200 text-indigo-800 text-xs font-extrabold">
                  {activePartMeta.period}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {activePartMeta.summary}
              </p>
              {activePartMeta.examNote && (
                <p className="text-xs font-extrabold text-amber-900 bg-amber-100/80 border border-amber-300 rounded-lg px-3 py-2">
                  Exam Note: {activePartMeta.examNote}
                </p>
              )}
            </div>
          )}

          {/* Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-600">
            <span className="font-extrabold text-slate-800">
              Showing {filteredEvents.length} historical milestone{filteredEvents.length === 1 ? '' : 's'}
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1 text-emerald-800 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Exact Date
              </span>
              <span className="inline-flex items-center gap-1 text-amber-800 font-bold">
                <AlertCircle className="w-3.5 h-3.5" /> Approximate (c.)
              </span>
              <span className="inline-flex items-center gap-1 text-violet-800 font-bold">
                <HelpCircle className="w-3.5 h-3.5" /> Debated Chronology
              </span>
            </div>
          </div>

          {/* Vertical Timeline Cards */}
          {filteredEvents.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
              <Filter className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-extrabold text-slate-800">No matching events found</p>
              <p className="text-xs text-slate-500">Try clearing your search or switching back to All Periods.</p>
            </div>
          ) : (
            <div className="relative pl-5 sm:pl-7 space-y-3.5 before:content-[''] before:absolute before:left-2 sm:before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-amber-400 before:via-indigo-400 before:to-emerald-500">
              {filteredEvents.map((ev) => {
                const conf = CONFIDENCE_STYLES[ev.confidence];
                const ConfIcon = conf.icon;
                return (
                  <div
                    key={ev.id}
                    className="relative bg-white rounded-2xl border border-slate-200/90 hover:border-indigo-300 shadow-xs hover:shadow-md transition-all duration-200 p-4 sm:p-5"
                  >
                    {/* Timeline dot */}
                    <span
                      className={`absolute -left-[22px] sm:-left-[25px] top-5 w-3.5 h-3.5 rounded-full ring-4 ring-slate-50 ${
                        ev.priority === 'High' ? 'bg-indigo-600' : 'bg-slate-400'
                      }`}
                    />

                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 text-amber-300 text-xs font-extrabold tracking-wide">
                            <Calendar className="w-3 h-3" />
                            {ev.year}
                          </span>
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-extrabold ${conf.badge}`}>
                            <ConfIcon className="w-3 h-3" />
                            {ev.confidence}
                          </span>
                          {ev.priority === 'High' && (
                            <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 text-[11px] font-extrabold">
                              High Priority
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold">
                            {ev.category}
                          </span>
                        </div>

                        <h4 className="text-sm sm:text-base font-extrabold text-slate-950 leading-snug">
                          {ev.event}
                        </h4>
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          {ev.fact}
                        </p>
                      </div>

                      {ev.personality && (
                        <div className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-900 text-xs font-extrabold self-start">
                          <User className="w-3.5 h-3.5 text-indigo-600" />
                          <span>{ev.personality}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODE 2: QUICK REVISION SHEET */}
      {subMode === 'quick-sheet' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 bg-gradient-to-r from-amber-50 via-white to-indigo-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-950">
                50 Must-Memorize Years — Rapid Revision Sheet
              </h3>
              <p className="text-xs text-slate-600">
                Condensed chronological sheet for daily 5-minute revision before TNPSC Group 4 &amp; Group 2 exams.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-300 text-xs font-extrabold">
              {filteredQuickDates.length} Key Dates
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white text-xs uppercase tracking-wider">
                  <th className="py-3 px-4 w-36">Year / Period</th>
                  <th className="py-3 px-4">Historical Milestone</th>
                  <th className="py-3 px-4 w-32">Era</th>
                  <th className="py-3 px-4 w-32">Confidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {filteredQuickDates.map((item, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-white hover:bg-indigo-50/40' : 'bg-slate-50/70 hover:bg-indigo-50/40'}>
                    <td className="py-3 px-4 font-extrabold text-indigo-900 whitespace-nowrap">{item.year}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{item.event}</td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-extrabold">
                        {item.era}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full border text-[11px] font-extrabold ${CONFIDENCE_STYLES[item.confidence].badge}`}>
                        {item.confidence}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODE 3: INTERACTIVE FLASHCARDS */}
      {subMode === 'flashcards' && (
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-600 px-1">
            <span>
              Card {cardIdx + 1} of {QUICK_REVISION_DATES.length}
            </span>
            <span className="text-emerald-700">
              Mastered: {knownCount} / {QUICK_REVISION_DATES.length}
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-300"
              style={{ width: `${((cardIdx + 1) / QUICK_REVISION_DATES.length) * 100}%` }}
            />
          </div>

          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="w-full text-left rounded-3xl border-2 border-indigo-200 bg-white hover:border-indigo-400 shadow-sm hover:shadow-md transition-all duration-200 p-8 sm:p-10 min-h-[240px] flex flex-col justify-between cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-900 text-xs font-extrabold">
                {currentCard.era} Era
              </span>
              <span className="text-xs font-bold text-slate-400">
                {flipped ? 'ANSWER REVEALED • Click to flip back' : 'Click card to reveal event'}
              </span>
            </div>

            <div className="py-6 text-center space-y-3">
              {!flipped ? (
                <>
                  <p className="text-xs uppercase tracking-widest text-slate-400 font-extrabold">
                    What happened in this year?
                  </p>
                  <p className="text-3xl sm:text-5xl font-extrabold text-slate-950 tracking-tight">
                    {currentCard.year}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-extrabold text-indigo-600">{currentCard.year}</p>
                  <p className="text-xl sm:text-2xl font-extrabold text-slate-950 leading-snug">
                    {currentCard.event}
                  </p>
                </>
              )}
            </div>

            <div className="flex items-center justify-center">
              <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold ${CONFIDENCE_STYLES[currentCard.confidence].badge}`}>
                Date Confidence: {currentCard.confidence}
              </span>
            </div>
          </button>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handlePrevCard}
              className="btn-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-extrabold hover:bg-slate-50"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setKnownCards((prev) => ({ ...prev, [cardIdx]: !prev[cardIdx] }));
                }}
                className={`btn-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold border transition ${
                  knownCards[cardIdx]
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {knownCards[cardIdx] ? 'Mastered!' : 'Mark as Known'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCardIdx(0);
                  setFlipped(false);
                  setKnownCards({});
                }}
                className="btn-press p-2.5 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-800"
                title="Reset flashcards"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleNextCard}
              className="btn-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold hover:bg-indigo-700"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
