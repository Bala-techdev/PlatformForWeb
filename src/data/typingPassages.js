/**
 * Original typing passages (20 English, 10 Tamil, 10 Hindi) and optional user-configurable practice settings.
 * These are practice targets only, not officially required recruitment benchmarks — verify every active notice directly.
 */

export const TYPING_DATA_META = {
  source: 'Original passages authored for Formzilo; speed presets are optional user-configurable practice settings, not official exam benchmarks.',
  lastVerified: '2026-12-28',
};

export const EXAM_TYPING_PRESETS = [
  {
    id: 'ssc-chsl-cgl',
    name: 'SSC CGL / CHSL Style Practice Drill',
    durationMinutes: 15,
    targetWpm: 35,
    keyDepressionsPerHour: 10500,
    maxErrorPercent: 5,
    note: 'Optional practice setting only — not an official benchmark. Confirm exact speed, keystroke count, duration, and error rules in your active SSC notification.',
  },
  {
    id: 'state-psc-junior',
    name: 'State PSC / Junior Assistant Style Drill',
    durationMinutes: 10,
    targetWpm: 30,
    keyDepressionsPerHour: 9000,
    maxErrorPercent: 5,
    note: 'Optional practice setting only — not an official benchmark. Confirm exact regional or English typing rules in your active state PSC notice.',
  },
  {
    id: 'rrb-ntpc-typing',
    name: 'Railway / Clerk Skill Test Style Drill',
    durationMinutes: 10,
    targetWpm: 30,
    keyDepressionsPerHour: 9000,
    maxErrorPercent: 5,
    note: 'Optional practice setting only — not an official benchmark. Confirm backspace rules and mistake calculation in your active RRB notification.',
  },
  {
    id: 'tamil-typist-practice',
    name: 'Tamil Typist Style Drill (Unicode)',
    durationMinutes: 10,
    targetWpm: 25,
    keyDepressionsPerHour: 7500,
    maxErrorPercent: 5,
    note: 'Optional practice setting only — not an official benchmark. Confirm whether your active notice tests physical typewriter, Bamini, or Tamil99 Unicode.',
  },
];

export const ENGLISH_PASSAGES = [
  'Consistent daily typing practice builds muscle memory across every row of the keyboard so your eyes stay on the source paragraph instead of hunting for individual keys.',
  'Public examinations often evaluate net typing speed after deducting full and half mistakes, making steady accuracy far more valuable than frantic bursts followed by backspace corrections.',
  'Good posture keeps your wrists neutral above the desk edge while your fingers curve lightly over the home row keys ready for rapid reaches to numbers and punctuation.',
  'Before sitting for a skill test, read the official instruction screen carefully to see whether arrow keys, mouse clicks, or the backspace key remain enabled during the timer.',
  'Preparing documents in a clean browser workspace protects personal identity records because photographs, signatures, and certificates remain strictly on your local phone or laptop.',
  'Rural and urban students alike benefit from structured study timetables that balance fresh concept learning in the morning with timed revision and mock question review at night.',
  'Clear communication in formal applications relies on concise sentences, accurate dates, and verified supporting certificates arranged in the exact sequence requested by the board.',
  'When scanning printed mark sheets with a mobile camera, bright indirect daylight prevents harsh shadows and preserves small registration numbers under strict file size limits.',
  'Time management during competitive tests depends on skipping overly lengthy puzzles early and returning to them only after securing every straightforward question on the paper.',
  'Learning keyboard shortcuts such as copy, paste, undo, and select all saves several minutes during everyday office documentation and spreadsheet cleanup tasks.',
  'Reading unfamiliar passages aloud mentally helps maintain an even typing rhythm so difficult punctuation marks like semicolons, hyphens, and parentheses do not break your flow.',
  'Digital literacy empowers students to convert spreadsheets, verify attendance percentages, and format academic assignments independently without relying on expensive cyber cafes.',
  'Every successful candidate knows that calm preparation weeks ahead of the exam date beats last-minute panic when admit cards and travel plans need final confirmation.',
  'Clean tabular data starts with consistent date formats, trimmed extra spaces, and verified unique roll numbers before importing records into any spreadsheet workbook.',
  'Modern web applications can process PDF compression, QR code generation, and word formatting completely offline once essential browser resources are cached on the device.',
  'When practicing for government clerical tests, focus first on reaching ninety-eight percent accuracy at a comfortable pace before gradually pushing your words per minute higher.',
  'Short five-minute warm-up drills focusing on commonly mistyped letter pairs quickly eliminate recurring finger slips on high-pressure examination mornings.',
  'Organizing digital folders by year, exam name, and document type ensures you never accidentally upload an outdated photograph or an unsigned declaration slip.',
  'Self-discipline in daily revision turns intimidating syllabi into manageable weekly milestones with dedicated buffer days for solving previous question papers.',
  'Always double-check official recruitment portals directly for any updates to typing duration, language options, or minimum qualifying speed before your scheduled test date.',
];

