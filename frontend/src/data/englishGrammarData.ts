// Structured TNPSC English Grammar Curriculum Data
// Covers: Syllabus, PYQ Analysis, 42-Chapter Roadmap, Platform Blueprint,
// Chapter 01 (Introduction to English Grammar) & Chapter 02 Lesson 2.1 (Noun)

export interface SyllabusLink {
  label: string;
  url: string;
  description: string;
}

export interface PyqPattern {
  topic: string;
  framing: string;
  example: string;
}

export interface RoadmapChapter {
  number: string;
  title: string;
  level: 1 | 2 | 3 | 4;
  status: 'live' | 'next' | 'planned';
  targetLessonId?: string;
}

export interface RoadmapLevel {
  level: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
  tone: 'indigo' | 'emerald' | 'amber' | 'rose';
  chapters: RoadmapChapter[];
}

export interface GrammarQuestion {
  id: number;
  level: 'Beginner' | 'Intermediate';
  question: string;
  sentence?: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  explanationTa: string;
}

export interface NounDrillItem {
  word: string;
  answer: 'Proper Noun' | 'Common Noun' | 'Collective Noun' | 'Abstract Noun' | 'Material Noun';
}

export const PROGRAMME_OVERVIEW = {
  title: 'TNPSC English Grammar – Complete Learning Programme',
  subtitle: 'Beginner to Advanced | TNPSC Group 2, 2A, Group 4 General English & Other Competitive Exams',
  marksWeightage: '150 Marks',
  questionsCount: '100 Questions',
  objective:
    'This is not simply a bank of 1,000 MCQs. It is a complete step-by-step learning system where someone who knows absolutely nothing about English grammar can start from alphabet-level basics of sentence construction, master every grammatical rule, practise graded questions, and gradually reach TNPSC examination level.',
};

export const EXAM_DISTINCTIONS = [
  {
    exam: 'TNPSC Group 2 / 2A',
    badge: 'Primary Target • 150 Marks',
    detail:
      'General English is an official alternative to General Tamil in the preliminary examination (100 Questions × 1.5 Marks = 150 Marks).',
    tone: 'indigo' as const,
  },
  {
    exam: 'TNPSC Group 4 & VAO',
    badge: 'Special Category',
    detail:
      'General English is currently listed for differently abled candidates only. General Tamil is the regular language eligibility-cum-scoring paper.',
    tone: 'amber' as const,
  },
];

export const OFFICIAL_SYLLABUS_SOURCES: SyllabusLink[] = [
  {
    label: 'TNPSC Official Syllabus',
    url: 'https://www.tnpsc.gov.in/english/syllabus.html',
    description: 'Official Tamil Nadu Public Service Commission syllabus portal',
  },
  {
    label: 'TNPSC Previous Year Question Papers',
    url: 'https://www.tnpsc.gov.in/English/previous-year-question-papers.html',
    description: 'Official archive of past TNPSC examination papers',
  },
  {
    label: 'Group 2 Revised Syllabus PDF',
    url: 'https://www.cecc.in/material/TNPSC-Group-2_Revised_Scheme_Syllabus.pdf',
    description: 'Revised scheme and detailed General English syllabus document',
  },
  {
    label: 'TNPSC Group 2 (2025) General English PDF',
    url: 'https://tnpsc.gov.in/Document/english/GRP2_11_2025_ENGLISH.pdf',
    description: 'Official 2025 syllabus specifying 25 Grammar & 15 Vocabulary questions',
  },
];

export const SYLLABUS_WEIGHTAGE = [
  { section: 'Unit I', topics: 'Grammar', questions: 25 },
  { section: 'Unit II', topics: 'Vocabulary', questions: 15 },
];

export const UNIT_1_GRAMMAR_TOPICS: string[] = [
  'Parts of Speech',
  'Concord (Subject-Verb Agreement)',
  'Tenses',
  'Active and Passive Voice',
  'Types of Sentences',
  'Transformation of Sentences',
  'Main Verbs and Auxiliary Verbs',
  'Regular and Irregular Verbs',
  'Infinitives',
  'Gerunds',
  'Participles',
  'Question Tags',
  'Sentence Patterns',
  'Simple, Compound and Complex Sentences',
  'Phrases and Clauses',
  'Degrees of Comparison',
  'Direct and Indirect Speech',
  'Synthesis of Sentences',
  'Punctuation',
];

