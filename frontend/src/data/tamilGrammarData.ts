// TNPSC தமிழ் இலக்கணம் – முழுமையான பயிற்சிப் பாடத்திட்டம்
// Syllabus Analysis, 2025 PYQ Patterns, 20-Lesson Roadmap & Quality Control Rules

export const TAMIL_PROGRAMME_OVERVIEW = {
  title: 'TNPSC தமிழ் இலக்கணம் – முழுமையான பயிற்சிப் பாடத்திட்டம்',
  subtitle: 'அடிப்படை முதல் TNPSC தேர்வு நிலை வரை (Beginner to Exam Level)',
  objective:
    'தமிழ் இலக்கணம் தெரியாத ஒரு புதிய மாணவர்கூட அடிப்படையிலிருந்து கற்றுக்கொண்டு TNPSC குரூப் 4, குரூப் 2 மற்றும் 2A தேர்வுகளில் இலக்கணக் கேள்விகளுக்குத் துல்லியமாக விடையளிக்க உருவாக்கப்பட்ட முழுமையான பாடத்திட்டம்.',
};

export const TAMIL_OFFICIAL_SOURCES = [
  {
    label: 'TNPSC அதிகாரப்பூர்வ பாடத்திட்டம்',
    url: 'https://www.tnpsc.gov.in/English/Syllabus.html',
    description: 'Group IV மற்றும் Group II/IIA அதிகாரப்பூர்வ தமிழ் பாடத்திட்டப் பக்கம்',
  },
  {
    label: 'TNPSC 2026 Group II/IIA அறிவிப்பு PDF',
    url: 'https://www.tnpsc.gov.in/Document/english/07_2026%20Dated_11.08.2026%20English%20version.pdf',
    description: 'பொதுத்தமிழ் பகுதியில் 25 இலக்கண வினாக்கள் குறித்த அதிகாரப்பூர்வ விவரம்',
  },
  {
    label: 'Group IV – தலைப்புவாரியான PYQ தொகுப்பு',
    url: 'https://learnwithanil.in/tnpsc-group-4/subjects/tnpsc-group-4-general-tamil-pyqs.html',
    description: '2025 மற்றும் முந்தைய ஆண்டு Group IV பொதுத்தமிழ் வினாக்கள்',
  },
  {
    label: 'Group IV – ஆண்டு வாரியான வினாத்தாள்கள்',
    url: 'https://previousyearquestions.app/tnpsc-group-4/',
    description: 'அதிகாரப்பூர்வ முந்தைய ஆண்டு வினாத்தாள்கள் மற்றும் விடைக்குறிப்புகள்',
  },
];

export const TAMIL_SYLLABUS_TOPICS_2026 = [
  { section: 'எழுத்து', topics: 'குறில், நெடில், லகரம், ளகரம், ழகரம், னகரம், ணகரம், ரகரம், றகரம்' },
  { section: 'எழுத்து', topics: 'இன எழுத்துகள், சுட்டெழுத்துகள், வினா எழுத்துகள்' },
  { section: 'எழுத்து', topics: 'பிரித்து எழுதுதல், சேர்த்து எழுதுதல், சந்திப்பிழை' },
  { section: 'சொல்', topics: 'வேர்ச்சொல், வினைச்சொல், தமிழ்ச்சொல், அயற்சொல்' },
  { section: 'சொல்', topics: 'வினைமுற்று, வினையெச்சம், பெயரெச்சம்' },
  { section: 'சொல்', topics: 'வினையாலணையும் பெயர்' },
  { section: 'சொல்', topics: 'எழுத்துப்பிழை, ஒற்றுப்பிழை' },
  { section: 'சொல்', topics: 'இரண்டு வினைச்சொற்களின் வேறுபாடு' },
];

