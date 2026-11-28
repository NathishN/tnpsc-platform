// TNPSC Academy – General English
// CHAPTER 02: PRONOUN (பதிலிப்பெயர்) – Complete Lessons & 40 Practice MCQs

export interface ChapterMcq {
  id: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  question: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation?: string;
}

export const PRONOUN_META = {
  code: 'CHAPTER 02',
  title: 'Pronoun',
  courseLevel: 'Beginner to Advanced',
  targetExams: 'TNPSC Group 2, Group 2A and other competitive examinations',
  difficulty: 'Basic → Intermediate → Advanced',
  totalQuestions: 40,
  contentType: 'Original TNPSC-style practice material',
  officialPdfUrl: 'https://tnpsc.gov.in/Document/english/GRP2_11_2025_ENGLISH.pdf',
};

export const PRONOUN_OBJECTIVES: string[] = [
  'Understand what a pronoun is.',
  'Identify pronouns in sentences.',
  'Understand the different types of pronouns.',
  'Differentiate between personal, possessive and reflexive pronouns.',
  'Understand demonstrative and interrogative pronouns.',
  'Use relative and indefinite pronouns correctly.',
  'Identify common pronoun errors.',
  'Answer TNPSC examination-level MCQs.',
];

export const PRONOUN_INTRO = {
  definition: 'A pronoun is a word used instead of a noun to avoid repeating the same noun.',
  tamilExplanation: 'Pronoun என்பது பெயர்ச்சொல்லுக்குப் பதிலாகப் பயன்படுத்தப்படும் சொல்.',
  withoutPronoun: 'Ram is a student. Ram is intelligent. Ram studies well.',
  withoutNote: 'Here, the word "Ram" is repeated three times.',
  withPronoun: 'Ram is a student. He is intelligent. He studies well.',
  withNote: 'Here, "He" replaces the noun "Ram". Therefore, HE is a pronoun.',
  remember: 'A pronoun replaces a noun or refers to someone or something already identified.',
  examplesTable: [
    { noun: 'Ram', pronoun: 'He' },
    { noun: 'Priya', pronoun: 'She' },
    { noun: 'A dog', pronoun: 'It' },
    { noun: 'Ram and Ravi', pronoun: 'They' },
    { noun: 'A book', pronoun: 'It' },
    { noun: 'You and I', pronoun: 'We' },
  ],
};

export const PRONOUN_TYPES_OVERVIEW: string[] = [
  'Personal Pronoun',
  'Possessive Pronoun',
  'Reflexive Pronoun',
  'Emphatic Pronoun',
  'Demonstrative Pronoun',
  'Interrogative Pronoun',
  'Relative Pronoun',
  'Indefinite Pronoun',
  'Distributive Pronoun',
  'Reciprocal Pronoun',
];

export const PERSONAL_PRONOUN_TABLE = [
  { person: 'First Person Singular', subject: 'I', object: 'Me' },
  { person: 'First Person Plural', subject: 'We', object: 'Us' },
  { person: 'Second Person', subject: 'You', object: 'You' },
  { person: 'Third Person Masculine', subject: 'He', object: 'Him' },
  { person: 'Third Person Feminine', subject: 'She', object: 'Her' },
  { person: 'Third Person Neuter', subject: 'It', object: 'It' },
  { person: 'Third Person Plural', subject: 'They', object: 'Them' },
];

export const POSSESSIVE_COMPARISON = [
  { pronoun: 'Mine', determiner: 'My' },
  { pronoun: 'Ours', determiner: 'Our' },
  { pronoun: 'Yours', determiner: 'Your' },
  { pronoun: 'His', determiner: 'His' },
  { pronoun: 'Hers', determiner: 'Her' },
  { pronoun: 'Theirs', determiner: 'Their' },
];

export const REFLEXIVE_TABLE = [
  { personal: 'I', reflexive: 'Myself' },
  { personal: 'We', reflexive: 'Ourselves' },
  { personal: 'You (Singular)', reflexive: 'Yourself' },
  { personal: 'You (Plural)', reflexive: 'Yourselves' },
  { personal: 'He', reflexive: 'Himself' },
  { personal: 'She', reflexive: 'Herself' },
  { personal: 'It', reflexive: 'Itself' },
  { personal: 'They', reflexive: 'Themselves' },
];

