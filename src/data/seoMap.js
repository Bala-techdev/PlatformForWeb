const TOOL_CONTENT_FIELDS = [
  'definition-first introduction',
  'tool-specific instructions',
  'requirements table or official-notification caveat',
  'rejection reasons',
  'before-upload checklist',
  'mistakes and fixes',
  'phone and laptop tips',
  'worked example',
  'visible FAQs',
  'privacy explanation',
  'contextual internal links',
];

export const SEO_PAGE_MAP = [
  {
    path: '/',
    primaryKeyword: 'browser-based exam photo and PDF tools',
    secondaryKeywords: [
      'private photo resizer online',
      'local PDF tools',
      'Indian exam document tools',
    ],
    title: 'Formzilo — Indian Exam Photo, Signature & PDF Tools',
    description:
      'Process Indian exam photos, signatures, thumb impressions, and PDFs 100% locally in your browser with zero server uploads and mobile-first precision tools.',
    h1: 'Prepare Exam Photos, Signatures & PDFs — Privately in Your Browser',
    uniqueContentFields: ['tool directory', 'privacy explanation', 'popular tools', 'FAQ'],
  },
  {
    path: '/exam-kits',
    primaryKeyword: 'exam photo and signature preparation tools',
    secondaryKeywords: [
      'exam photo resizer',
      'signature image preparation',
      'official notification rule tracking',
    ],
    title: 'Exam Kits — Indian Exam & Visa Presets | Formzilo',
    description:
      'Photo, signature, and thumb impression presets for Indian exam, ID, and visa portals with official source tracking. Processed 100% in-browser.',
    h1: 'Exam & Visa Kits',
    uniqueContentFields: ['exam and visa categories', 'verification caveat', 'related tools'],
  },
  {
    path: '/ssc-photo-signature',
    primaryKeyword: 'SSC CGL photo and signature resizer',
    secondaryKeywords: [
      'SSC CGL photo resizer online',
      'SSC signature image preparation',
      'SSC application photo format',
      'SSC photo upload help',
    ],
    title: 'SSC CGL Photo & Signature Resizer | Formzilo',
    description:
      'Prepare SSC CGL photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'SSC CGL Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/ibps-po-clerk-kit',
    primaryKeyword: 'IBPS PO and Clerk photo signature resizer',
    secondaryKeywords: [
      'IBPS PO photo preparation',
      'IBPS Clerk signature image',
      'IBPS application photo upload help',
      'IBPS document preparation',
    ],
    title: 'IBPS PO Photo & Signature Resizer | Formzilo',
    description:
      'Prepare IBPS PO photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'IBPS PO Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/tnpsc-photo-resizer',
    primaryKeyword: 'TNPSC photo and signature resizer',
    secondaryKeywords: [
      'TNPSC application photo preparation',
      'TNPSC signature image preparation',
      'TNPSC OTR photo upload help',
      'TNPSC document preparation',
    ],
    title: 'TNPSC Photo & Signature Resizer | Formzilo',
    description:
      'Prepare TNPSC photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'TNPSC Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/pdf-compressor',
    primaryKeyword: 'compress PDF to a chosen file size online',
    secondaryKeywords: [
      'compress PDF under 50 KB',
      'compress PDF under 100 KB',
      'compress PDF under 200 KB',
      'compress PDF locally in browser',
    ],
    title: 'PDF Compressor to Target KB (Offline) | Formzilo',
    description:
      'Compress PDF files in your browser using Light lossless or Strong target-KB mode (50 KB, 100 KB, 200 KB). Zero uploads, page preview, and batch ZIP.',
    h1: 'Compress PDF Online Without Losing Quality',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/compress-aadhaar-pdf',
    primaryKeyword: 'compress Aadhaar PDF safely in browser',
    secondaryKeywords: [
      'reduce Aadhaar PDF file size',
      'compress e-Aadhaar PDF locally',
      'Aadhaar PDF upload preparation',
      'unlock and compress an owned PDF',
    ],
    title: 'Compress Aadhaar PDF Safely | Formzilo',
    description:
      'Shrink your e-Aadhaar or scanned Aadhaar PDF under 200 KB inside your browser. Zero server upload, optional unlock note, verify portal rules.',
    h1: 'Compress Aadhaar PDF Under 200 KB Safely',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
];

export const SEO_PAGE_MAP_BY_PATH = Object.fromEntries(
  SEO_PAGE_MAP.map((page) => [page.path, page])
);
