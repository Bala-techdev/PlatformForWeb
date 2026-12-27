export default {
  path: '/exam-checklist',
  intro:
    'Organize every photo, signature, thumb impression, handwritten declaration, and certificate required for Indian exams (TNPSC, UPSC, SSC, IBPS, SBI, GATE, NEET, Passport) with offline checkbox tracking, official portal links, and printable A4 PDF export.',
  steps: [
    'Select your target exam (such as TNPSC, UPSC, SSC, IBPS, or NEET) to load its structured document checklist.',
    'Check verification badges and click the official portal link to confirm any updated requirements in the active notification.',
    'Open the linked Formzilo resizer, cleaner, or PDF compressor for each item and tick off completed files locally.',
    'Download a printable A4 checklist PDF or open the clean print view for final verification before portal submission.',
  ],
  whyRejected: [
    {
      reason: 'Missing a secondary upload like a thumb impression or handwritten declaration until the final hour.',
      detail:
        'Reviewing the full exam checklist days before the deadline prevents last-minute rushes and hurried blurry scans.',
    },
    {
      reason: 'Preparing files from an outdated blog summary instead of the active notice.',
      detail:
        'Currently zero of the 231 tracked exam rules are marked officially verified, so every checklist links directly to the authority portal for confirmation before you prepare files.',
    },
    {
      reason: 'Mixing up filenames across multiple exam applications.',
      detail:
        'Track each completed document in your local checklist and label exports clearly by exam name.',
    },
  ],
  beforeUpload: [
    'Confirm every unverified item directly against the current official notification PDF (Formzilo currently tracks zero officially verified rules).',
    'Inspect every prepared JPG and PDF at 100% zoom before ticking it complete.',
    'Export your A4 checklist PDF if applying at a cyber café or on a shared computer.',
  ],
  mistakes: [
    {
      mistake: 'Treating a general checklist as a substitute for reading the active recruitment notice.',
      fix: 'Always click the linked official portal and verify current-cycle photo, signature, and certificate clauses.',
    },
    {
      mistake: 'Preparing the photo first and forgetting ID proof or caste certificate PDFs.',
      fix: 'Work top-to-bottom through the checklist—photo, signature, thumb/declaration, and PDFs—before logging into the portal.',
    },
    {
      mistake: 'Relying on browser storage on a public cyber-café PC.',
      fix: 'Download the A4 checklist PDF to your phone/USB and clear browser data when finished on shared devices.',
    },
  ],
  deviceTips: {
    phone: [
      'Tick off documents on your phone as you prepare them offline; your progress is saved locally in browser storage.',
      'Use the A4 PDF export to keep a portable reference of your readiness and official portal links.',
    ],
    laptop: [
      'Keep the checklist open in one tab while preparing photos in TNPSC/UPSC/SSC kits and compressing PDFs in another.',
      'Use Print View (Ctrl+P) for a clean, ad-free sheet without navigation bars.',
    ],
  },
  workedExample: {
    type: 'pdf',
    asset: '/samples/formzilo-compression-sample.pdf',
    alt: 'Synthetic Formzilo sample PDF illustrating printable A4 checklist export',
    caption:
      'Checklist ticks stay 100% in your browser’s localStorage, and the A4 checklist PDF is generated locally with zero server tracking.',
  },
  visualGuide: {
    type: 'exam-checklist-sample',
    title: 'Sample Candidate Workflow & A4 Checklist PDF Output',
    subtitle: 'Example TNPSC workflow: open checklist → resize photo → clean signature → join if needed → tick items → export PDF.',
    notes: [
      'Offline Persistence: Checkboxes save locally in your browser without creating an account.',
      'A4 PDF Export: Includes your checked items, file notes, and official portal URLs.',
    ],
  },
  featuredGuides: [
    {
      to: '/blog/exam-application-document-checklist',
      label: 'Exam Application Document Checklist Guide',
      description: 'Avoid last-hour portal errors across TNPSC, UPSC, SSC, and IBPS.',
    },
    {
      to: '/tnpsc-photo-resizer',
      label: 'TNPSC Photo & Signature Resizer',
      description: 'Prepare TNPSC OTR photo and signature files right after checking specs.',
    },
  ],
  faqs: [
    {
      question: 'How often are the exam specifications in the checklist updated?',
      answer:
        'Each item displays its verification status badge and official portal link. Unverified baseline items are clearly marked—always confirm exact specs in the current official notification before uploading.',
    },
    {
      question: 'Can I use this checklist for a state exam that is not listed?',
      answer:
        'Yes. Pick the closest exam structure as a starting checklist, verify your state notice’s exact rules, and use Custom KB Resizer (/custom-kb-resizer) and PDF Compressor (/pdf-compressor) to match them.',
    },
    {
      question: 'Does the exported A4 PDF include official source links?',
      answer:
        'Yes. The generated A4 checklist PDF lists your document items, completion status, and official portal references for easy verification.',
    },
    {
      question: 'Is my checklist progress uploaded to any server?',
      answer:
        'No. All ticks and notes are stored strictly inside your device’s localStorage.',
    },
    {
      question: 'Can I print the checklist cleanly without menus or ads?',
      answer:
        'Yes. Formzilo’s print stylesheet hides navigation, footers, and ads automatically, or you can download the clean A4 PDF directly.',
    },
  ],
};