export const TAMIL_PASSAGES = [
  'தினமும் சிறிது நேரம் தமிழ் தட்டச்சு பயிற்சி செய்தால் விரல்கள் விசைப்பலகையில் எளிதாக நகரும் வேகமும் துல்லியமும் அதிகரிக்கும்.',
  'அரசுத் தேர்வுகளில் தேர்ச்சி பெற பாடங்களைத் திட்டமிட்டுப் படிப்பதும் முந்தைய வினாத்தாள்களைத் தொடர்ந்து பயிற்சி செய்வதும் மிகவும் அவசியமாகும்.',
  'கல்வி ஆவணங்களைப் பதிவேற்றம் செய்யும் முன் சரியான அளவு மற்றும் தெளிவான எழுத்துகள் உள்ளனவா என்பதைச் சரிபார்த்துக் கொள்ள வேண்டும்.',
  'காலை நேரத்தில் புதிய பாடங்களைக் கற்றுக்கொள்வதும் மாலை நேரத்தில் அவற்றை மீள்பார்வை செய்வதும் நினைவாற்றலை வலுப்படுத்தும்.',
  'தொழில்நுட்ப வளர்ச்சியால் மாணவர்கள் தங்கள் திறன்பேசியிலேயே ஆவணங்களைத் திருத்தி சேமிக்கும் வசதியைப் பெற்றுள்ளனர்.',
  'நல்ல புத்தகங்களை வாசிப்பது சிந்தனைத் திறனை வளர்ப்பதோடு மட்டுமல்லாமல் பிழையின்றி எழுதும் ஆற்றலையும் தருகிறது.',
  'நேர மேலாண்மை என்பது தேர்வு அறையில் மட்டுமல்லாமல் தினசரி வாழ்க்கையிலும் வெற்றியைத் தரும் முக்கியக் கருவியாகும்.',
  'தமிழ் யுனிகோடு எழுத்துரு அனைத்துக் கணினிகளிலும் இணையதளங்களிலும் எவ்வித எழுத்துப் பிழையுமின்றிச் சரியாகத் தோன்றும்.',
  'பயிற்சியின் போது அவசரப்படாமல் பிழையின்றித் தட்டச்சு செய்வதில் கவனம் செலுத்தினால் வேகம் தானாகவே உயரும்.',
  'தேர்வு மையத்திற்குச் செல்லும் முன் அனுமதிச் சீட்டு மற்றும் அடையாள அட்டையை மறவாமல் எடுத்துச் செல்ல வேண்டும்.',
];

export const HINDI_PASSAGES = [
  'नियमित हिंदी टाइपिंग अभ्यास से उंगलियों की गति और सटीकता दोनों में तेजी से सुधार होता है।',
  'प्रतियोगी परीक्षाओं की तैयारी के लिए प्रतिदिन समय सारणी बनाकर अध्ययन करना अत्यंत लाभकारी होता है।',
  'आवेदन पत्र भरते समय सभी प्रमाणपत्रों का आकार और स्पष्टता आधिकारिक निर्देशों के अनुसार जांच लें।',
  'सुबह के शांत वातावरण में नए विषयों को पढ़ना और शाम को उनका दोहराव करना याददाश्त को मजबूत बनाता है।',
  'सफलता पाने के लिए कठिन परिश्रम के साथ धैर्य और सही मार्गदर्शन का होना भी बहुत जरूरी है।',
  'टाइपिंग परीक्षा में गति बढ़ाने से पहले शुद्धता पर ध्यान देना चाहिए ताकि अनावश्यक त्रुटियां न हों।',
  'डिजिटल उपकरणों की मदद से छात्र अब अपने मोबाइल और कंप्यूटर पर आसानी से दस्तावेज तैयार कर सकते हैं।',
  'पुस्तकालय में बैठकर शांत मन से पढ़ाई करने से एकाग्रता बढ़ती है और विषय जल्दी समझ में आते हैं।',
  'परीक्षा के दिन समय से पहले केंद्र पर पहुंचना और आवश्यक पहचान पत्र साथ रखना बहुत आवश्यक है।',
  'दैनिक छोटे लक्ष्य बनाकर उन्हें पूरा करने से बड़े पाठ्यक्रम को भी आसानी से समाप्त किया जा सकता है।',
];
