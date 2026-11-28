-- ========================================================================
-- TNPSC ACADEMY - CONTENT DATABASE SCHEMA & SEED DATA (VERSION 1.0)
-- Optimized for: TNPSC Group 4 (Syllabus Code 496) & Expandable for Group 1, 2, 2A
-- Standards: Tamil & English Unicode Support, Normalized Relational Design
-- Compatible with: PostgreSQL 14+ / Supabase / Neon / Managed Cloud DB
-- ========================================================================

-- Enable UUID extension for scalable primary keys
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------
-- 1. EXAMINATIONS & NOTIFICATION TIERS (Group 4, Group 2, Group 1, VAO)
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS exams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,               -- e.g. 'GROUP_4', 'GROUP_2', 'GROUP_1'
    syllabus_code VARCHAR(50) NOT NULL,             -- e.g. '496'
    title_en VARCHAR(200) NOT NULL,
    title_ta VARCHAR(200) NOT NULL,
    standard VARCHAR(100) DEFAULT 'SSLC (10th Standard)',
    exam_mode VARCHAR(50) DEFAULT 'Offline OMR / CBT Simulator',
    duration_minutes INT DEFAULT 180,               -- 3 Hours
    total_questions INT DEFAULT 200,
    total_marks NUMERIC(5,2) DEFAULT 300.00,
    min_qualifying_marks NUMERIC(5,2) DEFAULT 90.00,
    tamil_mandatory_min_marks NUMERIC(5,2) DEFAULT 60.00, -- 40% in Part A
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------------------
-- 2. PAPERS & SECTIONS (Part A: Tamil, Part B: General Studies, Part C: Aptitude)
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS papers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    section_code VARCHAR(20) NOT NULL,              -- 'PART_A', 'PART_B', 'PART_C'
    title_en VARCHAR(200) NOT NULL,
    title_ta VARCHAR(200) NOT NULL,
    questions_count INT NOT NULL,                   -- 100 for Tamil, 75 for GS, 25 for Aptitude
    marks_per_question NUMERIC(4,2) DEFAULT 1.50,
    total_marks NUMERIC(5,2) NOT NULL,              -- 150.00 for Tamil, 150.00 for (GS + Aptitude)
    is_qualifying_gate BOOLEAN DEFAULT FALSE,       -- TRUE for Tamil Eligibility (Must score >= 60)
    order_index INT DEFAULT 1
);

-- ------------------------------------------------------------------------
-- 3. SYLLABUS UNITS & SUBJECT TAXONOMY
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS syllabus_units (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    paper_id UUID NOT NULL REFERENCES papers(id) ON DELETE CASCADE,
    unit_number INT NOT NULL,                       -- Unit 1 to Unit 10
    unit_code VARCHAR(50) NOT NULL,
    title_en VARCHAR(255) NOT NULL,
    title_ta VARCHAR(255) NOT NULL,
    description_en TEXT,
    description_ta TEXT,
    allocated_questions INT DEFAULT 10,
    samacheer_classes VARCHAR(100) DEFAULT 'Class 6 - 10', -- Textbook Mapping
    order_index INT DEFAULT 0
);

-- ------------------------------------------------------------------------
-- 4. SYLLABUS TOPICS & SUBTOPICS
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS syllabus_topics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    unit_id UUID NOT NULL REFERENCES syllabus_units(id) ON DELETE CASCADE,
    topic_code VARCHAR(50) NOT NULL,
    title_en VARCHAR(255) NOT NULL,
    title_ta VARCHAR(255) NOT NULL,
    description_en TEXT,
    description_ta TEXT,
    samacheer_book_reference VARCHAR(255),          -- e.g. 'Class 10 Tamil - Iyal 1-4'
    important_points JSONB DEFAULT '[]'::jsonb,     -- Fast revision bullet notes
    order_index INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE
);

-- ------------------------------------------------------------------------
-- 5. EDUCATIONAL RESOURCES (Notes, PDF Handouts, Formulas, Articles)
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS resources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    topic_id UUID REFERENCES syllabus_topics(id) ON DELETE SET NULL,
    resource_type VARCHAR(50) NOT NULL,             -- 'notes', 'pdf', 'summary', 'formula_sheet'
    title_en VARCHAR(255) NOT NULL,
    title_ta VARCHAR(255) NOT NULL,
    description_en TEXT,
    description_ta TEXT,
    file_url VARCHAR(500),
    content_text_en TEXT,
    content_text_ta TEXT,
    language VARCHAR(20) DEFAULT 'both',            -- 'ta', 'en', 'both'
    estimated_read_minutes INT DEFAULT 10,
    is_published BOOLEAN DEFAULT TRUE,
    views_count INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------------------
