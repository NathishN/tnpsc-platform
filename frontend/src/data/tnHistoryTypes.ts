import { ChapterMcq } from './pronounChapterData';

export type DateConfidence = 'Exact' | 'Approximate' | 'Debated';
export type ExamPriority = 'High' | 'Medium' | 'Additional';

export interface TimelineEvent {
  id: string;
  year: string;
  event: string;
  fact: string;
  partId: string;
  personality?: string;
  confidence: DateConfidence;
  priority: ExamPriority;
  category:
    | 'Prehistory & Archaeology'
    | 'Sangam & Literature'
    | 'Dynasty & Politics'
    | 'Architecture & Culture'
    | 'Colonial & Resistance'
    | 'Freedom Struggle'
    | 'Dravidian & Social Reform'
    | 'Modern Tamil Nadu'
    | 'Education & Language';
}

export interface TimelinePartMeta {
  id: string;
  code: string;
  title: string;
  period: string;
  summary: string;
  color: string;
  highlights?: string[];
  examNote?: string;
}

export interface QuickRevisionDate {
  year: string;
  event: string;
  era: string;
  confidence: DateConfidence;
}

export interface HistoryLessonTable {
  title: string;
  headers: string[];
  rows: string[][];
  searchable?: boolean;
  caption?: string;
}

export interface HistoryCallout {
  type: 'memory' | 'distinction' | 'caution' | 'pyq' | 'tip';
  title: string;
  items: string[];
}

export interface HistoryLesson {
  id: string;
  number: string;
  title: string;
  subtitle?: string;
  overview?: string;
  bullets?: string[];
  tables?: HistoryLessonTable[];
  callouts?: HistoryCallout[];
  keyDates?: { year: string; title: string; detail: string }[];
}

export interface HistoryModule {
  id: string;
  number: number;
  code: string;
  title: string;
  period: string;
  tagline: string;
  difficulty: 'Beginner to Exam-Ready' | 'Intermediate Chronology' | 'High-Priority Exam Core';
  estimatedMinutes: number;
  dateConventionNote: string;
  learningObjectives: string[];
  lessons: HistoryLesson[];
  finalRevisionPairs: { question: string; answer: string }[];
  checklist: string[];
  references: { label: string; url: string; note: string }[];
  mcqs: ChapterMcq[];
}

export interface RoadmapModuleItem {
  number: number;
  title: string;
  topics: string;
  status: 'LIVE' | 'COMING_SOON';
  moduleId?: string;
  mcqCount?: number;
}

export interface GeographyChapterSlot {
  number: number;
  region: 'India' | 'Tamil Nadu';
  title: string;
  subtopics: string[];
  examWeight: string;
  status: 'COMING_SOON';
}
