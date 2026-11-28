import React, { useState } from 'react';
import {
  Target,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Lightbulb,
  ChevronRight,
  ExternalLink,
  BookOpen,
  ShieldCheck,
  Database,
} from 'lucide-react';
import {
  PRONOUN_META,
  PRONOUN_OBJECTIVES,
  PRONOUN_INTRO,
  PRONOUN_TYPES_OVERVIEW,
  PERSONAL_PRONOUN_TABLE,
  POSSESSIVE_COMPARISON,
  REFLEXIVE_TABLE,
  DEMONSTRATIVE_RULES,
  PRONOUN_RULES,
  PRONOUN_COMMON_ERRORS,
  PRONOUN_QUICK_REVISION,
  PRONOUN_WORDS_TO_MEMORISE,
  PRONOUN_CHECKLIST,
  PRONOUN_PLATFORM_CONFIG,
} from '../../data/pronounChapterData';

interface PronounLessonViewProps {
  onStartPractice: () => void;
  onJumpToAdjective: () => void;
}

export const PronounLessonView: React.FC<PronounLessonViewProps> = ({
  onStartPractice,
  onJumpToAdjective,
}) => {
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  const toggleCheck = (idx: number) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="space-y-6">
      {/* CHAPTER HEADER */}
      <div className="bg-white rounded-2xl border-2 border-indigo-200 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-lg bg-indigo-700 text-white text-xs font-extrabold uppercase tracking-wider">
              {PRONOUN_META.code}
            </span>
            <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-950 border border-emerald-300 text-xs font-extrabold">
              {PRONOUN_META.difficulty}
            </span>
            <span className="px-3 py-1 rounded-lg bg-amber-100 text-amber-950 border border-amber-300 text-xs font-extrabold">
              40 Practice MCQs
            </span>
          </div>
        </div>

        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
            {PRONOUN_META.title}
          </h2>
          <p className="text-sm sm:text-base font-bold text-slate-700 mt-1">
            {PRONOUN_META.targetExams} • {PRONOUN_META.contentType}
          </p>
        </div>

        <a
          href={PRONOUN_META.officialPdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-indigo-50 border-2 border-slate-300 hover:border-indigo-400 text-indigo-900 text-xs sm:text-sm font-extrabold transition"
        >
          <ExternalLink className="w-4 h-4" />
          <span>Official TNPSC Group 2 (2025) General English Syllabus PDF (25 Grammar + 15 Vocabulary Qs)</span>
        </a>

        {/* Learning Objectives */}
        <div className="p-5 rounded-xl bg-indigo-50 border-2 border-indigo-200 space-y-3">
          <div className="flex items-center gap-2 text-indigo-900">
            <Target className="w-5 h-5" />
            <h3 className="text-sm font-extrabold uppercase tracking-wider">1. Learning Objectives</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PRONOUN_OBJECTIVES.map((obj, idx) => (
              <div key={idx} className="flex items-start gap-2 text-sm font-extrabold text-slate-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{obj}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* LESSON 1: INTRODUCTION TO PRONOUN */}
      <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <h3 className="text-xl sm:text-2xl font-extrabold text-indigo-950 border-b-2 border-slate-100 pb-3">
          LESSON 1: Introduction to Pronoun
        </h3>

        <div className="p-5 rounded-xl bg-slate-900 text-white border-l-4 border-amber-400">
          <p className="text-xs font-extrabold text-amber-300 uppercase tracking-wider mb-1">
            1.1 What is a Pronoun?
          </p>
          <p className="text-lg font-extrabold">{PRONOUN_INTRO.definition}</p>
        </div>

        {/* Without vs With Pronoun */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-xl bg-rose-50 border-2 border-rose-300 space-y-2">
            <p className="text-xs font-extrabold text-rose-900 uppercase">Without Pronoun (Repetitive)</p>
            <p className="text-base font-extrabold text-slate-950">“{PRONOUN_INTRO.withoutPronoun}”</p>
            <p className="text-xs font-bold text-rose-800">{PRONOUN_INTRO.withoutNote}</p>
          </div>
          <div className="p-5 rounded-xl bg-emerald-50 border-2 border-emerald-400 space-y-2">
            <p className="text-xs font-extrabold text-emerald-900 uppercase">Using Pronoun (Natural)</p>
            <p className="text-base font-extrabold text-slate-950">“{PRONOUN_INTRO.withPronoun}”</p>
            <p className="text-xs font-bold text-emerald-900">{PRONOUN_INTRO.withNote}</p>
          </div>
        </div>

        {/* Important Examples Table */}
        <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
          <table className="w-full text-left border-collapse text-sm sm:text-base">
            <thead>
              <tr className="bg-indigo-900 text-white text-xs sm:text-sm uppercase">
                <th className="py-3 px-4 font-extrabold">Noun</th>
                <th className="py-3 px-4 font-extrabold">Pronoun</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-slate-200 font-extrabold">
              {PRONOUN_INTRO.examplesTable.map((row) => (
                <tr key={row.noun} className="bg-white">
                  <td className="py-3 px-4 text-slate-900">{row.noun}</td>
                  <td className="py-3 px-4 text-indigo-800">{row.pronoun}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-sm sm:text-base font-extrabold text-indigo-950 bg-indigo-50 border-2 border-indigo-200 p-4 rounded-xl">
          Remember: {PRONOUN_INTRO.remember}
        </p>
      </div>

      {/* LESSON 2: ALL 10 TYPES OF PRONOUNS */}
      <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-8">
        <div className="border-b-2 border-slate-100 pb-4 space-y-3">
          <h3 className="text-xl sm:text-2xl font-extrabold text-indigo-950">
            LESSON 2: Types of Pronouns (10 Categories)
          </h3>
          <div className="flex flex-wrap gap-2">
            {PRONOUN_TYPES_OVERVIEW.map((type, i) => (
              <span
                key={type}
                className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-300 text-xs sm:text-sm font-extrabold text-slate-900"
              >
                {i + 1}. {type}
              </span>
            ))}
          </div>
        </div>

        {/* 2.1 PERSONAL PRONOUN */}
        <div className="p-5 rounded-2xl bg-indigo-50/60 border-2 border-indigo-200 space-y-4">
          <h4 className="text-lg sm:text-xl font-extrabold text-indigo-950">2.1 Personal Pronoun</h4>
          <p className="text-base font-extrabold text-slate-900">
            A personal pronoun refers to a particular person or thing: <span className="text-indigo-800">I, We, You, He, She, It, They.</span>
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-4 rounded-xl bg-white border-2 border-indigo-200 space-y-2">
              <p className="text-sm font-extrabold text-indigo-900">A. First Person (Speaker)</p>
              <p className="text-xs font-extrabold text-slate-700">I, We, Me, Us</p>
              <ul className="text-xs sm:text-sm font-bold text-slate-900 space-y-1">
                <li>• I am a student.</li>
                <li>• We are preparing for TNPSC.</li>
                <li>• The teacher called me.</li>
                <li>• The teacher helped us.</li>
              </ul>
            </div>
            <div className="p-4 rounded-xl bg-white border-2 border-indigo-200 space-y-2">
              <p className="text-sm font-extrabold text-indigo-900">B. Second Person (Spoken To)</p>
              <p className="text-xs font-extrabold text-slate-700">You (singular or plural)</p>
              <ul className="text-xs sm:text-sm font-bold text-slate-900 space-y-1">
                <li>• You are intelligent.</li>
                <li>• You are my friend.</li>
                <li>• I will help you.</li>
              </ul>
            </div>
            <div className="p-4 rounded-xl bg-white border-2 border-indigo-200 space-y-2">
              <p className="text-sm font-extrabold text-indigo-900">C. Third Person (Spoken About)</p>
              <p className="text-xs font-extrabold text-slate-700">He, She, It, They, Him, Her, Them</p>
              <ul className="text-xs sm:text-sm font-bold text-slate-900 space-y-1">
                <li>• He is a doctor.</li>
                <li>• She is a teacher.</li>
                <li>• It is a beautiful flower.</li>
                <li>• They are playing cricket.</li>
              </ul>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border-2 border-indigo-300">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-indigo-900 text-white text-xs uppercase">
                  <th className="py-3 px-4 font-extrabold">Person</th>
                  <th className="py-3 px-4 font-extrabold">Subject Form</th>
                  <th className="py-3 px-4 font-extrabold">Object Form</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-200 bg-white font-extrabold">
                {PERSONAL_PRONOUN_TABLE.map((row) => (
                  <tr key={row.person}>
                    <td className="py-2.5 px-4 text-slate-900">{row.person}</td>
                    <td className="py-2.5 px-4 text-indigo-800">{row.subject}</td>
                    <td className="py-2.5 px-4 text-emerald-800">{row.object}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-4 rounded-xl bg-white border-2 border-indigo-300 space-y-2 text-sm font-extrabold">
            <p className="text-indigo-950">Important TNPSC Rule: Subject pronouns perform the action; Object pronouns receive the action.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <p className="text-emerald-800">✓ Correct: She called me. / He helped them.</p>
              <p className="text-rose-700">✗ Incorrect: Her called I. / Him helped they.</p>
            </div>
          </div>
        </div>

        {/* 2.2 POSSESSIVE PRONOUN */}
        <div className="p-5 rounded-2xl bg-sky-50/60 border-2 border-sky-200 space-y-4">
          <h4 className="text-lg sm:text-xl font-extrabold text-sky-950">2.2 Possessive Pronoun</h4>
          <p className="text-base font-extrabold text-slate-900">
            Shows ownership or possession: <span className="text-sky-900">Mine, Ours, Yours, His, Hers, Theirs.</span>
          </p>
          <p className="text-sm font-bold text-slate-800">
            Examples: This book is mine. • That house is ours. • This pen is yours. • The red car is hers. • This victory is theirs.
          </p>
          <div className="overflow-x-auto rounded-xl border-2 border-sky-300">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-sky-900 text-white text-xs uppercase">
                  <th className="py-2.5 px-4 font-extrabold">Possessive Pronoun (Independent)</th>
                  <th className="py-2.5 px-4 font-extrabold">Possessive Determiner (Before Noun)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-200 bg-white font-extrabold">
                {POSSESSIVE_COMPARISON.map((row) => (
                  <tr key={row.pronoun}>
                    <td className="py-2.5 px-4 text-sky-900">{row.pronoun}</td>
                    <td className="py-2.5 px-4 text-slate-800">{row.determiner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 rounded-xl bg-white border-2 border-sky-300 text-sm font-extrabold space-y-1">
            <p className="text-slate-900">“This is <u>my</u> book.” → MY is a possessive determiner (comes before noun).</p>
            <p className="text-slate-900">“This book is <u>mine</u>.” → MINE is a possessive pronoun (stands independently).</p>
            <p className="text-rose-700">✗ Never write: This book is my. → <span className="text-emerald-800">✓ Correct: This book is mine.</span></p>
          </div>
        </div>

        {/* 2.3 REFLEXIVE & 2.4 EMPHATIC */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-5 rounded-2xl bg-emerald-50/60 border-2 border-emerald-200 space-y-4">
            <h4 className="text-lg font-extrabold text-emerald-950">2.3 Reflexive Pronoun</h4>
            <p className="text-sm sm:text-base font-extrabold text-slate-900">
              Used when the subject and object refer to the same person or thing.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs sm:text-sm font-extrabold">
              {REFLEXIVE_TABLE.map((row) => (
                <div key={row.personal} className="p-2.5 rounded-lg bg-white border border-emerald-200 flex justify-between">
                  <span className="text-slate-800">{row.personal}</span>
                  <span className="text-emerald-900">→ {row.reflexive}</span>
                </div>
              ))}
            </div>
            <div className="p-3.5 rounded-xl bg-white border-2 border-rose-200 text-xs sm:text-sm font-extrabold space-y-1">
              <p className="text-rose-800">✗ Myself Nathish. → <span className="text-emerald-800">✓ I am Nathish.</span></p>
              <p className="text-rose-800">✗ He did it by hisself. → <span className="text-emerald-800">✓ He himself did the work.</span></p>
              <p className="text-rose-800">✗ She blamed himself. → <span className="text-emerald-800">✓ She blamed herself.</span></p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-violet-50/60 border-2 border-violet-200 space-y-4">
            <h4 className="text-lg font-extrabold text-violet-950">2.4 Emphatic Pronoun</h4>
            <p className="text-sm sm:text-base font-extrabold text-slate-900">
              Used to emphasise the subject (same forms as reflexive pronouns).
            </p>
            <ul className="text-sm font-bold text-slate-900 space-y-1.5">
              <li>• I <strong>myself</strong> completed the assignment.</li>
              <li>• The principal <strong>himself</strong> attended the meeting.</li>
              <li>• She <strong>herself</strong> prepared the food.</li>
              <li>• They <strong>themselves</strong> organised the event.</li>
            </ul>
            <div className="p-4 rounded-xl bg-white border-2 border-violet-300 space-y-2 text-sm font-extrabold">
              <p className="text-violet-900 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                TNPSC Exam Trick (Reflexive vs Emphatic)
              </p>
              <p className="text-slate-900 font-bold">
                Remove the -self pronoun! If the sentence still makes complete sense, it is <strong>Emphatic</strong>.
              </p>
              <p className="text-emerald-900">
                “She <s>herself</s> wrote the letter.” → “She wrote the letter.” (Complete ⇒ Emphatic!)
              </p>
              <p className="text-slate-800 text-xs">
                Reflexive: “He hurt himself.” (HIMSELF receives the action.)
              </p>
            </div>
          </div>
        </div>

        {/* 2.5 DEMONSTRATIVE & 2.6 INTERROGATIVE */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-5 rounded-2xl bg-amber-50/60 border-2 border-amber-300 space-y-4">
            <h4 className="text-lg font-extrabold text-amber-950">2.5 Demonstrative Pronoun</h4>
            <p className="text-sm sm:text-base font-extrabold text-slate-900">
              Points to a particular person or thing: This, That, These, Those.
            </p>
            <div className="grid grid-cols-2 gap-2 text-sm font-extrabold">
              {DEMONSTRATIVE_RULES.map((r) => (
                <div key={r.pronoun} className="p-3 rounded-xl bg-white border border-amber-300">
                  <span className="text-amber-950">{r.pronoun}</span>
                  <p className="text-xs font-bold text-slate-700">{r.usage}</p>
                </div>
              ))}
            </div>
            <div className="p-3.5 rounded-xl bg-white border border-amber-300 text-xs sm:text-sm font-extrabold space-y-1">
              <p className="text-rose-700">✗ These is my books. → <span className="text-emerald-800">✓ These are my books.</span></p>
              <p className="text-slate-900"><strong>This</strong> is my pen (Pronoun) vs <strong>This</strong> pen is mine (Determiner).</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-rose-50/60 border-2 border-rose-200 space-y-4">
            <h4 className="text-lg font-extrabold text-rose-950">2.6 Interrogative Pronoun</h4>
            <p className="text-sm sm:text-base font-extrabold text-slate-900">
              Used to ask questions: <span className="text-rose-900">Who, Whom, Whose, Which, What.</span>
            </p>
            <div className="p-3.5 rounded-xl bg-white border border-rose-200 text-sm font-extrabold space-y-1.5">
              <p className="text-indigo-950">WHO vs WHOM:</p>
              <p className="text-slate-900 font-bold">• <strong>Who</strong> called you? (Subject)</p>
              <p className="text-slate-900 font-bold">• <strong>Whom</strong> did you call? (Object)</p>
            </div>
            <div className="p-3.5 rounded-xl bg-white border border-rose-200 text-sm font-extrabold space-y-1.5">
              <p className="text-indigo-950">WHOSE vs WHO&apos;S:</p>
              <p className="text-slate-900 font-bold">• <strong>Whose</strong> book is this? (Possession)</p>
              <p className="text-slate-900 font-bold">• <strong>Who&apos;s</strong> coming today? (Who is / Who has)</p>
            </div>
          </div>
        </div>

        {/* 2.7 RELATIVE, 2.8 INDEFINITE, 2.9 DISTRIBUTIVE, 2.10 RECIPROCAL */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-5 rounded-2xl bg-slate-50 border-2 border-slate-300 space-y-3">
            <h4 className="text-lg font-extrabold text-slate-950">2.7 Relative Pronoun</h4>
            <p className="text-sm font-bold text-slate-900">
              Connects a clause to a noun or pronoun mentioned earlier: <strong>Who, Whom, Whose, Which, That</strong>.
            </p>
            <ul className="text-xs sm:text-sm font-bold text-slate-900 space-y-1">
              <li>• <strong>WHO</strong> – People as subject (The boy who won the prize is my brother.)</li>
              <li>• <strong>WHOM</strong> – People as object (The girl whom I met is a doctor.)</li>
              <li>• <strong>WHOSE</strong> – Possession (The man whose car was stolen reported it.)</li>
              <li>• <strong>WHICH</strong> – Animals &amp; things (This is the book which I purchased.)</li>
              <li>• <strong>THAT</strong> – People, animals &amp; things in suitable clauses.</li>
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border-2 border-slate-300 space-y-3">
            <h4 className="text-lg font-extrabold text-slate-950">2.8 Indefinite Pronoun</h4>
            <p className="text-sm font-bold text-slate-900">
              Refers to an unspecified person or thing: Everybody, Everyone, Somebody, Someone, Anybody, Anyone, Nobody, No one, Nothing, Everything, Few, Many, Several, All, Some, None.
            </p>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs sm:text-sm font-extrabold">
              <p className="text-amber-950">Important TNPSC Rule: Everybody, Everyone, Somebody, Nobody take SINGULAR verbs!</p>
              <p className="text-emerald-900 mt-1">✓ Everyone is present. / ✓ Nobody knows the answer.</p>
              <p className="text-rose-800">✗ Everyone are present. / ✗ Nobody know the answer.</p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border-2 border-slate-300 space-y-3">
            <h4 className="text-lg font-extrabold text-slate-950">2.9 Distributive Pronoun</h4>
            <p className="text-sm font-bold text-slate-900">
              Refers to members of a group individually: <strong>Each, Either, Neither</strong>.
            </p>
            <ul className="text-xs sm:text-sm font-bold text-slate-900 space-y-1">
              <li>• <strong>Each</strong> of the students <strong>is</strong> intelligent. (Not &ldquo;are&rdquo;)</li>
              <li>• <strong>Either</strong> of the two options <strong>is</strong> acceptable.</li>
              <li>• <strong>Neither</strong> of the answers <strong>is</strong> correct.</li>
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border-2 border-slate-300 space-y-3">
            <h4 className="text-lg font-extrabold text-slate-950">2.10 Reciprocal Pronoun</h4>
            <p className="text-sm font-bold text-slate-900">
              Expresses a mutual relationship or action: <strong>Each other</strong> &amp; <strong>One another</strong>.
            </p>
            <ul className="text-xs sm:text-sm font-bold text-slate-900 space-y-1">
              <li>• Traditional exam distinction: <strong>Each other</strong> (two persons) vs <strong>One another</strong> (more than two).</li>
              <li>• Examples: Ram and Ravi helped each other. • The students greeted one another.</li>
              <li className="text-xs text-slate-700">Note: Modern English often uses them interchangeably; follow the exam context.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* LESSON 3: 8 IMPORTANT PRONOUN RULES */}
      <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
        <h3 className="text-xl sm:text-2xl font-extrabold text-indigo-950 border-b-2 border-slate-100 pb-3">
          LESSON 3: 8 Important Pronoun Rules
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PRONOUN_RULES.map((r) => (
            <div key={r.number} className="p-4 rounded-xl bg-slate-50 border-2 border-slate-200 space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-indigo-700 text-white text-xs font-extrabold">
                  {r.number}
                </span>
                <h4 className="text-sm sm:text-base font-extrabold text-slate-950">{r.title}</h4>
              </div>
              <p className="text-sm font-bold text-slate-800">{r.rule}</p>
              <ul className="text-xs sm:text-sm font-extrabold text-indigo-900 space-y-0.5">
                {r.examples.map((ex, i) => (
                  <li key={i}>• {ex}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* LESSON 4: COMMON PRONOUN ERRORS */}
      <div className="bg-white rounded-2xl border-2 border-rose-200 shadow-sm p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-rose-600" />
          <h3 className="text-xl sm:text-2xl font-extrabold text-rose-950">
            LESSON 4: 10 Common Pronoun Errors
          </h3>
        </div>
        <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
          <table className="w-full text-left border-collapse text-sm sm:text-base">
            <thead>
              <tr className="bg-slate-900 text-white text-xs sm:text-sm uppercase">
                <th className="py-3 px-4 font-extrabold">✗ Incorrect Sentence</th>
                <th className="py-3 px-4 font-extrabold">✓ Correct Sentence</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-slate-200 font-extrabold">
              {PRONOUN_COMMON_ERRORS.map((err, i) => (
                <tr key={i} className="bg-white">
                  <td className="py-3 px-4 text-rose-700">{err.incorrect}</td>
                  <td className="py-3 px-4 text-emerald-800">{err.correct}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* LESSON 5: QUICK REVISION NOTES & WORDS TO MEMORISE */}
      <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <h3 className="text-xl sm:text-2xl font-extrabold text-indigo-950 border-b-2 border-slate-100 pb-3">
          LESSON 5: Quick Revision Notes &amp; Words to Memorise
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-indigo-900 text-white text-xs uppercase">
                  <th className="py-3 px-3.5 font-extrabold">Quick Question</th>
                  <th className="py-3 px-3.5 font-extrabold">Answer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-extrabold">
                {PRONOUN_QUICK_REVISION.map((row) => (
                  <tr key={row.question} className="bg-white">
                    <td className="py-2.5 px-3.5 text-slate-900">{row.question}</td>
                    <td className="py-2.5 px-3.5 text-indigo-800">{row.answer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3">
            <h4 className="text-base font-extrabold text-slate-950">Important Words to Memorise</h4>
            {PRONOUN_WORDS_TO_MEMORISE.map((item) => (
              <div key={item.category} className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200">
                <p className="text-xs font-extrabold text-indigo-900 uppercase">{item.category}</p>
                <p className="text-sm font-extrabold text-slate-950 mt-0.5">{item.words}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CHAPTER COMPLETION CHECKLIST & PLATFORM CONFIG */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border-2 border-emerald-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-emerald-950 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-700" />
              Chapter Completion Checklist
            </h3>
            <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900">
              {Object.values(checkedItems).filter(Boolean).length} / {PRONOUN_CHECKLIST.length}
            </span>
          </div>
          <div className="space-y-2">
            {PRONOUN_CHECKLIST.map((item, idx) => (
              <label
                key={idx}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer hover:bg-emerald-50 transition"
              >
                <input
                  type="checkbox"
                  checked={Boolean(checkedItems[idx])}
                  onChange={() => toggleCheck(idx)}
                  className="w-4 h-4 accent-emerald-600 rounded"
                />
                <span
                  className={`text-sm font-extrabold ${
                    checkedItems[idx] ? 'line-through text-slate-500' : 'text-slate-900'
                  }`}
                >
                  {item}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="text-lg font-extrabold text-slate-950 flex items-center gap-2">
            <Database className="w-5 h-5 text-indigo-700" />
            Platform Configuration &amp; Quality Note
          </h3>
          <div className="overflow-x-auto rounded-xl border-2 border-slate-300">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <tbody className="divide-y divide-slate-200 font-extrabold">
                {PRONOUN_PLATFORM_CONFIG.map((cfg) => (
                  <tr key={cfg.field} className="bg-white">
                    <td className="py-2 px-3.5 text-slate-700 bg-slate-50 w-1/2">{cfg.field}</td>
                    <td className="py-2 px-3.5 text-slate-950">{cfg.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-3.5 rounded-xl bg-amber-50 border-2 border-amber-300 flex items-start gap-2.5 text-xs font-bold text-amber-950">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>Quality-Control Note:</strong> The 40 Pronoun practice questions are newly created TNPSC-style practice questions and are kept separate from verified official PYQs.
            </span>
          </div>
        </div>
      </div>

      {/* CTA BAR */}
      <div className="bg-gradient-to-r from-indigo-700 to-violet-700 rounded-2xl p-6 text-white flex flex-wrap items-center justify-between gap-4 shadow-md">
        <div>
          <p className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">
            Pronoun Lessons Complete!
          </p>
          <h4 className="text-xl font-extrabold mt-0.5">Attempt the 40-Question Pronoun Practice Test</h4>
          <p className="text-sm font-bold text-indigo-100 mt-0.5">
            Beginner (1–15) • Intermediate (16–30) • Advanced (31–40) with full answer key &amp; explanations.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={onStartPractice}
            className="px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm inline-flex items-center gap-2 shadow transition"
          >
            <span>Start 40 Pronoun MCQs</span>
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={onJumpToAdjective}
            className="px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-extrabold text-sm inline-flex items-center gap-2 transition"
          >
            <span>Next Live: Ch 05 Adjective</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
