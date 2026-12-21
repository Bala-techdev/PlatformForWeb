export default {
  slug: 'pan-utiitsl',
  name: 'PAN UTIITSL',
  conductingBody: {
    value: 'UTIITSL (UTI Infrastructure Technology And Services Ltd.)',
    source: 'https://www.pan.utiitsl.com/PAN/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  officialWebsite: {
    value: 'https://www.pan.utiitsl.com/PAN/',
    source: 'https://www.pan.utiitsl.com/PAN/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  mode: {
    value: 'Online Portal Upload (Form 49A / CSF) or Authorized PAN Center',
    source: 'https://www.pan.utiitsl.com/PAN/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  frequency: {
    value: 'Year-round continuous PAN allotment and correction service',
    source: 'https://www.pan.utiitsl.com/PAN/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  examLevel: {
    value: 'National Permanent Account Number (Income Tax Dept. via UTIITSL)',
    source: 'https://www.pan.utiitsl.com/PAN/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  overview: [
    'UTIITSL (UTI Infrastructure Technology and Services Limited) is an authorized Income Tax PAN service provider alongside Protean/NSDL. Unlike Protean’s wider rectangular photo rules, UTIITSL’s online upload validator enforces a square 213 × 213 px portrait at 300 DPI (5–30 KB) and a crisp 600 DPI signature (400 × 200 px, 5–60 KB) for Form 49A and Change/Correction (CSF) requests.',
    'Formzilo prepares both UTIITSL image slots and compresses your supporting Aadhaar, Voter ID, or Date of Birth proof PDFs entirely inside your browser so sensitive identity documents never leave your device.',
  ],
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Available to Indian residents, minors (through parent/guardian representative assessee), and eligible entities; confirm minor/NRI requirements on the official UTIITSL portal.',
      source: 'https://www.pan.utiitsl.com/',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'No academic qualification required. Applicants must hold valid Proof of Identity (PoI), Proof of Address (PoA), and Proof of Date of Birth (PoDB) accepted by the Income Tax Department; confirm current document lists on pan.utiitsl.com.',
      source: 'https://www.pan.utiitsl.com/',
      verifiedOn: null,
      status: 'unverified',
      isBaselineFact: true,
    },
  },
  applicationSteps: [
    {
      title: 'Select Form 49A or Correction (CSF) on UTIITSL',
      text: 'Start your new PAN application or demographic update on pan.utiitsl.com and choose the document upload mode rather than physical courier if applying digitally.',
      tip: 'Keep your 10-digit PAN handy when filing a Change/Correction (CSF) request.',
      usesTool: null,
    },
    {
      title: 'Export Square 213 × 213 px Portrait at 300 DPI (5–30 KB)',
      text: 'Upload a recent front-facing color photograph against a plain light wall. Formzilo crops it to 213 × 213 px, sets 300 DPI metadata, and targets 5–30 KB JPG output.',
      tip: 'Leave slight headroom above your hair so the square crop does not clip your crown or chin.',
      usesTool: 'photo',
    },
    {
      title: 'Clean & Export 600 DPI Signature (400 × 200 px, 5–60 KB)',
      text: 'Sign on unruled white paper in dark black ink, remove paper shadows using the Signature Cleaner if photographed by phone, and export at 400 × 200 px within 5–60 KB.',
      tip: 'UTIITSL checks for high-contrast 600 DPI signature clarity so laser engraving on the card stays sharp.',
      usesTool: 'signature',
    },
    {
      title: 'Compress Supporting Identity & DOB Proof PDFs',
      text: 'Unlock password-protected e-Aadhaar PDFs locally first if needed, then compress your PoI/PoA/PoDB PDFs so every document stays sharp and within portal upload limits.',
      tip: 'Verify the Aadhaar QR code and 12-digit number remain readable at 100% zoom.',
      usesTool: 'pdf',
    },
  ],
  officialLinks: {
    notification: {
      label: 'UTIITSL Online PAN Services Portal',
      url: 'https://www.pan.utiitsl.com/PAN/',
      note: 'Official Form 49A, Correction (CSF), and e-PAN download portal.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'UTIITSL PAN Guidelines & Document Upload',
      url: 'https://www.pan.utiitsl.com/',
      note: 'Official UTIITSL portal instructions and status tracking.',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: null,
    previousPapers: null,
  },
  importantDates: [],
  preparationTips: [
    'UTIITSL uses a strict 30 KB ceiling for the 213 × 213 px photo — aim around 18–26 KB so compression artifacts do not blur facial features.',
    'Do not confuse UTIITSL (213 × 213 px @ 300 DPI) with Protean NSDL limits; always select the exact portal you filed your application on.',
    'Write your signature horizontally inside a clean 2:1 box in black gel or ballpoint pen on unlined A4 paper.',
    'Double-check spelling, parent name, and DOB against your Aadhaar before paying the UTIITSL processing fee.',
  ],
  commonRejectionReasons: [
    {
      reason: 'Photo exceeds 30 KB or is not 213 × 213 px square',
      fix: 'Use the UTIITSL Photo slot to output exact 213 × 213 px JPG bytes under 30 KB.',
    },
    {
      reason: 'Signature looks faint or has grey mobile-camera shadows',
      fix: 'Clean the paper background to pure white first and export at 400 × 200 px (5–60 KB, 600 DPI).',
    },
    {
      reason: 'DPI metadata left at default 72 or 96 DPI',
      fix: 'Formzilo patches the JFIF APP0 DPI header to 300 DPI (photo) and 600 DPI (signature) automatically.',
    },
    {
      reason: 'Password-locked e-Aadhaar PDF fails portal preview',
      fix: 'Run Unlock PDF locally before merging or compressing your PoI/PoA/PoDB documents.',
    },
  ],
  faqs: [
    {
      question: 'Why does UTIITSL ask for 300 DPI on a 213 × 213 px photo?',
      answer: 'At 300 pixels per inch, 213 px corresponds to roughly 1.8 cm / small thumbnail card print density, and UTIITSL’s upload validator checks both pixel dimensions and JFIF DPI headers. Formzilo patches both automatically.',
    },
    {
      question: 'Can I use the same photo file for both Protean NSDL and UTIITSL?',
      answer: 'No. UTIITSL specifically expects 213 × 213 px (5–30 KB, 300 DPI) and a 400 × 200 px (600 DPI) signature. Use this dedicated UTIITSL kit if your application is on pan.utiitsl.com.',
    },
    {
      question: 'Does Formzilo store my Aadhaar or PAN photo on a server?',
      answer: 'Never. All cropping, DPI header patching, signature cleaning, and PDF compression run 100% locally in your browser memory.',
    },
    {
      question: 'What ink color should I use for the UTIITSL PAN signature?',
      answer: 'Dark black ink on plain unruled white paper scans best at 600 DPI and prints cleanly on the physical PAN card.',
    },
    {
      question: 'How do I check the latest UTIITSL PAN fees and document rules?',
      answer: 'Always verify current fee amounts, accepted PoI/PoA/PoDB lists, and upload rules directly on the official portal (pan.utiitsl.com) before submitting.',
    },
  ],
  resourceIds: [],
  annualCycleSummary:
    'New PAN (Form 49A) and PAN correction portals on UTIITSL operate continuously throughout the year.',
};