export const DEMONSTRATIVE_RULES = [
  { pronoun: 'This', usage: 'Singular, near' },
  { pronoun: 'That', usage: 'Singular, far' },
  { pronoun: 'These', usage: 'Plural, near' },
  { pronoun: 'Those', usage: 'Plural, far' },
];

export const PRONOUN_RULES = [
  {
    number: 'Rule 1',
    title: 'Subject and Verb Agreement',
    rule: 'Pronouns must agree with their verbs.',
    examples: ['He is intelligent.', 'They are intelligent.', 'She has a book.', 'They have books.'],
  },
  {
    number: 'Rule 2',
    title: 'Each and Every',
    rule: 'Each and every generally take singular verbs.',
    examples: ['Each student is present.', 'Every boy has a book.'],
  },
  {
    number: 'Rule 3',
    title: 'Either and Neither',
    rule: 'When used as pronouns referring to one of two alternatives, either and neither normally take singular verbs.',
    examples: ['Either is acceptable.', 'Neither is correct.'],
  },
  {
    number: 'Rule 4',
    title: 'Reflexive Pronoun Formation',
    rule: 'The reflexive pronoun must correspond to the subject.',
    examples: ['I → Myself', 'He → Himself', 'She → Herself', 'They → Themselves'],
  },
  {
    number: 'Rule 5',
    title: 'Demonstrative Pronouns',
    rule: 'This and that take singular verbs. These and those take plural verbs.',
    examples: ['This is good.', 'Those are beautiful.'],
  },
  {
    number: 'Rule 6',
    title: 'Indefinite Pronouns',
    rule: 'Everyone, someone and anybody generally take singular verbs.',
    examples: ['Everyone is ready.', 'Somebody has called you.'],
  },
  {
    number: 'Rule 7',
    title: 'Pronoun Reference',
    rule: 'A pronoun must clearly refer to the intended noun.',
    examples: [
      'Confusing: When Ravi met Kumar, he was tired. (Who was tired? Ravi or Kumar?)',
      'Better: When Ravi met Kumar, Ravi was tired.',
    ],
  },
  {
    number: 'Rule 8',
    title: 'WHO and WHOM',
    rule: 'WHO generally acts as the subject. WHOM generally acts as the object.',
    examples: ['Who is speaking?', 'Whom did you invite?'],
  },
];

export const PRONOUN_COMMON_ERRORS = [
  { incorrect: 'Myself is a student.', correct: 'I am a student.' },
  { incorrect: 'Her is my sister.', correct: 'She is my sister.' },
  { incorrect: 'Him is a doctor.', correct: 'He is a doctor.' },
  { incorrect: 'Everyone are happy.', correct: 'Everyone is happy.' },
  { incorrect: 'Each students are present.', correct: 'Each student is present.' },
  { incorrect: 'These is my book.', correct: 'This is my book.' },
  { incorrect: 'He blamed herself.', correct: 'He blamed himself.' },
  { incorrect: 'This book is my.', correct: 'This book is mine.' },
  { incorrect: 'They enjoyed himself.', correct: 'They enjoyed themselves.' },
  { incorrect: 'Neither of them are ready.', correct: 'Neither of them is ready.' },
];

export const PRONOUN_QUICK_REVISION = [
  { question: 'What replaces a noun?', answer: 'Pronoun' },
  { question: 'What is the pronoun for Ram?', answer: 'He' },
  { question: 'What is the pronoun for Priya?', answer: 'She' },
  { question: 'What shows ownership?', answer: 'Possessive Pronoun' },
  { question: 'What refers back to the subject?', answer: 'Reflexive Pronoun' },
  { question: 'What emphasises the subject?', answer: 'Emphatic Pronoun' },
  { question: 'What points to something?', answer: 'Demonstrative Pronoun' },
  { question: 'What asks a question?', answer: 'Interrogative Pronoun' },
  { question: 'What connects clauses?', answer: 'Relative Pronoun' },
  { question: 'What refers to an unspecified person?', answer: 'Indefinite Pronoun' },
  { question: 'What refers to individuals separately?', answer: 'Distributive Pronoun' },
  { question: 'What expresses mutual action?', answer: 'Reciprocal Pronoun' },
];

