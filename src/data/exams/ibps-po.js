export default {
  slug: 'ibps-po',
  name: 'IBPS PO',
  conductingBody: {
    value: 'Institute of Banking Personnel Selection (IBPS)',
    source: 'https://www.ibps.in/',
    verifiedOn: null,
    status: 'unverified',
  },
  officialWebsite: {
    value: 'https://www.ibps.in/',
    source: 'https://www.ibps.in/',
    verifiedOn: null,
    status: 'unverified',
  },
  mode: {
    value: null,
    source: 'https://www.ibps.in/',
    verifiedOn: null,
    status: 'unverified',
  },
  frequency: {
    value: null,
    source: 'https://www.ibps.in/',
    verifiedOn: null,
    status: 'unverified',
  },
  examLevel: {
    value: 'National Public-Sector Banking Officer Recruitment',
    source: 'https://www.ibps.in/',
    verifiedOn: null,
    status: 'unverified',
  },
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Minimum and maximum age limits plus category/PwBD/Ex-Servicemen relaxations are specified in the annual CRP PO/MT notification. Confirm the exact cut-off date on ibps.in.',
      source: 'https://www.ibps.in/',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'Typically requires a Graduation degree in any discipline from a recognized university with valid mark sheets/degree proof on the notification cut-off date.',
      source: 'https://www.ibps.in/',
      verifiedOn: null,
      status: 'unverified',
    },
  },
  applicationSteps: [
    {
      title: 'Read the Annual CRP PO/MT Annexure',
      text: 'Open the latest IBPS CRP PO/MT notification on ibps.in and note all four upload items: photograph, signature, left thumb impression, and handwritten declaration.',
      tip: 'IBPS uses stricter separation between signature, thumb impression, and declaration dimensions than most portals.',
      usesTool: null,
    },
    {
      title: 'Resize Your Passport Photograph',
      text: 'Prepare a recent formal portrait on a light background and export it to the exact KB and pixel limits stated in the IBPS upload guidelines.',
      tip: 'Keep a few physical prints of the exact same photo for Prelims, Mains, and Interview verification.',
      usesTool: 'photo',
    },
    {
      title: 'Prepare Signature & Left Thumb Impression',
      text: 'Sign in black ink on white paper, and take a crisp blue/black ink left thumb impression without smudged ridges. Clean background shadows locally before exporting.',
      tip: 'Use the Thumb Impression Cleaner if the ink pad left uneven blotches around the edges.',
      usesTool: 'signature',
    },
    {
      title: 'Write & Scan the Handwritten Declaration',
      text: 'Copy the exact official declaration wording in your own handwriting in black ink on white paper, then resize it cleanly so every word remains readable.',
      tip: 'Never write the declaration in all-capital letters; IBPS notices explicitly warn against capital-letter declarations and signatures.',
      usesTool: 'signature',
    },
    {
      title: 'Verify Every Upload Slot Individually',
      text: 'Double-check that your thumb impression, signature, and declaration are uploaded into their respective boxes and not swapped.',
      tip: 'Swapping the signature and declaration files is a common avoidable error during fast form fills.',
      usesTool: null,
    },
  ],
  officialLinks: {
    notification: {
      label: 'IBPS CRP PO/MT Official Portal',
      url: 'https://www.ibps.in/index.php/common-recruitment-process-for-probationary-officers-management-trainees/',
      note: 'Official IBPS page for PO/MT notifications, upload guidelines, and scorecards.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'IBPS Online Application Portal',
      url: 'https://www.ibps.in/',
      note: 'Links to active IBPS registration windows and candidate login pages.',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: {
      label: 'IBPS Exam Structure (via Official Notification)',
      url: 'https://www.ibps.in/',
      note: 'Sectional timings, Prelims/Mains pattern, and descriptive test details are inside the CRP PDF.',
      verifiedOn: null,
      status: 'unverified',
    },
    previousPapers: {
      label: 'IBPS Official Information Handouts',
      url: 'https://www.ibps.in/',
      note: 'IBPS publishes sample Information Handouts prior to Prelims and Mains exams.',
      verifiedOn: null,
      status: 'unverified',
    },
  },
  importantDates: [],
  preparationTips: [
    'Master sectional speed for Prelims: practice 20-minute timed sets of Puzzles, Seating Arrangements, Data Interpretation, and Reading Comprehension to build accuracy under strict timers.',
    'Start Mains-level Data Interpretation, Critical Reasoning, and Banking/Financial Awareness alongside Prelims rather than waiting for Prelims results.',
    'Practice writing concise 150–250 word formal letters and essays for the Mains Descriptive Paper using a standard keyboard without relying on autocorrect.',
    'Review RBI circulars, monetary policy updates, and government financial inclusion schemes over the past 4–6 months for General Awareness and Interview rounds.',
  ],
  commonRejectionReasons: [
    {
      reason: 'Handwritten declaration or signature written in BLOCK CAPITAL LETTERS',
      fix: 'Write both in normal running handwriting in black ink on clean white paper as instructed in the IBPS notice.',
    },
    {
      reason: 'Smudged or overly faint left thumb impression',
      fix: 'Press lightly and evenly on a clean ink pad, stamp on crisp white paper, and use the local cleaner to preserve ridge detail.',
    },
    {
      reason: 'Declaration text truncated or unreadable at low KB size',
      fix: 'Write on landscape-oriented white paper in clear medium-sized handwriting and crop tightly around the paragraph.',
    },
    {
      reason: 'Uploading the wrong image into the signature vs. declaration slot',
      fix: 'Name each exported file clearly (photo, sign, thumb, declaration) and inspect the portal preview before locking.',
    },
  ],
  faqs: [
    {
      question: 'Does IBPS PO require four separate image uploads?',
      answer:
        'Typically IBPS CRP PO/MT applications ask for a photograph, signature, left thumb impression, and a handwritten declaration in your own handwriting. Check the current notification for exact wording and KB limits.',
    },
    {
      question: 'Can I write the IBPS handwritten declaration in blue ink?',
      answer:
        'IBPS notifications commonly specify black ink on white paper for both the signature and handwritten declaration. Using dark black ink avoids faint scans and contrast rejections.',
    },
    {
      question: 'How do I keep a wide handwritten declaration readable under strict KB limits?',
      answer:
        'Write neatly in 2–3 compact lines on unruled white paper, crop out blank margins, and use Formzilo’s Signature/Document cleaner to remove grey paper background before KB compression.',
    },
    {
      question: 'What if my left thumb is injured or unavailable?',
      answer:
        'Official IBPS notifications include specific fallback instructions (such as using the right thumb) when a candidate has an injury or missing digit. Consult the active notification PDF.',
    },
    {
      question: 'Does Formzilo upload my thumb impression or declaration?',
      answer:
        'No. Everything runs locally in your browser memory—no images or personal declarations ever leave your device.',
    },
  ],
  resourceIds: ['ibps-official-portal'],
};
