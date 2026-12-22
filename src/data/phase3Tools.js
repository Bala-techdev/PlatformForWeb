export const PHASE3_TOOLS = [
  {
    id: 'photo-checker',
    path: '/photo-checker',
    kind: 'photo-checker',
    name: 'Smart Exam Photo Checker',
    h1: 'Smart Exam Photo Checker Online',
    seoTitle: 'Smart Exam Photo Checker Free | Formzilo',
    seoDescription:
      'Check exam photo KB, pixels, blur, lighting, background uniformity, and face framing locally in your browser before applying.',
    subtitle:
      'Analyze blur, brightness, background uniformity, pixel dimensions, and KB size against Indian exam presets with zero server uploads.',
    badge: 'Photo Quality Check',
    relatedPaths: ['/exam-photo-checker', '/tnpsc-photo-resizer', '/upsc-photo-resizer', '/photo-background'],
    keywords: ['photo checker', 'exam photo validator', 'blur check'],
  },
  {
    id: 'exam-photo-checker',
    path: '/exam-photo-checker',
    kind: 'photo-checker',
    name: 'Government Exam Photo Validator Guide',
    h1: 'Check If Your Exam Photo Will Be Accepted',
    seoTitle: 'Exam Photo Acceptance Checker | Formzilo',
    seoDescription:
      'Test your passport photo against TNPSC, UPSC, SSC, IBPS, and NEET quality checks (blur, lighting, size, framing) 100% locally.',
    subtitle:
      'Verify sharpness, light background, centered framing, and target KB range locally before uploading to government recruitment portals.',
    badge: 'Acceptance Guide',
    relatedPaths: ['/photo-checker', '/ssc-photo-signature', '/ibps-po-clerk-kit', '/custom-kb-resizer'],
    keywords: ['exam photo acceptance checker', 'passport photo quality test'],
  },
  {
    id: 'sign-pdf',
    path: '/sign-pdf',
    kind: 'sign-pdf',
    name: 'Sign PDF Online (Local)',
    h1: 'Sign PDF Online Without Uploading',
    seoTitle: 'Sign PDF Free & Private Online | Formzilo',
    seoDescription:
      'Draw, type, or upload your signature, place and resize it on any PDF page, add date stamps, and download locally in your browser.',
    subtitle:
      'Draw, type, or upload a signature, place it accurately on any PDF page, add a date stamp, and download privately.',
    badge: 'PDF Signature',
    relatedPaths: ['/signature-cleaner', '/pdf-merger', '/pdf-compressor'],
    keywords: ['sign pdf online', 'digital signature pdf local'],
  },
  {
    id: 'document-scanner',
    path: '/document-scanner',
    kind: 'document-scanner',
    name: 'Browser Document Scanner',
    h1: 'Free Mobile Document Scanner to PDF',
    seoTitle: 'Document Scanner to PDF Free | Formzilo',
    seoDescription:
      'Scan paper certificates and notes with your phone camera or gallery, apply shadow removal and clean filters, and export multi-page PDFs locally.',
    subtitle:
      'Turn phone photos of marksheets and certificates into clean, enhanced multi-page PDFs without watermarks or cloud uploads.',
    badge: 'Scanner to PDF',
    relatedPaths: ['/image-to-pdf', '/pdf-tools', '/pdf-compressor?target=200', '/image-to-text'],
    keywords: ['document scanner', 'mobile pdf scanner no watermark'],
  },
  {
    id: 'image-to-text',
    path: '/image-to-text',
    kind: 'ocr',
    defaultLang: 'eng',
    name: 'Image & Scanned PDF to Text (OCR)',
    h1: 'Image & Scanned PDF to Text OCR',
    seoTitle: 'Image to Text OCR Free Offline | Formzilo',
    seoDescription:
      'Extract editable English, Tamil, or Hindi text from photos and scanned PDFs locally with Tesseract.js cached for offline use.',
    subtitle:
      'Extract text from screenshots, book pages, and scanned PDFs locally in your browser; export as .txt or .docx.',
    badge: 'OCR Engine',
    relatedPaths: ['/tamil-ocr', '/hindi-ocr', '/pdf-to-word', '/word-counter'],
    keywords: ['image to text ocr', 'scanned pdf to text'],
  },
  {
    id: 'tamil-ocr',
    path: '/tamil-ocr',
    kind: 'ocr',
    defaultLang: 'tam',
    name: 'Tamil OCR (Image to Tamil Text)',
    h1: 'Tamil Image & PDF to Unicode Text OCR',
    seoTitle: 'Tamil OCR Image to Text Free | Formzilo',
    seoDescription:
      'Extract editable Tamil Unicode text from scanned Tamil books, circulars, and photos locally in your browser. Export .txt or .docx.',
    subtitle:
      'Pre-loaded with Tamil (tam) OCR language pack cached locally on your device for private Tamil text extraction.',
    badge: 'Tamil OCR',
    relatedPaths: ['/image-to-text', '/hindi-ocr', '/tamil-font-converter', '/tamil-typing-test'],
    keywords: ['tamil ocr', 'tamil image to text', 'tamil pdf to word'],
  },
  {
    id: 'hindi-ocr',
    path: '/hindi-ocr',
    kind: 'ocr',
    defaultLang: 'hin',
    name: 'Hindi OCR (Image to Hindi Text)',
    h1: 'Hindi Image & PDF to Unicode Text OCR',
    seoTitle: 'Hindi OCR Online Free – Image to Hindi Text, No Upload',
    seoDescription:
      'Convert scanned Hindi (Devanagari) images and PDFs to editable Unicode text free in your browser. Zero uploads, offline-ready.',
    subtitle:
      'Extract editable Hindi Unicode text from scanned JPG, PNG, and PDF pages directly in your browser. Zero server uploads—the Devanagari OCR pack caches locally after first load.',
    badge: 'Hindi OCR',
    relatedPaths: ['/image-to-text', '/tamil-ocr', '/hindi-typing-test', '/word-counter'],
    keywords: ['hindi ocr', 'hindi image to text', 'devanagari ocr'],
  },
];

export function findPhase3ToolByPath(pathname) {
  const clean = (pathname || '/').replace(/^\/(ta|hi)(?=\/|$)/, '') || '/';
  return PHASE3_TOOLS.find((t) => t.path === clean) || null;
}