export const TAMIL_PYQ_PATTERNS_2025 = [
  'வினைமுற்றுகளின் வகைகளோடு பொருத்துதல்.',
  'பெயரெச்ச வகையைக் கண்டறிதல்.',
  'வேர்ச்சொல்லிலிருந்து வினையாலணையும் பெயரைக் கண்டறிதல்.',
  'சுட்டெழுத்து மற்றும் வினா எழுத்துகளை வேறுபடுத்துதல்.',
  'இன எழுத்துகளைக் கண்டறிதல்.',
  'சந்திப்பிழையற்ற சொற்றொடரைத் தேர்ந்தெடுத்தல்.',
  'குறில், நெடில் மற்றும் ஒற்றுப் பயன்பாட்டை அடையாளம் காணுதல்.',
];

export const TAMIL_QUESTION_BANK_RULES = [
  {
    type: 'PYQ',
    badge: 'அசல் தேர்வு வினா',
    description: 'உண்மையான முந்தைய ஆண்டு TNPSC வினா — தேர்வுப் பெயர், ஆண்டு மற்றும் அசல் வினா எண்ணுடன் மட்டுமே பதிவேற்றப்படும்.',
  },
  {
    type: 'Practice',
    badge: 'புதிய பயிற்சி வினா',
    description: 'கருத்துப் புரிதலை வலுப்படுத்த புதிதாக உருவாக்கப்படும் வினாக்கள். இவற்றை ஒருபோதும் PYQ எனக் குறிப்பிட மாட்டோம்.',
  },
  {
    type: 'Model',
    badge: 'மாதிரி வினா',
    description: 'TNPSC முந்தைய தேர்வு முறையைப் பின்பற்றி உருவாக்கப்படும் மாதிரி வினாக்கள்.',
  },
];

export interface TamilRoadmapChapter {
  number: string;
  title: string;
  section: string;
  status: 'live' | 'next' | 'planned';
  slug?: string;
}

export const TAMIL_ROADMAP_20: TamilRoadmapChapter[] = [
  { number: '01', title: 'தமிழ் எழுத்துகள்: அடிப்படை அறிமுகம் (247 எழுத்துகள்)', section: 'எழுத்திலக்கணம்', status: 'live', slug: 'tamil-ezhuthukkal' },
  { number: '02', title: 'உயிரெழுத்துகள் & மெய்யெழுத்துகள் விரிவான பயிற்சி (50 MCQs)', section: 'எழுத்திலக்கணம்', status: 'live', slug: 'uyir-mei-virivana-payirchi' },
  { number: '03', title: 'வல்லினம், மெல்லினம், இடையினம் (50 MCQs)', section: 'எழுத்திலக்கணம்', status: 'live', slug: 'vallinam-mellinam-idaiyinam' },
  { number: '04', title: 'இன எழுத்துகள் அறிதல் (50 MCQs)', section: 'எழுத்திலக்கணம்', status: 'live', slug: 'ina-ezhuthukkal' },
  { number: '05', title: 'மயங்கொலி எழுத்துகள்: ல, ள, ழ | ண, ந, ன | ர, ற (50 MCQs)', section: 'எழுத்திலக்கணம்', status: 'live', slug: 'mayangoli-ezhuthukkal' },
  { number: '06', title: 'குறில், நெடில் வேறுபாடு மற்றும் மாத்திரை', section: 'எழுத்திலக்கணம்', status: 'live', slug: 'kuril-nedil-maathirai' },
  { number: '07', title: 'உயிர்மெய் எழுத்துகள் (216 எழுத்துகள் • 50 MCQs)', section: 'எழுத்திலக்கணம்', status: 'live', slug: 'uyirmei-ezhuthukkal' },
  { number: '08', title: 'ஆய்த எழுத்து & தமிழ் எழுத்துகளின் வகைப்பாடு (50 MCQs)', section: 'எழுத்திலக்கணம்', status: 'live', slug: 'aytham-ezhuthu-vagaippadu' },
  { number: '09', title: 'குற்றியலுகரம் & குற்றியலிகரம் (50 MCQs)', section: 'எழுத்திலக்கணம்', status: 'live', slug: 'kutriyalugaram-kutriyalikaram' },
  { number: '10', title: 'நால்வகைக் குறுக்கங்கள் (30 MCQs)', section: 'எழுத்திலக்கணம்', status: 'live', slug: 'naalvagai-kurukkangal' },
  { number: '11', title: 'அளபெடை – உயிரளபெடை & ஒற்றளபெடை', section: 'எழுத்திலக்கணம்', status: 'live', slug: 'alabedai' },
  { number: '12', title: 'வினைமுற்று (தெரிநிலை & குறிப்பு • 50 MCQs)', section: 'சொல்லிலக்கணம்', status: 'live', slug: 'vinaimutru' },
  { number: '13', title: 'பெயரெச்சம் & வினையெச்சம் (50 MCQs)', section: 'சொல்லிலக்கணம்', status: 'live', slug: 'peyarecham-vinaiyecham' },
  { number: '14', title: 'இடைச்சொல் & உரிச்சொல் (30 MCQs)', section: 'சொல்லிலக்கணம்', status: 'live', slug: 'idaichol-urichol' },
  { number: '15', title: 'தொகைநிலைத் தொடர்கள் – 6 வகைகள் (30 MCQs)', section: 'தொடரியல்', status: 'live', slug: 'thogainilai-thodargal' },
  { number: '16', title: 'தொகாநிலைத் தொடர்கள் – 9 வகைகள் (30 MCQs)', section: 'தொடரியல்', status: 'live', slug: 'thogaanilai-thodargal' },
  { number: '17', title: 'இரட்டைக்கிளவி & அடுக்குத்தொடர் (30 MCQs)', section: 'தொடரியல்', status: 'live', slug: 'irattaikkilavi-adukkuthodar' },
  { number: '18', title: 'புணர்ச்சி – இயல்பு & விகாரப் புணர்ச்சி (30 MCQs)', section: 'புணர்ச்சி', status: 'live', slug: 'punarchi-iyalbu-vikaram' },
  { number: '19', title: 'உயிரீற்றுப் புணர்ச்சி & மெய்யீற்றுப் புணர்ச்சி', section: 'புணர்ச்சி', status: 'live', slug: 'uyireetru-meiyeetru-punarchi' },
  { number: '20', title: 'முழு தமிழ் இலக்கண மாதிரித் தேர்வு & திருப்புதல்', section: 'மாதிரித் தேர்வு', status: 'next' },
];

