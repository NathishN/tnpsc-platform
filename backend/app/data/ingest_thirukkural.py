"""
Idempotent ingestion script for Thirukkural Advanced Learning Module.
Populates:
  - `thirukkural_couplets` table (19 curated TNPSC high-value Kurals)
  - `questions` table (25 Kural-based TNPSC MCQs with question_source='practice_thirukkural')

Run from backend directory:
    python -m app.data.ingest_thirukkural
"""
from app.core.database import SessionLocal, engine, Base
from app.models.models import ThirukkuralCouplet, Question

THIRUKKURAL_COUPLETS = [
    {
        "kural_number": 20,
        "chapter_ta": "வான்சிறப்பு",
        "chapter_en": "The Blessing of Rain",
        "theme_key": "governance",
        "theme_label": "Governance, Economics & Ecology",
        "tamil_couplet": "நீரின்றி அமையாது உலகெனின் யார்யார்க்கும்\nவானின்று அமையாது ஒழுக்கு.",
        "simple_tamil_meaning": "நீர் இல்லாமல் உலக வாழ்க்கை நடைபெறாது என்றால், மழை இல்லாமல் யார்க்கும் ஒழுக்கமும் நிலைபெறாது.",
        "english_meaning": "Just as life cannot exist without water, the world cannot sustain its normal functioning and moral order without rain.",
        "main_value": "Rainfall & ecological dependence",
        "exam_connection": "Environmental ethics and ecological dependence.",
        "pyq_relevance": "Group IV & Group II recurring theme",
        "real_life_example": "Water conservation and monsoon dependence in Tamil Nadu.",
        "related_mcqs": ["Q69", "Q75", "Q78"],
    },
    {
        "kural_number": 34,
        "chapter_ta": "அறன்வலியுறுத்தல்",
        "chapter_en": "Assertion of the Strength of Virtue",
        "theme_key": "virtue",
        "theme_label": "Virtue, Morality & Purity",
        "tamil_couplet": "மனத்துக்கண் மாசிலன் ஆதல் அனைத்தறன்\nஆகுல நீர பிற.",
        "simple_tamil_meaning": "மனதில் குற்றம் இல்லாமல் தூய்மையாக இருப்பதே அறம்; மற்றவை எல்லாம் வெறும் ஆரவாரமே.",
        "english_meaning": "Keeping one's mind free from impurity is the essence of virtue; all else is mere outward show.",
        "main_value": "Purity of thought & secular morality",
        "exam_connection": "Secular ethics and philosophical content.",
        "pyq_relevance": "TNPSC Unit VIII Core",
        "real_life_example": "Honest conduct even when nobody is watching.",
        "related_mcqs": ["Q77"],
    },
    {
        "kural_number": 71,
        "chapter_ta": "அன்புடைமை",
        "chapter_en": "The Possession of Love",
        "theme_key": "love",
        "theme_label": "Love, Kindness & Relationships",
        "tamil_couplet": "அன்பிற்கும் உண்டோ அடைக்குந்தாழ் ஆர்வலர்\nபுன்கணீர் பூசல் தரும்.",
        "simple_tamil_meaning": "அன்பை அடைத்து வைக்கத் தாழ்ப்பாள் உண்டோ? அன்புடையவரின் துன்பக் கண்ணீரே அதை வெளிப்படுத்திவிடும்.",
        "english_meaning": "Can love ever be locked away? The tears of loving people reveal their affection.",
        "main_value": "Love & emotional connection",
        "exam_connection": "Humanism and everyday interpersonal values.",
        "pyq_relevance": "General Tamil & GS Unit VIII",
        "real_life_example": "Empathy shown towards family and community in times of need.",
        "related_mcqs": [],
    },
    {
        "kural_number": 72,
        "chapter_ta": "அன்புடைமை",
        "chapter_en": "The Possession of Love",
        "theme_key": "love",
        "theme_label": "Love, Kindness & Relationships",
        "tamil_couplet": "அன்பிலார் எல்லாம் தமக்குரியர் அன்புடையார்\nஎன்பும் உரியர் பிறர்க்கு.",
        "simple_tamil_meaning": "அன்பு இல்லாதவர் எல்லாவற்றையும் தமக்கே உரியதாகக் கருதுவர்; அன்புடையவர் தம் எலும்பையும் பிறர்க்குத் தருவர்.",
        "english_meaning": "Self-centred people live only for themselves, whereas loving people are willing to give even themselves for others.",
        "main_value": "Selflessness & humanity",
        "exam_connection": "Altruism and social service.",
        "pyq_relevance": "TNPSC Core",
        "real_life_example": "Voluntary organ/blood donation and selfless public service.",
        "related_mcqs": [],
    },
    {
        "kural_number": 100,
        "chapter_ta": "இனியவை கூறல்",
        "chapter_en": "The Utterance of Pleasant Words",
        "theme_key": "love",
        "theme_label": "Love, Kindness & Relationships",
        "tamil_couplet": "இனிய உளவாக இன்னாத கூறல்\nகனியிருப்பக் காய்கவர்ந் தற்று.",
        "simple_tamil_meaning": "இனிய சொற்கள் இருக்கும்போது கடுமையான சொற்களைப் பேசுவது, பழுத்த கனி இருக்கக் காயைத் தின்பது போன்றது.",
        "english_meaning": "Choosing harsh words when pleasant words are available is like choosing unripe fruit over ripe fruit.",
        "main_value": "Pleasant communication",
        "exam_connection": "Simile (உவமையணி) & everyday communication ethics.",
        "pyq_relevance": "2024–25 Group IV simile analysis",
        "real_life_example": "Polite, respectful public-facing administration.",
        "related_mcqs": ["Q66"],
    },
    {
        "kural_number": 103,
        "chapter_ta": "செய்ந்நன்றியறிதல்",
        "chapter_en": "Gratitude",
        "theme_key": "gratitude",
        "theme_label": "Gratitude, Friendship & Social Responsibility",
        "tamil_couplet": "பயன்தூக்கார் செய்த உதவி நயன்தூக்கின்\nநன்மை கடலின் பெரிது.",
        "simple_tamil_meaning": "பயன் எதிர்பார்க்காமல் செய்த உதவியின் பெருமையை ஆராய்ந்தால், அது கடலைவிடப் பெரியது.",
        "english_meaning": "Help given without expecting any return is immeasurably valuable — greater than the ocean.",
        "main_value": "Gratitude & selfless assistance",
        "exam_connection": "Tested in 2023 Group III-A (greater than the ocean).",
        "pyq_relevance": "Group III-A 2023",
        "real_life_example": "Timely disaster relief without expecting political or material gain.",
        "related_mcqs": [],
    },
    {
        "kural_number": 104,
        "chapter_ta": "செய்ந்நன்றியறிதல்",
        "chapter_en": "Gratitude",
        "theme_key": "gratitude",
        "theme_label": "Gratitude, Friendship & Social Responsibility",
        "tamil_couplet": "தினைத்துணை நன்றி செயினும் பனைத்துணையாக்\nகொள்வர் பயன்தெரி வார்.",
        "simple_tamil_meaning": "தினை அளவு சிறிய உதவி செய்தாலும், அதன் பயன் அறிந்த சான்றோர் அதைப் பனை அளவு பெரிதாக மதிப்பர்.",
        "english_meaning": "Wise people consider even a small act of kindness (millet-sized) as great as a palmyra tree.",
        "main_value": "Recognising even small acts of kindness",
        "exam_connection": "Gratitude & literary imagery (தினை vs பனை).",
        "pyq_relevance": "TNPSC Core",
        "real_life_example": "Appreciating small daily acts of kindness.",
        "related_mcqs": [],
    },
    {
        "kural_number": 129,
        "chapter_ta": "அடக்கமுடைமை",
        "chapter_en": "The Possession of Self-Restraint",
        "theme_key": "love",
        "theme_label": "Love, Kindness & Relationships",
        "tamil_couplet": "தீயினாற் சுட்டபுண் உள்ளாறும் ஆறாதே\nநாவினாற் சுட்ட வடு.",
        "simple_tamil_meaning": "தீயினால் சுட்ட புண் உள்ளே ஆறிவிடும்; ஆனால் நாவினால் சுட்ட கடுஞ்சொல் வடு ஆறாது.",
        "english_meaning": "A burn caused by fire may heal, but the wound caused by hurtful words remains.",
        "main_value": "Responsible speech & self-control",
        "exam_connection": "Speech ethics and emotional impact.",
        "pyq_relevance": "Frequently tested in Group IV",
        "real_life_example": "Avoiding harsh or abusive speech in public and online life.",
        "related_mcqs": ["Q58", "Q76"],
    },
    {
        "kural_number": 131,
        "chapter_ta": "ஒழுக்கமுடைமை",
        "chapter_en": "The Possession of Decorum",
        "theme_key": "virtue",
        "theme_label": "Virtue, Morality & Purity",
        "tamil_couplet": "ஒழுக்கம் விழுப்பந் தரலான் ஒழுக்கம்\nஉயிரினும் ஓம்பப் படும்.",
        "simple_tamil_meaning": "ஒழுக்கம் மேன்மை தருவதால், அந்த ஒழுக்கத்தை உயிரைவிட மேலாகப் போற்றிக் காக்க வேண்டும்.",
        "english_meaning": "Good conduct gives greatness; therefore, it must be protected even more carefully than life.",
        "main_value": "Discipline & character",
        "exam_connection": "Everyday life and moral responsibility.",
        "pyq_relevance": "TNPSC Unit VIII Core",
        "real_life_example": "Integrity and discipline in civil services.",
        "related_mcqs": ["Q77"],
    },
    {
        "kural_number": 151,
        "chapter_ta": "பொறையுடைமை",
        "chapter_en": "The Possession of Forbearance",
        "theme_key": "virtue",
        "theme_label": "Virtue, Morality & Purity",
        "tamil_couplet": "அகழ்வாரைத் தாங்கும் நிலம்போலத் தம்மை\nஇகழ்வார்ப் பொறுத்தல் தலை.",
        "simple_tamil_meaning": "தன்னைத் தோண்டுபவரைத் தாங்கும் நிலம் போல, தம்மை இகழ்வாரைப் பொறுத்துக் கொள்ளுதல் சிறந்த பண்பு.",
        "english_meaning": "Like the earth that bears those who dig it, patiently enduring insults from others is supreme virtue.",
        "main_value": "Patience, forbearance & tolerance",
        "exam_connection": "2023 PYQ on patience supporting virtue; classic simile.",
        "pyq_relevance": "Group III-A 2023",
        "real_life_example": "Remaining calm and constructive when facing criticism.",
        "related_mcqs": ["Q67", "Q71", "Q80"],
    },
    {
        "kural_number": 221,
        "chapter_ta": "ஈகை",
        "chapter_en": "Giving / Charity",
        "theme_key": "gratitude",
        "theme_label": "Gratitude, Friendship & Social Responsibility",
        "tamil_couplet": "வறியார்க்கொன்று ஈவதே ஈகைமற் றெல்லாம்\nகுறியெதிர்ப்பை நீரது உடைத்து.",
        "simple_tamil_meaning": "வறுமையில் உள்ளவருக்குக் கொடுப்பதே உண்மையான ஈகை; மற்றவை எல்லாம் கைம்மாறு எதிர்பார்ப்பதாகும்.",
        "english_meaning": "True charity is giving to the needy without expecting anything in return.",
        "main_value": "Charity & social welfare",
        "exam_connection": "Distinguishing selfless charity from reciprocal giving.",
        "pyq_relevance": "TNPSC Core",
        "real_life_example": "Supporting underprivileged families without seeking publicity.",
        "related_mcqs": ["Q62", "Q73", "Q76", "Q77"],
    },
    {
        "kural_number": 251,
        "chapter_ta": "புலான்மறுத்தல்",
        "chapter_en": "Abstinence from Flesh",
        "theme_key": "virtue",
        "theme_label": "Virtue, Morality & Purity",
        "tamil_couplet": "தன்ஊன் பெருக்கற்குத் தான்பிறிது ஊனுண்பான்\nஎங்ஙனம் ஆளும் அருள்.",
        "simple_tamil_meaning": "தன் உடலை வளர்க்கப் பிற உயிரின் ஊனை உண்பவன் எவ்வாறு அருள் உடையவனாக இருக்க முடியும்?",
        "english_meaning": "How can someone who eats another living being's flesh to nourish their own body possess compassion?",
        "main_value": "Compassion & non-violence (அருள்)",
        "exam_connection": "Directly tested in 2023 Group III-A (அருளற்றவர்).",
        "pyq_relevance": "Group III-A 2023",
        "real_life_example": "Compassion towards all living creatures.",
        "related_mcqs": ["Q57"],
    },
    {
        "kural_number": 322,
        "chapter_ta": "கொல்லாமை",
        "chapter_en": "Not Killing",
        "theme_key": "equality",
        "theme_label": "Equality, Humanism & Dignity",
        "tamil_couplet": "பகுத்துண்டு பல்லுயிர் ஓம்புதல் நூலோர்\nதொகுத்தவற்றுள் எல்லாந் தலை.",
        "simple_tamil_meaning": "உள்ளதைப் பகுத்து உண்டு பல உயிர்களையும் பாதுகாத்தல், அறநூலோர் தொகுத்த அறங்கள் எல்லாவற்றிலும் தலையானது.",
        "english_meaning": "Sharing one's resources and protecting many living beings is the highest of all virtues compiled by moral scholars.",
        "main_value": "Sharing, compassion & collective welfare",
        "exam_connection": "Universal humanism and social welfare.",
        "pyq_relevance": "TNPSC Core",
        "real_life_example": "Community food-sharing and wildlife protection.",
        "related_mcqs": ["Q65", "Q78"],
    },
    {
        "kural_number": 385,
        "chapter_ta": "இறைமாட்சி",
        "chapter_en": "The Greatness of a King",
        "theme_key": "governance",
        "theme_label": "Governance, Economics & Ecology",
        "tamil_couplet": "இயற்றலும் ஈட்டலும் காத்தலும் காத்த\nவகுத்தலும் வல்ல தரசு.",
        "simple_tamil_meaning": "பொருள் வரும் வழிகளை உருவாக்குதல், ஈட்டுதல், காத்தல், காத்தவற்றைத் திட்டமிட்டுப் பகிர்ந்தளித்தல் ஆகிய நான்கிலும் வல்லதே நல்ல அரசு.",
        "english_meaning": "A capable government knows how to generate resources, acquire wealth, protect it, and distribute it appropriately.",
        "main_value": "Economic management & public finance",
        "exam_connection": "Four pillars of state fiscal administration.",
        "pyq_relevance": "Group I, II & IV Polity/Economy link",
        "real_life_example": "Transparent state budgeting and welfare distribution.",
        "related_mcqs": ["Q68", "Q72"],
    },
    {
        "kural_number": 391,
        "chapter_ta": "கல்வி",
        "chapter_en": "Learning",
        "theme_key": "learning",
        "theme_label": "Learning & Knowledge Application",
        "tamil_couplet": "கற்க கசடறக் கற்பவை கற்றபின்\nநிற்க அதற்குத் தக.",
        "simple_tamil_meaning": "கற்கத் தகுந்த நூல்களைக் குற்றமறக் கற்க வேண்டும்; கற்ற பிறகு அக்கல்விக்குத் தக்கவாறு நடக்க வேண்டும்.",
        "english_meaning": "Learn thoroughly without flaw what is worthy of learning, and thereafter live in accordance with what you have learned.",
        "main_value": "Thorough learning & practical application",
        "exam_connection": "Tested in education-ethics MCQs (Q61, Q74).",
        "pyq_relevance": "TNPSC Core",
        "real_life_example": "Applying ethical and technical knowledge in real life.",
        "related_mcqs": ["Q61", "Q74"],
    },
    {
        "kural_number": 542,
        "chapter_ta": "செங்கோன்மை",
        "chapter_en": "The Right Sceptre (Just Governance)",
        "theme_key": "governance",
        "theme_label": "Governance, Economics & Ecology",
        "tamil_couplet": "வானோக்கி வாழும் உலகெல்லாம் மன்னவன்\nகோல்நோக்கி வாழுங் குடி.",
        "simple_tamil_meaning": "உலக உயிர்கள் எல்லாம் மழையை நம்பி வாழ்வது போல, குடிமக்கள் மன்னனின் நீதிநெறியான ஆட்சியை நம்பி வாழ்கின்றனர்.",
        "english_meaning": "Just as the world depends on rain, citizens depend on the justice of their ruler.",
        "main_value": "Good governance & rule of law",
        "exam_connection": "Comparison of just governance to rainfall.",
        "pyq_relevance": "TNPSC Core",
        "real_life_example": "Fair, accountable public administration.",
        "related_mcqs": ["Q63", "Q77"],
    },
    {
        "kural_number": 786,
        "chapter_ta": "நட்பு",
        "chapter_en": "Friendship",
        "theme_key": "gratitude",
        "theme_label": "Gratitude, Friendship & Social Responsibility",
        "tamil_couplet": "முகநக நட்பது நட்பன்று நெஞ்சத்து\nஅகநக நட்பது நட்பு.",
        "simple_tamil_meaning": "முகம் மட்டும் மலரும்படி பழகுவது நட்பல்ல; உள்ளம் மலரும்படி பழகுவதே உண்மையான நட்பு.",
        "english_meaning": "Friendship is not merely smiling outwardly; genuine friendship comes from the heart.",
        "main_value": "Sincerity & trustworthy relationships",
        "exam_connection": "Distinguishing superficial acquaintance from genuine friendship.",
        "pyq_relevance": "TNPSC Core",
        "real_life_example": "Standing by friends sincerely during adversity.",
        "related_mcqs": ["Q64"],
    },
    {
        "kural_number": 972,
        "chapter_ta": "பெருமை",
        "chapter_en": "Greatness",
        "theme_key": "equality",
        "theme_label": "Equality, Humanism & Dignity",
        "tamil_couplet": "பிறப்பொக்கும் எல்லா உயிர்க்கும் சிறப்பொவ்வா\nசெய்தொழில் வேற்றுமை யான்.",
        "simple_tamil_meaning": "எல்லா உயிர்களும் பிறப்பால் சமமானவை; செய்யும் செயலின் வேறுபாட்டாலேயே பெருமை வேறுபடும்.",
        "english_meaning": "All human beings are equal by birth; differences in distinction arise only from differences in their actions.",
        "main_value": "Human equality & anti-caste dignity",
        "exam_connection": "Directly tested in 2023 PYQ compilation. Note: Birth is equal for all; distinction arises from actions, NOT saying occupations are identical.",
        "pyq_relevance": "Group III-A 2023",
        "real_life_example": "Equal opportunity and merit without birth-based discrimination.",
        "related_mcqs": ["Q59", "Q76"],
    },
    {
        "kural_number": 1033,
        "chapter_ta": "உழவு",
        "chapter_en": "Farming / Agriculture",
        "theme_key": "governance",
        "theme_label": "Governance, Economics & Ecology",
        "tamil_couplet": "உழுதுண்டு வாழ்வாரே வாழ்வார்மற் றெல்லாம்\nதொழுதுண்டு பின்செல் பவர்.",
        "simple_tamil_meaning": "நிலத்தை உழுது விளைவித்து உண்பவரே உரிமையோடு வாழ்பவர்; மற்றவர் எல்லாம் பிறரைத் தொழுது பின் செல்பவரே.",
        "english_meaning": "Those who live by cultivating the land truly live independently; others depend on them.",
        "main_value": "Agriculture & economic independence",
        "exam_connection": "Dignity of farming and food security.",
        "pyq_relevance": "TNPSC Core",
        "real_life_example": "Supporting farmers as the backbone of food security.",
        "related_mcqs": ["Q70", "Q76"],
    },
]

