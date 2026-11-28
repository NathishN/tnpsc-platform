import uuid
import datetime
from sqlalchemy.orm import Session
from app.core.database import SessionLocal
from app.models.models import Question, Subject, Chapter

def ingest_pyq_data():
    db: Session = SessionLocal()
    try:
        # Fetch existing subjects
        subjects = {s.code: s for s in db.query(Subject).all()}
        tamil_sub = subjects.get("TAMIL_LANG")
        polity_sub = subjects.get("GS_POLITY")
        history_sub = subjects.get("GS_HISTORY")
        admin_sub = subjects.get("GS_TN_ADMIN")
        science_sub = subjects.get("GS_SCIENCE")
        aptitude_sub = subjects.get("APTITUDE")

        # Fetch chapters
        chapters = {c.title_en: c for c in db.query(Chapter).all()}
        # Chapter fallbacks
        ch_grammar = chapters.get("Tamil Grammar (பகுதி அ - இலக்கணம்)")
        ch_lit = chapters.get("Tamil Literature (பகுதி ஆ - இலக்கியம்)")
        ch_scholars = chapters.get("Tamil Scholars & Services (பகுதி இ - தமிழ் அறிஞர்கள்)")
        ch_preamble = chapters.get("Preamble & Fundamental Rights")
        ch_dpsp = chapters.get("Directive Principles & Fundamental Duties")
        ch_simp = chapters.get("Simplification & Percentage")
        ch_timework = chapters.get("Time and Work")

        # Define authentic extracted PYQs
        pyq_list = [
            # ==========================================
            # 2024 TNPSC GROUP 4 (CCSE4GT/2024) - GENERAL TAMIL
            # ==========================================
            {
                "subject_id": tamil_sub.id if tamil_sub else None,
                "chapter_id": ch_grammar.id if ch_grammar else None,
                "question_text_en": "Identify the finite verb (வினைமுற்று) derived from the root verb 'வா' (Vaa).",
                "question_text_ta": "'வா' என்ற வேர்ச்சொல்லின் வினைமுற்று எது?",
                "option_a_en": "வந்தாள் (Vandhaal)",
                "option_a_ta": "வந்தாள்",
                "option_b_en": "வந்த (Vandha)",
                "option_b_ta": "வந்த",
                "option_c_en": "வந்து (Vandhu)",
                "option_c_ta": "வந்து",
                "option_d_en": "வந்தவர் (Vandhavar)",
                "option_d_ta": "வந்தவர்",
                "correct_option": "A",
                "explanation_en": "'வந்தாள்' is a finite verb (தெரிநிலை வினைமுற்று) indicating past tense and female singular third person. 'வந்த' is பெயரெச்சம், 'வந்து' is வினையெச்சம், and 'வந்தவர்' is வினையாலணையும் பெயர்.",
                "explanation_ta": "'வா' என்ற அடிச்சொல்லில் இருந்து உருவான முற்று வினை 'வந்தாள்' ஆகும். இது இறந்தகாலப் படர்க்கைப் பெண் பால் வினைமுற்று. 'வந்த' என்பது பெயரெச்சம், 'வந்து' என்பது வினையெச்சம், 'வந்தவர்' என்பது வினையாலணையும் பெயர்.",
                "difficulty": "easy",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Tamil Grammar", "வினைமுற்று", "வேர்ச்சொல்"]
            },
            {
                "subject_id": tamil_sub.id if tamil_sub else None,
                "chapter_id": ch_grammar.id if ch_grammar else None,
                "question_text_en": "'இராமன் வந்தான்' (Raman vandhan) - Identify the type of sentence structure.",
                "question_text_ta": "'இராமன் வந்தான்' - எவ்வகைத் தொடர் என அறிந்து எழுதுக.",
                "option_a_en": "Finite verb sentence (வினைமுற்றுத் தொடர்)",
                "option_a_ta": "வினைமுற்றுத் தொடர்",
                "option_b_en": "Subject-predicate sentence (எழுவாய்த் தொடர்)",
                "option_b_ta": "எழுவாய்த் தொடர்",
                "option_c_en": "Relative participle sentence (பெயரெச்சத் தொடர்)",
                "option_c_ta": "பெயரெச்சத் தொடர்",
                "option_d_en": "Verbal participle sentence (வினையெச்சத் தொடர்)",
                "option_d_ta": "வினையெச்சத் தொடர்",
                "correct_option": "B",
                "explanation_en": "In 'இராமன் வந்தான்', 'இராமன்' is the subject (எழுவாய்) followed by the finite verb 'வந்தான்'. Hence, it is an எழுவாய்த் தொடர்.",
                "explanation_ta": "இராமன் என்னும் எழுவாயைத் தொடர்ந்து வந்தான் என்னும் வினைமுற்று அமைந்து எழுவாய்த் தொடராக வந்துள்ளது.",
                "difficulty": "easy",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Tamil Grammar", "தொடர் வகைகள்"]
            },
            {
                "subject_id": tamil_sub.id if tamil_sub else None,
                "chapter_id": ch_grammar.id if ch_grammar else None,
                "question_text_en": "When within a line, the first letters of the 1st, 3rd, and 4th foot (சீர்கள்) match in length and the second letter is identical, it is termed as:",
                "question_text_ta": "ஓர் அடியுள் முதல், மூன்று, நாலாம் சீர்களில் முதலெழுத்து அளவொத்து நிற்க, இரண்டாம் எழுத்து ஒன்றிவரத் தொடுப்பது எது?",
                "option_a_en": "Koozhai Ethugai (கூழை எதுகை)",
                "option_a_ta": "கூழை எதுகை",
                "option_b_en": "Keezhkadhuvai Ethugai (கீழ்க்கதுவாய் எதுகை)",
                "option_b_ta": "கீழ்க்கதுவாய் எதுகை",
                "option_c_en": "Oruu Ethugai (ஒரூஉ எதுகை)",
                "option_c_ta": "ஒரூஉ எதுகை",
                "option_d_en": "Merkadhuvai Ethugai (மேற்கதுவாய் எதுகை)",
                "option_d_ta": "மேற்கதுவாய் எதுகை",
                "correct_option": "D",
                "explanation_en": "The rhyme pattern covering 1st, 3rd, and 4th foot (1, 3, 4) is known as மேற்கதுவாய் எதுகை (Merkadhuvai Ethugai). (1, 2, 3 is கூழை; 1, 2, 4 is கீழ்க்கதுவாய்; 1, 4 is ஒரூஉ).",
                "explanation_ta": "அடியில் 1, 3, 4 சீர்களில் 2-ம் எழுத்து ஒன்றிவருவது மேற்கதுவாய் எதுகை எனப்படும். (1,2,3 - கூழை, 1,2,4 - கீழ்க்கதுவாய், 1,4 - ஒரூஉ, 1,2,3,4 - முற்று).",
                "difficulty": "medium",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Tamil Grammar", "தொடை நயம்", "எதுகை"]
            },
            {
                "subject_id": tamil_sub.id if tamil_sub else None,
                "chapter_id": ch_grammar.id if ch_grammar else None,
                "question_text_en": "Identify the grammatical classification (இலக்கணக் குறிப்பு) for 'செந்தமிழ்' (Senthamizh).",
                "question_text_ta": "'செந்தமிழ்' - இலக்கணக் குறிப்பு தருக.",
                "option_a_en": "Neuter singular finite verb suffix (ஒன்றன்பால் வினைமுற்று விகுதி)",
                "option_a_ta": "ஒன்றன் பால் வினைமுற்று விகுதி",
                "option_b_en": "Second case compound (இரண்டாம் வேற்றுமைத் தொகை)",
                "option_b_ta": "இரண்டாம் வேற்றுமைத் தொகை",
                "option_c_en": "Qualitative compound (பண்புத் தொகை)",
                "option_c_ta": "பண்புத் தொகை",
                "option_d_en": "Verbal compound (வினைத் தொகை)",
                "option_d_ta": "வினைத் தொகை",
                "correct_option": "C",
                "explanation_en": "செந்தமிழ் splits into செம்மை + தமிழ். Since it contains the quality/color marker 'மை' and the hidden meaning 'ஆகிய', it is a பண்புத் தொகை (Qualitative compound).",
                "explanation_ta": "செந்தமிழ் = செம்மை + தமிழ். 'மை' விகுதியும் 'ஆகிய' என்னும் பண்பு உருபும் மறைந்து வந்ததால் இது பண்புத்தொகை எனப்படும்.",
                "difficulty": "easy",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Tamil Grammar", "இலக்கணக் குறிப்பு", "பண்புத்தொகை"]
            },
            {
                "subject_id": tamil_sub.id if tamil_sub else None,
                "chapter_id": ch_lit.id if ch_lit else None,
                "question_text_en": "Which famous Tamil grammatical and poetic treatise was composed based on the Sanskrit work 'Kavya Darsana'?",
                "question_text_ta": "'காவ்ய தரிசனம்' எனும் வடமொழி நூலின் தழுவலாக அமைந்த தமிழ் இலக்கண நூல் எது?",
                "option_a_en": "Maranalankaram (மாறனலங்காரம்)",
                "option_a_ta": "மாறனலங்காரம்",
                "option_b_en": "Dandiyalankaram (தண்டியலங்காரம்)",
                "option_b_ta": "தண்டியலங்காரம்",
                "option_c_en": "Thivakara Nigandu (திவாகர நிகண்டு)",
                "option_c_ta": "திவாகர நிகண்டு",
                "option_d_en": "Pingala Nigandu (பிங்கல நிகண்டு)",
                "option_d_ta": "பிங்கல நிகண்டு",
                "correct_option": "B",
                "explanation_en": "Dandiyalankaram (தண்டியலங்காரம்) is a celebrated Tamil poetic rhetorical grammar composed by Dandi, adapted from the Sanskrit work 'Kavya Darsana'.",
                "explanation_ta": "வடமொழியில் தண்டியாசிரியர் இயற்றிய 'காவ்யாதர்சம்' (காவ்ய தரிசனம்) என்ற நூலைத் தழுவி தமிழில் எழுதப்பட்ட நூல் 'தண்டியலங்காரம்' ஆகும்.",
                "difficulty": "medium",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Tamil Literature", "நூல்கள்", "தண்டியலங்காரம்"]
            },
            {
                "subject_id": tamil_sub.id if tamil_sub else None,
                "chapter_id": ch_lit.id if ch_lit else None,
                "question_text_en": "According to Thirukkural couplet 'ஞாலம் கருதினும் கை கூடும்...', what two critical factors must one assess before aiming to conquer the world?",
                "question_text_ta": "'ஞாலம் கருதினும் கை கூடும்' - இத்திருக்குறளின்படி ஒருவர் உலகம் முழுவதையும் கைப்பற்றக் கருதினாலும் அவர் எந்த இரண்டை அறிந்து செயல்பட வேண்டும்?",
                "option_a_en": "Wealth and Bravery (செல்வமும், வீரமும்)",
                "option_a_ta": "செல்வமும், வீரமும்",
                "option_b_en": "Time and Place (காலமும், இடமும்)",
                "option_b_ta": "காலமும், இடமும்",
                "option_c_en": "Sibling cooperation (சகோதர - சகோதரி உதவி)",
                "option_c_ta": "சகோதர - சகோதரி உதவி",
                "option_d_en": "Parental support (தாய், தந்தை உதவி)",
                "option_d_ta": "தாய், தந்தை உதவி",
                "correct_option": "B",
                "explanation_en": "'ஞாலம் கருதினும் கைகூடும் காலம் கருதி இடத்தால் செயின்' (குறள் 484). Doing the action at the appropriate time and appropriate place enables even conquering the whole universe.",
                "explanation_ta": "'ஞாலம் கருதினும் கைகூடும் காலம் கருதி இடத்தால் செயின்' (குறள் 484 - காலமறிதல் அதிகாரம்). தகுந்த காலத்தையும் இடத்தையும் தேர்ந்து செயல்பட்டால் உலகையே ஆளலாம்.",
                "difficulty": "easy",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Thirukkural", "பகுதி ஆ", "காலமறிதல்"]
            },
            {
                "subject_id": tamil_sub.id if tamil_sub else None,
                "chapter_id": ch_scholars.id if ch_scholars else None,
                "question_text_en": "Who eulogized Thirukkural with the words: 'வள்ளுவன் செய்த திருக்குறளை நன்கு கற்றுணர்ந்தோர் உள்ளுவரோ மனுவாதி நூல்களை'?",
                "question_text_ta": "'வள்ளுவன் செய்த திருக்குறளை நன்கு கற்றுணர்ந்தோர் உள்ளுவரோ மனுவாதி நூல்களை' என்று திருக்குறளைப் புகழ்ந்துரைத்தவர் யார்?",
                "option_a_en": "Avvaiyar (ஔவையார்)",
                "option_a_ta": "ஔவையார்",
                "option_b_en": "Prof. P. Sundaram Pillai (பேரா. சுந்தரம் பிள்ளை)",
                "option_b_ta": "பேரா. சுந்தரம் பிள்ளை",
                "option_c_en": "Mahakavi Bharathiyar (பாரதியார்)",
                "option_c_ta": "பாரதியார்",
                "option_d_en": "Suddhananda Bharathi (சுத்தானந்த பாரதியார்)",
                "option_d_ta": "சுத்தானந்த பாரதியார்",
                "correct_option": "B",
                "explanation_en": "Prof. P. Sundaram Pillai (author of Manonmaniam) praised Thirukkural by noting that anyone who deeply learns Valluvar's Kural will never value Manusmriti and other ancient orthodox texts.",
                "explanation_ta": "மனோன்மணீயம் ஆசிரியர் பேராசிரியர் பெ. சுந்தரம்பிள்ளை திருக்குறளின் மேன்மையை மனுநூல்களோடு ஒப்பிட்டு இப்படியாகப் போற்றியுள்ளார்.",
                "difficulty": "medium",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Tamil Scholars", "சுந்தரம்பிள்ளை", "திருக்குறள் சிறப்பு"]
            },

            # ==========================================
            # 2024 TNPSC GROUP 4 (CCSE4GT/2024) - GENERAL STUDIES & APTITUDE
            # ==========================================
            {
                "subject_id": science_sub.id if science_sub else None,
                "chapter_id": None,
                "question_text_en": "The organic acids predominantly present in Grape and Tomato are respectively:",
                "question_text_ta": "திராட்சை மற்றும் தக்காளியில் உள்ள அமிலங்கள் முறையே _______, _______ ஆகும்.",
                "option_a_en": "Malic acid, Citric acid",
                "option_a_ta": "மாலிக் அமிலம், சிட்ரிக் அமிலம்",
                "option_b_en": "Acetic acid, Lactic acid",
                "option_b_ta": "அசிட்டிக் அமிலம், லாக்டிக் அமிலம்",
                "option_c_en": "Tartaric acid, Oxalic acid",
                "option_c_ta": "டார்டாரிக் அமிலம், ஆக்சாலிக் அமிலம்",
                "option_d_en": "Ascorbic acid, Tannic acid",
                "option_d_ta": "அஸ்கார்பிக் அமிலம், டானிக் அமிலம்",
                "correct_option": "C",
                "explanation_en": "Grapes contain Tartaric acid as their primary acid, while Tomatoes contain Oxalic acid (along with trace citric/malic acids).",
                "explanation_ta": "திராட்சையில் டார்டாரிக் அமிலமும் (Tartaric acid), தக்காளியில் ஆக்சாலிக் அமிலமும் (Oxalic acid) முதன்மையாகக் காணப்படுகின்றன.",
                "difficulty": "easy",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Science", "Acids and Bases", "வேதியியல்"]
            },
            {
                "subject_id": science_sub.id if science_sub else None,
                "chapter_id": None,
                "question_text_en": "Match the brain parts with their primary physiological functions:\n(a) Cerebral cortex - 1. Temperature control\n(b) Hypothalamus - 2. Sensory perception\n(c) Cerebellum - 3. Sleep-awake cycle\n(d) Pons - 4. Posture and balance",
                "question_text_ta": "மூளையின் பாகங்களையும் அவற்றின் பணிகளையும் பொருத்துக:\n(a) பெருமூளைப் புறணி - 1. உடல் வெப்பநிலைக் கட்டுப்பாடு\n(b) ஹைப்போதலாமஸ் - 2. உணர்வுகளைப் பெறுதல்\n(c) சிறுமூளை - 3. உறக்க-விழிப்பு சுழற்சி\n(d) பான்ஸ் - 4. உடல் சமநிலை",
                "option_a_en": "1, 3, 2, 4",
                "option_a_ta": "1, 3, 2, 4",
                "option_b_en": "2, 3, 4, 1",
                "option_b_ta": "2, 3, 4, 1",
                "option_c_en": "2, 1, 3, 4",
                "option_c_ta": "2, 1, 3, 4",
                "option_d_en": "2, 1, 4, 3",
                "option_d_ta": "2, 1, 4, 3",
                "correct_option": "D",
                "explanation_en": "Cerebral cortex: Sensory perception (2); Hypothalamus: Thermoregulation/Temperature control (1); Cerebellum: Posture and motor balance (4); Pons: Sleep-wake cycle and relay (3). Match code: 2, 1, 4, 3.",
                "explanation_ta": "பெருமூளை புறணி: உணர்வுகளை அறிதல் (2); ஹைப்போதலாமஸ்: உடல் வெப்பநிலை சீராக்கி (1); சிறுமூளை: உடலின் சமநிலை மற்றும் அசைவு (4); பான்ஸ்: தூக்க-விழிப்பு சுழற்சி ஒழுங்குமுறை (3). விடை: 2, 1, 4, 3.",
                "difficulty": "medium",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Biology", "Human Physiology", "விலங்கியல்"]
            },
            {
                "subject_id": history_sub.id if history_sub else None,
                "chapter_id": None,
                "question_text_en": "Which of the following animals was NOT known or domesticated by the Indus Valley (Harappan) Civilization?",
                "question_text_ta": "ஹரப்பா (சிந்துவெளி) நாகரிக மக்களால் அறியப்படாத விலங்கு எது?",
                "option_a_en": "Pig (பன்றி)",
                "option_a_ta": "பன்றி",
                "option_b_en": "Elephant (யானை)",
                "option_b_ta": "யானை",
                "option_c_en": "Horse (குதிரை)",
                "option_c_ta": "குதிரை",
                "option_d_en": "Buffalo (எருமை)",
                "option_d_ta": "எருமை",
                "correct_option": "C",
                "explanation_en": "The Harappan civilization knew bull, sheep, goat, buffalo, elephant and pig, but they were NOT familiar with horses (Horse was introduced primarily during the Vedic era).",
                "explanation_ta": "ஹரப்பா மக்களுக்கு குதிரை மற்றும் இரும்பின் பயன்பாடு பற்றி தெரியாது. அவர்கள் மாடுகள் (செபு), செம்மறியாடு, வெள்ளாடு, யானை, பன்றிகளை அறிந்திருந்தனர்.",
                "difficulty": "easy",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "History", "Indus Valley Civilization", "சிந்துவெளி நாகரிகம்"]
            },
            {
                "subject_id": admin_sub.id if admin_sub else None,
                "chapter_id": None,
                "question_text_en": "Which prominent Tamil woman social reformer was the cornerstone and inspiration behind Dr. Muthulakshmi Reddy's enactment of the Devadasi Abolition Act?",
                "question_text_ta": "தேவதாசி முறை ஒழிப்புச் சட்டம் கொண்டுவர டாக்டர் முத்துலட்சுமி ரெட்டிக்கு ஆணிவேராக இருந்த பெண் சீர்திருத்தவாதி யார்?",
                "option_a_en": "Moovalur Ramamirtham Ammaiyar",
                "option_a_ta": "மூவலூர் இராமாமிர்தம் அம்மையார்",
                "option_b_en": "Annie Besant Ammaiyar",
                "option_b_ta": "அன்னிபெசன்ட் அம்மையார்",
                "option_c_en": "Dr. Dharmambal Ammaiyar",
                "option_c_ta": "டாக்டர். தர்மாம்பாள் அம்மையார்",
                "option_d_en": "Nagammaiyar",
                "option_d_ta": "நாகம்மையார்",
                "correct_option": "A",
                "explanation_en": "Moovalur Ramamirtham Ammaiyar (1883–1962) fought tirelessly against the Devadasi system, authoring 'Dasigalin Mosavalai', which provided the ground moral and social support for Dr. Muthulakshmi Reddy's 1947 legislation.",
                "explanation_ta": "மூவலூர் ராமாமிர்தம் அம்மையார் தேவதாசி முறை ஒழிப்புப் போராட்டத்தில் முக்கியப் பங்கு வகித்து 'தாசிகளின் மோசவலை' நாவல் எழுதினார். இது டாக்டர் முத்துலட்சுமி ரெட்டியின் சட்டமுயற்சிக்கு உந்துசக்தியாக விளங்கியது.",
                "difficulty": "easy",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Unit 8", "Women Reformers", "தமிழக வரலாறு"]
            },
            {
                "subject_id": history_sub.id if history_sub else None,
                "chapter_id": None,
                "question_text_en": "Roman writer Pliny the Elder in his work 'Naturalis Historia' described which ancient Tamil port city as the 'First Emporium of India'?",
                "question_text_ta": "ரோமானிய எழுத்தாளர் மூத்த பிளினி தனது 'இயற்கை வரலாறு' (Natural History) நூலில் இந்தியாவின் முதல் பேரங்காடி (First Emporium of India) எனக் குறிப்பிட்ட தமிழக துறைமுகம் எது?",
                "option_a_en": "Kaveripumpattinam (Poompuhar)",
                "option_a_ta": "காவிரிப்பூம்பட்டினம்",
                "option_b_en": "Nagapattinam",
                "option_b_ta": "நாகப்பட்டினம்",
                "option_c_en": "Musiri (Muziris)",
                "option_c_ta": "முசிறி",
                "option_d_en": "Korkai",
                "option_d_ta": "கொற்கை",
                "correct_option": "C",
                "explanation_en": "Pliny the Elder in his 1st century AD encyclopedia 'Naturalis Historia' referred to the Chera port Musiri (Muziris) on the Periyar river as 'Primum Emporium Indiae' (First Emporium of India).",
                "explanation_ta": "சேர நாட்டின் தலைநகராகவும் புகழ்பெற்ற மிளகு ஏற்றுமதி துறைமுகமாகவும் திகழ்ந்த 'முசிறி' துறைமுகத்தை மூத்த பிளினி 'இந்தியாவின் முதல் பேரங்காடி' என்று குறிப்பிட்டுள்ளார்.",
                "difficulty": "medium",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Unit 8", "Sangam Age Ports", "சேரர்"]
            },
            {
                "subject_id": admin_sub.id if admin_sub else None,
                "chapter_id": None,
                "question_text_en": "In 1891, Pandit Iyothee Thass Pandithar founded the Dravida Mahajana Sabha and conducted its first historic conference at which place?",
                "question_text_ta": "1891-இல் அயோத்திதாசப் பண்டிதரால் நிறுவப்பட்ட 'திராவிட மகாஜன சபை'யின் முதல் மாநாடு எங்கு நடைபெற்றது?",
                "option_a_en": "Salem (சேலம்)",
                "option_a_ta": "சேலம்",
                "option_b_en": "Tiruchirappalli (திருச்சி)",
                "option_b_ta": "திருச்சி",
                "option_c_en": "Ooty / Nilgiris (நீலகிரி)",
                "option_c_ta": "நீலகிரி",
                "option_d_en": "Madurai (மதுரை)",
                "option_d_ta": "மதுரை",
                "correct_option": "C",
                "explanation_en": "Pandit Iyothee Thass formed the Dravida Mahajana Sabha in 1891 and convened its inaugural conference at Ooty (Nilgiris), passing crucial resolutions on civil rights, education, and temple entry.",
                "explanation_ta": "1891-ல் அயோத்திதாசர் திராவிட மகாஜன சபையைத் தொடங்கி, அதன் முதல் மாநாட்டை நீலகிரியில் கூட்டி ஒடுக்கப்பட்டோரின் கல்வி மற்றும் உரிமைகள் குறித்து தீர்மானங்களை நிறைவேற்றினார்.",
                "difficulty": "medium",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Unit 8 & 9", "Iyothee Thass", "சுயமரியாதை இயக்கம்"]
            },
            {
                "subject_id": polity_sub.id if polity_sub else None,
                "chapter_id": None,
                "question_text_en": "Consider the following statements regarding environmental governance in India:\n(i) Wildlife Protection Act was enacted in 1972.\n(ii) Project Tiger was launched in April 1974.\n(iii) Government of India has established 16 Biosphere Reserves.\nWhich of the above statements is/are correct?",
                "question_text_ta": "இந்தியாவின் சுற்றுச்சூழல் பாதுகாப்பு சார்ந்த வாக்கியங்களைக் கவனியுங்கள்:\n(i) இந்திய அரசு 1972-இல் வனவிலங்கு பாதுகாப்புச் சட்டத்தை இயற்றியது.\n(ii) புலிகள் பாதுகாப்புத் திட்டம் ஏப்ரல் 1974-இல் தொடங்கப்பட்டது.\n(iii) இந்திய அரசு 16 உயிர்க்கோளக் காப்பகங்களை ஏற்படுத்தியுள்ளது.\nஇவற்றுள் சரியானவை எவை?",
                "option_a_en": "(i) only",
                "option_a_ta": "(i) மட்டும்",
                "option_b_en": "(i) and (iii) only",
                "option_b_ta": "(i) மற்றும் (iii) மட்டும்",
                "option_c_en": "(i) and (ii) only",
                "option_c_ta": "(i) மற்றும் (ii) மட்டும்",
                "option_d_en": "(ii) and (iii) only",
                "option_d_ta": "(ii) மற்றும் (iii) மட்டும்",
                "correct_option": "A",
                "explanation_en": "Statement (i) is correct (Act passed in 1972). Statement (ii) is incorrect because Project Tiger was launched on 1st April 1973 (not 1974). Statement (iii) is incorrect because there are 18 Biosphere Reserves in India (not 16).",
                "explanation_ta": "கூற்று (i) மட்டுமே சரி. புலிகள் பாதுகாப்புத் திட்டம் 1973 ஏப்ரலில் தொடங்கப்பட்டது (1974 அல்ல). இந்தியாவில் 18 உயிர்க்கோளக் காப்பகங்கள் உள்ளன (16 அல்ல). எனவே (i) மட்டுமே சரியானது.",
                "difficulty": "hard",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Geography & Environment", "Act & Policies", "சுற்றுச்சூழல்"]
            },
            {
                "subject_id": aptitude_sub.id if aptitude_sub else None,
                "chapter_id": ch_simp.id if ch_simp else None,
                "question_text_en": "If A=1, B=2, C=3, ... Z=26, then the L.C.M. of H, C, F is NOT equal to which of the following options?",
                "question_text_ta": "A=1, B=2, C=3, .... Z=26 எனக் கொண்டால் H, C, F-ன் மீ.சி.ம எதற்குச் சமமில்லை?",
                "option_a_en": "X",
                "option_a_ta": "X",
                "option_b_en": "E + S",
                "option_b_ta": "E + S",
                "option_c_en": "A + C + H",
                "option_c_ta": "A + C + H",
                "option_d_en": "A × C × H",
                "option_d_ta": "A × C × H",
                "correct_option": "C",
                "explanation_en": "H=8, C=3, F=6. The LCM of 8, 3, 6 is 24.\n(A) X = 24.\n(B) E + S = 5 + 19 = 24.\n(C) A + C + H = 1 + 3 + 8 = 12 (Not equal to 24!).\n(D) A × C × H = 1 × 3 × 8 = 24.",
                "explanation_ta": "H=8, C=3, F=6. 8, 3, 6 ஆகிய எண்களின் மீ.சி.ம = 24.\n(A) X = 24\n(B) E + S = 5 + 19 = 24\n(C) A + C + H = 1 + 3 + 8 = 12 (இது 24-க்குச் சமமில்லை!)\n(D) A × C × H = 1 × 3 × 8 = 24. எனவே விடை C.",
                "difficulty": "medium",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Aptitude", "LCM and HCF", "மீ.சி.ம"]
            },
            {
                "subject_id": aptitude_sub.id if aptitude_sub else None,
                "chapter_id": ch_simp.id if ch_simp else None,
                "question_text_en": "Evaluate the value of the infinite radical expression: √(5 √(5 √(5 ... )))",
                "question_text_ta": "மதிப்பு காண்க: √(5 √(5 √(5 ... )))",
                "option_a_en": "5³",
                "option_a_ta": "5³",
                "option_b_en": "5⁰",
                "option_b_ta": "5⁰",
                "option_c_en": "5²",
                "option_c_ta": "5²",
                "option_d_en": "5¹",
                "option_d_ta": "5¹",
                "correct_option": "D",
                "explanation_en": "Let x = √(5√(5√(5...))). Squaring both sides: x² = 5x => x(x - 5) = 0 => x = 5 = 5¹.",
                "explanation_ta": "x = √(5√(5√(5...))) என்க. இருபுறமும் வர்க்கப்படுத்த: x² = 5x => x = 5 = 5¹.",
                "difficulty": "easy",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Aptitude", "Surds and Indices", "சுருக்குக"]
            },
            {
                "subject_id": aptitude_sub.id if aptitude_sub else None,
                "chapter_id": ch_simp.id if ch_simp else None,
                "question_text_en": "The H.C.F. of two numbers is 11 and their L.C.M. is 693. If one of the numbers is 77, find the other number.",
                "question_text_ta": "இரு எண்களின் மீ.பொ.வ 11 மற்றும் அவற்றின் மீ.சி.ம 693. ஓர் எண் 77 எனில் மற்றொரு எண் என்ன?",
                "option_a_en": "79",
                "option_a_ta": "79",
                "option_b_en": "88",
                "option_b_ta": "88",
                "option_c_en": "99",
                "option_c_ta": "99",
                "option_d_en": "77",
                "option_d_ta": "77",
                "correct_option": "C",
                "explanation_en": "Formula: Product of two numbers = HCF × LCM => 77 × B = 11 × 693 => B = (11 × 693) / 77 = 693 / 7 = 99.",
                "explanation_ta": "இரு எண்களின் பெருக்கற்பலன் = மீ.பொ.வ × மீ.சி.ம\n77 × மற்றொரு எண் = 11 × 693\nமற்றொரு எண் = (11 × 693) / 77 = 693 / 7 = 99.",
                "difficulty": "easy",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Aptitude", "LCM and HCF", "மீ.பொ.வ"]
            },
            {
                "subject_id": aptitude_sub.id if aptitude_sub else None,
                "chapter_id": ch_simp.id if ch_simp else None,
                "question_text_en": "A merchant has 120 litres and 180 litres of two kinds of oil. He wants to sell the oil by filling them in tins of equal volume without mixing. What is the greatest capacity of such a tin?",
                "question_text_ta": "ஒரு வியாபாரி 120 லி, 180 லி என இரண்டு வகையான எண்ணெய்களை வைத்துள்ளார். சம அளவுள்ள கலன்களில் கலக்காமல் நிரப்ப விரும்பினால், கலன் கொள்ளும் அதிகபட்சக் கொள்ளளவு என்ன?",
                "option_a_en": "10 litres",
                "option_a_ta": "10 லி",
                "option_b_en": "30 litres",
                "option_b_ta": "30 லி",
                "option_c_en": "60 litres",
                "option_c_ta": "60 லி",
                "option_d_en": "90 litres",
                "option_d_ta": "90 லி",
                "correct_option": "C",
                "explanation_en": "Greatest capacity corresponds to the Highest Common Factor (H.C.F.) of 120 and 180. HCF(120, 180) = 60 litres.",
                "explanation_ta": "அதிகபட்சக் கொள்ளளவு என்பது 120 மற்றும் 180 ஆகிய எண்களின் மீப்பெரு பொது வகுத்தி (H.C.F.) ஆகும். HCF(120, 180) = 60 லிட்டர்.",
                "difficulty": "easy",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Aptitude", "LCM and HCF", "மீ.பொ.வ"]
            },
            {
                "subject_id": aptitude_sub.id if aptitude_sub else None,
                "chapter_id": ch_simp.id if ch_simp else None,
                "question_text_en": "Kayal bought 5 dozen eggs. Out of that 45 eggs are good eggs. Express the percentage of rotten eggs.",
                "question_text_ta": "கயல் 5 டசன் முட்டைகளை வாங்கினார். அதில் 45 முட்டைகள் நல்ல முட்டைகள் எனில் கெட்டுப்போன முட்டைகளின் சதவீதத்தைக் காண்க.",
                "option_a_en": "45%",
                "option_a_ta": "45%",
                "option_b_en": "35%",
                "option_b_ta": "35%",
                "option_c_en": "25%",
                "option_c_ta": "25%",
                "option_d_en": "15%",
                "option_d_ta": "15%",
                "correct_option": "C",
                "explanation_en": "Total eggs = 5 dozen = 5 × 12 = 60 eggs. Good eggs = 45. Rotten eggs = 60 - 45 = 15. Percentage rotten = (15 / 60) × 100 = 25%.",
                "explanation_ta": "மொத்த முட்டைகள் = 5 டசன் = 5 × 12 = 60. நல்ல முட்டைகள் = 45. அழுகிய முட்டைகள் = 60 - 45 = 15. அழுகிய முட்டைகளின் சதவீதம் = (15 / 60) × 100 = 25%.",
                "difficulty": "easy",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Aptitude", "Percentage", "விழுக்காடு"]
            },
            {
                "subject_id": aptitude_sub.id if aptitude_sub else None,
                "chapter_id": None,
                "question_text_en": "If Sunday = 2, Tuesday = 3, Thursday = 2, what is the value of Monday?",
                "question_text_ta": "Sunday = 2, Tuesday = 3, Thursday = 2 எனில் Monday-ன் மதிப்பு என்ன?",
                "option_a_en": "1",
                "option_a_ta": "1",
                "option_b_en": "2",
                "option_b_ta": "2",
                "option_c_en": "3",
                "option_c_ta": "3",
                "option_d_en": "4",
                "option_d_ta": "4",
                "correct_option": "B",
                "explanation_en": "The logic counts the number of vowel letters in each word: Sunday has U, A (2); Tuesday has U, E, A (3); Thursday has U, A (2); Monday has O, A (2 vowels). Therefore Monday = 2.",
                "explanation_ta": "ஒவ்வொரு சொல்லிலும் உள்ள உயிரெழுத்துக்களின் (Vowels: a, e, i, o, u) எண்ணிக்கை அடிப்படையில் குறியீடு செய்யப்பட்டுள்ளது. S-U-N-D-A-Y = 2; T-U-E-S-D-A-Y = 3; T-H-U-R-S-D-A-Y = 2; M-O-N-D-A-Y = 2 (O மற்றும் A).",
                "difficulty": "medium",
                "exam_year": 2024,
                "exam_name": "TNPSC Group 4",
                "tags": ["2024", "Reasoning", "Coding Decoding", "நுண்ணறிவு"]
            },

            # ==========================================
            # 2019 TNPSC GROUP 4 (CCS4T/19)
            # ==========================================
            {
                "subject_id": science_sub.id if science_sub else None,
                "chapter_id": None,
                "question_text_en": "Match the planets with their corresponding number of natural satellites (as per 2019 data):\n(a) Mars - 1. 60 satellites\n(b) Jupiter - 2. 27 satellites\n(c) Saturn - 3. 63 satellites\n(d) Uranus - 4. 2 satellites",
                "question_text_ta": "கோள்களையும் அவற்றின் இயற்கைத் துணைக் கோள்களின் எண்ணிக்கையையும் பொருத்துக:\n(a) செவ்வாய் - 1. 60 துணைக் கோள்கள்\n(b) வியாழன் - 2. 27 துணைக் கோள்கள்\n(c) சனி - 3. 63 துணைக் கோள்கள்\n(d) யுரேனஸ் - 4. 2 துணைக் கோள்கள்",
                "option_a_en": "1, 2, 3, 4",
                "option_a_ta": "1, 2, 3, 4",
                "option_b_en": "4, 3, 1, 2",
                "option_b_ta": "4, 3, 1, 2",
                "option_c_en": "1, 4, 2, 3",
                "option_c_ta": "1, 4, 2, 3",
                "option_d_en": "4, 1, 3, 2",
                "option_d_ta": "4, 1, 3, 2",
                "correct_option": "B",
                "explanation_en": "Mars has 2 moons (Phobos, Deimos - 4); Jupiter was cataloged with 63 moons in Samacheer text (3); Saturn with 60 (1); Uranus with 27 (2). Match order: 4, 3, 1, 2.",
                "explanation_ta": "செவ்வாய்: 2 (போபோஸ், டீமோஸ்); வியாழன்: 63; சனி: 60; யுரேனஸ்: 27. சரியான பொருத்த வரிசை: 4, 3, 1, 2.",
                "difficulty": "medium",
                "exam_year": 2019,
                "exam_name": "TNPSC Group 4",
                "tags": ["2019", "Geography", "Solar System", "புவியியல்"]
            },
            {
                "subject_id": polity_sub.id if polity_sub else None,
                "chapter_id": ch_dpsp.id if ch_dpsp else None,
                "question_text_en": "Which constitutional amendment introduced the Fundamental Duty to protect and improve the natural environment and have compassion for living creatures under Article 51A(g)?",
                "question_text_ta": "எந்த அரசியலமைப்பு திருத்தச் சட்டம் சரத்து 51A(g)-ன் கீழ் காடுகள், ஏரிகள், ஆறுகள் உள்ளிட்ட இயற்கையான சுற்றுச்சூழலைப் பாதுகாப்பதற்கான அடிப்படைக் கடமையைச் சேர்த்தது?",
                "option_a_en": "42nd Amendment Act, 1976",
                "option_a_ta": "42-வது திருத்தச் சட்டம், 1976",
                "option_b_en": "44th Amendment Act, 1978",
                "option_b_ta": "44-வது திருத்தச் சட்டம், 1978",
                "option_c_en": "86th Amendment Act, 2002",
                "option_c_ta": "86-வது திருத்தச் சட்டம், 2002",
                "option_d_en": "73rd Amendment Act, 1992",
                "option_d_ta": "73-வது திருத்தச் சட்டம், 1992",
                "correct_option": "A",
                "explanation_en": "The 42nd Constitutional Amendment Act of 1976 incorporated Part IVA and Article 51A containing Fundamental Duties based on the Swaran Singh Committee recommendations.",
                "explanation_ta": "சுவரண் சிங் கமிட்டியின் பரிந்துரையின்படி 1976-ஆம் ஆண்டின் 42-வது அரசியலமைப்புத் திருத்தச் சட்டத்தின் மூலம் அடிப்படை கடமைகள் (பகுதி IV-A, சரத்து 51A) சேர்க்கப்பட்டது.",
                "difficulty": "easy",
                "exam_year": 2019,
                "exam_name": "TNPSC Group 4",
                "tags": ["2019", "Polity", "Fundamental Duties", "42nd Amendment"]
            },

            # ==========================================
            # 2018 TNPSC GROUP 4 (CCSFT 2018)
            # ==========================================
            {
                "subject_id": science_sub.id if science_sub else None,
                "chapter_id": None,
                "question_text_en": "Pick out the correct reason(s): 2T oil is mixed with petrol for two-stroke wheelers due to which of the following:\n(1) It lubricates the internal engine parts.\n(2) It removes heat inside the engine.\n(3) It allows for the deposition of carbon on the spark plug.",
                "question_text_ta": "இருசக்கர வாகனங்களில் பெட்ரோலுடன் 2T ஆயில் கலக்கப்படுவதற்கான சரியான காரணங்களைத் தெரிவு செய்க:\n(1) இயந்திர பாகங்களை உராய்விலிருந்து பாதுகாக்கும்.\n(2) இயந்திரக் பாகங்களுக்கிடையேயான வெப்பத்தை வெளியேற்றும்.\n(3) தீப்பொறிச் செருகில் (spark plug) கரியைப் படிய வைக்கும்.",
                "option_a_en": "(1), (2) and (3)",
                "option_a_ta": "(1), (2) மற்றும் (3)",
                "option_b_en": "(1) and (2) only",
                "option_b_ta": "(1) மற்றும் (2) மட்டும்",
                "option_c_en": "(2) and (3) only",
                "option_c_ta": "(2) மற்றும் (3) மட்டும்",
                "option_d_en": "(1) and (3) only",
                "option_d_ta": "(1) மற்றும் (3) மட்டும்",
                "correct_option": "B",
                "explanation_en": "2T lubricating oil reduces friction between pistons and cylinder walls (1) and helps dissipate combustion heat (2). Carbon deposition on spark plugs is an undesirable byproduct, not a purposeful reason.",
                "explanation_ta": "பெட்ரோலுடன் எண்ணெய் கலப்பது உராய்வைத் தடுத்து (1) மற்றும் வெப்பத்தைக் குறைக்கவே (2) பயன்படுகிறது. கரியைப் படியவைப்பது குறைபாடே அன்றி நோக்கமல்ல.",
                "difficulty": "easy",
                "exam_year": 2018,
                "exam_name": "TNPSC Group 4",
                "tags": ["2018", "Applied Science", "Physics", "இயற்பியல்"]
            },
            {
                "subject_id": polity_sub.id if polity_sub else None,
                "chapter_id": None,
                "question_text_en": "Arrange the following Panchayati Raj Committees in chronological order of their appointment:\n1. Ashok Mehta Committee\n2. Balwant Rai Mehta Committee\n3. L.M. Singhvi Committee\n4. G.V.K. Rao Committee",
                "question_text_ta": "பஞ்சாயத்து ராஜ் அமைப்புகளைப் பரிந்துரைத்த கீழ்க்காணும் குழுக்களைக் காலவரிசைப்படுத்துக:\n1. அசோக் மேத்தா குழு\n2. பல்வந்த் ராய் மேத்தா குழு\n3. எல்.எம். சிங்வி குழு\n4. ஜி.வி.கே. ராவ் குழு",
                "option_a_en": "2, 1, 4, 3",
                "option_a_ta": "2, 1, 4, 3",
                "option_b_en": "1, 2, 3, 4",
                "option_b_ta": "1, 2, 3, 4",
                "option_c_en": "2, 4, 1, 3",
                "option_c_ta": "2, 4, 1, 3",
                "option_d_en": "4, 2, 1, 3",
                "option_d_ta": "4, 2, 1, 3",
                "correct_option": "A",
                "explanation_en": "Chronology of Panchayati Raj committees: Balwant Rai Mehta (1957) -> Ashok Mehta (1977) -> GVK Rao (1985) -> LM Singhvi (1986). Correct sequence: 2, 1, 4, 3.",
                "explanation_ta": "1. பல்வந்த் ராய் மேத்தா குழு (1957)\n2. அசோக் மேத்தா குழு (1977)\n3. ஜி.வி.கே. ராவ் குழு (1985)\n4. எல்.எம். சிங்வி குழு (1986). வரிசை: 2, 1, 4, 3.",
                "difficulty": "medium",
                "exam_year": 2018,
                "exam_name": "TNPSC Group 4",
                "tags": ["2018", "Polity", "Panchayati Raj", "குழுக்கள்"]
            },

            # ==========================================
            # 2016 TNPSC GROUP 4 (GRFT3 2016)
            # ==========================================
            {
                "subject_id": science_sub.id if science_sub else None,
                "chapter_id": None,
                "question_text_en": "How many electrons constitute one coulomb of electric charge?",
                "question_text_ta": "ஒரு கூலூம் மின்னூட்டத்தில் உள்ள எலக்ட்ரான்களின் எண்ணிக்கை எத்தனை?",
                "option_a_en": "1.6 × 10⁻¹⁹ electrons",
                "option_a_ta": "1.6 × 10⁻¹⁹ எலக்ட்ரான்கள்",
                "option_b_en": "6.25 × 10¹⁸ electrons",
                "option_b_ta": "6.25 × 10¹⁸ எலக்ட்ரான்கள்",
                "option_c_en": "6.25 × 10⁻¹⁸ electrons",
                "option_c_ta": "6.25 × 10⁻¹⁸ எலக்ட்ரான்கள்",
                "option_d_en": "1.6 × 10¹⁹ electrons",
                "option_d_ta": "1.6 × 10¹⁹ எலக்ட்ரான்கள்",
                "correct_option": "B",
                "explanation_en": "Charge on one electron e = 1.6 × 10⁻¹⁹ C. Number of electrons n = Q / e = 1 / (1.6 × 10⁻¹⁹) = 6.25 × 10¹⁸ electrons.",
                "explanation_ta": "Q = n × e => n = Q / e = 1 / (1.6 × 10⁻¹⁹) = 6.25 × 10¹⁸ எலக்ட்ரான்கள்.",
                "difficulty": "easy",
                "exam_year": 2016,
                "exam_name": "TNPSC Group 4",
                "tags": ["2016", "Physics", "Electricity", "இயற்பியல்"]
            },
            {
                "subject_id": science_sub.id if science_sub else None,
                "chapter_id": None,
                "question_text_en": "What is the systematic chemical name of the insecticide DDT?",
                "question_text_ta": "பூச்சிக்கொல்லியான DDT-யின் வேதியியல் பெயர் என்ன?",
                "option_a_en": "Dichloro diphenyl trichloro ethane",
                "option_a_ta": "டைகுளோரோ டைபீனைல் டிரைகுளோரோ ஈத்தேன்",
                "option_b_en": "Dichloro diphenyl tribromo ethane",
                "option_b_ta": "டைகுளோரோ டைபீனைல் டிரைபுரோமோ ஈத்தேன்",
                "option_c_en": "Diphenyl dichloro trichloro ethane",
                "option_c_ta": "டைபீனைல் டைகுளோரோ டிரைகுளோரோ ஈத்தேன்",
                "option_d_en": "Diphenyl dibromo trichloro ethane",
                "option_d_ta": "டைபீனைல் டைபுரோமோ டிரைகுளோரோ ஈத்தேன்",
                "correct_option": "A",
                "explanation_en": "DDT stands for Dichloro Diphenyl Trichloroethane, a persistent organochlorine crystalline compound first synthesized in 1874.",
                "explanation_ta": "DDT-யின் முழு வேதியியல் பெயர் Dichloro Diphenyl Trichloro ethane (டைகுளோரோ டைபீனைல் டிரைகுளோரோ ஈத்தேன்) ஆகும்.",
                "difficulty": "easy",
                "exam_year": 2016,
                "exam_name": "TNPSC Group 4",
                "tags": ["2016", "Chemistry", "Chemical compounds", "வேதியியல்"]
            },
            {
                "subject_id": science_sub.id if science_sub else None,
                "chapter_id": None,
                "question_text_en": "The specialized parasitic root-like suckers found in plants like Cuscuta and Viscum are called:",
                "question_text_ta": "கஸ்குட்டா, விஸ்கம் போன்ற ஒட்டுண்ணித் தாவரங்களில் காணப்படும் சிறப்பான உறிஞ்சு வேர்கள் எவ்வாறு அழைக்கப்படுகின்றன?",
                "option_a_en": "Rhizoids (ரைசாய்டுகள்)",
                "option_a_ta": "ரைசாய்டுகள்",
                "option_b_en": "Haustoria (ஹாஸ்டோரியாக்கள்)",
                "option_b_ta": "ஹாஸ்டோரியாக்கள்",
                "option_c_en": "Hyphae (ஹைபாக்கள்)",
                "option_c_ta": "ஹைபாக்கள்",
                "option_d_en": "Stolons (ஸ்டோலன்கள்)",
                "option_d_ta": "ஸ்டோலன்கள்",
                "correct_option": "B",
                "explanation_en": "Haustoria are specialized penetrating adventitious root structures produced by parasitic plants like Cuscuta (Dodder) to draw water and nutrients from host tissues.",
                "explanation_ta": "ஒட்டுண்ணித் தாவரங்களான கஸ்குட்டா மற்றும் விஸ்கம் ஆகியவை ஓம்புயிர் தாவரத்திலிருந்து சத்துக்களை உறிஞ்சுவதற்கு ஹாஸ்டோரியாக்கள் (Haustoria) எனப்படும் உறிஞ்சு உறுப்புகளைப் பயன்படுத்துகின்றன.",
                "difficulty": "easy",
                "exam_year": 2016,
                "exam_name": "TNPSC Group 4",
                "tags": ["2016", "Botany", "Plant morphology", "தாவரவியல்"]
            },
            {
                "subject_id": aptitude_sub.id if aptitude_sub else None,
                "chapter_id": ch_timework.id if ch_timework else None,
                "question_text_en": "A can do a piece of work in 20 days and B can do it in 30 days. How many days will they take to complete the work working together?",
                "question_text_ta": "A ஒரு வேலையை 20 நாட்களிலும், B அதே வேலையை 30 நாட்களிலும் செய்து முடிப்பர். இருவரும் சேர்ந்து அவ்வேலையைச் செய்து முடிக்க எத்தனை நாட்கள் ஆகும்?",
                "option_a_en": "10 days",
                "option_a_ta": "10 நாட்கள்",
                "option_b_en": "12 days",
                "option_b_ta": "12 நாட்கள்",
                "option_c_en": "15 days",
                "option_c_ta": "15 நாட்கள்",
                "option_d_en": "25 days",
                "option_d_ta": "25 நாட்கள்",
                "correct_option": "B",
                "explanation_en": "Formula: (A × B) / (A + B) = (20 × 30) / (20 + 30) = 600 / 50 = 12 days.",
                "explanation_ta": "இருவரும் சேர்ந்து செய்யும் காலம் = (xy) / (x + y) = (20 × 30) / (20 + 30) = 600 / 50 = 12 நாட்கள்.",
                "difficulty": "easy",
                "exam_year": 2016,
                "exam_name": "TNPSC Group 4",
                "tags": ["2016", "Aptitude", "Time and Work", "காலம் மற்றும் வேலை"]
            },

            # ==========================================
            # 2011 TNPSC GROUP 4 (SAMU 2011 / DICT 2011)
            # ==========================================
            {
                "subject_id": polity_sub.id if polity_sub else None,
                "chapter_id": ch_preamble.id if ch_preamble else None,
                "question_text_en": "Which Article of the Indian Constitution empowers the President of India to promulgate Ordinances during the recess of Parliament?",
                "question_text_ta": "நாடாளுமன்றம் கூடாத காலத்தில் அவசரச் சட்டங்களை (Ordinance) பிறப்பிக்க இந்தியக் குடியரசுத் தலைவருக்கு அதிகாரம் அளிக்கும் சட்டப்பிரிவு எது?",
                "option_a_en": "Article 123",
                "option_a_ta": "சரத்து 123",
                "option_b_en": "Article 213",
                "option_b_ta": "சரத்து 213",
                "option_c_en": "Article 352",
                "option_c_ta": "சரத்து 352",
                "option_d_en": "Article 72",
                "option_d_ta": "சரத்து 72",
                "correct_option": "A",
                "explanation_en": "Article 123 gives the President the power to issue Ordinances when either House of Parliament is not in session. (Article 213 is the Governor's Ordinance making power).",
                "explanation_ta": "சரத்து 123 குடியரசுத் தலைவருக்கு அவசரச் சட்டம் பிறப்பிக்கும் அதிகாரத்தை வழங்குகிறது. (சரத்து 213 ஆளுநரின் அவசரச் சட்ட அதிகாரம்).",
                "difficulty": "easy",
                "exam_year": 2011,
                "exam_name": "TNPSC Group 4",
                "tags": ["2011", "Polity", "President", "குடியரசுத் தலைவர்"]
            },
            {
                "subject_id": tamil_sub.id if tamil_sub else None,
                "chapter_id": ch_lit.id if ch_lit else None,
                "question_text_en": "Which ancient Tamil literary work is hailed as 'தமிழரின் வாழ்வியல் கருவூலம்' (Living Treasury of the Tamils)?",
                "question_text_ta": "'தமிழரின் வாழ்வியல் கருவூலம்' என்று போற்றப்படும் சங்க இலக்கிய நூல் எது?",
                "option_a_en": "Akananuru (அகநானூறு)",
                "option_a_ta": "அகநானூறு",
                "option_b_en": "Purananuru (புறநானூறு)",
                "option_b_ta": "புறநானூறு",
                "option_c_en": "Nattrinai (நற்றிணை)",
                "option_c_ta": "நற்றிணை",
                "option_d_en": "Kurunthokai (குறுந்தொகை)",
                "option_d_ta": "குறுந்தொகை",
                "correct_option": "B",
                "explanation_en": "Purananuru (புறநானூறு) mirrors the bravery, governance, charity, social ethics, customs and everyday life of ancient Tamils, earning the title 'வாழ்வியல் கருவூலம்'.",
                "explanation_ta": "பழந்தமிழரின் வீரம், கொடை, ஆட்சிமுறை, நாகரிகம் மற்றும் பண்பாட்டு விழுமியங்களை அப்படியே படம்பிடித்துக் காட்டுவதால் புறநானூறு 'தமிழரின் வாழ்வியல் கருவூலம்' என அழைக்கப்படுகிறது.",
                "difficulty": "easy",
                "exam_year": 2011,
                "exam_name": "TNPSC Group 4",
                "tags": ["2011", "Tamil Literature", "புறநானூறு", "எட்டுத்தொகை"]
            }
        ]

        inserted_count = 0
        for item in pyq_list:
            # Check if already exists by question text
            exists = db.query(Question).filter(
                (Question.question_text_en == item["question_text_en"]) | 
                (Question.question_text_ta == item["question_text_ta"])
            ).first()

            if not exists:
                new_q = Question(
                    id=str(uuid.uuid4()),
                    subject_id=item["subject_id"],
                    chapter_id=item["chapter_id"],
                    question_text_en=item["question_text_en"],
                    question_text_ta=item["question_text_ta"],
                    option_a_en=item["option_a_en"],
                    option_a_ta=item["option_a_ta"],
                    option_b_en=item["option_b_en"],
                    option_b_ta=item["option_b_ta"],
                    option_c_en=item["option_c_en"],
                    option_c_ta=item["option_c_ta"],
                    option_d_en=item["option_d_en"],
                    option_d_ta=item["option_d_ta"],
                    option_e_en=item.get("option_e_en", "Answer not known"),
                    option_e_ta=item.get("option_e_ta", "விடை தெரியவில்லை"),
                    correct_option=item["correct_option"],
                    explanation_en=item["explanation_en"],
                    explanation_ta=item["explanation_ta"],
                    difficulty=item["difficulty"],
                    question_source="official_pyq",
                    verification_status="verified",
                    official_key_ref=f"TNPSC Official Answer Key {item.get('exam_year', 2024)}",
                    exam_year=item["exam_year"],
                    exam_name=item["exam_name"],
                    tags=item["tags"],
                    is_verified=True,
                    created_at=datetime.datetime.utcnow()
                )
                db.add(new_q)
                inserted_count += 1

        db.commit()
        print(f"Successfully ingested {inserted_count} official previous year questions into the database!")

        # Verify counts by year
        print("\n--- Current Question Distribution in Database ---")
        from sqlalchemy import func
        stats = db.query(Question.exam_year, func.count(Question.id)).group_by(Question.exam_year).order_by(Question.exam_year.desc()).all()
        for yr, cnt in stats:
            print(f"Year {yr or 'Mock/Practice'}: {cnt} questions")

        total_q = db.query(func.count(Question.id)).scalar()
        print(f"Total Questions in Platform DB: {total_q}")

    except Exception as e:
        db.rollback()
        print(f"Error ingesting PYQs: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    ingest_pyq_data()