-- 6. QUESTION BANK & MULTILINGUAL OPTIONS
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    topic_id UUID REFERENCES syllabus_topics(id) ON DELETE SET NULL,
    question_text_en TEXT NOT NULL,
    question_text_ta TEXT NOT NULL,
    
    option_a_en TEXT NOT NULL,
    option_a_ta TEXT NOT NULL,
    option_b_en TEXT NOT NULL,
    option_b_ta TEXT NOT NULL,
    option_c_en TEXT NOT NULL,
    option_c_ta TEXT NOT NULL,
    option_d_en TEXT NOT NULL,
    option_d_ta TEXT NOT NULL,
    
    correct_option CHAR(1) NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
    explanation_en TEXT,
    explanation_ta TEXT,
    
    difficulty VARCHAR(20) DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
    question_source VARCHAR(50) DEFAULT 'practice', -- 'official_pyq', 'practice', 'model'
    exam_year INT,                                  -- e.g. 2024, 2022, 2019
    exam_name VARCHAR(100) DEFAULT 'TNPSC Group 4',
    samacheer_source_ref VARCHAR(255),              -- e.g. 'Class 9 Science Term 2 Pg 45'
    tags JSONB DEFAULT '[]'::jsonb,
    is_verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------------------
-- 7. MOCK EXAMINATIONS & CBT BLUEPRINTS
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS mock_tests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_id UUID REFERENCES exams(id) ON DELETE SET NULL,
    title_en VARCHAR(255) NOT NULL,
    title_ta VARCHAR(255) NOT NULL,
    description_en TEXT,
    description_ta TEXT,
    exam_type VARCHAR(100) DEFAULT 'Full Length CBT Simulation',
    duration_minutes INT DEFAULT 180,
    total_questions INT DEFAULT 200,
    total_marks NUMERIC(5,2) DEFAULT 300.00,
    pass_marks NUMERIC(5,2) DEFAULT 90.00,
    tamil_qualifying_marks NUMERIC(5,2) DEFAULT 60.00,
    negative_marking NUMERIC(4,2) DEFAULT 0.00,    -- 0.00 for TNPSC Group 4
    marks_per_question NUMERIC(4,2) DEFAULT 1.50,
    is_free BOOLEAN DEFAULT TRUE,
    is_published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS mock_test_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mock_test_id UUID NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    section_name VARCHAR(100) NOT NULL,            -- 'Part A - Tamil', 'Part B - GS', 'Part C - Aptitude'
    order_index INT NOT NULL
);

-- ------------------------------------------------------------------------
-- 8. TEST ATTEMPTS & EVALUATION RESULTS (Server-Side Anti-Tamper)
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS test_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    mock_test_id UUID REFERENCES mock_tests(id) ON DELETE SET NULL,
    test_type VARCHAR(50) DEFAULT 'mock',
    status VARCHAR(30) DEFAULT 'in_progress',       -- 'in_progress', 'completed', 'abandoned'
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE,
    time_spent_seconds INT DEFAULT 0,
    
    total_questions INT DEFAULT 200,
    attempted_questions INT DEFAULT 0,
    correct_answers INT DEFAULT 0,
    incorrect_answers INT DEFAULT 0,
    unattempted INT DEFAULT 0,
    
    part_a_tamil_score NUMERIC(5,2) DEFAULT 0.00,   -- Tamil Eligibility Score
    part_a_tamil_qualified BOOLEAN DEFAULT FALSE,   -- TRUE if score >= 60.00
    part_b_c_score NUMERIC(5,2) DEFAULT 0.00,       -- General Studies & Aptitude
    overall_score NUMERIC(5,2) DEFAULT 0.00,
    total_marks NUMERIC(5,2) DEFAULT 300.00,
    accuracy_percentage NUMERIC(5,2) DEFAULT 0.00,
    is_overall_qualified BOOLEAN DEFAULT FALSE,     -- TRUE if overall >= 90 & Tamil >= 60
    
    subject_performance_json JSONB DEFAULT '{}'::jsonb,
    weak_topics_json JSONB DEFAULT '[]'::jsonb,
    strong_topics_json JSONB DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS attempt_answers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    attempt_id UUID NOT NULL REFERENCES test_attempts(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    selected_option CHAR(1),
    is_correct BOOLEAN,
    status VARCHAR(30) DEFAULT 'not_visited',       -- 'not_visited', 'answered', 'not_answered', 'marked_for_review', 'answered_and_marked'
    time_spent_seconds INT DEFAULT 0
);