export const UNIT_2_VOCABULARY_TOPICS: string[] = [
  'Synonyms',
  'Antonyms',
  'Homonyms',
  'Homophones',
  'Collocations',
  'Idioms and Phrases',
  'Phrasal Verbs',
  'Spelling',
  'Correct Usage of Words',
  'One-word Substitution',
  'Word Creation',
  'Singular and Plural',
  'Derivatives',
  'Abbreviations',
  'British and American English',
  'Compound Words',
  'Figures of Speech',
];

export const PYQ_REFERENCES: SyllabusLink[] = [
  {
    label: 'TNPSC Grammar Previous-Year Questions',
    url: 'https://www.tnpscmentors.in/questions/english/grammar/',
    description: 'Indexed previous-year grammar questions including 2025 Group 2/2A',
  },
  {
    label: 'Previous-Year Paper Practice Repository',
    url: 'https://cleartnpsc.com/group-4/previous-year-question-papers/',
    description: 'Practice repository for historical TNPSC examination papers',
  },
];

export const COMMON_PYQ_PATTERNS: PyqPattern[] = [
  { topic: 'Parts of Speech', framing: 'Identify the grammatical category', example: 'Identify the adjective' },
  { topic: 'Concord', framing: 'Choose the correct verb', example: 'Each student ___ present' },
  { topic: 'Tenses', framing: 'Fill in the blanks', example: 'She ___ to school yesterday' },
  { topic: 'Voice', framing: 'Change active into passive', example: 'They built a house' },
  { topic: 'Question Tags', framing: 'Select the correct tag', example: 'He is a doctor, ___?' },
  { topic: 'Gerund', framing: 'Identify the gerund', example: 'Swimming is good exercise' },
  { topic: 'Participles', framing: 'Identify the participle', example: 'The barking dog' },
  { topic: 'Sentence Types', framing: 'Identify sentence structure', example: 'Although he was ill, he worked' },
  { topic: 'Degrees', framing: 'Transform comparison', example: 'Ram is taller than Sam' },
  { topic: 'Reported Speech', framing: 'Change direct into indirect', example: 'He said, "I am happy"' },
  { topic: 'Punctuation', framing: 'Select correctly punctuated sentence', example: 'Where are you going?' },
];

export const NOUN_EXAM_SKILLS: string[] = [
  'Identify nouns accurately in full sentences.',
  'Distinguish nouns from verbs and adjectives.',
  'Identify abstract and collective nouns.',
  'Recognise singular and plural nouns.',
  'Find grammatical errors involving nouns.',
  'Select the correct noun in a sentence.',
];