THIRUKKURAL_MCQS = [
    ("Q56", "easy", "According to Thiruvalluvar, which is the lamp that removes inner darkness?", "Family lamp", "Lamp of penance", "Lamp of compassion (அருள் விளக்கு)", "Lamp of truth", "C", "Tested in 2023 Group III-A: அருள் விளக்கு (Lamp of compassion) removes inner darkness."),
    ("Q57", "easy", "According to Kural 251, how does Valluvar describe a person who eats the flesh of another living being?", "Compassionate", "Arulatravar (அருளற்றவர்)", "Wealthy", "Knowledgeable", "B", "Kural 251 (புலான்மறுத்தல்) associates meat-eating with lack of compassion (அருளற்றவர்)."),
    ("Q58", "easy", "Which Kural states that the wound caused by fire heals, but the wound caused by the tongue does not heal easily?", "100", "129", "151", "221", "B", "Kural 129 (அடக்கமுடைமை): தீயினாற் சுட்டபுண் உள்ளாறும் ஆறாதே நாவினாற் சுட்ட வடு."),
    ("Q59", "easy", 'Which chapter contains the Kural beginning with "பிறப்பொக்கும் எல்லா உயிர்க்கும்"?', "அன்புடைமை", "பெருமை", "கல்வி", "ஈகை", "B", "Kural 972 belongs to the chapter பெருமை (Greatness)."),
    ("Q60", "easy", 'What does the Tamil word "அழுக்காறு" mean in Thirukkural?', "Anger", "Patience", "Envy (பொறாமை)", "Courage", "C", "Tested in 2023 Group III-A: அழுக்காறு means envy / jealousy (பொறாமை)."),
    ("Q61", "easy", "Which Kural explains the importance of learning thoroughly and practising what has been learned?", "34", "100", "391", "972", "C", "Kural 391 (கல்வி): கற்க கசடறக் கற்பவை கற்றபின் நிற்க அதற்குத் தக."),
    ("Q62", "easy", "What is the central message of Kural 221 (ஈகை)?", "Wealth accumulation", "Giving to the needy without expecting return is true charity", "Friendship is essential", "Education is important", "B", "Kural 221 defines true charity (ஈகை) as giving to the poor without expecting repayment."),
    ("Q63", "easy", "Which Kural compares the justice of a ruler to the importance of rainfall?", "385", "542", "1033", "972", "B", "Kural 542 (செங்கோன்மை): வானோக்கி வாழும் உலகெல்லாம் மன்னவன் கோல்நோக்கி வாழுங் குடி."),
    ("Q64", "easy", "What does Kural 786 (நட்பு) teach about friendship?", "Friendship should be based on wealth", "Friendship is merely an outward smile", "True friendship comes from the heart", "Friendship is based on political power", "C", "Kural 786 distinguishes outward smiling (முகநக) from heartfelt friendship (அகநக)."),
    ("Q65", "easy", "Which Kural emphasises that sharing resources and protecting living beings is a supreme virtue?", "151", "221", "322", "391", "C", "Kural 322: பகுத்துண்டு பல்லுயிர் ஓம்புதல் நூலோர் தொகுத்தவற்றுள் எல்லாந் தலை."),
    ("Q66", "medium", "Kural 100 (இனிய உளவாக இன்னாத கூறல்...) belongs to which chapter?", "அடக்கமுடைமை", "இனியவை கூறல்", "அன்புடைமை", "பொறையுடைமை", "B", "Kural 100 belongs to இனியவை கூறல் (Utterance of Pleasant Words)."),
    ("Q67", "medium", "Kural 151 (அகழ்வாரைத் தாங்கும் நிலம்போல...) belongs to which chapter?", "பொறையுடைமை", "கல்வி", "பெருமை", "ஈகை", "A", "Kural 151 belongs to பொறையுடைமை (Possession of Forbearance/Patience)."),
    ("Q68", "medium", "Kural 385 (இயற்றலும் ஈட்டலும் காத்தலும்...) discusses which subject?", "Agriculture", "Qualities of a ruler & economic governance", "Friendship", "Charity", "B", "Kural 385 (இறைமாட்சி) explains the four economic duties of a capable ruler/government."),
    ("Q69", "medium", "Which chapter of Thirukkural discusses the importance of rainfall?", "உழவு", "வான்சிறப்பு", "செங்கோன்மை", "நட்பு", "B", "வான்சிறப்பு (Chapter 2, including Kural 20) celebrates the blessing of rain."),
    ("Q70", "medium", "Which chapter of Thirukkural discusses agriculture?", "உழவு", "ஈகை", "கல்வி", "பெருமை", "A", "உழவு (Chapter 104, including Kural 1033) celebrates agriculture and farmers."),
    ("Q71", "medium", "A person controls their anger despite being insulted. Which Kural-based value does this demonstrate?", "Greed", "Forbearance (பொறையுடைமை)", "Jealousy", "Pride", "B", "Enduring insults patiently reflects பொறையுடைமை (Forbearance — Kural 151)."),
    ("Q72", "medium", "A government collects resources, protects public wealth, and distributes it responsibly. Which Kural best explains this principle?", "129", "385", "786", "972", "B", "Kural 385 (இறைமாட்சி) outlines generating, collecting, protecting, and distributing state wealth."),
    ("Q73", "medium", "A person helps a poor family without expecting repayment. Which chapter is most relevant?", "ஈகை", "ஊழ்", "கள்ளுண்ணாமை", "காமத்துப்பால்", "A", "ஈகை (Kural 221) defines selfless giving to the needy."),
    ("Q74", "medium", "A student learns a subject thoroughly and applies it in practical life. Which principle is reflected?", "Learning without application", "Learning and practising knowledge (Kural 391)", "Wealth accumulation", "Political leadership", "B", "Reflects Kural 391: learn thoroughly and stand true to what you learned."),
    ("Q75", "medium", 'Which philosophical principle is reflected by the Kural "நீரின்றி அமையாது உலகெனின்" (Kural 20)?', "Economic inequality", "Environmental and ecological dependence", "Political authority", "Personal discipline", "B", "Kural 20 (வான்சிறப்பு) highlights humanity's dependence on water and rainfall."),
    ("Q76", "hard", "Consider the following statements:\n1. Kural 972 discusses equality by birth.\n2. Kural 221 discusses charity.\n3. Kural 1033 discusses agriculture.\n4. Kural 129 discusses friendship.\nChoose the correct answer:", "1 and 2 only", "1, 2 and 3 only", "2, 3 and 4 only", "All four", "B", "Statements 1, 2, and 3 are correct. Kural 129 discusses speech restraint (அடக்கமுடைமை), not friendship (Kural 786)."),
    ("Q77", "hard", "Match the following:\n1. Kural 34 — a. Good conduct\n2. Kural 131 — b. Purity of mind\n3. Kural 221 — c. Charity\n4. Kural 542 — d. Just governance", "1-b, 2-a, 3-c, 4-d", "1-a, 2-b, 3-d, 4-c", "1-c, 2-a, 3-b, 4-d", "1-d, 2-c, 3-a, 4-b", "A", "Kural 34 = Purity of mind; 131 = Good conduct; 221 = Charity; 542 = Just governance."),
    ("Q78", "hard", "Consider the following statements about Thirukkural:\n1. It promotes ethical wealth creation.\n2. It discusses the importance of rainfall.\n3. It advocates compassion towards living beings.\n4. It considers wealth the only measure of human greatness.\nWhich are correct?", "1 and 2 only", "1, 2 and 3 only", "2 and 4 only", "All four", "B", "Statements 1, 2, and 3 are true; Thirukkural measures greatness by virtue and action, not wealth alone."),
    ("Q79", "hard", "Identify the correctly matched pairs:\n1. Aram – Virtue\n2. Porul – Wealth and worldly affairs\n3. Inbam – Love and pleasure\n4. Oozh – Charity", "1 and 2 only", "1, 2 and 3 only", "2, 3 and 4 only", "All four", "B", "Aram = Virtue, Porul = Wealth/Polity, Inbam = Love; Oozh (ஊழ்) means fate/destiny, not charity (ஈகை)."),
    ("Q80", "hard", "Which of the following statements about Kural 151 is correct?", "It teaches wealth accumulation.", "It compares patience with the earth bearing those who dig it.", "It explains the importance of education.", "It describes the qualities of friendship.", "B", "Kural 151 compares enduring insults to the earth bearing those who dig into it."),
]