-- ------------------------------------------------------------------------
-- 9. CURRENT AFFAIRS & TAMIL NADU WELFARE SCHEMES
-- ------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS current_affairs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title_en VARCHAR(255) NOT NULL,
    title_ta VARCHAR(255) NOT NULL,
    summary_en TEXT NOT NULL,
    summary_ta TEXT NOT NULL,
    content_en TEXT,
    content_ta TEXT,
    category VARCHAR(50) NOT NULL,                  -- 'tamil_nadu', 'govt_schemes', 'national', 'economy', 'science_tech'
    publication_date DATE NOT NULL,
    source VARCHAR(200) DEFAULT 'Official Govt Press Release / The Hindu',
    important_facts JSONB DEFAULT '[]'::jsonb,
    related_mcqs JSONB DEFAULT '[]'::jsonb,
    is_published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------------------
-- INDEXES FOR FAST PERFORMANCE
-- ------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_questions_topic_id ON questions(topic_id);
CREATE INDEX IF NOT EXISTS idx_questions_source_year ON questions(question_source, exam_year);
CREATE INDEX IF NOT EXISTS idx_test_attempts_user ON test_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_current_affairs_date ON current_affairs(publication_date DESC);

-- ========================================================================
-- INITIAL SEED DATA: OFFICIAL TNPSC GROUP 4 (SYLLABUS CODE 496)
-- ========================================================================

-- Insert Exam
INSERT INTO exams (id, code, syllabus_code, title_en, title_ta, standard, duration_minutes, total_questions, total_marks, min_qualifying_marks, tamil_mandatory_min_marks)
VALUES (
    'a0000000-0000-0000-0000-000000000001',
    'GROUP_4',
    '496',
    'TNPSC Combined Civil Services Examination - IV (Group 4 & VAO)',
    'ஒருங்கிணைந்த குடிமைப் பணிகள் தேர்வு - IV (குரூப் 4 மற்றும் கிராம நிர்வாக அலுவலர்)',
    '10th Standard (SSLC)',
    180,
    200,
    300.00,
    90.00,
    60.00
) ON CONFLICT (code) DO NOTHING;

-- Insert Papers / Sections
INSERT INTO papers (id, exam_id, section_code, title_en, title_ta, questions_count, total_marks, is_qualifying_gate, order_index)
VALUES 
(
    'b0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'PART_A',
    'Part A: Tamil Eligibility-cum-Scoring Test',
    'பகுதி அ: கட்டாயத் தமிழ் மொழித் தகுதி மற்றும் மதிப்பீட்டுத் தேர்வு',
    100,
    150.00,
    TRUE,
    1
),
(
    'b0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'PART_B',
    'Part B: General Studies',
    'பகுதி ஆ: பொது அறிவு',
    75,
    112.50,
    FALSE,
    2
),
(
    'b0000000-0000-0000-0000-000000000003',
    'a0000000-0000-0000-0000-000000000001',
    'PART_C',
    'Part C: Aptitude and Mental Ability',
    'பகுதி இ: திறனறிவும் மனக்கணக்கு நுண்ணறிவும்',
    25,
    37.50,
    FALSE,
    3
) ON CONFLICT DO NOTHING;

