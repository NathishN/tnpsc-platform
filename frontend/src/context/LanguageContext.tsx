import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language } from '../types';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  isTamil: boolean;
  isEnglish: boolean;
  mediumLabel: string;
  t: (key: string, defaultText?: string) => string;
}

const translations: Record<string, { en: string; ta: string }> = {
  // Navigation
  home: { en: 'Home', ta: 'முகப்பு' },
  dashboard: { en: 'Dashboard', ta: 'முகப்பு பலகை' },
  syllabus: { en: 'Syllabus', ta: 'பாடத்திட்டம்' },
  materials: { en: 'Study Materials', ta: 'பாடக் குறிப்புகள்' },
  practiceZone: { en: 'Practice Zone', ta: 'பயிற்சிக் களம்' },
  dailyQuiz: { en: 'Daily Quiz', ta: 'தினசரி வினாடி-வினா' },
  mockTests: { en: 'Mock Tests', ta: 'மாதிரித் தேர்வுகள்' },
  pyq: { en: 'Previous Year Qs', ta: 'முந்தைய ஆண்டு வினாக்கள்' },
  currentAffairs: { en: 'Current Affairs', ta: 'நடப்பு நிகழ்வுகள்' },
  aiTutor: { en: 'AI Tutor', ta: 'AI ஆசிரியர்' },
  analytics: { en: 'Analytics', ta: 'செயல்திறன் பகுப்பாய்வு' },
  studyPlanner: { en: 'Study Planner', ta: 'படிப்புத் திட்டம்' },
  adminPortal: { en: 'Admin Portal', ta: 'நிர்வாகி தளம்' },
  profile: { en: 'Profile', ta: 'சுயவிவரம்' },
  settings: { en: 'Settings', ta: 'அமைப்புகள்' },
  login: { en: 'Sign In', ta: 'உள்நுழைக' },
  register: { en: 'Get Started', ta: 'இலவசப் பதிவு' },
  logout: { en: 'Logout', ta: 'வெளியேறு' },
  
  // Banner & Medium indicators
  currentMedium: { en: 'English Medium Platform', ta: 'தமிழ் வழிப் பயிற்று தளம்' },
  mediumBadge: { en: 'English Medium', ta: 'தமிழ் வழி' },
  switchToTamil: { en: 'Switch to Tamil Design', ta: 'தமிழுக்கு மாறுக' },
  switchToEnglish: { en: 'Switch to English Medium', ta: 'ஆங்கிலத்திற்கு மாறுக' },
  tagline: { en: 'Learn Smart. Practice Daily. Achieve Your Government Job Dream.', ta: 'புத்திசாலித்தனமாகப் படியுங்கள். தினமும் பயிற்சி செய்யுங்கள். அரசுப் பணியைப் பெறுங்கள்.' },
  
  // Dashboard
  welcomeBack: { en: 'Welcome back', ta: 'நல்வரவு' },
  prepProgress: { en: 'Preparation Progress', ta: 'முன்னேற்ற நிலை' },
  questionsAttempted: { en: 'Questions Solved', ta: 'பயிற்சி செய்தவை' },
  mockCompleted: { en: 'Mock Exams Taken', ta: 'மாதிரித் தேர்வுகள்' },
  avgAccuracy: { en: 'Average Accuracy', ta: 'சராசரி துல்லியம்' },
  studyStreak: { en: 'Daily Streak', ta: 'தொடர் கற்றல்' },
  continueLearning: { en: 'Continue Learning', ta: 'தொடர்ந்து படிக்க' },
  todaysStudyPlan: { en: "Today's Study Target", ta: 'இன்றைய இலக்கு' },
  weeklyPerformance: { en: 'Weekly Practice Trends', ta: 'வாராந்திர பயிற்சி வரைபடம்' },
  subjectAccuracy: { en: 'Subject Accuracy Radar', ta: 'பாடவாரியான துல்லியம்' },
  weakTopics: { en: 'Topics Needing Attention', ta: 'கூடுதல் கவனம் தேவைப்படும் பாடங்கள்' },
  recommendedPractice: { en: 'Recommended for You', ta: 'பரிந்துரைக்கப்படும் பயிற்சி' },
  startPractice: { en: 'Start Practice', ta: 'பயிற்சியைத் தொடங்கு' },
  takeMockExam: { en: 'Take Mock Exam', ta: 'மாதிரித் தேர்வு எழுதுக' },

  // Exam CBT
  questionPalette: { en: 'Question Palette', ta: 'வினா பலகை' },
  timeLeft: { en: 'Time Left', ta: 'மீதமுள்ள நேரம்' },
  markForReview: { en: 'Mark for Review', ta: 'மறுஆய்வுக்குக் குறி' },
  clearResponse: { en: 'Clear Response', ta: 'விடையை அழி' },
  saveAndNext: { en: 'Save & Next', ta: 'சேமித்து அடுத்தது' },
  previous: { en: 'Previous', ta: 'முந்தையது' },
  submitExam: { en: 'Submit Examination', ta: 'தேர்வைச் சமர்ப்பி' },
  notVisited: { en: 'Not Visited', ta: 'பார்க்காதவை' },
  answered: { en: 'Answered', ta: 'விடையளித்தவை' },
  notAnswered: { en: 'Not Answered', ta: 'விடையளிக்காதவை' },
  markedForReview: { en: 'Marked for Review', ta: 'மறுஆய்வுக்குக் குறித்தவை' },
  answeredAndMarked: { en: 'Answered & Marked', ta: 'விடையளித்து மறுஆய்வுக்குக் குறித்தவை' },
  examSummary: { en: 'Exam Performance Summary', ta: 'தேர்வு செயல்திறன் சுருக்கம்' },
  score: { en: 'Total Score', ta: 'மொத்த மதிப்பெண்' },
  accuracy: { en: 'Accuracy', ta: 'துல்லியம்' },
  subjectBreakdown: { en: 'Subject Breakdown', ta: 'பாடவாரி பகுப்பாய்வு' },
  detailedExplanations: { en: 'Detailed Explanations', ta: 'விரிவான விடைக் குறிப்புகள்' },

  // Syllabus & Materials
  allSubjects: { en: 'All Subjects', ta: 'அனைத்து பாடங்கள்' },
  tamilEligibility: { en: 'General Tamil (100 Qs)', ta: 'பொதுத்தமிழ் (100 வினாக்கள்)' },
  generalStudies: { en: 'General Studies (75 Qs)', ta: 'பொது அறிவு (75 வினாக்கள்)' },
  aptitudeMaths: { en: 'Aptitude & Mental Ability (25 Qs)', ta: 'திறனறிவும் மனக்கணக்கும் (25 வினாக்கள்)' },
  chaptersCompleted: { en: 'Chapters Completed', ta: 'முடிக்கப்பட்ட அத்தியாயங்கள்' },
  readNotes: { en: 'Read Revision Notes', ta: 'பாடக் குறிப்புகளைப் படிக்க' },
  practiceChapter: { en: 'Practice Questions', ta: 'வினாக்களைப் பயிற்சி செய்க' },
  
  // Practice Zone
  quickQuizTitle: { en: 'Quick Quiz (10 Qs)', ta: 'அதிவேக வினாடி-வினா (10 வினாக்கள்)' },
  subjectPracticeTitle: { en: 'Subject Practice (25 Qs)', ta: 'பாடவாரி பயிற்சி (25 வினாக்கள்)' },
  retryIncorrectTitle: { en: 'Retry Incorrect Questions', ta: 'தவறான வினாக்கள் மறுபயிற்சி' },
  bookmarkedTitle: { en: 'Bookmarked Questions', ta: 'சேமிக்கப்பட்ட வினாக்கள்' },
  difficulty: { en: 'Difficulty', ta: 'கடினத்தன்மை' },
  easy: { en: 'Easy', ta: 'எளியவை' },
  medium: { en: 'Medium', ta: 'நடுத்தர' },
  hard: { en: 'Hard', ta: 'கடினம்' },

  // AI Tutor
  aiTutorHeadline: { en: 'AI TNPSC Study Mentor', ta: 'AI TNPSC வழிகாட்டி ஆசிரியர்' },
  aiTutorSub: { en: 'Bilingual doubt solver with Samacheer Kalvi verified references', ta: 'சமச்சீர் கல்வி மற்றும் அதிகாரப்பூர்வ பாடத்திட்ட அடிப்படையிலான வழிகாட்டி' },
  askDoubtPlaceholder: { en: 'Ask any TNPSC doubt in English or Tamil...', ta: 'உங்கள் பாட சந்தேகங்களை தமிழில் அல்லது ஆங்கிலத்தில் கேட்கவும்...' },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem('tnpsc_lang') as Language) || 'ta';
  });

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.setAttribute('data-theme-medium', language === 'ta' ? 'tamil' : 'english');
    if (language === 'ta') {
      document.body.classList.add('font-tamil');
    } else {
      document.body.classList.remove('font-tamil');
    }
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('tnpsc_lang', lang);
  };

  const toggleLanguage = () => {
    setLanguage(language === 'ta' ? 'en' : 'ta');
  };

  const t = (key: string, defaultText?: string): string => {
    const entry = translations[key];
    if (entry) {
      return entry[language] || entry.en || defaultText || key;
    }
    return defaultText || key;
  };

  const isTamil = language === 'ta';
  const isEnglish = language === 'en';
  const mediumLabel = isTamil ? 'தமிழ் வழி (Tamil Medium)' : 'English Medium';

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, isTamil, isEnglish, mediumLabel, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