def ingest_thirukkural():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        couplets_inserted = 0
        couplets_updated = 0
        for item in THIRUKKURAL_COUPLETS:
            existing = (
                db.query(ThirukkuralCouplet)
                .filter(ThirukkuralCouplet.kural_number == item["kural_number"])
                .first()
            )
            if existing:
                for k, v in item.items():
                    setattr(existing, k, v)
                couplets_updated += 1
            else:
                db.add(ThirukkuralCouplet(**item))
                couplets_inserted += 1

        # Idempotent MCQ ingestion (check by tag code:THIRU-Q56..Q80)
        existing_mcqs = (
            db.query(Question)
            .filter(Question.question_source == "practice_thirukkural")
            .all()
        )
        existing_codes = set()
        for q in existing_mcqs:
            for t in (q.tags or []):
                if isinstance(t, str) and t.startswith("code:THIRU-"):
                    existing_codes.add(t)

        mcqs_inserted = 0
        for qcode, diff, qtext, oa, ob, oc, od, ans, expl in THIRUKKURAL_MCQS:
            tag_code = f"code:THIRU-{qcode}"
            if tag_code in existing_codes:
                continue
            db.add(
                Question(
                    question_text_en=qtext,
                    question_text_ta=qtext,
                    option_a_en=oa,
                    option_a_ta=oa,
                    option_b_en=ob,
                    option_b_ta=ob,
                    option_c_en=oc,
                    option_c_ta=oc,
                    option_d_en=od,
                    option_d_ta=od,
                    correct_option=ans,
                    explanation_en=expl,
                    explanation_ta=expl,
                    difficulty=diff,
                    question_source="practice_thirukkural",
                    is_verified=True,
                    tags=["thirukkural", "unit-8", tag_code],
                )
            )
            mcqs_inserted += 1

        db.commit()
        print(
            f"Thirukkural ingestion complete: {couplets_inserted} couplets inserted, "
            f"{couplets_updated} updated; {mcqs_inserted} MCQs inserted "
            f"(total DB Thirukkural MCQs: {len(existing_mcqs) + mcqs_inserted})."
        )
    finally:
        db.close()


if __name__ == "__main__":
    ingest_thirukkural()