export const ROADMAP_LEVELS: RoadmapLevel[] = [
  {
    level: 1,
    title: 'LEVEL 1 – English Grammar Fundamentals',
    subtitle: 'Designed for students starting with zero grammar knowledge',
    tone: 'indigo',
    chapters: [
      { number: '01', title: 'Introduction to English Grammar', level: 1, status: 'live', targetLessonId: 'ch1' },
      { number: '02', title: 'Sentence Formation', level: 1, status: 'live', targetLessonId: 'sentence-formation' },
      { number: '03', title: 'Parts of Speech – Noun', level: 1, status: 'live', targetLessonId: 'ch2-noun' },
      { number: '04', title: 'Parts of Speech – Pronoun', level: 1, status: 'live', targetLessonId: 'pronoun' },
      { number: '05', title: 'Parts of Speech – Verb', level: 1, status: 'live', targetLessonId: 'verb' },
      { number: '06', title: 'Parts of Speech – Adjective', level: 1, status: 'live', targetLessonId: 'adjective' },
      { number: '07', title: 'Parts of Speech – Adverb', level: 1, status: 'live', targetLessonId: 'adverb' },
      { number: '08', title: 'Parts of Speech – Preposition', level: 1, status: 'live', targetLessonId: 'preposition' },
      { number: '09', title: 'Parts of Speech – Conjunction', level: 1, status: 'live', targetLessonId: 'conjunction' },
      { number: '10', title: 'Articles and Interjections (A, An, The)', level: 1, status: 'live', targetLessonId: 'articles' },
    ],
  },
  {
    level: 2,
    title: 'LEVEL 2 – Essential Grammar',
    subtitle: 'Core mechanics: agreement, tenses, modals, and verbals',
    tone: 'emerald',
    chapters: [
      { number: '11', title: 'Singular and Plural', level: 2, status: 'live', targetLessonId: 'singular-and-plural' },
      { number: '12', title: 'Subject-Verb Agreement (Concord)', level: 2, status: 'live', targetLessonId: 'subject-verb-agreement' },
      { number: '13', title: 'Tenses – Present, Past & Future (All 12 Forms)', level: 2, status: 'live', targetLessonId: 'tenses' },
      { number: '14', title: 'Tenses – Past', level: 2, status: 'live', targetLessonId: 'tenses-past' },
      { number: '15', title: 'Tenses – Future', level: 2, status: 'live', targetLessonId: 'tenses-future' },
      { number: '16', title: 'Auxiliary and Modal Verbs', level: 2, status: 'live', targetLessonId: 'auxiliary-and-modal-verbs' },
      { number: '17', title: 'Regular and Irregular Verbs', level: 2, status: 'live', targetLessonId: 'regular-and-irregular-verbs' },
      { number: '18', title: 'Infinitives, Gerunds and Participles', level: 2, status: 'planned' },
    ],
  },
  {
    level: 3,
    title: 'LEVEL 3 – TNPSC Examination Grammar',
    subtitle: 'High-scoring transformation, syntax, and error-spotting mastery',
    tone: 'amber',
    chapters: [
      { number: '19', title: 'Active and Passive Voice', level: 3, status: 'live', targetLessonId: 'active-and-passive-voice' },
      { number: '20', title: 'Question Tags', level: 3, status: 'live', targetLessonId: 'question-tags' },
      { number: '21', title: 'Types of Sentences', level: 3, status: 'live', targetLessonId: 'types-of-sentences' },
      { number: '22', title: 'Sentence Transformation', level: 3, status: 'planned' },
      { number: '23', title: 'Simple, Compound and Complex Sentences', level: 3, status: 'planned' },
      { number: '24', title: 'Phrases and Clauses', level: 3, status: 'planned' },
      { number: '25', title: 'Degrees of Comparison', level: 3, status: 'planned' },
      { number: '26', title: 'Direct and Indirect Speech', level: 3, status: 'live', targetLessonId: 'direct-and-indirect-speech' },
      { number: '27', title: 'Sentence Patterns', level: 3, status: 'planned' },
      { number: '28', title: 'Synthesis of Sentences', level: 3, status: 'planned' },
      { number: '29', title: 'Concord and Error Correction', level: 3, status: 'planned' },
      { number: '30', title: 'Punctuation', level: 3, status: 'planned' },
    ],
  },
  {
    level: 4,
    title: 'LEVEL 4 – Vocabulary (Unit II)',
    subtitle: 'Complete Unit II scoring coverage for 15+ guaranteed questions',
    tone: 'rose',
    chapters: [
      { number: '31', title: 'Synonyms', level: 4, status: 'planned' },
      { number: '32', title: 'Antonyms', level: 4, status: 'planned' },
      { number: '33', title: 'Homonyms and Homophones', level: 4, status: 'planned' },
      { number: '34', title: 'Idioms and Phrases', level: 4, status: 'planned' },
      { number: '35', title: 'Phrasal Verbs', level: 4, status: 'planned' },
      { number: '36', title: 'One-word Substitution', level: 4, status: 'planned' },
      { number: '37', title: 'Prefixes and Suffixes', level: 4, status: 'planned' },
      { number: '38', title: 'Spelling', level: 4, status: 'planned' },
      { number: '39', title: 'Collocations', level: 4, status: 'planned' },
      { number: '40', title: 'Compound Words and Word Formation', level: 4, status: 'planned' },
      { number: '41', title: 'British and American English', level: 4, status: 'planned' },
      { number: '42', title: 'Figures of Speech', level: 4, status: 'planned' },
    ],
  },
];

