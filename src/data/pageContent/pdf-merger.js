export default {
  path: '/pdf-merger',
  intro:
    'Combine multiple exam certificates, semester marksheets, and ID proofs into one ordered PDF locally in your browser using pdf-lib, with drag-to-reorder, per-file page-range selection (e.g. pages 1–3), total page-count verification, and automatic encrypted-PDF detection.',
  steps: [
    'Select two or more PDF files from your device (for example, 10th, 12th, degree marksheets, and caste certificate).',
    'Drag or tap reorder arrows to arrange documents in the exact sequence required by your portal, and optionally specify page ranges like 1–3.',
    'Review the estimated combined size and total page count before merging locally via pdf-lib.',
    'Download the merged PDF—and if it exceeds your portal’s KB limit, pass it into PDF Compressor.',
  ],
  whyRejected: [
    {
      reason: 'One of the source PDFs is password-protected (like e-Aadhaar or e-PAN).',
      detail:
        'Encrypted PDFs cannot be merged directly. Formzilo detects locked files and links you straight to Unlock PDF (/unlock-pdf) to unlock them locally first.',
    },
    {
      reason: 'Merged PDF exceeds the portal’s 200 KB or 500 KB ceiling.',
      detail:
        'Combining 4–5 raw scans often produces a 2–8 MB file. Follow up immediately in PDF Compressor (/pdf-compressor) to fit the portal cap.',
    },
    {
      reason: 'Merged file includes unwanted blank or instruction pages.',
      detail:
        'Use per-file page ranges (such as “1–2” instead of all pages) before merging so irrelevant cover sheets are excluded.',
    },
  ],
  beforeUpload: [
    'Verify the document order matches the portal’s checklist (e.g., 10th → 12th → Degree → Caste).',
    'Check total page count and combined file size in KB.',
    'Remember that bookmarks, interactive form fields, and digital signatures are not carried into merged output.',
  ],
  mistakes: [
    {
      mistake: 'Merging 10 pages without using page ranges when only pages 1–2 are needed.',
      fix: 'Enter exact page ranges per file (e.g., 1–2, 4) to keep the merged PDF lean and easy to compress.',
    },
    {
      mistake: 'Ignoring mixed portrait and landscape pages.',
      fix: 'Open the merged PDF and rotate any sideways scan in PDF Split & Rotate (/pdf-tools) if needed.',
    },
    {
      mistake: 'Uploading sensitive merged certificates to cloud PDF mergers.',
      fix: 'Merge 100% in browser RAM with Formzilo so your academic and identity PDFs never leave your device.',
    },
  ],
  deviceTips: {
    phone: [
      'Use tap-friendly Move Up / Move Down buttons on mobile to sort certificates without awkward touch dragging.',
      'If a merged PDF exceeds 200 KB, tap PDF Compressor right after downloading.',
    ],
    laptop: [
      'Select an entire folder of semester PDFs at once, trim instruction pages via page ranges, and verify total page count.',
      'Check fine print on the merged PDF at 100% zoom before submitting.',
    ],
  },
  workedExample: {
    type: 'pdf',
    asset: '/samples/formzilo-compression-sample.pdf',
    alt: 'Synthetic Formzilo sample PDF illustrating local PDF merging',
    caption:
      'Formzilo merges PDF pages locally in browser memory via pdf-lib without uploading your documents.',
  },
  visualGuide: {
    type: 'pdf-merger-workflow',
    title: 'Recommended Workflow: Merge Marksheets → Verify Pages → Compress Under 200 KB',
    subtitle: 'Combine exact page ranges, verify total page count, and shrink if the portal enforces a strict KB cap.',
    notes: [
      'Limitations Note: Bookmarks, interactive AcroForm fields, and cryptographic digital signatures are not carried into merged output.',
      'Encrypted Files: Unlock e-Aadhaar or e-PAN locally in Unlock PDF before merging.',
    ],
  },
  featuredGuides: [
    {
      to: '/blog/merge-pdfs-for-exam-uploads',
      label: 'How to Merge PDFs Cleanly for Exam Portal Uploads',
      description: 'Order marksheets, remove extra pages, and hit portal KB caps.',
    },
    {
      to: '/pdf-compressor',
      label: 'Next Step: Compress Merged PDF Under 200 KB',
      description: 'Reduce combined PDF size locally while inspecting text clarity.',
    },
  ],
  faqs: [
    {
      question: 'Can I merge an unlocked e-Aadhaar PDF with my marksheets?',
      answer:
        'Yes. Once you unlock your e-Aadhaar locally using Unlock PDF (/unlock-pdf), you can merge it seamlessly with marksheets or certificates.',
    },
    {
      question: 'Does merging PDFs reduce text or image quality?',
      answer:
        'No. pdf-lib copies page streams directly without re-compressing text or images, preserving original clarity.',
    },
    {
      question: 'What if one PDF is landscape and another is portrait?',
      answer:
        'Both orientations are preserved per page inside the merged PDF. If a page was scanned sideways, use PDF Split & Rotate (/pdf-tools) to rotate it upright.',
    },
    {
      question: 'Are bookmarks, form fields, or digital signatures preserved when merging?',
      answer:
        'No. Standard browser merging copies page visuals and text content but drops bookmarks, interactive form fields, and cryptographic digital signatures.',
    },
    {
      question: 'Are my PDFs uploaded to any server?',
      answer:
        'No. All page-range selection and merging run 100% in your browser memory.',
    },
  ],
};
