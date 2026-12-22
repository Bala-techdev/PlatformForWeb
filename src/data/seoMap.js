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
    primaryKeyword: 'free offline PDF, image, resume, and document tools',
    secondaryKeywords: [
      'compress PDF to 100 KB online',
      'free ATS resume maker offline',
      'private browser photo resizer and OCR',
      'Indian exam photo and signature tools',
    ],
    title: 'Formzilo — Free PDF, Image, Resume & Exam Tools (Offline)',
    description:
      'Free 100% browser-local PDF compressor (50/100/200 KB), ATS resume maker, OCR, Word/Excel converters, image resizer, and exam photo tools. Zero uploads.',
    h1: 'Free PDF, Image, Resume & Document Tools — 100% Private in Your Browser',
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
    title: 'SBI & IBPS Photo Signature Resizer Online | Formzilo',
    description:
      'Prepare IBPS PO, Clerk, and SBI exam photos, signatures, and thumb impressions locally in your browser with zero uploads. Confirm specs in official notice.',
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
    title: 'TNPSC Photo & Signature Resizer – Exact KB | Formzilo',
    description:
      'Resize TNPSC OTR photos and signatures to exact KB, pixels, and optional name-date strip locally in your browser. Verify specs in the active notice.',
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
    title: 'Compress PDF to 50 KB, 100 KB, 200 KB | Formzilo',
    description:
      'Compress PDF files in your browser using Light lossless or Strong target-KB mode (50 KB, 100 KB, 200 KB). Zero uploads, page preview, and batch ZIP.',
    h1: 'Compress PDF to 50 KB, 100 KB, 200 KB or Custom KB',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/compress-pdf-to-50kb',
    primaryKeyword: 'compress PDF to 50 KB online free',
    secondaryKeywords: [
      'reduce PDF under 50 KB',
      '50 KB PDF compressor no upload',
      '1-page PDF 50 KB offline',
    ],
    title: 'Compress PDF to 50KB Online Free – No Upload | Formzilo',
    description:
      'Shrink 1-page PDFs, declarations, and ID scans to 50 KB or less locally in your browser. Zero uploads, instant page preview, and honest quality checks.',
    h1: 'Compress PDF to 50 KB Online Free',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/compress-pdf-to-100kb',
    primaryKeyword: 'compress PDF to 100 KB online free',
    secondaryKeywords: [
      '100 KB PDF converter',
      'PDF size reducer 100 KB no upload',
      'compress certificate PDF 100 KB',
    ],
    title: 'Compress PDF to 100KB Online Free – No Upload | Formzilo',
    description:
      'Compress PDF documents to 100 KB locally in your browser with zero uploads. Sharp text, QR code legibility checks, and page rotate/delete.',
    h1: 'Compress PDF to 100 KB Online Free',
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
  {
    path: '/upsc-photo-resizer',
    primaryKeyword: 'UPSC OTR photo and signature resizer',
    secondaryKeywords: [
      'UPSC CSE photo resizer',
      'UPSC signature preparation',
      'UPSC OTR photo name and date',
    ],
    title: 'UPSC Photo & Signature Resizer | Formzilo',
    description:
      'Prepare UPSC photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'UPSC Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/neet-jee-photo',
    primaryKeyword: 'NEET UG and JEE Main photo resizer',
    secondaryKeywords: [
      'NTA NEET passport and postcard photo',
      'JEE Main signature resizer',
      'NTA white background photo preparation',
    ],
    title: 'NEET UG Photo & Signature Resizer | Formzilo',
    description:
      'Prepare NEET UG photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'NEET UG Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/photo-name-date-strip',
    primaryKeyword: 'passport photo with name and date',
    secondaryKeywords: [
      'add name and date to passport photo',
      'exam photo name date stamper',
      'DD-MM-YYYY photo strip online',
    ],
    title: 'Photo with Name & Date Strip | Formzilo',
    description:
      'Add uppercase candidate name and DD-MM-YYYY date on a white strip below passport photos locally in your browser with exact KB verification.',
    h1: 'Photo with Name & Date Strip Stamper',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/custom-kb-resizer',
    primaryKeyword: 'resize photo to exact KB and pixels',
    secondaryKeywords: [
      'resize photo to 20 KB 50 KB 100 KB 200 KB',
      'resize photo in cm and pixels',
      'check image size in KB',
    ],
    title: 'Custom KB Resizer & JPG Converter | Formzilo',
    description:
      'Resize and compress Indian exam photos, signatures, and thumb impressions to exact KB limits locally in your browser with zero server uploads.',
    h1: 'Custom KB Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/image-to-pdf',
    primaryKeyword: 'convert JPG to PDF under target KB',
    secondaryKeywords: [
      'image to PDF under 100 KB 200 KB',
      'combine JPG scans to PDF locally',
      'exam certificate image to PDF',
    ],
    title: 'Image to PDF & Compressor | Formzilo',
    description:
      'Convert Indian exam certificate images into clean A4 PDF documents and compress PDF file sizes locally in your browser with zero server uploads.',
    h1: 'Image to PDF',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/signature-cleaner',
    primaryKeyword: 'signature background cleaner online',
    secondaryKeywords: [
      'make signature background white',
      'transparent signature png maker',
      'remove shadow from signature photo',
    ],
    title: 'Signature Background Cleaner | Formzilo',
    description:
      'Clean scanned handwritten signature backgrounds to pure white or transparent PNG while keeping thin dark ink strokes crisp locally in-browser.',
    h1: 'Signature Background Cleaner',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/resume-maker',
    primaryKeyword: 'free ATS resume maker online',
    secondaryKeywords: [
      'fresher resume builder PDF DOCX',
      'Indian government bio-data resume',
      'ATS keyword analyzer resume',
    ],
    title: 'Free ATS Resume Maker for Freshers | Formzilo',
    description:
      'Build clean, single-column ATS-friendly resumes and cover letters locally in your browser with 5 templates, PDF and DOCX export, and auto-save.',
    h1: 'Free ATS Resume Maker & CV Builder',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/word-to-pdf',
    primaryKeyword: 'convert Word DOCX to PDF offline',
    secondaryKeywords: ['word to pdf no upload', 'docx to selectable pdf', 'assignment docx to pdf'],
    title: 'Word to PDF Converter (No Upload) | Formzilo',
    description:
      'Convert .docx Word files to selectable-text PDF locally in your browser. Choose A4 or Letter size, margins, orientation, and safe font fallback.',
    h1: 'Convert Word (DOCX) to PDF in Browser',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/pdf-to-word',
    primaryKeyword: 'PDF to Word converter with OCR',
    secondaryKeywords: ['pdf to docx offline', 'tamil hindi pdf ocr to word', 'scanned pdf to editable word'],
    title: 'PDF to Word Converter with OCR | Formzilo',
    description:
      'Extract text, headings, lists, and simple tables from PDF into .docx locally. Includes offline-cached Tesseract OCR for English, Tamil & Hindi.',
    h1: 'Convert PDF to Editable Word (DOCX)',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/watermark-pdf',
    primaryKeyword: 'add watermark to PDF offline',
    secondaryKeywords: ['self attested pdf watermark', 'for kyc only aadhaar watermark', 'stamp text on pdf locally'],
    title: 'Add Watermark to PDF (Offline) | Formzilo',
    description:
      'Stamp diagonal or footer text watermarks ("CONFIDENTIAL", "SELF ATTESTED", etc.) onto PDFs in your browser without uploading.',
    h1: 'Add Text Watermark to PDF Locally',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/unlock-pdf',
    primaryKeyword: 'unlock password PDF locally',
    secondaryKeywords: ['unlock e-aadhaar pdf', 'remove known pdf password offline', 'unlock e-pan pdf'],
    title: 'Unlock PDF Password Locally | Formzilo',
    description:
      'Unlock a password-protected PDF you own locally in your browser using its known password to save an unrestricted copy with zero server uploads.',
    h1: 'Unlock Your Own Password PDF Locally',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/heic-to-jpg',
    primaryKeyword: 'HEIC to JPG converter offline',
    secondaryKeywords: ['iphone heic to jpg for exam form', 'convert heif to jpg locally', 'heic to jpg batch zip'],
    title: 'HEIC to JPG Converter (Offline) | Formzilo',
    description:
      'Convert Apple iPhone HEIC and HEIF photos to standard JPG locally in your browser with batch ZIP downloads, quality control, and zero uploads.',
    h1: 'Convert iPhone HEIC to JPG Online',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/compress-pan-card-pdf',
    primaryKeyword: 'compress PAN card PDF under 200 KB',
    secondaryKeywords: ['reduce e-pan pdf size', 'pan card pdf 100 kb', 'compress pan pdf for kyc'],
    title: 'Compress PAN Card PDF to 100 KB / 200 KB | Formzilo',
    description:
      'Shrink e-PAN or scanned PAN card PDFs to 100 KB or 200 KB for KYC, mutual funds, and portals locally in your browser with zero uploads.',
    h1: 'Compress PAN Card PDF Under 200 KB',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/batch-resizer',
    primaryKeyword: 'batch image resizer ZIP export',
    secondaryKeywords: ['resize multiple exam photos', 'bulk photo resizer KB offline', 'coaching batch image converter'],
    title: 'Batch Image Resizer & ZIP Export | Formzilo',
    description:
      'Resize multiple exam photos or scanned images to uniform pixel dimensions and KB limits locally in your browser, then download all as a ZIP.',
    h1: 'Batch Image Resizer & ZIP Export',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/dpi-changer',
    primaryKeyword: 'JPEG DPI changer 200 300 DPI',
    secondaryKeywords: ['change photo dpi online offline', 'jfif dpi changer exam photo', 'set jpeg resolution metadata'],
    title: 'JPEG DPI Changer (200 / 300 DPI) | Formzilo',
    description:
      'Update JPEG JFIF APP0 density headers to 200 or 300 DPI locally in your browser while preserving original pixel dimensions and image quality.',
    h1: 'JPEG DPI Changer (200 / 300 DPI)',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/photo-background',
    primaryKeyword: 'make photo background white offline',
    secondaryKeywords: ['passport photo background changer', 'white blue grey photo backdrop', 'remove exam photo background'],
    title: 'Photo Background White & Blue Tool | Formzilo',
    description:
      'Clean passport and exam photo backgrounds to pure white, light grey, studio blue, or transparent PNG locally in your browser without uploads.',
    h1: 'Photo Background Tools',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/passport-photo-sheet',
    primaryKeyword: 'passport photo sheet maker A4 4x6',
    secondaryKeywords: ['printable passport photo sheet', '35x45 mm photo sheet pdf', 'multiple passport photos on a4'],
    title: 'Passport Photo Sheet Maker (A4 & 4x6) | Formzilo',
    description:
      'Create printable A4 or 4x6 inch passport photo sheets with cut guides, custom copies, margins, and 200 to 600 DPI resolution locally in-browser.',
    h1: 'Passport Photo Sheet Maker (A4 & 4x6)',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/photo-signature-joiner',
    primaryKeyword: 'photo and signature joiner online',
    secondaryKeywords: ['combine photo and signature vertically', 'merge photo signature jpg', 'exam combined photo signature'],
    title: 'Photo + Signature Joiner | Formzilo',
    description:
      'Merge a passport photo and handwritten signature vertically or horizontally into a single JPG locally in your browser with zero file uploads.',
    h1: 'Photo + Signature Joiner',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/pdf-merger',
    primaryKeyword: 'merge PDF files locally',
    secondaryKeywords: ['combine exam certificates pdf', 'offline pdf merger page ranges', 'join pdf documents in browser'],
    title: 'PDF Merger — Combine PDFs Locally | Formzilo',
    description:
      'Merge multiple exam certificate PDFs into one verified document cleanly ordered locally in your browser using PDF-Lib with zero server uploads.',
    h1: 'PDF Merger',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/document-scanner',
    primaryKeyword: 'document scanner to PDF offline',
    secondaryKeywords: ['mobile certificate scanner pdf', 'shadow removal pdf scanner', 'scan notes to multi-page pdf'],
    title: 'Document Scanner to PDF Free | Formzilo',
    description:
      'Scan paper certificates and notes with your phone camera or gallery, apply shadow removal and clean filters, and export multi-page PDFs locally.',
    h1: 'Free Mobile Document Scanner to PDF',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/exam-checklist',
    primaryKeyword: 'exam document checklist PDF',
    secondaryKeywords: ['tnpsc upsc ssc document checklist', 'exam upload preparation checklist', 'application document tracker'],
    title: 'Exam Document Checklist & PDF | Formzilo',
    description:
      'Track required Indian exam photos, signatures, formats, KB caps, official portal links, and download a printable A4 checklist PDF in your browser.',
    h1: 'Exam Document Checklist Generator',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/exam-kits/ssc-chsl',
    primaryKeyword: 'SSC CHSL photo and signature resizer',
    secondaryKeywords: ['ssc chsl photo size kb', 'ssc chsl signature resizer', 'ssc chsl upload preparation'],
    title: 'SSC CHSL Photo & Signature Resizer | Formzilo',
    description:
      'Prepare SSC CHSL photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'SSC CHSL Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/exam-kits/ssc-gd',
    primaryKeyword: 'SSC GD photo and signature resizer',
    secondaryKeywords: ['ssc gd constable photo size', 'ssc gd signature resizer', 'ssc gd upload format'],
    title: 'SSC GD Photo & Signature Resizer | Formzilo',
    description:
      'Prepare SSC GD photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'SSC GD Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/exam-kits/ibps-clerk',
    primaryKeyword: 'IBPS Clerk photo and signature resizer',
    secondaryKeywords: ['ibps clerk photo size kb', 'ibps clerk signature thumb', 'ibps clerk upload kit'],
    title: 'IBPS Clerk Photo & Signature Resizer | Formzilo',
    description:
      'Prepare IBPS Clerk photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'IBPS Clerk Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/sbi-po-clerk-kit',
    primaryKeyword: 'SBI PO and Clerk photo signature resizer',
    secondaryKeywords: ['sbi po photo size kb', 'sbi clerk signature thumb', 'sbi recruitment upload kit'],
    title: 'SBI PO / Clerk Photo & Signature Resizer | Formzilo',
    description:
      'Prepare SBI PO / Clerk photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'SBI PO / Clerk Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/lic-photo-resizer',
    primaryKeyword: 'LIC AAO ADO photo and signature resizer',
    secondaryKeywords: ['lic aao photo size kb', 'lic ado signature resizer', 'lic recruitment photo format'],
    title: 'LIC AAO / ADO Photo & Signature Resizer | Formzilo',
    description:
      'Prepare LIC AAO / ADO photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'LIC AAO / ADO Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/rrb-photo-resizer',
    primaryKeyword: 'RRB NTPC photo and signature resizer',
    secondaryKeywords: ['rrb ntpc photo size kb', 'railway rrb signature resizer', 'rrb photo background white'],
    title: 'RRB NTPC Photo & Signature Resizer | Formzilo',
    description:
      'Prepare RRB NTPC photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'RRB NTPC Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/exam-kits/rrb-group-d',
    primaryKeyword: 'RRB Group D photo and signature resizer',
    secondaryKeywords: ['rrb group d photo size', 'railway group d signature', 'rrb level 1 upload kit'],
    title: 'RRB Group D Photo & Signature Resizer | Formzilo',
    description:
      'Prepare RRB Group D photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'RRB Group D Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/exam-kits/jee-main',
    primaryKeyword: 'JEE Main photo and signature resizer',
    secondaryKeywords: ['nta jee main photo size', 'jee main signature kb', 'jee main 80 percent face'],
    title: 'JEE Main Photo & Signature Resizer | Formzilo',
    description:
      'Prepare JEE Main photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'JEE Main Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/gate-photo-resizer',
    primaryKeyword: 'GATE GOAPS photo and signature resizer',
    secondaryKeywords: ['gate photo size kb', 'gate signature white background', 'goaps upload resizer'],
    title: 'GATE Photo & Signature Resizer | Formzilo',
    description:
      'Prepare GATE photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'GATE Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/cuet-photo-resizer',
    primaryKeyword: 'CUET UG PG photo and signature resizer',
    secondaryKeywords: ['cuet ug photo size kb', 'nta cuet signature resizer', 'cuet white background photo'],
    title: 'CUET UG / PG Photo & Signature Resizer | Formzilo',
    description:
      'Prepare CUET UG / PG photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'CUET UG / PG Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/tnpsc-group-4-photo',
    primaryKeyword: 'TNPSC Group 4 photo and signature resizer',
    secondaryKeywords: ['tnpsc group 4 photo kb', 'tnpsc ccse 4 signature', 'tnpsc otr photo size'],
    title: 'TNPSC Group 4 Photo & Signature Resizer | Formzilo',
    description:
      'Prepare TNPSC Group 4 photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'TNPSC Group 4 Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/tnusrb-photo-resizer',
    primaryKeyword: 'TNUSRB SI PC photo and signature resizer',
    secondaryKeywords: ['tnusrb police photo size', 'tnusrb si signature kb', 'tnusrb upload resizer'],
    title: 'TNUSRB SI / PC Photo & Signature Resizer | Formzilo',
    description:
      'Prepare TNUSRB SI / PC photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'TNUSRB SI / PC Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/trb-photo-resizer',
    primaryKeyword: 'TN TRB photo and signature resizer',
    secondaryKeywords: ['tn trb pg assistant photo', 'tn trb signature size kb', 'trb upload preparation'],
    title: 'TN TRB Photo & Signature Resizer | Formzilo',
    description:
      'Prepare TN TRB photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'TN TRB Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/exam-kits/india-post-gds',
    primaryKeyword: 'India Post GDS photo and signature resizer',
    secondaryKeywords: ['india post gds photo size', 'gds signature kb format', 'gramin dak sevak photo'],
    title: 'India Post GDS Photo & Signature Resizer | Formzilo',
    description:
      'Prepare India Post GDS photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'India Post GDS Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/passport-seva-photo',
    primaryKeyword: 'Passport Seva photo and signature resizer',
    secondaryKeywords: ['indian passport photo size', 'passport seva white backdrop', 'passport photo 630x810'],
    title: 'Passport Seva Photo & Signature Resizer | Formzilo',
    description:
      'Prepare Passport Seva photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'Passport Seva Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
  {
    path: '/exam-kits/pan-nsdl',
    primaryKeyword: 'PAN NSDL photo and signature resizer',
    secondaryKeywords: ['nsdl pan photo 213x213', 'protean pan signature 600 dpi', 'nsdl pan upload resizer'],
    title: 'PAN NSDL Photo & Signature Resizer | Formzilo',
    description:
      'Prepare PAN NSDL photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.',
    h1: 'PAN NSDL Photo & Signature Resizer',
    uniqueContentFields: TOOL_CONTENT_FIELDS,
  },
];

export const SEO_PAGE_MAP_BY_PATH = Object.fromEntries(
  SEO_PAGE_MAP.map((page) => [page.path, page])
);
