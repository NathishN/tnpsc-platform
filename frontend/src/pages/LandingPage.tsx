import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap, Target, BookOpen, Clock, CheckCircle2,
  FileCheck2, Award, ArrowRight, ShieldCheck, Zap, ChevronRight,
  TrendingUp, Users, HelpCircle, Layers, Calculator, Calendar,
  Check, ArrowUpRight, Bot, Sparkles, Brain, Newspaper, BarChart3, Shield
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { CountUp, Reveal } from '../components/Motion';

const TRACK_TONES = [
  { bar: 'from-amber-400 to-orange-500', badge: 'text-amber-800 bg-amber-50 border-amber-200/70', link: 'text-amber-700', hover: 'hover:shadow-glow-amber hover:border-amber-200' },
  { bar: 'from-indigo-500 to-violet-500', badge: 'text-indigo-800 bg-indigo-50 border-indigo-200/70', link: 'text-indigo-700', hover: 'hover:shadow-glow-indigo hover:border-indigo-200' },
  { bar: 'from-emerald-400 to-teal-500', badge: 'text-emerald-800 bg-emerald-50 border-emerald-200/70', link: 'text-emerald-700', hover: 'hover:shadow-glow-teal hover:border-emerald-200' },
];

const PILLAR_TONES = [
  'from-rose-500 to-orange-500',
  'from-sky-500 to-indigo-500',
  'from-emerald-500 to-teal-500',
  'from-orange-400 to-amber-500',
  'from-violet-500 to-fuchsia-500',
  'from-teal-500 to-cyan-500',
];

