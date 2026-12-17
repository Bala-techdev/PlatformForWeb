export default {
  path: '/photo-signature-joiner',
  intro:
    'Combine your passport photograph and handwritten signature vertically (top-to-bottom) or horizontally (side-by-side) into a single JPG locally in your browser with custom spacing, clean margins, background colour, and exact KB output.',
  steps: [
    'Select your passport photograph and your cleaned signature image from your device.',
    'Choose Vertical (most common for state university and admit-card undertakings) or Horizontal layout.',
    'Adjust gap spacing, outer margins, background colour (#FFFFFF white), and target output dimensions or KB cap.',
    'Inspect the combined preview at 100% zoom and download the single joined .jpg file.',
  ],
  whyRejected: [
    {
      reason: 'Grey shadowed signature box looks dirty below a bright portrait.',
      detail:
        'Clean your signature in Signature Background Cleaner first so both photo and signature sit seamlessly on pure #FFFFFF white.',
    },
    {
      reason: 'Uploading a joined image to a portal that provides two separate upload boxes.',
      detail:
        'Only join photo + signature when the form provides a single combined upload slot. If it has separate boxes, upload them separately.',
    },
    {
      reason: 'Combined image exceeds the portal’s 50 KB or 100 KB limit.',
      detail:
        'Keep the output within the form’s confirmed KB range and check that signature strokes remain sharp.',
    },
  ],
  beforeUpload: [
    'Confirm in the form instructions whether Vertical or Horizontal orientation is requested.',
    'Verify that both the candidate’s face and every signature stroke are clearly visible.',
    'Check final pixel dimensions and KB size against the portal’s upload note.',
  ],
  mistakes: [
    {
      mistake: 'Setting zero gap between the portrait collar and signature ink.',
      fix: 'Leave a 12–24 px white gap so the signature never looks attached to your shirt.',
    },
    {
      mistake: 'Joining a raw, uncropped A4 sheet signature.',
      fix: 'Crop and whiten your signature first so it scales cleanly to match the photo width.',
    },
    {
      mistake: 'Assuming every exam wants a combined file.',
      fix: 'TNPSC, UPSC, SSC, and IBPS use separate photo and signature slots; reserve joining for forms that explicitly ask for a combined image.',
    },
  ],
  deviceTips: {
    phone: [
      'Clean your signature in Signature Background Cleaner on your phone first, then join it with your portrait in 10 seconds.',
      'Zoom into the joined preview to confirm signature strokes are not clipped at the edges.',
    ],
    laptop: [
      'Compare Vertical vs. Horizontal preview side-by-side before exporting.',
      'Use Custom KB Resizer afterward if a portal requires a very specific custom pixel box.',
    ],
  },
  workedExample: {
    asset: '/samples/formzilo-document-sample.svg',
    alt: 'Synthetic Formzilo sample illustrating local image joining',
    caption:
      'Formzilo composites your portrait and signature onto a clean HTML5 Canvas 100% locally with zero server uploads.',
  },
  visualGuide: {
    type: 'photo-signature-joiner',
    title: 'Visual Example: Separate Photo + Signature Joined Vertically',
    subtitle: 'Clean #FFFFFF canvas, balanced 12–24 px gap, and proportional outer margins.',
    notes: [
      'Recommended Gap: 12–24 px white gap separates portrait shoulders from signature strokes cleanly.',
      'Before Joining: Run grey phone signatures through Signature Background Cleaner first.',
    ],
  },
  decisionTable: {
    title: 'Which Forms Request Photo + Signature Together?',
    subtitle: 'Verify the exact upload label on your application portal before combining.',
    columns: ['Form / Portal Type', 'Typical Layout', 'Recommended Specs'],
    rows: [
      ['State University / Counselling Forms', 'Vertical (Photo top, Signature bottom)', '30–100 KB JPG on white background'],
      ['Admit Card / Self-Attested Undertakings', 'Vertical or Horizontal as shown in box', 'Match box aspect ratio; 16–24 px gap'],
      ['TNPSC / UPSC / SSC / IBPS Main OTR', 'Separate Uploads (Do NOT join)', 'Use each Exam Kit’s separate Photo & Signature slots'],
    ],
  },
  featuredGuides: [
    {
      to: '/signature-cleaner',
      label: 'Step 1: Clean Signature Background Before Joining',
      description: 'Remove grey phone shadows so your signature blends onto pure white.',
    },
    {
      to: '/blog/why-exam-photos-get-rejected',
      label: 'Why Exam Photos Get Rejected (Visual Checklist)',
      description: 'Check lighting, proportions, and KB bounds before submitting.',
    },
  ],
  faqs: [
    {
      question: 'What gap size looks natural between the photo and signature?',
      answer:
        'A 12 px to 24 px white gap (with 10–16 px outer margins) keeps the portrait and signature visually distinct without wasting canvas height.',
    },
    {
      question: 'Can I join a transparent PNG signature with my JPG portrait?',
      answer:
        'Yes. Formzilo composites transparent PNG signatures cleanly onto the solid white (or chosen) canvas background and exports a standard opaque .jpg.',
    },
    {
      question: 'Will a portal accept a joined image if the notification does not mention it?',
      answer:
        'No. Only join photo and signature when a form explicitly provides a single combined upload field or asks for a joined image. Otherwise upload them to their separate slots.',
    },
    {
      question: 'Are my photo and signature uploaded to a server?',
      answer:
        'No. Canvas compositing and JPEG export run 100% inside your browser.',
    },
    {
      question: 'How do I shrink the joined image under 50 KB?',
      answer:
        'Use the built-in quality/KB controls or pass the downloaded JPG into Custom KB Resizer to hit an exact min/max KB range.',
    },
  ],
};
