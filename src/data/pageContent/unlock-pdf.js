export default {
  path: '/unlock-pdf',
  intro:
    'Save an unrestricted copy of a password-protected PDF that you own (such as your e-Aadhaar, e-PAN, or bank statement) locally in your browser using your known password. Formzilo never cracks unknown passwords and never uploads your private files.',
  steps: [
    'Select your password-protected PDF file from your device (for example, e-Aadhaar or e-PAN).',
    'Enter the known open password (or leave blank if the file only has owner print/copy restrictions).',
    'Decrypt and rebuild a clean unlocked PDF locally inside your browser.',
    'Inspect every page in a PDF viewer and proceed to Compress or Watermark PDF if needed.',
  ],
  whyRejected: [
    {
      reason: 'Uploading a still-locked e-Aadhaar or e-PAN PDF to an exam or KYC portal.',
      detail:
        'Automated verification portals cannot open password-protected PDFs and immediately reject them. Unlock your owned PDF first.',
    },
    {
      reason: 'Entering the wrong case or format for UIDAI e-Aadhaar or bank passwords.',
      detail:
        'UIDAI e-Aadhaar uses the first 4 letters of your name in CAPITALS followed by your 4-digit birth year (YYYY). Double-check exact capitalization.',
    },
    {
      reason: 'Expecting a forgotten password to be bypassed or cracked.',
      detail:
        'Formzilo strictly requires the legitimate open password for user-encrypted PDFs and does not bypass security on files you do not own.',
    },
  ],
  beforeUpload: [
    'Confirm you are unlocking a document you own with your authorized password.',
    'Verify the unlocked PDF opens cleanly without prompting for a password.',
    'Store the unlocked file securely—it no longer has password protection.',
  ],
  mistakes: [
    {
      mistake: 'Uploading sensitive bank statements or e-Aadhaar PDFs to unknown cloud unlockers.',
      fix: 'Keep financial and identity documents 100% local in your browser with Formzilo.',
    },
    {
      mistake: 'Forgetting to compress or watermark the unlocked PDF before portal upload.',
      fix: 'After unlocking, shrink oversized files under 200 KB with Compress Aadhaar/PAN PDF.',
    },
    {
      mistake: 'Typing lowercase letters for an uppercase e-Aadhaar password.',
      fix: 'Check the exact password rule printed in your UIDAI or bank email before unlocking.',
    },
  ],
  deviceTips: {
    phone: [
      'Use Unlock PDF on your phone right after downloading e-Aadhaar or e-PAN so you can upload it directly to portals without switching devices.',
      'Close other heavy tabs when unlocking multi-page bank statements.',
    ],
    laptop: [
      'For user-password PDFs, Formzilo renders pages cleanly at high DPI locally—check fine print at 100% zoom before saving.',
      'For owner-restriction-only PDFs, vector text remains directly selectable.',
    ],
  },
  workedExample: {
    type: 'pdf',
    asset: '/samples/formzilo-compression-sample.pdf',
    alt: 'Synthetic Formzilo sample PDF illustrating local PDF processing',
    caption:
      'Decryption runs 100% locally in your browser using your known password—your PDF and password never leave your device.',
  },
  visualGuide: {
    type: 'unlock-pdf-workflow',
    title: 'How Local PDF Unlocking Works (Zero Uploads)',
    subtitle: 'Unlock your own e-Aadhaar, e-PAN, or bank statement locally, then compress or watermark it.',
    notes: [
      'Owner-Restriction PDFs: Removes print/edit locks while preserving vector text.',
      'User-Password PDFs: Requires your known password and rebuilds clean printable pages locally.',
    ],
  },
  deepDiveSections: [
    {
      title: 'When You Need to Unlock a PDF (Common Indian Document Examples)',
      intro:
        'Indian government portals and banks routinely issue password-protected PDFs that exam and KYC uploaders reject unless unlocked first:',
      bullets: [
        'UIDAI e-Aadhaar PDF: Protected by an 8-character password (first 4 letters of name in CAPITALS + birth year YYYY).',
        'Protean / UTIITSL e-PAN PDF: Protected by your date of birth in DDMMYYYY format.',
        'Bank Statements & Caste/Income Certificates: Often protected by customer ID or DOB—unlock locally before merging or compressing.',
      ],
    },
  ],
  featuredGuides: [
    {
      to: '/compress-aadhaar-pdf',
      label: 'Next Step: Compress Aadhaar PDF Under 200 KB',
      description: 'Shrink your unlocked e-Aadhaar while keeping the QR code sharp.',
    },
    {
      to: '/compress-pan-card-pdf',
      label: 'Next Step: Compress PAN Card PDF Under 200 KB',
      description: 'Prepare unlocked e-PAN PDFs for bank KYC and exam portals.',
    },
  ],
  faqs: [
    {
      question: 'Is it legal to unlock my own PDF?',
      answer:
        'Yes. Removing password protection from your own e-Aadhaar, e-PAN, or bank statement using your legitimate password so you can upload it to an authorized portal is completely normal.',
    },
    {
      question: 'Does unlocking reduce PDF quality?',
      answer:
        'For owner-restriction PDFs, quality is unchanged. For user-open-password PDFs, pages are rendered at high resolution locally—always inspect fine text and QR codes before uploading.',
    },
    {
      question: 'Can I unlock an e-Aadhaar or e-PAN PDF here?',
      answer:
        'Yes. Enter your known UIDAI (NAMEYYYY) or e-PAN (DDMMYYYY) password to save an unlocked copy locally in your browser.',
    },
    {
      question: 'What if I do not know the password?',
      answer:
        'Formzilo does not crack or recover unknown passwords. You must enter the valid password provided by the document issuer.',
    },
    {
      question: 'Are my PDF and password sent to any server?',
      answer:
        'No. Decryption happens 100% inside your browser memory.',
    },
  ],
};