export const LandingPage: React.FC = () => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const [selectedSchemeTab, setSelectedSchemeTab] = useState<'group1' | 'group2' | 'group4'>('group4');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const examTracks = [
    {
      id: 'group1',
      badge: 'Degree Standard • High Administrative Cadre',
      titleEn: 'TNPSC Group 1 Services',
      titleTa: 'டிஎன்பிஎஸ்சி குரூப் 1 தேர்வுகள்',
      postsEn: 'Deputy Collector, DSP, Assistant Commissioner (Commercial Taxes), District Registrar',
      postsTa: 'துணை ஆட்சியர், DSP, உதவி ஆணையர் (வணிக வரி), மாவட்டப் பதிவாளர்',
      format: 'Prelims (200Q / 300M) + Mains (4 Descriptive Papers) + Interview',
      prelimsScheme: '175 General Studies + 25 Aptitude & Mental Ability (Degree Level)',
      link: '/syllabus?exam=group1',
    },
    {
      id: 'group2',
      badge: 'Degree Standard • Combined Civil Services-II',
      titleEn: 'TNPSC Group 2 & 2A Services',
      titleTa: 'டிஎன்பிஎஸ்சி குரூப் 2 & 2A தேர்வுகள்',
      postsEn: 'Sub-Registrar, Municipal Commissioner, Assistant Section Officer (Secretariat), Revenue Assistant',
      postsTa: 'சார்பதிவாளர், நகராட்சி ஆணையர், உதவி பிரிவு அலுவலர் (தலைமைச் செயலகம்), வருவாய் உதவியாளர்',
      format: 'Common Prelims (200Q / 300M) + Mains (Interview / Non-Interview Cadres)',
      prelimsScheme: '100 Language (Tamil/English) + 75 General Studies + 25 Aptitude',
      link: '/syllabus?exam=group2',
    },
    {
      id: 'group4',
      badge: 'SSLC Standard • Combined Civil Services-IV',
      titleEn: 'TNPSC Group 4 & VAO Services',
      titleTa: 'டிஎன்பிஎஸ்சி குரூப் 4 & VAO தேர்வுகள்',
      postsEn: 'Village Administrative Officer (VAO), Junior Assistant, Typist, Steno-Typist, Bill Collector',
      postsTa: 'கிராம நிர்வாக அலுவலர் (VAO), இளநிலை உதவியாளர், தட்டச்சர், சுருக்கெழுத்தர்',
      format: 'Single Objective Examination (200Q / 300M / 3 Hours / Offline OMR)',
      prelimsScheme: '100 General Tamil (Part A) + 75 General Studies + 25 Aptitude (Part B)',
      link: '/syllabus?exam=group4',
    },
  ];

  const corePillars = [
    {
      icon: Target,
      titleEn: 'Authentic CBT Examination Engine',
      titleTa: 'அசல் தேர்வு முறை கணினித் தேர்வு',
      descEn: '200 Questions, 300 Marks, 3-Hour timer, official section palettes, and mandatory Option E validation.',
      descTa: '200 வினாக்கள், 300 மதிப்பெண்கள், 3 மணி நேர காலக்கட்டுப்பாடு மற்றும் அதிகாரப்பூர்வ விடை E வடிவம்.'
    },
    {
      icon: BookOpen,
      titleEn: 'Samacheer Kalvi & Standard References',
      titleTa: 'சமச்சீர் கல்வி மற்றும் பாடக் குறிப்புகள்',
      descEn: 'Systematic chapter notes covering 6th to 12th standard school textbooks, Tamil grammar and literature.',
      descTa: '6 முதல் 12-ஆம் வகுப்பு வரையிலான பள்ளிப் பாடப்புத்தகங்கள் மற்றும் பொதுத்தமிழ் இலக்கியக் குறிப்புகள்.'
    },
    {
      icon: Calculator,
      titleEn: 'Aptitude 25/25 Scoring Suite',
      titleTa: 'கணிதம் மற்றும் திறனறிவு 25/25',
      descEn: 'Comprehensive 400 questions on a single page, 17+ formula roadmaps, and step-by-step mathematical solutions.',
      descTa: 'ஒரே பக்கத்தில் 400 பயிற்சி வினாக்கள், 17+ குறுக்குவழி சூத்திரங்கள் மற்றும் படிமுறை கணித விளக்கங்கள்.'
    },
    {
      icon: Calendar,
      titleEn: 'Historical Chronology & Year Master',
      titleTa: 'வரலாற்று ஆண்டு மாஸ்டர் & காலவரிசை',
      descEn: '500+ verified historical milestones from ancient India to modern Tamil Nadu, paired with 770+ chronology MCQs.',
      descTa: '500-க்கும் மேற்பட்ட வரலாற்று மைல்கற்கள் மற்றும் 770-க்கும் மேற்பட்ட காலவரிசை பயிற்சி வினாக்கள்.'
    },
    {
      icon: FileCheck2,
      titleEn: 'Solved Official Previous Year Papers',
      titleTa: 'தீர்க்கப்பட்ட முந்தைய ஆண்டு வினாத்தாள்கள்',
      descEn: 'Exhaustive question bank from Group 1, Group 2, and Group 4 (2018–2024) with official TNPSC final keys.',
      descTa: 'குரூப் 1, 2 மற்றும் 4-க்கான 2018 முதல் 2024 வரையிலான TNPSC அசல் வினாத்தாள்கள் மற்றும் விரிவான விடைகள்.'
    },
    {
      icon: ShieldCheck,
      titleEn: '100% Bilingual Academic Content',
      titleTa: 'தமிழ் மற்றும் ஆங்கிலம் முழு இருமொழி வசதி',
      descEn: 'Seamless instant switching between Tamil and English across questions, explanations, notes, and tests.',
      descTa: 'வினாக்கள், விடைகள் மற்றும் பாடக்குறிப்புகள் அனைத்திலும் எப்போது வேண்டுமானாலும் தமிழ் அல்லது ஆங்கிலம் மாற்றும் வசதி.'
    }
  ];

  const faqs = [
    {
      qEn: 'What is the examination pattern for TNPSC Group 4 (Code 496)?',
      qTa: 'TNPSC குரூப் 4 தேர்வு முறை எவ்வாறு அமைந்திருக்கும்?',
      aEn: 'The examination has a single paper of 3 hours duration with 200 objective questions (300 Marks). Part A: General Tamil (100 Questions / 150 Marks). Part B: General Studies (75 Questions) + Aptitude and Mental Ability (25 Questions) = 150 Marks. Minimum qualifying mark in Part A is 60 marks (40%). There is no negative marking.',
      aTa: 'தேர்வு 3 மணி நேரம் நடைபெறும். மொத்தம் 200 வினாக்கள் (300 மதிப்பெண்கள்). பகுதி அ: பொதுத்தமிழ் (100 வினாக்கள் / 150 மதிப்பெண்கள்). பகுதி ஆ: பொது அறிவு (75 வினாக்கள்) + கணிதம் மற்றும் திறனறிவு (25 வினாக்கள்) = 150 மதிப்பெண்கள். பகுதி அ-வில் குறைந்தபட்சம் 60 மதிப்பெண் (40%) பெறுவது கட்டாயம். எதிர்மறை மதிப்பெண்கள் இல்லை.'
    },
    {
      qEn: 'How are Group 1, Group 2 & 2A, and Group 4 different in syllabus standard?',
      qTa: 'குரூப் 1, குரூப் 2 மற்றும் குரூப் 4 பாடத்திட்டத்தின் தரம் எவ்வாறு வேறுபடுகிறது?',
      aEn: 'Group 4 is based on the SSLC (10th standard) curriculum for both General Tamil and General Studies. Group 1 and Group 2 & 2A require Degree standard depth in General Studies (Polity, Economy, Science, TN History & Administration), with Group 1 including 4 descriptive written Mains papers.',
      aTa: 'குரூப் 4 தேர்வு 10-ஆம் வகுப்பு (SSLC) தரத்தில் அமைகிறது. குரூப் 1 மற்றும் குரூப் 2/2A தேர்வுகள் பொது அறிவில் பட்டப்படிப்பு (Degree) தரத்தில் ஆழமான கேள்விகளைக் கொண்டிருக்கும். குரூப் 1-ல் 4 முதன்மை விரிவான எழுத்துத் தேர்வுகள் உண்டு.'
    },
    {
      qEn: 'What is the purpose of Option E in TNPSC examinations?',
      qTa: 'TNPSC தேர்வுகளில் விடை (E) எதற்காகப் பயன்படுத்தப்படுகிறது?',
      aEn: 'TNPSC officially mandates Option E ("Answer not known / விடை தெரியவில்லை") in all OMR and CBT papers. Candidates must shade or select Option E if they do not wish to answer a question. Leaving any question unshaded attracts a penalty deduction in official evaluation.',
      aTa: 'TNPSC விதிகளின்படி, ஒரு கேள்விக்கு விடை தெரியவில்லை என்றால் கட்டாயமாக விடை (E) தேர்ந்தெடுக்க வேண்டும். எந்த ஒரு வட்டத்தையும் நிரப்பாமல் விட்டால் மதிப்பெண் குறைப்பு அபராதம் விதிக்கப்படும்.'
    },
    {
      qEn: 'Are study materials and questions available in both Tamil and English?',
      qTa: 'வினாக்கள் மற்றும் பாடக்குறிப்புகள் தமிழ் மற்றும் ஆங்கிலம் இரண்டிலும் உள்ளதா?',
      aEn: 'Yes. All General Studies questions, Aptitude problems, Historical Chronology entries, and Mock Tests are completely bilingual. You can switch between Tamil and English anytime with a single click.',
      aTa: 'ஆம். பொது அறிவு, கணிதம், வரலாற்று காலவரிசை மற்றும் மாதிரித் தேர்வுகள் அனைத்தும் தமிழ் மற்றும் ஆங்கிலம் இரண்டிலும் முழுமையாகக் கிடைக்கின்றன.'
    }
  ];

  return (
    <div className="space-y-20 pb-24">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/80 via-white to-background border-b border-slate-200/70 pt-16 pb-20 lg:pt-20 lg:pb-24">
        {/* Decorative animated colour blobs + kolam dots */}
        <div className="absolute inset-0 bg-kolam opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <div className="absolute -top-24 -left-16 w-80 h-80 rounded-full bg-violet-300/40 blur-3xl animate-blob" />
        <div className="absolute top-10 -right-20 w-80 h-80 rounded-full bg-teal-300/40 blur-3xl animate-blob" style={{ animationDelay: '-5s' }} />
        <div className="absolute -bottom-24 left-1/3 w-80 h-80 rounded-full bg-amber-200/50 blur-3xl animate-blob" style={{ animationDelay: '-9s' }} />

        {/* Floating subject chips (desktop only) */}
        <div className="hidden xl:block">
          <div className="absolute left-[6%] top-[28%] animate-float">
            <div className="flex items-center gap-2 bg-white/90 backdrop-blur border border-rose-100 shadow-premium rounded-xl px-3 py-2 text-xs font-semibold text-rose-700 -rotate-6">
              <Target className="w-4 h-4" /> 200Q CBT
            </div>
          </div>
          <div className="absolute left-[9%] bottom-[18%] animate-float" style={{ animationDelay: '-2s' }}>
            <div className="flex items-center gap-2 bg-white/90 backdrop-blur border border-emerald-100 shadow-premium rounded-xl px-3 py-2 text-xs font-semibold text-emerald-700 rotate-3">
              <Calculator className="w-4 h-4" /> Aptitude 25/25
            </div>
          </div>
          <div className="absolute right-[6%] top-[30%] animate-float" style={{ animationDelay: '-1s' }}>
            <div className="flex items-center gap-2 bg-white/90 backdrop-blur border border-amber-100 shadow-premium rounded-xl px-3 py-2 text-xs font-semibold text-amber-700 rotate-6">
              <FileCheck2 className="w-4 h-4" /> 1,600+ PYQs
            </div>
          </div>
          <div className="absolute right-[10%] bottom-[20%] animate-float" style={{ animationDelay: '-3s' }}>
            <div className="flex items-center gap-2 bg-white/90 backdrop-blur border border-violet-100 shadow-premium rounded-xl px-3 py-2 text-xs font-semibold text-violet-700 -rotate-3">
              <Calendar className="w-4 h-4" /> 500+ Years
            </div>
          </div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-6 animate-fade-up">
            {/* Top Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 backdrop-blur border border-indigo-100 text-indigo-800 text-xs font-semibold shadow-subtle">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-ring"></span>
              <span>
                {language === 'ta'
                  ? 'தமிழ்நாடு அரசுப் பணியாளர் தேர்வாணையத் தேர்வுக்கான முழுமையான தளம்'
                  : 'Official Curriculum Aligned • Group 1, Group 2 & 2A, Group 4 & VAO'}
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.12]">
              {language === 'ta' ? (
                <>
                  உங்கள் அரசுப் பணி கனவு, <br />
                  <span className="text-gradient-brand">தெளிவான திட்டமிடலுடன் நனவாகட்டும்.</span>
                </>
              ) : (
                <>
                  Prepare with Precision for <br />
                  <span className="text-gradient-brand">TNPSC Group 1, 2 & 4 Exams.</span>
                </>
              )}
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              {language === 'ta'
                ? 'அதிகாரப்பூர்வ 200 வினாக்கள் CBT மாதிரித் தேர்வுகள், 1,600+ முந்தைய ஆண்டு வினாக்கள், 25/25 கணிதப் பயிற்சி மற்றும் சமச்சீர் கல்வி பாடக் குறிப்புகளுடன் முழுமையான இருமொழிப் பயிற்சி தளம்.'
                : 'Master the syllabus with authentic 200-question CBT mock tests, 1,600+ solved previous year questions, comprehensive aptitude suite, and bilingual chapter notes.'}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
              <Link
                to={user ? "/dashboard" : "/register"}
                className="group btn-press btn-shine w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 bg-[length:200%_auto] hover:bg-right text-white text-sm font-semibold shadow-glow-indigo transition-all duration-500 flex items-center justify-center gap-2"
              >
                <span>
                  {user
                    ? (language === 'ta' ? 'மாணவர் கட்டுப்பாட்டு அறைக்குச் செல்க' : 'Go to Student Dashboard')
                    : (language === 'ta' ? 'இலவசமாகத் தொடங்குக' : 'Start Preparing Free')}
                </span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link
                to="/ai-tutor"
                className="btn-press w-full sm:w-auto px-6 py-3.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-300 shadow-subtle flex items-center justify-center gap-2 font-bold text-sm transition"
              >
                <Sparkles className="w-4 h-4 text-teal-600 animate-pulse" />
                <span>{language === 'ta' ? 'AI ஆசிரியரிடம் கேளுங்கள்' : 'Ask AI Tutor (24/7)'}</span>
                <span className="text-[10px] uppercase px-1.5 py-0.5 rounded-full bg-teal-600 text-white font-extrabold tracking-wider">NEW</span>
              </Link>
              <Link
                to="/mock-tests"
                className="btn-press w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-rose-50 text-slate-800 hover:text-rose-700 text-sm font-semibold border border-slate-200 hover:border-rose-200 shadow-subtle flex items-center justify-center gap-2"
              >
                <Target className="w-4 h-4 text-rose-500" />
                <span>{language === 'ta' ? 'மாதிரித் தேர்வுகள்' : 'Explore CBT Mock Tests'}</span>
              </Link>
            </div>

            {/* Key Proof Points */}
            <div className="pt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left stagger">
              <div className="card-lift rounded-2xl bg-white/80 backdrop-blur border border-indigo-100 p-4 shadow-subtle">
                <div className="text-2xl font-black text-indigo-600"><CountUp value={1600} suffix="+" /></div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">Verified Exam Questions</div>
              </div>
              <div className="card-lift rounded-2xl bg-white/80 backdrop-blur border border-teal-100 p-4 shadow-subtle">
                <div className="text-2xl font-black text-teal-600"><CountUp value={100} suffix="%" /></div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">Bilingual (தமிழ் & English)</div>
              </div>
              <div className="card-lift rounded-2xl bg-white/80 backdrop-blur border border-rose-100 p-4 shadow-subtle">
                <div className="text-2xl font-black text-rose-600"><CountUp value={200} suffix=" Qs" /></div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">Official CBT with Option E</div>
              </div>
              <div className="card-lift rounded-2xl bg-white/80 backdrop-blur border border-amber-100 p-4 shadow-subtle">
                <div className="text-2xl font-black text-amber-600">6th–12th</div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">Samacheer Kalvi Coverage</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1.5 NEW: AI & PLATFORM INTELLIGENCE SPOTLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="rounded-3xl bg-gradient-to-r from-teal-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-10 shadow-elevated border border-teal-500/30 relative overflow-hidden">
          <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-teal-500/20 blur-3xl" />
          <div className="absolute right-1/3 -bottom-16 w-64 h-64 rounded-full bg-indigo-500/20 blur-3xl" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/40 text-teal-300 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                <span>AI-Powered Study Intelligence (Active in Platform)</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {language === 'ta'
                  ? 'உங்கள் தனிப்பட்ட 24/7 TNPSC AI ஆசிரியர் & திறன் வழிகாட்டி'
                  : 'Personalized 24/7 TNPSC AI Tutor & Smart Guidance'}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                {language === 'ta'
                  ? 'சமச்சீர் கல்வி நூல்கள், பொதுத்தமிழ் இலக்கணம், திருக்குறள் மற்றும் முந்தைய ஆண்டு வினாத்தாள்களை அடிப்படையாகக் கொண்டு உடனடியாக சந்தேகம் தீர்க்கும் RAG AI ஆசிரியர். தவறுகளைப் பகுப்பாய்வு செய்து உங்களை 100% தயார்படுத்துகிறது.'
                  : 'Multi-source RAG engine trained on Samacheer Kalvi textbooks, Tamil Grammar, Thirukkural, and verified PYQs. Explains tricky concepts in simple Tamil/English and identifies your weak zones.'}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/ai-tutor"
                  className="px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-xs flex items-center gap-2 shadow-glow-teal transition"
                >
                  <Bot className="w-4 h-4" />
                  <span>{language === 'ta' ? 'AI ஆசிரியரை இப்போது முயற்சிக்கவும்' : 'Try AI Tutor Free'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/current-affairs"
                  className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs flex items-center gap-2 transition"
                >
                  <Newspaper className="w-4 h-4 text-sky-400" />
                  <span>{language === 'ta' ? 'நடப்பு நிகழ்வுகள் தேர்வு மையம்' : 'Current Affairs Portal'}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3 text-left">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur">
                <Brain className="w-5 h-5 text-teal-400 mb-2" />
                <div className="text-xs font-bold text-white">Multi-Source RAG</div>
                <div className="text-[11px] text-slate-400 mt-1">Grounded in verified syllabus, no hallucinations</div>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur">
                <BarChart3 className="w-5 h-5 text-indigo-400 mb-2" />
                <div className="text-xs font-bold text-white">Exam Readiness Index</div>
                <div className="text-[11px] text-slate-400 mt-1">4-Pillar predictive mastery scoring</div>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur">
                <Target className="w-5 h-5 text-rose-400 mb-2" />
                <div className="text-xs font-bold text-white">Wrong Answer Notebook</div>
                <div className="text-[11px] text-slate-400 mt-1">AI diagnosis for repeat mistake elimination</div>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur">
                <Shield className="w-5 h-5 text-amber-400 mb-2" />
                <div className="text-xs font-bold text-white">Faculty CMS Portal</div>
                <div className="text-[11px] text-slate-400 mt-1">Admin review & syllabus curriculum curation</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TARGET EXAMINATION TRACKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {language === 'ta' ? 'தேர்வுப் பிரிவுகள் மற்றும் தகுதிகள்' : 'Target Examination Tracks'}
          </h2>
          <p className="text-sm text-slate-600">
            {language === 'ta'
              ? 'உங்கள் கல்வித் தகுதி மற்றும் இலக்கிற்கு ஏற்ப பாடத்திட்டம் மற்றும் மாதிரித் தேர்வுகளைத் தேர்ந்தெடுக்கவும்.'
              : 'Structured preparation pathways tailored to official Tamil Nadu Public Service Commission standards.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {examTracks.map((track, ti) => {
            const tone = TRACK_TONES[ti % TRACK_TONES.length];
            return (
            <Reveal key={track.id} delay={ti * 120}>
            <div
              className={`group card-lift relative overflow-hidden h-full bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between ${tone.hover}`}
            >
              <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${tone.bar} origin-left transition-transform duration-500 scale-x-50 group-hover:scale-x-100`} />
              <div className="space-y-4">
                <span className={`inline-block text-[11px] font-bold border px-2.5 py-1 rounded-md ${tone.badge}`}>
                  {track.badge}
                </span>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {language === 'ta' ? track.titleTa : track.titleEn}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    {language === 'ta' ? track.postsTa : track.postsEn}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                  <div>
                    <span className="font-semibold text-slate-700 block">Exam Structure:</span>
                    <span className="text-slate-600">{track.format}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700 block">Prelims Weightage:</span>
                    <span className="text-slate-600">{track.prelimsScheme}</span>
                  </div>
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-slate-100">
                <Link
                  to={track.link}
                  className={`inline-flex items-center justify-between w-full text-xs font-semibold ${tone.link}`}
                >
                  <span>{language === 'ta' ? 'பாடத்திட்டம் பார்க்க' : 'View Syllabus & Scheme'}</span>
                  <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
            </Reveal>
            );
          })}
        </div>
      </section>

      {/* 3. OFFICIAL SCHEME OF EXAMINATION COMPARISON */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <span className="text-xs font-bold text-teal-700 uppercase tracking-wider">
                Official Examination Scheme
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                {language === 'ta' ? 'அதிகாரப்பூர்வ தேர்வுத் திட்ட ஒப்பீடு' : 'TNPSC Scheme of Examination Architecture'}
              </h2>
            </div>

            {/* Segment Controller with sliding pill */}
            <div className="relative grid grid-cols-3 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <span
                className="absolute top-1 bottom-1 left-1 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 shadow-glow-indigo transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  width: 'calc((100% - 0.5rem) / 3)',
                  transform: `translateX(${(['group4', 'group2', 'group1'].indexOf(selectedSchemeTab)) * 100}%)`,
                }}
              />
              {([
                ['group4', 'Group 4 & VAO'],
                ['group2', 'Group 2 & 2A'],
                ['group1', 'Group 1'],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setSelectedSchemeTab(key)}
                  className={`relative z-10 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors duration-300 ${
                    selectedSchemeTab === key ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Scheme Content */}
          <div key={selectedSchemeTab} className="pt-6 animate-fade-up">
            {selectedSchemeTab === 'group4' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-teal-800 uppercase">Part A</span>
                      <span className="font-mono font-bold text-slate-900">100 Qs • 150 Marks</span>
                    </div>
                    <div className="font-bold text-slate-900 text-sm">
                      {language === 'ta' ? 'கட்டாயப் பொதுத்தமிழ்' : 'General Tamil (Eligibility & Scoring)'}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      SSLC standard grammar, classic literature (Thirukkural, Eight Anthologies, Ten Idylls), Tamil scholars & cultural history.
                    </p>
                    <div className="text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200/60 p-2 rounded-lg">
                      Mandatory 60 / 150 marks (40%) to qualify for Part B evaluation.
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-blue-800 uppercase">Part B (GS)</span>
                      <span className="font-mono font-bold text-slate-900">75 Qs • 112.5 Marks</span>
                    </div>
                    <div className="font-bold text-slate-900 text-sm">
                      {language === 'ta' ? 'பொது அறிவு (General Studies)' : 'General Studies'}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Polity (15 Qs), TN History & Culture (20 Qs), Indian Economy (20 Qs), Indian History (10 Qs), Science & Geography (10 Qs).
                    </p>
                    <div className="text-[11px] text-slate-500 pt-1">
                      Evaluated only after candidate achieves qualifying marks in Part A.
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-800 uppercase">Part B (Aptitude)</span>
                      <span className="font-mono font-bold text-slate-900">25 Qs • 37.5 Marks</span>
                    </div>
                    <div className="font-bold text-slate-900 text-sm">
                      {language === 'ta' ? 'திறனறிவும் மனக்கணக்கு நுண்ணறிவும்' : 'Aptitude & Mental Ability'}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Simplification, Percentage, HCF & LCM, Ratio, Simple/Compound Interest, Time & Work, Area/Volume, Puzzles & Dice.
                    </p>
                    <div className="text-[11px] font-semibold text-emerald-800 pt-1">
                      15 Numerical Aptitude + 10 Logical Reasoning questions.
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600" />
                    <span>Single Paper • 200 Questions • 300 Marks • 3 Hours Duration</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600" />
                    <span>No Negative Marking • 1 Correct = 1.5 Marks • Option E Mandatory</span>
                  </div>
                  <Link
                    to="/mock-tests"
                    className="font-bold text-slate-900 hover:text-teal-700 flex items-center gap-1"
                  >
                    <span>Practice Group 4 Mock Test</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {selectedSchemeTab === 'group2' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-teal-800 uppercase">Preliminary Examination</span>
                      <span className="font-mono font-bold text-slate-900">200 Qs • 300 Marks • 3 Hours</span>
                    </div>
                    <div className="font-bold text-slate-900 text-sm">
                      Common Screening Prelims (Degree Standard)
                    </div>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                      <li>• <strong>Part A:</strong> General Studies (Degree Standard) – 75 Questions</li>
                      <li>• <strong>Part B:</strong> Aptitude & Mental Ability (SSLC Standard) – 25 Questions</li>
                      <li>• <strong>Part C:</strong> General Tamil or General English (SSLC Standard) – 100 Questions</li>
                    </ul>
                    <div className="text-[11px] text-slate-500 pt-1">
                      Screening examination only; marks do not count towards final ranking.
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-indigo-800 uppercase">Main Written Examination</span>
                      <span className="font-mono font-bold text-slate-900">Descriptive Format</span>
                    </div>
                    <div className="font-bold text-slate-900 text-sm">
                      Paper I (Qualifying) & Paper II (Ranking)
                    </div>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                      <li>• <strong>Paper I:</strong> Tamil Eligibility Test (SSLC Standard, 100 Marks, Min 40% Pass)</li>
                      <li>• <strong>Paper II:</strong> General Studies (Degree Standard, 300 Marks Descriptive)</li>
                      <li>• Group 2 Posts include Oral Interview (40 Marks); Group 2A is Non-Interview.</li>
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600" />
                    <span>Degree Standard General Studies • Bilingual Question Paper</span>
                  </div>
                  <Link
                    to="/mock-tests?exam=group2"
                    className="font-bold text-slate-900 hover:text-teal-700 flex items-center gap-1"
                  >
                    <span>Practice Group 2 Mock Test</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {selectedSchemeTab === 'group1' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-amber-800 uppercase">Preliminary Examination</span>
                      <span className="font-mono font-bold text-slate-900">200 Qs • 300 Marks • 3 Hours</span>
                    </div>
                    <div className="font-bold text-slate-900 text-sm">
                      Group 1 Screening Prelims (Degree Standard)
                    </div>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                      <li>• <strong>General Studies:</strong> 175 Questions (Degree Standard)</li>
                      <li>• <strong>Aptitude & Mental Ability:</strong> 25 Questions (SSLC Standard)</li>
                      <li>• 1 Question = 1.5 Marks. Screening only for Mains shortlisting (approx. 1:20 ratio).</li>
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-purple-800 uppercase">Main Written Examination</span>
                      <span className="font-mono font-bold text-slate-900">4 Papers • 750 Marks + 100 Interview</span>
                    </div>
                    <div className="font-bold text-slate-900 text-sm">
                      Descriptive Degree Standard Papers
                    </div>
                    <ul className="text-xs text-slate-600 space-y-1.5 pt-1">
                      <li>• <strong>Paper I:</strong> Tamil Eligibility Test (100 Marks, SSLC, Min 40% Pass)</li>
                      <li>• <strong>Paper II:</strong> Modern History, Social Issues, Ethics (250 Marks)</li>
                      <li>• <strong>Paper III:</strong> Indian Polity, Science & Tech, Tamil Society (250 Marks)</li>
                      <li>• <strong>Paper IV:</strong> Indian Geography, Environment, Indian Economy (250 Marks)</li>
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600" />
                    <span>Highest State Civil Service Cadre • 4 Comprehensive Mains Papers</span>
                  </div>
                  <Link
                    to="/mock-tests?exam=group1"
                    className="font-bold text-slate-900 hover:text-teal-700 flex items-center gap-1"
                  >
                    <span>Practice Group 1 Mock Test</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. PLATFORM ARCHITECTURE & PILLARS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {language === 'ta' ? 'முக்கியக் கற்றல் வசதிகள்' : 'Core Platform Capabilities'}
          </h2>
          <p className="text-sm text-slate-600">
            {language === 'ta'
              ? 'பாடத்திட்டத்தை ஆழமாகப் புரிந்து, தினசரிப் பயிற்சி மேற்கொள்வதற்கான முழுமையான கருவிகள்.'
              : 'Every tool required to systematically cover topics, build speed, and track rank-readiness.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {corePillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <Reveal key={idx} delay={(idx % 3) * 100}>
              <div
                className="group card-lift h-full bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-3 hover:border-indigo-100"
              >
                <div className={`icon-pop w-11 h-11 rounded-xl bg-gradient-to-br ${PILLAR_TONES[idx % PILLAR_TONES.length]} text-white flex items-center justify-center shadow-md`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {language === 'ta' ? p.titleTa : p.titleEn}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {language === 'ta' ? p.descTa : p.descEn}
                </p>
              </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* 5. FREQUENTLY ASKED QUESTIONS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {language === 'ta' ? 'அடிக்கடி கேட்கப்படும் வினாக்கள்' : 'Frequently Asked Questions'}
          </h2>
          <p className="text-sm text-slate-600">
            {language === 'ta'
              ? 'தேர்வு முறை, தகுதி விதிகள் மற்றும் பயிற்சி பயன்பாடு குறித்த தெளிவான விடைகள்.'
              : 'Clear, authentic answers regarding examination schemes, rules, and learning features.'}
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => {
            const open = openFaq === i;
            return (
              <div
                key={i}
                className={`bg-white rounded-2xl border shadow-xs transition-all duration-300 ${
                  open ? 'border-indigo-200 shadow-premium' : 'border-slate-200/80 hover:border-indigo-100'
                }`}
              >
                <button
                  onClick={() => setOpenFaq(open ? null : i)}
                  className="w-full text-left px-6 py-5 flex items-start justify-between gap-4"
                  aria-expanded={open}
                >
                  <span className="text-sm sm:text-base font-bold text-slate-900 flex items-start gap-3">
                    <HelpCircle className={`w-4 h-4 shrink-0 mt-1 transition-colors ${open ? 'text-indigo-600' : 'text-slate-400'}`} />
                    <span>{language === 'ta' ? faq.qTa : faq.qEn}</span>
                  </span>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 mt-1 text-slate-400 transition-transform duration-300 ${open ? 'rotate-90 text-indigo-600' : ''}`}
                  />
                </button>
                <div className={`grid transition-all duration-300 ease-out ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <div className="overflow-hidden">
                    <p className="text-xs sm:text-sm text-slate-600 pl-13 pr-6 pb-5 leading-relaxed" style={{ paddingLeft: '3.25rem' }}>
                      {language === 'ta' ? faq.aTa : faq.aEn}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5.5 FACULTY & ADMIN MANAGEMENT PORTAL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-slate-900 text-white p-6 sm:p-8 border border-slate-800 shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold">
              <Shield className="w-3.5 h-3.5" />
              <span>Faculty & Administrative Command Center</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white">
              {language === 'ta' ? 'நிர்வாக மற்றும் ஆசிரியர் போர்ட்டல்' : 'Institutional Content & Exam Administration'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              {language === 'ta'
                ? 'வினாக்களை மதிப்பாய்வு செய்து அனுமதித்தல், மாதிரித் தேர்வுகளை உருவாக்குதல், பாடத்திட்டத்தை நிர்வகித்தல் மற்றும் மாணவர் முன்னேற்றத்தை மேற்பார்வையிட பிரத்யேக நிர்வாக போர்ட்டல்.'
                : 'Dedicated workspace for syllabus curators and faculty to review submitted MCQs, publish curriculum chapters, create full 200Q mock exams, and monitor platform analytics.'}
            </p>
            <div className="text-[11px] text-slate-500 pt-1">
              Test Admin Login: <span className="text-amber-400 font-mono font-bold">admin@tnpscacademy.in</span> / <span className="text-amber-400 font-mono font-bold">Admin@123</span>
            </div>
          </div>
          <div className="shrink-0 flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <Link
              to="/login?role=admin"
              className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-glow-amber transition"
            >
              <Shield className="w-4 h-4" />
              <span>{language === 'ta' ? 'நிர்வாக உள்நுழைவு' : 'Open Admin Portal'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-violet-700 to-indigo-900 p-8 sm:p-12 shadow-elevated text-center space-y-6">
          <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(rgba(255,255,255,0.35)_1px,transparent_1px)] [background-size:20px_20px]" />
          <div className="absolute -top-20 -left-10 w-72 h-72 rounded-full bg-teal-400/30 blur-3xl animate-blob" />
          <div className="absolute -bottom-24 -right-10 w-72 h-72 rounded-full bg-amber-400/30 blur-3xl animate-blob" style={{ animationDelay: '-7s' }} />
          <div className="relative max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              {language === 'ta'
                ? 'இன்றே உங்கள் அரசுப் பணி பயிற்சியைத் தொடங்குங்கள்!'
                : 'Begin Your TNPSC Preparation Today'}
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100">
              {language === 'ta'
                ? 'இலவச கணக்கை உருவாக்கி மாதிரித் தேர்வுகள், 400 கணித வினாக்கள் மற்றும் பாடக் குறிப்புகளை அணுகுங்கள்.'
                : 'Create your account to immediately access CBT mock examinations, aptitude master hub, and revision notes.'}
            </p>
          </div>

          <div className="relative flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/register"
              className="btn-press btn-shine w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 text-sm font-bold shadow-glow-amber"
            >
              {language === 'ta' ? 'இலவசமாக பதிவு செய்ய' : 'Create Free Account'}
            </Link>
            <Link
              to="/login"
              className="btn-press w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/25 text-sm font-semibold backdrop-blur-sm"
            >
              {language === 'ta' ? 'உள்நுழைய' : 'Sign In to Your Account'}
            </Link>
          </div>
        </div>
        </Reveal>
      </section>
    </div>
  );
};
