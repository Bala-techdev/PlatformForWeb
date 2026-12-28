export default {
  path: '/typing-test',
  intro:
    'Clerical, data-entry, stenographer, and assistant recruitment tests routinely require a minimum Net WPM (words per minute) or KDPH (key depressions per hour) with strict accuracy rules. Online Typing Speed Test gives you original English passages, 1, 3, 5, and 10-minute timers, optional Backspace lock, custom passage pasting, live Net/Gross WPM and Accuracy readouts, and a local session progress history—100% in your browser.',
  steps: [
    'Choose a duration (1, 3, 5, or 10 minutes) and optionally toggle Backspace On/Off to match your practice goal.',
    'Keep a built-in English passage or click Custom Passage to paste your own practice text.',
    'Click inside the typing box and begin typing—the countdown timer starts automatically on your first keystroke.',
    'Inspect your Gross WPM, Net WPM, Accuracy %, and KDPH when finished, and export a PNG/PDF result card if desired.',
  ],
  whyRejected: [
    {
      reason: 'Fast raw typing fails skill tests when uncorrected errors trigger heavy penalties.',
      detail:
        'Exam evaluators deduct errors from gross speed to compute Net WPM. Tracking Net WPM and Accuracy % together prevents false confidence.',
    },
    {
      reason: 'Practicing only 1-minute bursts leaves candidates fatigued in 10–15 minute exams.',
      detail:
        'Use the 10-minute timer mode once a day to build sustained finger stamina and steady rhythm.',
    },
    {
      reason: 'Relying on Backspace in tests where Backspace is restricted or slows rhythm.',
      detail:
        'Toggle Backspace OFF in the workspace controls to train accurate first-pass keystrokes.',
    },
  ],
  beforeUpload: [
    'Requirements can vary by recruitment. Check the current official exam notification or recruitment portal for the required speed, duration, and error rules before using this practice test.',
    'Disable browser auto-correct or grammar extensions during practice so your raw accuracy is measured honestly.',
    'Check that your physical keyboard layout matches the exam standard (US/India QWERTY).',
  ],
  mistakes: [
    {
      mistake: 'Looking down at the keyboard during timed passages.',
      fix: 'Keep eyes on the target passage line so you catch skipped words or punctuation immediately.',
    },
    {
      mistake: 'Practicing only short 1-minute sprints.',
      fix: 'Mix 1-minute speed warmups with 5-minute and 10-minute endurance runs.',
    },
  ],
  decisionTable: {
    title: 'Worked Examples: Gross WPM, Accuracy & Net WPM',
    subtitle: 'Illustrative practice calculations using standard 5-character-per-word math — not official exam cutoffs.',
    columns: ['Test Duration & Input', 'Errors', 'Computed Output'],
    rows: [
      ['10 min • 1,750 chars (350 words)', '2 wrong words', '35.0 Gross WPM • 99.4% Accuracy • ~34.8 Net WPM (~10,500 KDPH)'],
      ['5 min • 1,000 chars (200 words)', '15 wrong words', '40.0 Gross WPM • 92.5% Accuracy • ~37.0 Net WPM'],
      ['1 min • 180 chars (36 words)', '0 wrong words', '36.0 Gross WPM • 100% Accuracy • 36.0 Net WPM'],
    ],
  },
  faqs: [
    {
      question: 'How are Gross WPM, Net WPM, and KDPH calculated?',
      answer:
        'Gross WPM divides total typed characters by 5 and by elapsed minutes. Net WPM subtracts uncorrected error words per minute, and KDPH projects keystrokes to an hourly rate.',
    },
    {
      question: 'Can I paste my own exam passage?',
      answer:
        'Yes. Switch on Custom Passage to paste any practice paragraph or notification extract locally.',
    },
    {
      question: 'Can I turn off Backspace for strict exam practice?',
      answer:
        'Yes. Toggle Backspace OFF before starting the test to practice without corrections.',
    },
    {
      question: 'Are my typed keystrokes sent to a server?',
      answer:
        'No. Evaluation, charts, and local session history stay strictly inside your browser.',
    },
    {
      question: 'Do you also have Tamil and Hindi typing tests?',
      answer:
        'Yes. Use Tamil Typing Test or Hindi Typing Test for Unicode Tamil99/phonetic and Devanagari Inscript practice.',
    },
  ],
  featuredGuides: [
    {
      to: '/blog/how-to-improve-typing-speed-for-exams',
      label: 'How to Improve Typing Speed for Government Exams',
      description: 'Structured 15-minute daily drills to boost Net WPM and accuracy.',
    },
    {
      to: '/blog/exam-application-document-checklist',
      label: 'Exam Application Document Checklist',
      description: 'Keep your photo, signature, and skill-test documents organized.',
    },
  ],
};
