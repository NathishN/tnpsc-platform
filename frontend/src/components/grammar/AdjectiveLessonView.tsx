import React, { useState, useMemo } from 'react';
import {
  Target,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  Search,
  BookOpen,
  Award,
} from 'lucide-react';
import {
  ADJECTIVE_META,
  ADJECTIVE_OBJECTIVES,
  ADJECTIVE_INTRO,
  PROPER_ADJECTIVES_TABLE,
  DEGREE_FORMATION_RULES,
  IRREGULAR_DEGREES_TABLE,
  OSASCOMP_ORDER,
  ADJECTIVE_VS_ADVERB_TABLE,
  ADJECTIVE_COMMON_ERRORS,
  ADJECTIVE_QUICK_REVISION,
  ADJECTIVE_CHECKLIST,
  DEGREES_REVISION_30,
  STUDENT_ASSESSMENT_RUBRIC,
  COURSE_PROGRESS_TABLE,
} from '../../data/adjectiveChapterData';

interface AdjectiveLessonViewProps {
  onStartPractice: () => void;
}

export const AdjectiveLessonView: React.FC<AdjectiveLessonViewProps> = ({
  onStartPractice,
}) => {
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const [degreeSearch, setDegreeSearch] = useState('');

  const filteredDegrees = useMemo(() => {
    const q = degreeSearch.trim().toLowerCase();
    if (!q) return DEGREES_REVISION_30;
    return DEGREES_REVISION_30.filter(
      (d) =>
        d.positive.toLowerCase().includes(q) ||
        d.comparative.toLowerCase().includes(q) ||
        d.superlative.toLowerCase().includes(q)
    );
  }, [degreeSearch]);

  return (
    <div className="space-y-6">
      {/* CHAPTER HEADER */}
      <div className="bg-white rounded-2xl border-2 border-indigo-200 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-lg bg-indigo-700 text-white text-xs font-extrabold uppercase tracking-wider">
              {ADJECTIVE_META.code}
            </span>
            <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-950 border border-emerald-300 text-xs font-extrabold">
              {ADJECTIVE_META.difficulty}
            </span>
            <span className="px-3 py-1 rounded-lg bg-amber-100 text-amber-950 border border-amber-300 text-xs font-extrabold">
              50 Practice MCQs • 30-Row Degrees Table
            </span>
          </div>
        </div>

        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
            {ADJECTIVE_META.title}
          </h2>
          <p className="text-sm sm:text-base font-bold text-slate-800 mt-1.5 leading-relaxed">
            {ADJECTIVE_META.introNote}
          </p>
        </div>

        {/* Learning Objectives */}
        <div className="p-5 rounded-xl bg-indigo-50 border-2 border-indigo-200 space-y-3">
          <div className="flex items-center gap-2 text-indigo-900">
            <Target className="w-5 h-5" />
            <h3 className="text-sm font-extrabold uppercase tracking-wider">1. Learning Objectives (11 Goals)</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {ADJECTIVE_OBJECTIVES.map((obj, idx) => (
              <div key={idx} className="flex items-start gap-2 text-sm font-extrabold text-slate-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{obj}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* LESSON 1 – INTRODUCTION TO ADJECTIVE */}
      <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <h3 className="text-xl sm:text-2xl font-extrabold text-indigo-950 border-b-2 border-slate-100 pb-3">
          LESSON 1 – Introduction to Adjective
        </h3>

        <div className="p-5 rounded-xl bg-slate-900 text-white border-l-4 border-amber-400 space-y-1">
          <p className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">1.1 What is an Adjective?</p>
          <p className="text-lg font-extrabold">{ADJECTIVE_INTRO.definition}</p>
          <p className="text-sm font-bold text-indigo-200">{ADJECTIVE_INTRO.simpleDefinition}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-4 rounded-xl bg-slate-50 border-2 border-slate-200 space-y-2">
            <h4 className="text-sm font-extrabold text-indigo-900 uppercase">Example Sentences</h4>
            <ul className="space-y-1.5 text-sm sm:text-base font-extrabold text-slate-900">
              {ADJECTIVE_INTRO.exampleSentences.map((s, idx) => (
                <li key={idx}>{idx + 1}. {s}</li>
              ))}
            </ul>
            <p className="text-xs sm:text-sm font-extrabold text-emerald-900 bg-emerald-50 border border-emerald-300 p-2.5 rounded-lg mt-2">
              Note: “She is intelligent.” → Here, <strong>intelligent</strong> describes the pronoun <strong>she</strong>.
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-indigo-900 text-white text-xs uppercase">
                  <th className="py-3 px-3.5 font-extrabold">Phrase</th>
                  <th className="py-3 px-3.5 font-extrabold">Adjective</th>
                  <th className="py-3 px-3.5 font-extrabold">Noun</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-extrabold">
                {ADJECTIVE_INTRO.identificationTable.map((row) => (
                  <tr key={row.sentence} className="bg-white">
                    <td className="py-2.5 px-3.5 text-slate-900">{row.sentence}</td>
                    <td className="py-2.5 px-3.5 text-indigo-800">{row.adjective}</td>
                    <td className="py-2.5 px-3.5 text-emerald-800">{row.noun}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* LESSON 2 – 8 TYPES OF ADJECTIVES */}
      <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <h3 className="text-xl sm:text-2xl font-extrabold text-indigo-950 border-b-2 border-slate-100 pb-3">
          LESSON 2 – Types of Adjectives (8 Categories)
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* 2.1 Quality */}
          <div className="p-5 rounded-2xl bg-indigo-50/60 border-2 border-indigo-200 space-y-3">
            <h4 className="text-lg font-extrabold text-indigo-950">2.1 Adjective of Quality (“What kind?”)</h4>
            <p className="text-sm font-bold text-slate-900">
              Describes the nature, quality, or characteristics of a noun: Beautiful, Intelligent, Honest, Brave, Clever, Tall, Short, Good, Bad, Strong.
            </p>
            <p className="text-xs sm:text-sm font-extrabold text-slate-800">
              Examples: She is an intelligent girl. • He is an honest man. • Chennai is a beautiful city. • The brave soldier fought well.
            </p>
          </div>

          {/* 2.2 Quantity */}
          <div className="p-5 rounded-2xl bg-sky-50/60 border-2 border-sky-200 space-y-3">
            <h4 className="text-lg font-extrabold text-sky-950">2.2 Adjective of Quantity (“How much?”)</h4>
            <p className="text-sm font-bold text-slate-900">
              Tells how much of something is present (commonly used with <strong>uncountable nouns</strong>): Some, Much, Little, Enough, Sufficient, No, All, Any.
            </p>
            <p className="text-xs sm:text-sm font-extrabold text-slate-800">
              Examples: I have some water. • There is little milk in the glass. • We have enough food. • She has much patience. • There is no sugar.
            </p>
          </div>

          {/* 2.3 Number */}
          <div className="p-5 rounded-2xl bg-emerald-50/60 border-2 border-emerald-200 space-y-3">
            <h4 className="text-lg font-extrabold text-emerald-950">2.3 Adjective of Number (“How many?” / “What order?”)</h4>
            <ul className="text-xs sm:text-sm font-bold text-slate-900 space-y-1.5">
              <li>• <strong>A. Definite Numeral:</strong> Exact number/position — One, two, three, first, second, third. (I have five pens.)</li>
              <li>• <strong>B. Indefinite Numeral:</strong> Unspecified number — Many, few, several, some. (Many students attended.)</li>
              <li>• <strong>C. Distributive Numeral:</strong> Individual members — Each, every, either, neither. (Each student received a certificate.)</li>
            </ul>
          </div>

          {/* 2.4 Demonstrative */}
          <div className="p-5 rounded-2xl bg-amber-50/60 border-2 border-amber-300 space-y-3">
            <h4 className="text-lg font-extrabold text-amber-950">2.4 Demonstrative Adjective</h4>
            <p className="text-sm font-bold text-slate-900">
              Points to a noun: <strong>This</strong> (singular, near), <strong>That</strong> (singular, far), <strong>These</strong> (plural, near), <strong>Those</strong> (plural, far).
            </p>
            <div className="p-3 rounded-xl bg-white border border-amber-300 text-xs sm:text-sm font-extrabold space-y-1">
              <p className="text-rose-700">✗ This books are mine. → <span className="text-emerald-800">✓ These books are mine.</span></p>
              <p className="text-slate-900">TNPSC Difference: “<strong>This</strong> is my book” (Pronoun) vs “<strong>This</strong> book is mine” (Adjective/Determiner).</p>
            </div>
          </div>

          {/* 2.5 Possessive */}
          <div className="p-5 rounded-2xl bg-violet-50/60 border-2 border-violet-200 space-y-3">
            <h4 className="text-lg font-extrabold text-violet-950">2.5 Possessive Adjective</h4>
            <p className="text-sm font-bold text-slate-900">
              Shows ownership before a noun: <strong>My, Our, Your, His, Her, Its, Their</strong>.
            </p>
            <p className="text-xs sm:text-sm font-extrabold text-slate-800">
              Difference: “This is <u>my</u> pen” (Possessive Adjective) vs “This pen is <u>mine</u>” (Possessive Pronoun). (My→Mine, Our→Ours, Your→Yours, Her→Hers, Their→Theirs)
            </p>
          </div>

          {/* 2.6 Interrogative & 2.7 Distributive */}
          <div className="p-5 rounded-2xl bg-rose-50/60 border-2 border-rose-200 space-y-3">
            <h4 className="text-lg font-extrabold text-rose-950">2.6 Interrogative &amp; 2.7 Distributive Adjectives</h4>
            <p className="text-xs sm:text-sm font-bold text-slate-900">
              <strong>Interrogative (Which, What, Whose + Noun):</strong> “Which book do you want?” (Modifies noun) vs “Which is your favourite?” (Pronoun).
            </p>
            <p className="text-xs sm:text-sm font-bold text-slate-900">
              <strong>Distributive (Each, Every, Either, Neither):</strong> Followed by singular countable nouns.{' '}
              <span className="text-emerald-800">✓ Every student is present.</span> / <span className="text-rose-700">✗ Every students are present.</span>
            </p>
          </div>
        </div>

        {/* 2.8 Proper Adjective */}
        <div className="p-5 rounded-2xl bg-slate-50 border-2 border-slate-300 space-y-3">
          <h4 className="text-lg font-extrabold text-slate-950">2.8 Proper Adjective (Formed from Proper Nouns)</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {PROPER_ADJECTIVES_TABLE.map((row) => (
              <div key={row.properNoun} className="p-3 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm font-extrabold">
                <span className="text-slate-600">{row.properNoun}</span>
                <p className="text-indigo-900 mt-0.5">→ {row.properAdjective}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* LESSONS 3, 4 & 5 – DEGREES OF COMPARISON */}
      <div className="bg-white rounded-2xl border-2 border-indigo-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="border-b-2 border-slate-100 pb-3">
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">High-Weightage TNPSC Topic</span>
          <h3 className="text-xl sm:text-2xl font-extrabold text-indigo-950 mt-0.5">
            LESSONS 3, 4 &amp; 5 – Degrees of Comparison, Formation Rules &amp; Irregular Forms
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border-2 border-slate-300 space-y-1.5">
            <h4 className="text-base font-extrabold text-slate-950">1. Positive Degree</h4>
            <p className="text-xs sm:text-sm font-bold text-slate-800">Expresses a quality without comparison.</p>
            <p className="text-sm font-extrabold text-indigo-900">“Ravi is tall.” • “She is intelligent.”</p>
          </div>
          <div className="p-4 rounded-xl bg-indigo-50 border-2 border-indigo-300 space-y-1.5">
            <h4 className="text-base font-extrabold text-indigo-950">2. Comparative Degree</h4>
            <p className="text-xs sm:text-sm font-bold text-slate-800">Compares two (-er / more + than).</p>
            <p className="text-sm font-extrabold text-indigo-900">“Ram is taller than Ravi.”</p>
          </div>
          <div className="p-4 rounded-xl bg-amber-50 border-2 border-amber-300 space-y-1.5">
            <h4 className="text-base font-extrabold text-amber-950">3. Superlative Degree</h4>
            <p className="text-xs sm:text-sm font-bold text-slate-800">Highest degree in a group of 3+ (the + -est / most).</p>
            <p className="text-sm font-extrabold text-amber-950">“Ram is the tallest boy in the class.”</p>
          </div>
        </div>

        {/* 5 Formation Rules */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DEGREE_FORMATION_RULES.map((block) => (
            <div key={block.rule} className="p-4 rounded-xl bg-slate-50 border-2 border-slate-200 space-y-2.5">
              <h4 className="text-sm sm:text-base font-extrabold text-indigo-950">{block.rule}</h4>
              <p className="text-xs font-bold text-slate-700">{block.description}</p>
              <div className="overflow-x-auto rounded-lg border border-slate-300">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-800 text-white">
                      <th className="py-2 px-2.5 font-extrabold">Positive</th>
                      <th className="py-2 px-2.5 font-extrabold">Comparative</th>
                      <th className="py-2 px-2.5 font-extrabold">Superlative</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white font-extrabold">
                    {block.rows.map((r) => (
                      <tr key={r.positive}>
                        <td className="py-1.5 px-2.5 text-slate-900">{r.positive}</td>
                        <td className="py-1.5 px-2.5 text-indigo-800">{r.comparative}</td>
                        <td className="py-1.5 px-2.5 text-emerald-800">{r.superlative}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          {/* Lesson 5: Irregular Degrees */}
          <div className="p-4 rounded-xl bg-amber-50/70 border-2 border-amber-300 space-y-2.5">
            <h4 className="text-sm sm:text-base font-extrabold text-amber-950">Lesson 5: Irregular Degrees (Memorise!)</h4>
            <div className="overflow-x-auto rounded-lg border border-amber-300">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-amber-900 text-white">
                    <th className="py-2 px-2.5 font-extrabold">Positive</th>
                    <th className="py-2 px-2.5 font-extrabold">Comparative</th>
                    <th className="py-2 px-2.5 font-extrabold">Superlative</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-200 bg-white font-extrabold">
                  {IRREGULAR_DEGREES_TABLE.map((r) => (
                    <tr key={r.positive}>
                      <td className="py-1.5 px-2.5 text-slate-900">{r.positive}</td>
                      <td className="py-1.5 px-2.5 text-indigo-800">{r.comparative}</td>
                      <td className="py-1.5 px-2.5 text-emerald-800">{r.superlative}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs font-bold text-slate-900 pt-1">
              <strong>Farther</strong> = physical distance vs <strong>Further</strong> = additional info. • <strong>Older</strong> = people/things vs <strong>Elder</strong> = family before a noun (My elder brother).
            </p>
          </div>
        </div>
      </div>

      {/* LESSON 6, 7 & 8 – TRANSFORMATION, OSASCOMP, ADJECTIVE VS ADVERB */}
      <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <h3 className="text-xl sm:text-2xl font-extrabold text-indigo-950 border-b-2 border-slate-100 pb-3">
          LESSONS 6, 7 &amp; 8 – Degree Transformation, Adjective Order (OSASCOMP) &amp; Adjective vs Adverb
        </h3>

        {/* Transformation Patterns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-indigo-50 border-2 border-indigo-200 space-y-2 text-xs sm:text-sm font-extrabold">
            <span className="px-2 py-0.5 rounded bg-indigo-700 text-white text-xs">Pattern 1 (No other)</span>
            <p className="text-slate-900">Pos: No other boy in the class is as tall as Ram.</p>
            <p className="text-indigo-900">Comp: Ram is taller than any other boy in the class.</p>
            <p className="text-emerald-900">Sup: Ram is the tallest boy in the class.</p>
          </div>
          <div className="p-4 rounded-xl bg-emerald-50 border-2 border-emerald-200 space-y-2 text-xs sm:text-sm font-extrabold">
            <span className="px-2 py-0.5 rounded bg-emerald-700 text-white text-xs">Pattern 2 (Very few)</span>
            <p className="text-slate-900">Pos: Very few metals are as useful as iron.</p>
            <p className="text-indigo-900">Comp: Iron is more useful than most other metals.</p>
            <p className="text-emerald-900">Sup: Iron is one of the most useful metals.</p>
          </div>
          <div className="p-4 rounded-xl bg-amber-50 border-2 border-amber-300 space-y-2 text-xs sm:text-sm font-extrabold">
            <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 text-xs">Pattern 3 (Two Items)</span>
            <p className="text-indigo-900">Comp: Gold is more expensive than silver.</p>
            <p className="text-slate-900">Pos: Silver is not as expensive as gold.</p>
            <p className="text-xs font-bold text-slate-700">Note: For two items, Comparative is the natural preferred form.</p>
          </div>
        </div>

        {/* OSASCOMP */}
        <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-4">
          <div>
            <p className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">Lesson 7 • Memory Trick</p>
            <h4 className="text-lg sm:text-xl font-extrabold mt-0.5">Adjective Order: O–S–A–S–C–O–M–P</h4>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {OSASCOMP_ORDER.map((item, i) => (
              <div key={i} className="p-3 rounded-xl bg-white/10 border border-white/20 text-center">
                <p className="text-xl font-extrabold text-amber-300">{item.letter}</p>
                <p className="text-xs font-extrabold text-white">{item.label}</p>
                <p className="text-[11px] font-bold text-indigo-200 mt-0.5">{item.example}</p>
              </div>
            ))}
          </div>
          <p className="text-sm font-extrabold text-emerald-300">
            Example: “A beautiful small old round red Indian wooden table.”
          </p>
        </div>

        {/* Adjective vs Adverb */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-indigo-900 text-white text-xs uppercase">
                  <th className="py-2.5 px-4 font-extrabold">Adjective (Describes Noun)</th>
                  <th className="py-2.5 px-4 font-extrabold">Adverb (Modifies Verb)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white font-extrabold">
                {ADJECTIVE_VS_ADVERB_TABLE.map((row) => (
                  <tr key={row.adjective}>
                    <td className="py-2 px-4 text-slate-900">{row.adjective}</td>
                    <td className="py-2 px-4 text-indigo-800">{row.adverb}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border-2 border-slate-200 space-y-2.5 text-sm font-extrabold">
            <h4 className="text-base font-extrabold text-slate-950">Lesson 8: Adjective vs Adverb Traps</h4>
            <p className="text-rose-700">✗ She sings beautiful. → <span className="text-emerald-800">✓ She sings beautifully.</span></p>
            <p className="text-rose-700">✗ He runs quick. → <span className="text-emerald-800">✓ He runs quickly.</span></p>
            <p className="text-slate-900 font-bold">
              <strong>-ly Adjectives (Exceptions):</strong> Friendly, lovely, lonely, lively.
            </p>
            <p className="text-slate-900 font-bold">
              <strong>Same Form for Both:</strong> Fast, hard, early, late. (“He is a <u>fast</u> runner.” / “He runs <u>fast</u>.”)
            </p>
          </div>
        </div>
      </div>

      {/* LESSON 9: COMMON ERRORS & LESSON 10: QUICK REVISION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border-2 border-rose-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-600" />
            <h3 className="text-lg font-extrabold text-rose-950">Lesson 9: 10 Common Adjective Errors</h3>
          </div>
          <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-900 text-white uppercase text-xs">
                  <th className="py-2.5 px-3 font-extrabold">✗ Incorrect</th>
                  <th className="py-2.5 px-3 font-extrabold">✓ Correct</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-extrabold">
                {ADJECTIVE_COMMON_ERRORS.map((e, i) => (
                  <tr key={i} className="bg-white">
                    <td className="py-2.5 px-3 text-rose-700">{e.incorrect}</td>
                    <td className="py-2.5 px-3 text-emerald-800">{e.correct}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border-2 border-indigo-200 shadow-sm p-6 space-y-4">
          <h3 className="text-lg font-extrabold text-indigo-950">Lesson 10: Quick Revision Table</h3>
          <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-indigo-900 text-white uppercase text-xs">
                  <th className="py-2.5 px-3 font-extrabold">Topic</th>
                  <th className="py-2.5 px-3 font-extrabold">Important Point</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-extrabold">
                {ADJECTIVE_QUICK_REVISION.map((row) => (
                  <tr key={row.topic} className="bg-white">
                    <td className="py-2 px-3 text-indigo-900">{row.topic}</td>
                    <td className="py-2 px-3 text-slate-900 font-bold">{row.point}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* PART 3 – 30-ROW DEGREES OF COMPARISON REVISION TABLE */}
      <div className="bg-white rounded-2xl border-2 border-amber-300 shadow-sm p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
              Part 3 • Separate Revision Resource
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-950 mt-0.5">
              30 Important Degrees of Comparison Table
            </h3>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={degreeSearch}
              onChange={(e) => setDegreeSearch(e.target.value)}
              placeholder="Filter degree (e.g. Good)..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-slate-300 text-xs sm:text-sm font-extrabold text-slate-900 focus:border-indigo-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border-2 border-slate-300 max-h-[420px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead className="sticky top-0 z-10">
              <tr className="bg-slate-900 text-white text-xs uppercase">
                <th className="py-3 px-4 font-extrabold">No.</th>
                <th className="py-3 px-4 font-extrabold">Positive</th>
                <th className="py-3 px-4 font-extrabold">Comparative</th>
                <th className="py-3 px-4 font-extrabold">Superlative</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-extrabold">
              {filteredDegrees.map((d) => (
                <tr key={d.no} className="bg-white hover:bg-amber-50/60">
                  <td className="py-2.5 px-4 text-slate-600">{d.no}</td>
                  <td className="py-2.5 px-4 text-slate-950">{d.positive}</td>
                  <td className="py-2.5 px-4 text-indigo-800">{d.comparative}</td>
                  <td className="py-2.5 px-4 text-emerald-800">{d.superlative}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CHECKLIST, ASSESSMENT RUBRIC, COURSE PROGRESS & JSON */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border-2 border-emerald-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-emerald-950 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-700" />
              Chapter Completion Checklist
            </h3>
            <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900">
              {Object.values(checkedItems).filter(Boolean).length} / {ADJECTIVE_CHECKLIST.length}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {ADJECTIVE_CHECKLIST.map((item, idx) => (
              <label
                key={idx}
                className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-emerald-50"
              >
                <input
                  type="checkbox"
                  checked={Boolean(checkedItems[idx])}
                  onChange={() => setCheckedItems((p) => ({ ...p, [idx]: !p[idx] }))}
                  className="w-4 h-4 accent-emerald-600 mt-0.5 shrink-0"
                />
                <span className={`text-xs font-extrabold ${checkedItems[idx] ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                  {item}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          {/* Student Assessment Rubric */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 space-y-3">
            <h3 className="text-lg font-extrabold text-slate-950 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-600" />
              Recommended Student Assessment Thresholds
            </h3>
            <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-900 text-white text-xs uppercase">
                    <th className="py-2.5 px-3 font-extrabold">Score</th>
                    <th className="py-2.5 px-3 font-extrabold">Performance</th>
                    <th className="py-2.5 px-3 font-extrabold">Recommendation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-extrabold">
                  {STUDENT_ASSESSMENT_RUBRIC.map((r) => (
                    <tr key={r.score} className="bg-white">
                      <td className="py-2 px-3 text-indigo-900">{r.score}</td>
                      <td className="py-2 px-3 text-slate-950">{r.performance}</td>
                      <td className="py-2 px-3 text-slate-700 font-bold">{r.recommendation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Part 5: Course Progress */}
          <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 space-y-3">
            <h3 className="text-lg font-extrabold text-slate-950">Part 5: Course Progress (Next: Adverb)</h3>
            <div className="grid grid-cols-2 gap-2">
              {COURSE_PROGRESS_TABLE.map((c) => (
                <div key={c.chapter} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs font-extrabold">
                  <span className="text-slate-900">{c.chapter}. {c.topic}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] ${
                      c.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-900'
                        : c.status === 'Next'
                        ? 'bg-amber-200 text-amber-950'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* CTA BAR */}
      <div className="bg-gradient-to-r from-indigo-700 to-emerald-700 rounded-2xl p-6 text-white flex flex-wrap items-center justify-between gap-4 shadow-md">
        <div>
          <p className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">
            Chapter 05 Lessons Complete!
          </p>
          <h4 className="text-xl font-extrabold mt-0.5">Take the 50-Question Adjective Practice Test</h4>
          <p className="text-sm font-bold text-indigo-100 mt-0.5">
            Beginner (1–20) • Intermediate (21–40) • Advanced (41–50) with live performance assessment.
          </p>
        </div>
        <button
          onClick={onStartPractice}
          className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2 shadow transition"
        >
          <span>Start 50 Adjective MCQs</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