export const TAMIL_QUALITY_CHECKS = [
  'இலக்கண விதி நன்னூல் மற்றும் சமச்சீர் பாடநூலின்படி சரியாக உள்ளதா?',
  'கொடுக்கப்பட்ட எடுத்துக்காட்டு விதிக்குத் துல்லியமாகப் பொருந்துகிறதா?',
  'ஒவ்வொரு வினாவிற்கும் ஒரே ஒரு சரியான விடை மட்டுமே உள்ளதா?',
  'மற்ற மூன்று விருப்பங்களும் குழப்பமற்றும் பொருத்தமாகவும் உள்ளனவா?',
  'விடைக்கான விளக்கம் அடிப்படை மாணவருக்கும் எளிதில் புரிகிறதா?',
  'PYQ வினா என்றால் ஆண்டு, தேர்வு, வினா எண் மற்றும் இறுதி விடைக்குறிப்பு சரிபார்க்கப்பட்டுள்ளதா?',
  'தற்போதைய TNPSC அதிகாரப்பூர்வ பாடத்திட்டத்தில் அந்தத் தலைப்பு உள்ளதா?',
];

export const TAMIL_SOURCE_PRIORITY = [
  '1. TNPSC அதிகாரப்பூர்வ பாடத்திட்டம் மற்றும் தேர்வு அறிவிப்புகள்.',
  '2. தமிழ்நாடு அரசுப் பள்ளி சமச்சீர் தமிழ் பாடப்புத்தகங்கள் (6–12ஆம் வகுப்பு).',
  '3. நன்னூல் மற்றும் தமிழ் இணையக் கல்விக்கழக (TamilVU) இலக்கணப் பாடங்கள்.',
  '4. TNPSC அதிகாரப்பூர்வ முந்தைய ஆண்டு வினாத்தாள்கள் மற்றும் இறுதி விடைக்குறிப்புகள்.',
];