export const PRONOUN_WORDS_TO_MEMORISE = [
  { category: 'Personal', words: 'I, We, You, He, She, It, They' },
  { category: 'Possessive', words: 'Mine, Ours, Yours, His, Hers, Theirs' },
  { category: 'Reflexive', words: 'Myself, Yourself, Himself, Herself, Itself, Ourselves, Yourselves, Themselves' },
  { category: 'Demonstrative', words: 'This, That, These, Those' },
  { category: 'Interrogative', words: 'Who, Whom, Whose, Which, What' },
  { category: 'Relative', words: 'Who, Whom, Whose, Which, That' },
  { category: 'Distributive', words: 'Each, Either, Neither' },
  { category: 'Reciprocal', words: 'Each other, One another' },
];

export const PRONOUN_CHECKLIST: string[] = [
  'Define a pronoun.',
  'Identify personal pronouns.',
  'Differentiate subject and object pronouns.',
  'Identify possessive pronouns.',
  'Differentiate reflexive and emphatic pronouns.',
  'Identify demonstrative pronouns.',
  'Differentiate who and whom.',
  'Identify relative pronouns.',
  'Understand indefinite pronouns.',
  'Use each, either and neither correctly.',
  'Identify reciprocal pronouns.',
  'Correct common pronoun errors.',
];

export const PRONOUN_PLATFORM_CONFIG = [
  { field: 'Subject', value: 'General English' },
  { field: 'Unit', value: 'Grammar' },
  { field: 'Chapter', value: 'Pronoun' },
  { field: 'Chapter Number', value: '02' },
  { field: 'Lessons', value: '5' },
  { field: 'Practice Questions', value: '40' },
  { field: 'Beginner Questions', value: '15' },
  { field: 'Intermediate Questions', value: '15' },
  { field: 'Advanced Questions', value: '10' },
  { field: 'Language Support', value: 'English' },
  { field: 'Previous-Year Questions', value: 'Separate verified collection' },
];