export const LESSON_BLUEPRINT_12_STEPS = [
  { step: '1. Introduction', content: 'Explain the concept in simple language' },
  { step: '2. Definition', content: 'Provide the grammatical definition' },
  { step: '3. Rules', content: 'Explain all important rules' },
  { step: '4. Examples', content: 'Minimum 10 examples' },
  { step: '5. Simplified Breakdown', content: 'Explain difficult concepts in clear, simple English' },
  { step: '6. Common Mistakes', content: 'Show incorrect and correct sentences' },
  { step: '7. Exam Tricks', content: 'Shortcuts to identify answers' },
  { step: '8. Basic Practice', content: 'Beginner-level questions' },
  { step: '9. Intermediate Practice', content: 'Application-based questions' },
  { step: '10. TNPSC Practice', content: 'Examination-standard MCQs' },
  { step: '11. PYQ Practice', content: 'Verified previous-year questions' },
  { step: '12. Revision', content: 'Quick revision notes' },
];

export const QUESTION_BANK_SCHEMA_SAMPLE = `{
  "exam": "TNPSC Group 2",
  "subject": "General English",
  "unit": "Grammar",
  "chapter": "Parts of Speech",
  "topic": "Noun",
  "difficulty": "Beginner",
  "question_type": "MCQ",
  "question": "Identify the noun in the following sentence: Ram plays cricket.",
  "options": {
    "A": "Plays",
    "B": "Ram",
    "C": "The",
    "D": "Quickly"
  },
  "correct_answer": "B",
  "explanation": "Ram is the name of a person. Therefore, it is a proper noun.",
  "is_previous_year_question": false,
  "exam_year": null,
  "source": "TNPSC Academy Practice Question"
}`;

export const PLATFORM_STRUCTURE_TREE = [
  {
    unit: 'UNIT 1: GRAMMAR',
    tone: 'indigo' as const,
    modules: [
      '01. Grammar Fundamentals',
      '02. Parts of Speech (Noun, Pronoun, Verb, Adjective, Adverb, Preposition, Conjunction, Interjection)',
      '03. Subject-Verb Agreement',
      '04. Tenses',
      '05. Articles',
      '06. Active and Passive Voice',
      '07. Question Tags',
      '08. Verbs and Verbals',
      '09. Types of Sentences',
      '10. Sentence Transformation',
      '11. Phrases and Clauses',
      '12. Degrees of Comparison',
      '13. Direct and Indirect Speech',
      '14. Sentence Patterns',
      '15. Synthesis of Sentences',
      '16. Punctuation',
      '17. Error Correction',
    ],
  },
  {
    unit: 'UNIT 2: VOCABULARY',
    tone: 'emerald' as const,
    modules: [
      'Synonyms',
      'Antonyms',
      'Homophones',
      'Homonyms',
      'Idioms',
      'Phrasal Verbs',
      'One-word Substitution',
      'Spelling',
      'Word Formation',
    ],
  },
  {
    unit: 'PRACTICE CENTRE',
    tone: 'amber' as const,
    modules: [
      'Chapter-wise Practice',
      'Beginner Tests',
      'Intermediate Tests',
      'TNPSC Exam-level Tests',
      'Previous Year Questions',
      'Mixed Grammar Tests',
      'Full-Length English Mock Test',
    ],
  },
];

export const QUESTION_BANK_TARGETS = [
  { content: 'Grammar concept notes', target: '40+' },
  { content: 'Grammar practice questions', target: '1,000' },
  { content: 'Vocabulary practice questions', target: '1,000' },
  { content: 'Mixed grammar tests', target: '20' },
  { content: 'Full English mock tests', target: '10' },
  { content: 'Verified previous-year questions', target: 'Based on available official papers' },
];

export const PLATFORM_FEATURES = [
  {
    number: '01',
    title: 'Learn Before Practice',
    detail: 'Students must understand the concept thoroughly before attempting MCQs.',
  },
  {
    number: '02',
    title: 'Clear Rule Breakdown',
    detail:
      'Example: Subject-Verb Agreement means the verb must agree with its subject in number and person — singular subjects take singular verbs, and plural subjects take plural verbs.',
  },
  {
    number: '03',
    title: 'Mistake-Based Learning',
    detail: 'If a student repeatedly answers tense questions incorrectly, automatically recommend additional tense exercises.',
  },
  {
    number: '04',
    title: 'Spaced Revision',
    detail: 'Automatically revise previously studied concepts after 1, 3, 7, and 14 days.',
  },
  {
    number: '05',
    title: 'PYQ Difficulty Analysis',
    detail:
      'Separate questions into 6 clear bands: Basic concept questions, Rule application questions, Error identification, Sentence transformation, Previous-year questions, and Advanced mixed questions.',
  },
];

