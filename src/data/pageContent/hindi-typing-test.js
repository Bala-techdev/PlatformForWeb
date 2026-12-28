export default {
  path: '/hindi-typing-test',
  intro:
    'Government clerical skill tests, court typing exams, and data-entry assessments test Hindi typing speed in Devanagari Unicode using Inscript or Mangal-style layouts. Hindi Unicode Typing Speed Test provides original Devanagari practice passages, grapheme-aware WPM and accuracy scoring via Intl.Segmenter (so matras and half-letters are counted fairly), toggleable Inscript keyboard hints, and a local session history chart—running 100% in your browser.',
  steps: [
    'Select a test duration (1, 3, 5, or 10 minutes) or paste your own custom Hindi Unicode passage.',
    'Keep "Show Inscript Keyboard Hint" toggled ON if you are learning key positions, or OFF for exam simulation.',
    'Start typing Devanagari text in the input box—the countdown starts automatically on your first keystroke.',
    'Review Net WPM, Gross WPM, Accuracy %, and KDPH when time ends, and export a PNG/PDF practice card if needed.',
  ],
  whyRejected: [
    {
      reason: 'Typing tools count matras and virama (halant) strokes inconsistently.',
      detail:
        'Naive character counters split conjuncts incorrectly. Formzilo uses Intl.Segmenter grapheme segmentation alongside standard 5-character-per-word WPM calculation.',
    },
    {
      reason: 'Practicing with Backspace enabled when the target skill test disables corrections.',
      detail:
        'Toggle Backspace OFF in the workspace settings to practice under strict error-penalty conditions.',
    },
    {
      reason: 'Confusing Unicode Inscript/Mangal typing with legacy Kruti Dev 010.',
      detail:
        'This tool practices standard Devanagari Unicode (Mangal/Inscript). Always check whether your exam notification specifies Mangal Unicode or Kruti Dev.',
    },
  ],
  beforeUpload: [
    'Confirm your operating system Hindi Inscript keyboard is active before starting the timer.',
    'Requirements can vary by recruitment. Check the current official exam notification or recruitment portal for the required speed, duration, and backspace rules before using this practice test.',
    'Keep practice history locally in your browser—Formzilo never uploads your keystrokes.',
  ],
  mistakes: [
    {
      mistake: 'Rushing at 35+ WPM with 85% accuracy instead of steady 30 WPM at 97% accuracy.',
      fix: 'Heavy error penalties reduce Net WPM sharply in government skill tests; focus on clean accuracy first.',
    },
    {
      mistake: 'Forgetting to test with a 10-minute stamina passage.',
      fix: 'Switch from 1-minute sprints to the 10-minute duration once your finger placement is steady.',
    },
  ],
  decisionTable: {
    title: 'Worked Examples: Gross WPM vs. Net WPM in Hindi Practice',
    subtitle: 'Illustrative practice calculations from the browser typing evaluator — not official exam cutoffs.',
    columns: ['Session Scenario', 'Characters & Errors', 'Computed Result'],
    rows: [
      ['10-min Steady Practice', '1,550 chars, 6 wrong words', '31 Gross WPM, 96%+ accuracy -> ~30.4 Net WPM'],
      ['5-min Fast Sprint (High Errors)', '950 chars, 25 wrong words', '38 Gross WPM, 87% accuracy -> ~33.0 Net WPM'],
      ['1-min Beginner Warmup', '120 chars, 2 wrong words', '24 Gross WPM, ~92% accuracy'],
    ],
  },
  faqs: [
    {
      question: 'Which Hindi keyboard layout does this typing test support?',
      answer:
        'It evaluates standard Devanagari Unicode input (such as Windows/Linux Hindi Inscript or Mangal Unicode) and includes an optional Inscript key-hint overlay.',
    },
    {
      question: 'Does it support Kruti Dev 010 legacy typing?',
      answer:
        'No—this workspace uses standard Devanagari Unicode. Check your exam notice to confirm whether Mangal Unicode or Kruti Dev is required.',
    },
    {
      question: 'How is Net WPM calculated for Hindi Devanagari?',
      answer:
        'Standard 5-keystroke words minus uncorrected error penalties divided by elapsed minutes, with grapheme-aware comparison via Intl.Segmenter.',
    },
    {
      question: 'Can I disable Backspace to simulate strict exam rules?',
      answer:
        'Yes. Toggle the Backspace option off before starting your timed drill.',
    },
    {
      question: 'Where is my typing speed history saved?',
      answer:
        'Your past session WPM and accuracy scores are saved only in your browser’s localStorage—zero keystrokes are sent to any server.',
    },
  ],
  featuredGuides: [
    {
      to: '/blog/how-to-improve-typing-speed-for-exams',
      label: 'How to Improve Typing Speed for Government Exams',
      description: 'Daily accuracy drills, posture tips, and Net WPM targets.',
    },
    {
      to: '/blog/extract-tamil-hindi-text-ocr',
      label: 'Extract Tamil & Hindi Text with OCR',
      description: 'Convert printed Hindi pages into custom typing practice passages.',
    },
  ],
};
