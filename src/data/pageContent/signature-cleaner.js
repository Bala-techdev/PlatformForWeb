export default {
  path: '/signature-cleaner',
  intro:
    'Turn uneven grey phone photos of handwritten signatures into crisp pure-white (#FFFFFF) JPGs or transparent PNGs locally in your browser without uploading files. Adjust threshold sensitivity carefully so delicate cursive loops stay dark while paper shadows disappear.',
  steps: [
    'Sign on plain unruled white paper with dark black or blue ink and load the photo into Signature Background Cleaner.',
    'Crop tightly around your signature strokes using the crop box while leaving a clean white margin on all four sides.',
    'Adjust the background threshold slider and choose Pure White (#FFFFFF) JPG for exam portals or Transparent PNG for PDFs.',
    'Inspect the preview at 100% zoom to confirm zero broken ink strokes, then download directly to your device.',
  ],
  whyRejected: [
    {
      reason: 'Grey or yellowish paper shadow remains behind the signature.',
      detail:
        'Indoor ceiling lights cast a dark shadow from your phone. Increase the threshold slightly or retake the photo near a window in diffuse daylight.',
    },
    {
      reason: 'Aggressive threshold erases thin upward cursive strokes.',
      detail:
        'Pushing the threshold too high turns faint ballpoint ink white. Back the slider down until every loop and dot looks solid.',
    },
    {
      reason: 'Uploading a transparent PNG where an exam portal demands opaque JPG.',
      detail:
        'Some government portals turn transparent PNGs solid black when converting them server-side. Export Pure White JPG for exam uploads.',
    },
  ],
  beforeUpload: [
    'Confirm whether your target portal requires White JPG or Transparent PNG.',
    'Verify ink strokes are continuous with zero grey smudges or background notebook lines.',
    'Check final pixel dimensions and KB size if your form enforces a 10–20 KB cap.',
  ],
  mistakes: [
    {
      mistake: 'Signing on ruled notebook paper and expecting threshold alone to erase blue lines.',
      fix: 'Thresholding preserves dark lines along with ink. Always sign on unruled white A4 paper.',
    },
    {
      mistake: 'Exporting a transparent PNG for TNPSC, SSC, UPSC, or IBPS signature upload boxes.',
      fix: 'Choose Pure White (#FFFFFF) JPG for exam portals; reserve Transparent PNG for Sign PDF overlays.',
    },
    {
      mistake: 'Using a tiny low-res screenshot of a signature.',
      fix: 'Capture a fresh, well-lit rear-camera photo so edges stay smooth after resizing.',
    },
  ],
  deviceTips: {
    phone: [
      'Hold your phone at a slight angle near a sunny window so your hand does not cast a shadow over the signature.',
      'Zoom into the cleaned preview on your screen to make sure thin pen tails did not break apart.',
    ],
    laptop: [
      'Use fine threshold increments on a larger monitor to balance pure white paper against crisp dark ink.',
      'Follow up with Custom KB Resizer if your exam portal requires exact pixel width/height and 10–20 KB size.',
    ],
  },
  workedExample: {
    asset: '/samples/formzilo-document-sample.svg',
    alt: 'Synthetic Formzilo sample illustrating clean local image processing',
    caption:
      'All background whitening, cropping, and PNG/JPG exports run 100% locally in your browser without sending your signature to any server.',
  },
  visualGuide: {
    type: 'signature-cleaner-before-after',
    title: 'Before & After: Shadow Removal & Stroke Preservation',
    subtitle: 'See how local thresholding converts grey phone shadows into pure #FFFFFF white while keeping cursive ink sharp.',
    notes: [
      'Daylight Tip: Stand beside a bright window with flash OFF so paper tone stays uniform.',
      'Ink Tip: Use a dark black or blue gel/rollerball pen—dry ballpoint pens break up easily.',
    ],
  },
  decisionTable: {
    title: 'Which Output Format for Which Portal?',
    subtitle: 'Choose Pure White JPG vs. Transparent PNG based on where you will use the signature.',
    columns: ['Use Case / Portal', 'Recommended Format', 'Why'],
    rows: [
      ['TNPSC, SSC, UPSC, IBPS, NTA Exam Portals', 'Pure White (#FFFFFF) JPG', 'Portals expect opaque JPGs; transparent PNGs often render with a black box.'],
      ['Signing PDFs / Contracts (Sign PDF Tool)', 'Transparent PNG', 'Lets your handwritten signature sit cleanly over PDF lines and stamps.'],
      ['Joining Photo + Signature in One Image', 'Pure White (#FFFFFF) JPG', 'Blends seamlessly into a clean white canvas strip below your photo.'],
      ['Strict 10 KB vs. 20 KB Exam Limits', '10 KB or 20 KB JPG Preset', 'Use 10 KB for tight single-slot caps (e.g., 140×60 px) and 20 KB when more cursive detail is needed.'],
    ],
  },
  deepDiveSections: [
    {
      title: 'How to Take a Perfect Signature Photo on Your Phone',
      intro:
        'A clean source capture cuts cleanup time in half and prevents jagged edges when resizing to 10–20 KB:',
      bullets: [
        'Use unruled white A4 printer paper and sign with a dark black or blue pen in your natural running hand.',
        'Place the paper on a flat desk beside a window in indirect daylight; turn flash OFF to avoid glossy hot spots.',
        'Hold your phone parallel above the sheet (~25–30 cm away), tap the screen to lock focus on the ink, and shoot.',
      ],
    },
  ],
  featuredGuides: [
    {
      to: '/blog/scan-signature-on-phone',
      label: 'How to Scan a Signature on Your Phone Without Shadows',
      description: 'Step-by-step lighting, pen choice, and cropping workflow.',
    },
    {
      to: '/blog/ssc-signature-size-rules',
      label: 'Exam Signature Size & Rejection Rules Guide',
      description: 'Avoid miniature, blurred, or capital-letter signature rejections.',
    },
  ],
  faqs: [
    {
      question: 'Will this work on a signature photographed on lined paper?',
      answer:
        'Because ruled notebook lines are dark, thresholding cannot cleanly separate them from pen ink. For exam uploads, always re-sign on plain unruled white paper.',
    },
    {
      question: 'Can I clean a signature from a screenshot?',
      answer:
        'Yes, though screenshots often have lower resolution and JPEG artifacts. For best clarity on strict 10–20 KB portals, start from a fresh camera photo.',
    },
    {
      question: 'Does Signature Background Cleaner preserve blue ink?',
      answer:
        'Yes. You can preserve original dark blue or black ink tones, or convert to crisp high-contrast black ink when required by an exam portal.',
    },
    {
      question: 'Should I download White JPG or Transparent PNG for government exams?',
      answer:
        'Choose Pure White (#FFFFFF) JPG for almost all Indian exam portals (TNPSC, SSC, UPSC, IBPS, NTA). Use Transparent PNG when overlaying your signature onto a PDF.',
    },
    {
      question: 'Why is my signature still grey after cleaning?',
      answer:
        'Dim indoor lighting or deep camera shadows leave darker grey pixels close to ink tone. Increase the Cleaning Strength / Threshold slightly while keeping Ink Preservation at 65% or higher, or retake the photo beside a bright window.',
    },
    {
      question: 'Does this work on a signature photo taken with flash?',
      answer:
        'Camera flash creates uneven bright spots and harsh edges on paper. If flash washed out parts of your signature, retake the photo in diffuse daylight with flash OFF.',
    },
    {
      question: 'Is my handwritten signature uploaded to a server?',
      answer:
        'No. All pixel thresholding, cropping, and image exports happen 100% locally inside your browser.',
    },
  ],
};