export const TEACHING_SEQUENCE = [
  { lesson: 1, topic: 'Noun', priority: 'High', status: 'Live Now' },
  { lesson: 2, topic: 'Pronoun', priority: 'High', status: 'Live Now (40 MCQs)' },
  { lesson: 3, topic: 'Verb', priority: 'Very High', status: 'Up Next' },
  { lesson: 4, topic: 'Adjective', priority: 'High', status: 'Live Now (50 MCQs)' },
  { lesson: 5, topic: 'Adverb', priority: 'High', status: 'Up Next' },
  { lesson: 6, topic: 'Preposition', priority: 'High', status: 'Planned' },
  { lesson: 7, topic: 'Conjunction', priority: 'High', status: 'Planned' },
  { lesson: 8, topic: 'Interjection', priority: 'Medium', status: 'Planned' },
  { lesson: 9, topic: 'Articles', priority: 'High', status: 'Planned' },
  { lesson: 10, topic: 'Mixed Parts of Speech Test', priority: 'Very High', status: 'Planned' },
];

// =====================================================================
// CHAPTER 01 – INTRODUCTION TO ENGLISH GRAMMAR
// =====================================================================
export const CHAPTER_01 = {
  code: 'CHAPTER 01',
  title: 'Introduction to English Grammar',
  level: 'Absolute Beginner',
  objective: 'Understand how English words are formed into meaningful sentences.',
  lesson1_1: {
    title: 'Lesson 1.1 – What is Grammar?',
    definition: 'Grammar is the set of rules used to construct meaningful sentences in a language.',
    simpleWords: 'Grammar teaches us how to speak, write and arrange words correctly.',
    tamilExplanation:
      'இலக்கணம் (Grammar) என்பது ஒரு மொழியில் அர்த்தமுள்ள வாக்கியங்களைச் சரியாக உருவாக்க உதவும் விதிகளின் தொகுப்பாகும்.',
    sentenceComparison: {
      correct: { label: 'Sentence A (Correct)', text: 'She is going to school.' },
      incorrect: { label: 'Sentence B (Incorrect)', text: 'School going is she to.' },
      reason:
        'Both sentences contain almost the same words. However, Sentence A is grammatically correct because English follows specific rules for arranging words.',
    },
    whyLearn: [
      'Construct correct sentences.',
      'Identify grammatical errors.',
      'Understand written English.',
      'Improve communication.',
      'Answer competitive examination questions.',
    ],
  },
  lesson1_2: {
    title: 'Lesson 1.2 – What is a Word?',
    definition: 'A word is a meaningful unit of language.',
    tamilExplanation: 'சொல் (Word) என்பது மொழியின் அர்த்தமுள்ள ஒரு அலகாகும். வாக்கியத்தில் அவை செய்யும் வேலையின் அடிப்படையில் 8 சொல் வகைகளாகப் பிரிக்கப்படுகின்றன.',
    examples: ['Ram', 'Book', 'Beautiful', 'Running', 'Quickly', 'School'],
    introToPos:
      'Words are classified into different categories based on their functions in a sentence. These categories are called Parts of Speech. There are eight traditional parts of speech:',
    partsOfSpeech: [
      { no: 1, name: 'Noun', meaning: 'Naming word', tamil: 'பெயர்ச்சொல்' },
      { no: 2, name: 'Pronoun', meaning: 'Word used instead of a noun', tamil: 'பிரதிப்பெயர்ச்சொல்' },
      { no: 3, name: 'Verb', meaning: 'Action or state', tamil: 'வினைச்சொல்' },
      { no: 4, name: 'Adjective', meaning: 'Describes a noun or pronoun', tamil: 'பெயரடை' },
      { no: 5, name: 'Adverb', meaning: 'Modifies a verb, adjective or another adverb', tamil: 'வினையடை' },
      { no: 6, name: 'Preposition', meaning: 'Shows relationships between words', tamil: 'முன்னிடைச்சொல்' },
      { no: 7, name: 'Conjunction', meaning: 'Joins words or sentences', tamil: 'இணைப்புச்சொல்' },
      { no: 8, name: 'Interjection', meaning: 'Expresses sudden feelings', tamil: 'வியப்பிடைச்சொல்' },
    ],
  },
};