-- Insert Units for General Tamil (Part A)
INSERT INTO syllabus_units (id, paper_id, unit_number, unit_code, title_en, title_ta, description_en, description_ta, allocated_questions, samacheer_classes, order_index)
VALUES
(
    'c0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000001',
    1,
    'TAMIL_PART_A',
    'Grammar (பகுதி அ - இலக்கணம்)',
    'பகுதி அ: இலக்கணம் (வேர்ச்சொல், பிரித்தெழுதுக, எதிர்ச்சொல், அகரவரிசை, சந்திப்பிழை)',
    'Root words, Sandhi rules, antonyms, alphabetical ordering and sentence types.',
    'பொருத்துதல், பிரித்தெழுதுக, எதிர்ச்சொல், வேர்ச்சொல், அகரவரிசை, செய்வினை-செயப்பாட்டுவினை.',
    40,
    'Classes 6 to 10 Samacheer Kalvi',
    1
),
(
    'c0000000-0000-0000-0000-000000000002',
    'b0000000-0000-0000-0000-000000000001',
    2,
    'TAMIL_PART_B',
    'Literature (பகுதி ஆ - இலக்கியம்)',
    'பகுதி ஆ: இலக்கியம் (திருக்குறள், அறநூல்கள், கம்பராமாயணம், எட்டுத்தொகை, பத்துப்பாட்டு)',
    'Thirukkural (25 Athigarams), Eight Anthologies, Ten Idylls, Silapathikaram and Manimekalai.',
    'திருக்குறள் தொடர்பான செய்திகள், மேற்கோள்கள், பதினெண்கீழ்க்கணக்கு நூல்கள், காப்பியங்கள்.',
    35,
    'Classes 6 to 10 Samacheer Kalvi',
    2
),
(
    'c0000000-0000-0000-0000-000000000003',
    'b0000000-0000-0000-0000-000000000001',
    3,
    'TAMIL_PART_C',
    'Tamil Scholars & Social Services (பகுதி இ - தமிழ் அறிஞர்கள்)',
    'பகுதி இ: தமிழ் அறிஞர்களும் தமிழ்த் தொண்டும் (பாரதியார், பாரதிதாசன், உ.வே.சா, பெரியார்)',
    'Modern Tamil poets, prose writers, social reformers and Tamil language preservationists.',
    'பாரதியார், பாரதிதாசன், நாமக்கல் கவிஞர், உ.வே.சாமிநாதையர், தந்தை பெரியார், பேரறிஞர் அண்ணா.',
    25,
    'Classes 6 to 10 Samacheer Kalvi',
    3
) ON CONFLICT DO NOTHING;