// =====================================================================
// 40 PRACTICE QUESTIONS – PRONOUN (Beginner 1–15, Inter 16–30, Adv 31–40)
// =====================================================================
export const PRONOUN_MCQS: ChapterMcq[] = [
  // SECTION A – BEGINNER (1–15)
  {
    id: 1,
    level: 'Beginner',
    question: 'What is a pronoun?',
    options: [
      { key: 'A', text: 'A word that describes a noun' },
      { key: 'B', text: 'A word used instead of a noun' },
      { key: 'C', text: 'A word that expresses an action' },
      { key: 'D', text: 'A word that joins sentences' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 2,
    level: 'Beginner',
    question: 'Identify the pronoun in the sentence: "She is reading a book."',
    options: [
      { key: 'A', text: 'Reading' },
      { key: 'B', text: 'Book' },
      { key: 'C', text: 'She' },
      { key: 'D', text: 'Is' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 3,
    level: 'Beginner',
    question: 'Choose the correct pronoun for "Ravi".',
    options: [
      { key: 'A', text: 'She' },
      { key: 'B', text: 'He' },
      { key: 'C', text: 'They' },
      { key: 'D', text: 'We' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 4,
    level: 'Beginner',
    question: 'Which of the following is a personal pronoun?',
    options: [
      { key: 'A', text: 'Beautiful' },
      { key: 'B', text: 'Quickly' },
      { key: 'C', text: 'They' },
      { key: 'D', text: 'School' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 5,
    level: 'Beginner',
    question: 'Identify the possessive pronoun.',
    options: [
      { key: 'A', text: 'Mine' },
      { key: 'B', text: 'Me' },
      { key: 'C', text: 'I' },
      { key: 'D', text: 'Myself' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 6,
    level: 'Beginner',
    question: 'Choose the correct reflexive pronoun for "She".',
    options: [
      { key: 'A', text: 'Himself' },
      { key: 'B', text: 'Herself' },
      { key: 'C', text: 'Itself' },
      { key: 'D', text: 'Themselves' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 7,
    level: 'Beginner',
    question: 'Identify the demonstrative pronoun.',
    options: [
      { key: 'A', text: 'Quickly' },
      { key: 'B', text: 'Those' },
      { key: 'C', text: 'Beautiful' },
      { key: 'D', text: 'Running' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 8,
    level: 'Beginner',
    question: 'Which pronoun is used to ask questions?',
    options: [
      { key: 'A', text: 'Relative' },
      { key: 'B', text: 'Reflexive' },
      { key: 'C', text: 'Interrogative' },
      { key: 'D', text: 'Reciprocal' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 9,
    level: 'Beginner',
    question: 'Identify the reciprocal pronoun.',
    options: [
      { key: 'A', text: 'Myself' },
      { key: 'B', text: 'Each other' },
      { key: 'C', text: 'Himself' },
      { key: 'D', text: 'Whose' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 10,
    level: 'Beginner',
    question: 'Choose the correct word: "___ is my best friend."',
    options: [
      { key: 'A', text: 'Him' },
      { key: 'B', text: 'Her' },
      { key: 'C', text: 'He' },
      { key: 'D', text: 'Them' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 11,
    level: 'Beginner',
    question: 'Which is an indefinite pronoun?',
    options: [
      { key: 'A', text: 'Everyone' },
      { key: 'B', text: 'Himself' },
      { key: 'C', text: 'Those' },
      { key: 'D', text: 'Whom' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 12,
    level: 'Beginner',
    question: 'Identify the relative pronoun.',
    options: [
      { key: 'A', text: 'Beautiful' },
      { key: 'B', text: 'Who' },
      { key: 'C', text: 'Quickly' },
      { key: 'D', text: 'Very' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 13,
    level: 'Beginner',
    question: 'Choose the correct word: "This pen is ___."',
    options: [
      { key: 'A', text: 'My' },
      { key: 'B', text: 'Me' },
      { key: 'C', text: 'Mine' },
      { key: 'D', text: 'Myself' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 14,
    level: 'Beginner',
    question: 'Which of the following is a distributive pronoun?',
    options: [
      { key: 'A', text: 'Each' },
      { key: 'B', text: 'They' },
      { key: 'C', text: 'Us' },
      { key: 'D', text: 'Them' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 15,
    level: 'Beginner',
    question: 'Choose the correct reflexive pronoun: "I completed the work by ___."',
    options: [
      { key: 'A', text: 'Himself' },
      { key: 'B', text: 'Herself' },
      { key: 'C', text: 'Myself' },
      { key: 'D', text: 'Themselves' },
    ],
    correctAnswer: 'C',
  },

  // SECTION B – INTERMEDIATE (16–30)
  {
    id: 16,
    level: 'Intermediate',
    question: 'Choose the correct sentence.',
    options: [
      { key: 'A', text: 'Her is my friend.' },
      { key: 'B', text: 'She is my friend.' },
      { key: 'C', text: 'Hers are my friend.' },
      { key: 'D', text: 'Them is my friend.' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 17,
    level: 'Intermediate',
    question: 'Fill in the blank: "Everyone ___ present today."',
    options: [
      { key: 'A', text: 'Are' },
      { key: 'B', text: 'Were' },
      { key: 'C', text: 'Is' },
      { key: 'D', text: 'Have' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 18,
    level: 'Intermediate',
    question: 'Choose the correct pronoun: "The teacher called Ravi and ___."',
    options: [
      { key: 'A', text: 'I' },
      { key: 'B', text: 'Me' },
      { key: 'C', text: 'Myself' },
      { key: 'D', text: 'Mine' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 19,
    level: 'Intermediate',
    question: 'Fill in the blank: "Each of the students ___ a book."',
    options: [
      { key: 'A', text: 'Have' },
      { key: 'B', text: 'Has' },
      { key: 'C', text: 'Are' },
      { key: 'D', text: 'Were' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 20,
    level: 'Intermediate',
    question: 'Identify the emphatic pronoun: "The principal himself attended the meeting."',
    options: [
      { key: 'A', text: 'The' },
      { key: 'B', text: 'Principal' },
      { key: 'C', text: 'Himself' },
      { key: 'D', text: 'Meeting' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 21,
    level: 'Intermediate',
    question: 'Choose the correct option: "___ did you meet yesterday?"',
    options: [
      { key: 'A', text: 'Who' },
      { key: 'B', text: 'Whom' },
      { key: 'C', text: 'Whose' },
      { key: 'D', text: 'Which' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 22,
    level: 'Intermediate',
    question: 'Fill in the blank: "Neither of the answers ___ correct."',
    options: [
      { key: 'A', text: 'Are' },
      { key: 'B', text: 'Were' },
      { key: 'C', text: 'Is' },
      { key: 'D', text: 'Have' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 23,
    level: 'Intermediate',
    question: 'Choose the correct demonstrative pronoun: "___ are my books."',
    options: [
      { key: 'A', text: 'This' },
      { key: 'B', text: 'That' },
      { key: 'C', text: 'These' },
      { key: 'D', text: 'It' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 24,
    level: 'Intermediate',
    question: 'Identify the possessive pronoun.',
    options: [
      { key: 'A', text: 'Your' },
      { key: 'B', text: 'My' },
      { key: 'C', text: 'Hers' },
      { key: 'D', text: 'Their' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 25,
    level: 'Intermediate',
    question: 'Choose the correct sentence.',
    options: [
      { key: 'A', text: 'They enjoyed himself.' },
      { key: 'B', text: 'They enjoyed themselves.' },
      { key: 'C', text: 'They enjoyed herself.' },
      { key: 'D', text: 'They enjoyed itself.' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 26,
    level: 'Intermediate',
    question: 'Identify the relative pronoun: "The boy who won the prize is my brother."',
    options: [
      { key: 'A', text: 'Boy' },
      { key: 'B', text: 'Prize' },
      { key: 'C', text: 'Who' },
      { key: 'D', text: 'Brother' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 27,
    level: 'Intermediate',
    question: 'Fill in the blank: "Someone ___ knocking at the door."',
    options: [
      { key: 'A', text: 'Are' },
      { key: 'B', text: 'Is' },
      { key: 'C', text: 'Were' },
      { key: 'D', text: 'Have' },
    ],
    correctAnswer: 'B',
  },
  {
    id: 28,
    level: 'Intermediate',
    question: 'Choose the correct word: "The girl ___ father is a doctor is my friend."',
    options: [
      { key: 'A', text: 'Who' },
      { key: 'B', text: 'Whom' },
      { key: 'C', text: 'Whose' },
      { key: 'D', text: 'Which' },
    ],
    correctAnswer: 'C',
  },
  {
    id: 29,
    level: 'Intermediate',
    question: 'Choose the correct option: "This is the student ___ I helped."',
    options: [
      { key: 'A', text: 'Whom' },
      { key: 'B', text: 'Whose' },
      { key: 'C', text: 'Which' },
      { key: 'D', text: 'What' },
    ],
    correctAnswer: 'A',
  },
  {
    id: 30,
    level: 'Intermediate',
    question: 'Identify the reciprocal pronoun: "The two brothers helped each other."',
    options: [
      { key: 'A', text: 'Two' },
      { key: 'B', text: 'Brothers' },
      { key: 'C', text: 'Each other' },
      { key: 'D', text: 'Helped' },
    ],
    correctAnswer: 'C',
  },

  // SECTION C – ADVANCED (31–40)
  {
    id: 31,
    level: 'Advanced',
    question: 'Choose the grammatically correct sentence.',
    options: [
      { key: 'A', text: 'Each of the boys have a pen.' },
      { key: 'B', text: 'Each of the boys has a pen.' },
      { key: 'C', text: 'Each of the boys are having a pen.' },
      { key: 'D', text: 'Each boys has a pen.' },
    ],
    correctAnswer: 'B',
    explanation: 'Each is singular when used distributively. Therefore, use "has".',
  },
  {
    id: 32,
    level: 'Advanced',
    question: 'Choose the correct pronoun: "Between you and ___, this decision is incorrect."',
    options: [
      { key: 'A', text: 'I' },
      { key: 'B', text: 'Me' },
      { key: 'C', text: 'Myself' },
      { key: 'D', text: 'Mine' },
    ],
    correctAnswer: 'B',
    explanation: 'After the preposition "between", use the object pronoun "me".',
  },
  {
    id: 33,
    level: 'Advanced',
    question: 'Identify the error: "Myself and Ravi attended the meeting."',
    options: [
      { key: 'A', text: 'Myself' },
      { key: 'B', text: 'Ravi' },
      { key: 'C', text: 'Attended' },
      { key: 'D', text: 'Meeting' },
    ],
    correctAnswer: 'A',
    explanation: '"Myself" cannot normally be used as the subject in place of "I". Correct: "Ravi and I attended the meeting."',
  },
  {
    id: 34,
    level: 'Advanced',
    question: 'Choose the correct sentence.',
    options: [
      { key: 'A', text: 'Neither of them are ready.' },
      { key: 'B', text: 'Neither of them is ready.' },
      { key: 'C', text: 'Neither of them have ready.' },
      { key: 'D', text: 'Neither them is ready.' },
    ],
    correctAnswer: 'B',
    explanation: 'Neither is singular in this construction. Therefore, use "is".',
  },
  {
    id: 35,
    level: 'Advanced',
    question: 'Fill in the blank: "The students submitted ___ assignments."',
    options: [
      { key: 'A', text: 'His' },
      { key: 'B', text: 'Her' },
      { key: 'C', text: 'Their' },
      { key: 'D', text: 'Its' },
    ],
    correctAnswer: 'C',
    explanation: 'Students is plural. Therefore, use "their".',
  },
  {
    id: 36,
    level: 'Advanced',
    question: 'Identify the pronoun type of the underlined word: "WHO is standing outside?"',
    options: [
      { key: 'A', text: 'Relative' },
      { key: 'B', text: 'Interrogative' },
      { key: 'C', text: 'Reflexive' },
      { key: 'D', text: 'Reciprocal' },
    ],
    correctAnswer: 'B',
    explanation: 'Who asks a question. Therefore, it is an interrogative pronoun.',
  },
  {
    id: 37,
    level: 'Advanced',
    question: 'Choose the correct sentence.',
    options: [
      { key: 'A', text: "This is her's book." },
      { key: 'B', text: 'This book is hers.' },
      { key: 'C', text: 'This book is her.' },
      { key: 'D', text: 'This is hers book.' },
    ],
    correctAnswer: 'B',
    explanation: 'Hers is an independent possessive pronoun. It does not take an apostrophe.',
  },
  {
    id: 38,
    level: 'Advanced',
    question: 'Fill in the blank: "The man ___ lives next door is a doctor."',
    options: [
      { key: 'A', text: 'Which' },
      { key: 'B', text: 'Whom' },
      { key: 'C', text: 'Who' },
      { key: 'D', text: 'Whose' },
    ],
    correctAnswer: 'C',
    explanation: 'Who refers to a person acting as the subject of the relative clause.',
  },
  {
    id: 39,
    level: 'Advanced',
    question: 'Choose the correct sentence.',
    options: [
      { key: 'A', text: 'One should respect his parents.' },
      { key: 'B', text: "One should respect one's parents." },
      { key: 'C', text: 'One should respect themselves parents.' },
      { key: 'D', text: 'One should respect him parents.' },
    ],
    correctAnswer: 'B',
    explanation: "In traditional formal grammar, one is followed by one's.",
  },
  {
    id: 40,
    level: 'Advanced',
    question: 'Identify the indefinite pronoun in the sentence: "Nobody knows the answer."',
    options: [
      { key: 'A', text: 'Knows' },
      { key: 'B', text: 'Answer' },
      { key: 'C', text: 'Nobody' },
      { key: 'D', text: 'The' },
    ],
    correctAnswer: 'C',
    explanation: 'Nobody refers to an unspecified person. Therefore, it is an indefinite pronoun.',
  },
];