// =====================================================================
// CHAPTER 02 – PARTS OF SPEECH (Lesson 2.1 – Noun)
// =====================================================================
export const CHAPTER_02_NOUN = {
  code: 'CHAPTER 02',
  title: 'Parts of Speech – Lesson 2.1: Noun',
  level: 'Absolute Beginner → Intermediate',
  definition: 'A noun is the name of a person, place, animal, thing or idea.',
  tamilDefinition:
    'பெயர்ச்சொல் என்பது ஒரு மனிதர், இடம், விலங்கு, பொருள் அல்லது உணர்வின் பெயரைக் குறிக்கும் சொல்.',
  categories: [
    { category: 'Person', examples: 'Ram, teacher, doctor' },
    { category: 'Place', examples: 'Chennai, India, school' },
    { category: 'Animal', examples: 'Dog, tiger, elephant' },
    { category: 'Thing', examples: 'Book, pen, computer' },
    { category: 'Feeling / Idea', examples: 'Love, honesty, happiness' },
  ],
  observeSentences: [
    { before: '', highlight: 'Ram', after: ' is a student.' },
    { before: '', highlight: 'Chennai', after: ' is a beautiful city.' },
    { before: 'The ', highlight: 'dog', after: ' is barking.' },
    { before: '', highlight: 'Honesty', after: ' is the best policy.' },
  ],
  properNoun: {
    title: 'A. Proper Noun',
    tamil: 'சிறப்புப் பெயர்ச்சொல் — ஒரு குறிப்பிட்ட நபர், இடம் அல்லது நிறுவனத்தின் பெயர்.',
    definition: 'A proper noun is the specific name of a person, place or organisation.',
    examples: ['Mahatma Gandhi', 'India', 'Chennai', 'Tamil Nadu', 'Microsoft'],
    rule: 'Proper nouns generally begin with capital letters.',
    incorrect: 'i live in india.',
    correct: 'I live in India.',
  },
  commonNoun: {
    title: 'B. Common Noun',
    tamil: 'பொதுப் பெயர்ச்சொல் — குறிப்பிட்ட பெயருக்குப் பதிலாக பொதுவாக அழைக்கும் பெயர்.',
    definition: 'A common noun refers to a general name rather than a specific name.',
    examples: ['Boy', 'Girl', 'City', 'Country', 'Teacher', 'River'],
    comparison: [
      { proper: 'India', common: 'Country' },
      { proper: 'Chennai', common: 'City' },
      { proper: 'Ganga', common: 'River' },
      { proper: 'Ram', common: 'Boy' },
      { proper: 'Microsoft', common: 'Company' },
    ],
  },
  collectiveNoun: {
    title: 'C. Collective Noun',
    tamil: 'கூட்டுப் பெயர்ச்சொல் — மக்கள், விலங்குகள் அல்லது பொருட்களின் குழுவைக் குறிக்கும் பெயர்.',
    definition: 'A collective noun represents a group of people, animals or things.',
    pairs: [
      { noun: 'Team', group: 'Players' },
      { noun: 'Army', group: 'Soldiers' },
      { noun: 'Crowd', group: 'People' },
      { noun: 'Bunch', group: 'Grapes' },
      { noun: 'Flock', group: 'Birds' },
      { noun: 'Herd', group: 'Cattle' },
      { noun: 'Bouquet', group: 'Flowers' },
    ],
    exampleSentence: 'The team is playing well.',
    exampleNote: 'Here, "team" is a collective noun.',
  },
  abstractNoun: {
    title: 'D. Abstract Noun',
    tamil: 'பண்புப் பெயர்ச்சொல் — தொட்டுப் பார்க்க முடியாத உணர்வு, குணம் அல்லது நிலை.',
    definition: 'An abstract noun represents an idea, feeling, quality or state. We cannot physically touch or see these qualities.',
    examples: ['Honesty', 'Love', 'Bravery', 'Childhood', 'Wisdom', 'Happiness', 'Freedom'],
    exampleSentence: 'Honesty is the best policy.',
    exampleNote: '"Honesty" is an abstract noun.',
  },
  materialNoun: {
    title: 'E. Material Noun',
    tamil: 'பொருட்பெயர்ச்சொல் — பொருட்கள் உருவாக்கப் பயன்படும் மூலப்பொருள் அல்லது உலோகம்.',
    definition: 'A material noun refers to a substance or material from which things are made.',
    examples: ['Gold', 'Silver', 'Iron', 'Water', 'Wood', 'Cotton', 'Milk'],
    exampleSentence: 'Gold is a precious metal.',
    exampleNote: '"Gold" is a material noun.',
  },
  tnpscExamPoints: [
    { question: 'Name of a specific person', answer: 'Proper Noun' },
    { question: 'General name of a person', answer: 'Common Noun' },
    { question: 'Name of a group', answer: 'Collective Noun' },
    { question: 'Name of a feeling', answer: 'Abstract Noun' },
    { question: 'Name of a substance', answer: 'Material Noun' },
  ],
  commonMistakes: [
    { incorrect: 'Chennai is a country.', correct: 'Chennai is a city.' },
    { incorrect: 'Honesty are important.', correct: 'Honesty is important.' },
    { incorrect: 'ram is my friend.', correct: 'Ram is my friend.' },
  ],
};

