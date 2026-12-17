export default {
  path: '/pdf-tools',
  intro:
    'PDF Tools gives you a browser-local PDF workspace to split specific page ranges out of a large certificate bundle, rotate sideways mobile scans 90 or 180 degrees, delete accidental blank pages, convert images into A4 PDFs, and compress output files—all inside your device RAM without uploading sensitive marksheets, caste certificates, or identity records to remote servers. Choose Split & Rotate when you only need a few pages from an existing PDF, use PDF Merger when combining separate files in order, and use PDF Compressor when your final PDF exceeds a strict 50 KB, 100 KB, or 200 KB portal limit.',
  steps: [
    'Drop a PDF file (or multiple JPG/PNG certificate scans) into the local workspace.',
    'Preview page thumbnails, rotate any sideways scans, delete blank pages, or specify a custom page range (e.g. 1–3).',
    'Set an optional target KB ceiling or A4 page layout, then process locally in your browser.',
    'Verify page order and text legibility in the preview before downloading your clean PDF.',
  ],
  whyRejected: [
    {
      reason: 'Combined marksheet bundle exceeds the portal’s 200 KB or 500 KB limit.',
      detail:
        'Delete unnecessary instruction pages or split individual semesters into separate upload slots before compressing.',
    },
    {
      reason: 'Certificate pages appear rotated 90 degrees sideways.',
      detail:
        'Use the per-page rotate control inside PDF Tools to fix orientation permanently before exporting.',
    },
    {
      reason: 'Password-protected e-Aadhaar or bank statement fails to open.',
      detail:
        'Unlock your own PDF first using Unlock PDF with your known password, then split or compress the unlocked copy.',
    },
  ],
  beforeUpload: [
    'Check whether the portal expects one merged multi-page PDF or separate PDFs per certificate.',
    'Confirm the exact maximum KB limit and verify digits, seals, and QR codes at 100% zoom.',
    'Keep a copy of your original unedited PDF before deleting or compressing pages.',
  ],
  mistakes: [
    {
      mistake: 'Compressing a 10-page bundle under 100 KB when only pages 2–3 are needed.',
      fix: 'Extract pages 2–3 first with Split/Range so those two pages retain crisp, readable text.',
    },
    {
      mistake: 'Using PDF Tools when you need to reorder multiple separate PDF files.',
      fix: 'Open PDF Merger (/pdf-merger) to drag-and-drop multiple PDFs into one ordered file.',
    },
  ],
  decisionTable: {
    title: 'How to Choose Between Formzilo PDF Tools',
    subtitle: 'Pick the right PDF utility based on your starting files and portal requirement.',
    columns: ['Your Starting Task', 'Best Tool to Open', 'Why It Fits'],
    rows: [
      ['Extract pages, rotate sideways scans, or delete blank pages', 'PDF Tools (/pdf-tools)', 'Page-level split, rotation, and cleanup in one view'],
      ['Combine multiple separate PDFs in custom order', 'PDF Merger (/pdf-merger)', 'Drag-to-reorder files and merge with page-range control'],
      ['Shrink an existing PDF to 50 KB, 100 KB, or 200 KB', 'PDF Compressor (/pdf-compressor)', 'Light lossless & Strong rasterized KB targeting'],
      ['Convert phone photos/scans into a new A4 PDF', 'Image to PDF (/image-to-pdf)', 'Reorder images, set A4 margins, and cap output KB'],
    ],
  },
  faqs: [
    {
      question: 'Are my marksheets or identity PDFs uploaded to a server?',
      answer:
        'No. PDF splitting, rotation, page deletion, and compression run 100% locally in your browser using pdf-lib and pdfjs-dist.',
    },
    {
      question: 'What is the difference between PDF Tools and PDF Merger?',
      answer:
        'PDF Tools focuses on splitting page ranges, rotating pages, and shrinking single PDFs/images, while PDF Merger combines multiple separate PDF documents in a custom order.',
    },
    {
      question: 'Can I unlock a password-protected e-Aadhaar here?',
      answer:
        'If your PDF is encrypted, open Unlock PDF (/unlock-pdf) first with your known password, then bring the unlocked copy into PDF Tools.',
    },
    {
      question: 'Will rotating a page reduce its image quality?',
      answer:
        'No. Updating page rotation metadata with pdf-lib rotates the page losslessly without re-compressing embedded scans.',
    },
    {
      question: 'Can I compress a PDF to an exact 100 KB or 200 KB limit?',
      answer:
        'Yes—use the target KB control here or open PDF Compressor (/pdf-compressor) with 50 KB, 100 KB, and 200 KB presets.',
    },
  ],
  featuredGuides: [
    {
      to: '/blog/merge-pdfs-for-exam-uploads',
      label: 'How to Merge PDFs for Exam Uploads',
      description: 'Combine certificates in order while keeping file size under portal caps.',
    },
    {
      to: '/blog/light-vs-strong-pdf-compression',
      label: 'Light vs. Strong PDF Compression Explained',
      description: 'Choose lossless structural cleanup vs. rasterized target-KB shrinking.',
    },
  ],
};