-- Insert Units for General Studies (Part B: 75 Questions)
INSERT INTO syllabus_units (id, paper_id, unit_number, unit_code, title_en, title_ta, description_en, description_ta, allocated_questions, samacheer_classes, order_index)
VALUES
(
    'c0000000-0000-0000-0000-000000000004',
    'b0000000-0000-0000-0000-000000000002',
    1,
    'GS_SCIENCE',
    'General Science',
    'பொது அறிவியல் (இயற்பியல், வேதியியல், உயிரியல்)',
    'Nature of Universe, Measurement, Mechanics, Magnetism, Electricity, Acids & Bases, Nutrition.',
    'பேரண்டத்தின் இயல்பு, இயக்கவியல், அமிலங்கள் & காரங்கள், மனித உடலியல் மற்றும் நோய்கள்.',
    5,
    'Classes 6 to 10 Science Textbooks',
    4
),
(
    'c0000000-0000-0000-0000-000000000005',
    'b0000000-0000-0000-0000-000000000002',
    2,
    'GS_GEOGRAPHY',
    'Geography of India and Tamil Nadu',
    'இந்தியா மற்றும் தமிழ்நாட்டின் புவியியல்',
    'Earth and Universe, Solar system, Monsoon, Rainfall, Natural vegetation, Wildlife, Soil types.',
    'அமைவிடம், இயற்கை அமைப்புகள், பருவமழை, காடுகள், கனிம வளங்கள், தமிழ்நாடு புவியியல்.',
    5,
    'Classes 9 to 10 Social Science (Geography)',
    5
),
(
    'c0000000-0000-0000-0000-000000000006',
    'b0000000-0000-0000-0000-000000000002',
    3,
    'GS_HISTORY',
    'History & Culture of India & National Movement',
    'இந்திய வரலாறு, பண்பாடு மற்றும் இந்திய தேசிய இயக்கம்',
    'Indus Valley, Guptas, Delhi Sultanate, Mughals, Marathas, 1857 Revolt, Freedom Struggle.',
    'சிந்துவெளி நாகரிகம், மௌரியர்கள், குப்தர்கள், முகலாயர்கள், 1857 புரட்சி, இந்திய தேசிய இயக்கம்.',
    10,
    'Classes 6 to 10 Social Science (History)',
    6
),
(
    'c0000000-0000-0000-0000-000000000007',
    'b0000000-0000-0000-0000-000000000002',
    4,
    'GS_POLITY',
    'Indian Polity & Constitution',
    'இந்திய ஆட்சியியல் மற்றும் அரசியலமைப்பு',
    'Constitution Preamble, Fundamental Rights, Fundamental Duties, Parliament, Judiciary, CAG.',
    'முகவுரை, அடிப்படை உரிமைகள், கடமைகள், நாடாளுமன்றம், நீதித்துறை, தேர்தல், மத்திய-மாநில உறவுகள்.',
    15,
    'Classes 9 to 10 Social Science (Civics)',
    7
),
(
    'c0000000-0000-0000-0000-000000000008',
    'b0000000-0000-0000-0000-000000000002',
    5,
    'GS_ECONOMY_TN_ADMIN',
    'Indian Economy & Development Administration in Tamil Nadu',
    'இந்தியப் பொருளாதாரம் & தமிழ்நாட்டில் வளர்ச்சி நிர்வாகம்',
    'NITI Aayog, GST, Welfare schemes, Human Development Indicators, Tamil Nadu Social Welfare.',
    'ஐந்தாண்டு திட்டங்கள், நிதி ஆயோக், ஜி.எஸ்.டி, சமூக நலத்திட்டங்கள், தமிழ்நாட்டின் மின்னாளுமை.',
    20,
    'Classes 9 to 11 Economics & TN Govt Releases',
    8
),
(
    'c0000000-0000-0000-0000-000000000009',
    'b0000000-0000-0000-0000-000000000002',
    6,
    'GS_TN_HISTORY_CULTURE',
    'History, Culture, Heritage and Socio-Political Movements of Tamil Nadu',
    'தமிழ்நாட்டின் வரலாறு, பண்பாடு, மரபு மற்றும் சமூக-அரசியல் இயக்கங்கள்',
    'Sangam Age archaeology (Keezhadi), Self-Respect Movement, Justice Party, Periyar, Anna.',
    'கீழடி அகழாய்வு, தொல்லியல் சான்றுகள், நீதிக்கட்சி, சுயமரியாதை இயக்கம், பெரியார் & அண்ணா பங்களிப்பு.',
    20,
    'Classes 9 to 11 Tamil Nadu History Textbooks',
    9
) ON CONFLICT DO NOTHING;

-- Insert Units for Aptitude and Mental Ability (Part C: 25 Questions)
INSERT INTO syllabus_units (id, paper_id, unit_number, unit_code, title_en, title_ta, description_en, description_ta, allocated_questions, samacheer_classes, order_index)
VALUES
(
    'c0000000-0000-0000-0000-000000000010',
    'b0000000-0000-0000-0000-000000000003',
    1,
    'APTITUDE_NUMERICAL',
    'Aptitude & Arithmetic Ability',
    'கணிதம்: சுருக்குக, விழுக்காடு, மீ.பொ.வ, வட்டி, பரப்பளவு, காலம் & வேலை',
    'Simplification, Percentage, Ratio & Proportion, HCF & LCM, Simple & Compound Interest, Area & Volume, Time & Work.',
    'சுருக்குக, விழுக்காடு, விகிதம், மீ.பொ.வ, தனிவட்டி, கூட்டுவட்டி, பரப்பளவு, கொள்ளளவு, நேரமும் வேலையும்.',
    15,
    'Classes 6 to 10 Mathematics',
    10
),
(
    'c0000000-0000-0000-0000-000000000011',
    'b0000000-0000-0000-0000-000000000003',
    2,
    'REASONING_MENTAL_ABILITY',
    'Mental Ability & Logical Reasoning',
    'தருக்கக் காரணவியல், புதிர்கள் மற்றும் எண் வரிசை',
    'Logical Reasoning, Puzzles, Dice, Visual Reasoning, Alpha-numeric reasoning, Number Series.',
    'தருக்கக் காரணவியல், பகடை கணக்குகள், புதிர்கள், படங்கள் மூலம் காரணமறிதல், எண் தொடர்கள்.',
    10,
    'Mental Ability Curriculum',
    11
) ON CONFLICT DO NOTHING;