// =====================================================================
// PRACTICE QUESTIONS – NOUN (Q1 – Q10)
// =====================================================================
export const NOUN_PRACTICE_QUESTIONS: GrammarQuestion[] = [
  {
    id: 1,
    level: 'Beginner',
    question: 'Identify the noun in the following sentence.',
    sentence: 'The boy is playing cricket.',
    options: [
      { key: 'A', text: 'Playing' },
      { key: 'B', text: 'The' },
      { key: 'C', text: 'Boy' },
      { key: 'D', text: 'Is' },
    ],
    correctAnswer: 'C',
    explanation: 'Boy is the name of a person.',
    explanationTa: 'Boy என்பது ஒரு நபரைக் குறிக்கும் பெயர்ச்சொல் (Common Noun).',
  },
  {
    id: 2,
    level: 'Beginner',
    question: 'Which of the following is a Proper Noun?',
    options: [
      { key: 'A', text: 'City' },
      { key: 'B', text: 'Country' },
      { key: 'C', text: 'Chennai' },
      { key: 'D', text: 'River' },
    ],
    correctAnswer: 'C',
    explanation: 'Chennai is the specific name of a city.',
    explanationTa: 'Chennai என்பது ஒரு குறிப்பிட்ட நகரத்தின் சிறப்புப் பெயர் (Proper Noun).',
  },
  {
    id: 3,
    level: 'Beginner',
    question: 'Identify the abstract noun.',
    options: [
      { key: 'A', text: 'Table' },
      { key: 'B', text: 'Honesty' },
      { key: 'C', text: 'Gold' },
      { key: 'D', text: 'Dog' },
    ],
    correctAnswer: 'B',
    explanation: 'Honesty represents a quality.',
    explanationTa: 'Honesty (நேர்மை) என்பது தொட்டுப் பார்க்க முடியாத ஒரு பண்பு (Abstract Noun).',
  },
  {
    id: 4,
    level: 'Beginner',
    question: 'Which of the following is a collective noun?',
    options: [
      { key: 'A', text: 'Soldier' },
      { key: 'B', text: 'Army' },
      { key: 'C', text: 'Book' },
      { key: 'D', text: 'Teacher' },
    ],
    correctAnswer: 'B',
    explanation: 'Army represents a group of soldiers.',
    explanationTa: 'Army என்பது வீரர்களின் குழுவைக் குறிக்கும் கூட்டுப் பெயர்ச்சொல் (Collective Noun).',
  },
  {
    id: 5,
    level: 'Beginner',
    question: 'Identify the material noun.',
    options: [
      { key: 'A', text: 'Happiness' },
      { key: 'B', text: 'Team' },
      { key: 'C', text: 'Silver' },
      { key: 'D', text: 'Chennai' },
    ],
    correctAnswer: 'C',
    explanation: 'Silver is a substance.',
    explanationTa: 'Silver (வெள்ளி) என்பது ஒரு உலோகம் / மூலப்பொருள் (Material Noun).',
  },
  {
    id: 6,
    level: 'Intermediate',
    question: 'Identify the common noun in the following sentence.',
    sentence: 'Ravi is a teacher.',
    options: [
      { key: 'A', text: 'Ravi' },
      { key: 'B', text: 'Teacher' },
      { key: 'C', text: 'Is' },
      { key: 'D', text: 'A' },
    ],
    correctAnswer: 'B',
    explanation: 'Teacher is a general name for a profession.',
    explanationTa: 'Teacher என்பது ஒரு தொழிலுக்கான பொதுப்பெயர் (Common Noun). Ravi என்பது சிறப்புப் பெயர்.',
  },
  {
    id: 7,
    level: 'Intermediate',
    question: "Which of the following is an abstract noun formed from the adjective 'brave'?",
    options: [
      { key: 'A', text: 'Bravely' },
      { key: 'B', text: 'Bravery' },
      { key: 'C', text: 'Brave' },
      { key: 'D', text: 'Braver' },
    ],
    correctAnswer: 'B',
    explanation: 'Bravery is the abstract noun formed from brave.',
    explanationTa: 'Brave என்ற பெயரடையிலிருந்து உருவான பண்புப் பெயர்ச்சொல் Bravery (வீரம்).',
  },
  {
    id: 8,
    level: 'Intermediate',
    question: 'Identify the collective noun.',
    sentence: 'A flock of birds is flying.',
    options: [
      { key: 'A', text: 'Birds' },
      { key: 'B', text: 'Flying' },
      { key: 'C', text: 'Flock' },
      { key: 'D', text: 'Is' },
    ],
    correctAnswer: 'C',
    explanation: 'Flock represents a group of birds.',
    explanationTa: 'Flock என்பது பறவைகளின் கூட்டத்தைக் குறிக்கும் Collective Noun.',
  },
  {
    id: 9,
    level: 'Intermediate',
    question: 'Which of the following is NOT a proper noun?',
    options: [
      { key: 'A', text: 'India' },
      { key: 'B', text: 'Chennai' },
      { key: 'C', text: 'Monday' },
      { key: 'D', text: 'Country' },
    ],
    correctAnswer: 'D',
    explanation: 'Country is a common noun.',
    explanationTa: 'Country என்பது பொதுப் பெயர்ச்சொல் (Common Noun); மற்ற மூன்றும் சிறப்புப் பெயர்கள்.',
  },
  {
    id: 10,
    level: 'Intermediate',
    question: 'Identify the noun in the sentence.',
    sentence: 'Wisdom is more valuable than wealth.',
    options: [
      { key: 'A', text: 'More' },
      { key: 'B', text: 'Than' },
      { key: 'C', text: 'Wisdom' },
      { key: 'D', text: 'Valuable' },
    ],
    correctAnswer: 'C',
    explanation: 'Wisdom is an abstract noun.',
    explanationTa: 'Wisdom (அறிவு / ஞானம்) என்பது ஒரு பண்புப் பெயர்ச்சொல் (Abstract Noun).',
  },
];

// =====================================================================
// ADDITIONAL PRACTICE – IDENTIFY THE TYPE OF NOUN (10 WORDS)
// =====================================================================
export const NOUN_TYPE_DRILL: NounDrillItem[] = [
  { word: 'Mumbai', answer: 'Proper Noun' },
  { word: 'Happiness', answer: 'Abstract Noun' },
  { word: 'Gold', answer: 'Material Noun' },
  { word: 'Team', answer: 'Collective Noun' },
  { word: 'Teacher', answer: 'Common Noun' },
  { word: 'Childhood', answer: 'Abstract Noun' },
  { word: 'Army', answer: 'Collective Noun' },
  { word: 'India', answer: 'Proper Noun' },
  { word: 'Water', answer: 'Material Noun' },
  { word: 'Student', answer: 'Common Noun' },
];

export const NOUN_TYPES_LIST: NounDrillItem['answer'][] = [
  'Proper Noun',
  'Common Noun',
  'Collective Noun',
  'Abstract Noun',
  'Material Noun',
];
