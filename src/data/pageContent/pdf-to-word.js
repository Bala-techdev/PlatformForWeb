export default {
  path: '/pdf-to-word',
  intro:
    'Convert digital or scanned PDFs (English, Tamil, and Hindi) into editable Word (.docx) files locally in your browser using coordinate clustering and offline-cached Tesseract OCR, with an editable text preview to fix OCR typos before downloading.',
  steps: [
    'Select a digital PDF or scanned certificate/document PDF from your device.',
    'Choose Direct Text Extraction for digital PDFs or enable Browser OCR (English, Tamil, or Hindi) for scanned image PDFs.',
    'Review the extracted text in the editable preview box and correct any OCR character typos.',
    'Export the clean .docx Word document directly to your device.',
  ],
  whyRejected: [
    {
      reason: 'Running Direct Text Extraction on a scanned image PDF returns empty text.',
      detail:
        'Phone scans and photographed certificates contain pixels rather than selectable text. Enable Browser OCR mode so Tesseract reads the characters.',
    },
    {
      reason: 'Low-resolution or skewed scans produce garbled Tamil/Hindi OCR output.',
      detail:
        'OCR accuracy depends heavily on 200–300 DPI contrast and straight alignment. Capture scans in bright daylight without shadows.',
    },
    {
      reason: 'Multi-column tables or complex mathematical equations lose column alignment.',
      detail:
        'For tabular marksheets or bank statements, use PDF Table to Excel rather than DOCX flow conversion.',
    },
  ],
  beforeUpload: [
    'Check whether your PDF is digital (selectable text) or scanned (image-only).',
    'Select the matching OCR language pack (English, Tamil, or Hindi) when processing scans.',
    'Review the editable preview carefully before exporting to .docx.',
  ],
  mistakes: [
    {
      mistake: 'Skipping the editable preview and assuming 100% OCR accuracy on a dim phone scan.',
      fix: 'Always proofread roll numbers, names, and dates in the preview box before clicking Download DOCX.',
    },
    {
      mistake: 'Using PDF to Word to extract a financial table or spreadsheet.',
      fix: 'Use Formzilo’s PDF Table to Excel (/pdf-table-to-excel) for structured rows and columns.',
    },
    {
      mistake: 'Uploading password-protected PDFs without unlocking them first.',
      fix: 'Unlock your owned PDF locally with Unlock PDF (/unlock-pdf) before running extraction or OCR.',
    },
  ],
  deviceTips: {
    phone: [
      'First-time OCR downloads the selected language pack from this site and can cache it locally; your PDF itself never leaves your phone.',
      'Process 1–5 pages at a time on budget phones to keep browser memory smooth.',
    ],
    laptop: [
      'Use a larger screen to compare the original PDF side-by-side against the editable preview before exporting DOCX.',
      'For clean digital government notifications, Direct Text mode runs instantaneously without downloading OCR packs.',
    ],
  },
  workedExample: {
    type: 'pdf',
    asset: '/samples/formzilo-compression-sample.pdf',
    alt: 'Synthetic Formzilo sample PDF illustrating local PDF to Word conversion',
    caption:
      'Formzilo extracts text coordinates locally or runs browser-cached Tesseract OCR, letting you edit extracted text before saving .docx.',
  },
  visualGuide: {
    type: 'pdf-to-word-ocr-preview',
    title: 'How Browser PDF-to-Word & OCR Works',
    subtitle: 'Scanned certificates pass through local OCR and an editable preview before generating .docx.',
    notes: [
      'Digital PDFs: Uses fast coordinate clustering to rebuild headings, paragraphs, and lists.',
      'Scanned PDFs: Uses browser-cached Tesseract.js OCR for English, Tamil, and Hindi.',
    ],
  },
  decisionTable: {
    title: 'Which Tool Should You Use for Your PDF?',
    subtitle: 'Pick the right converter for Indian certificates, tables, and image scans.',
    columns: ['Goal', 'Best Formzilo Tool', 'Why'],
    rows: [
      ['Edit paragraphs from a PDF / scanned circular', 'PDF to Word (OCR)', 'Extracts text + headings with editable preview into .docx'],
      ['Extract marksheet/bank table rows into spreadsheet', 'PDF Table to Excel (/pdf-table-to-excel)', 'Preserves tabular rows & columns into .xlsx/.csv'],
      ['Combine certificate photos into a portal PDF', 'Image to PDF (/image-to-pdf)', 'Orders JPG/PNG/HEIC scans into a compact A4 PDF'],
    ],
  },
  featuredGuides: [
    {
      to: '/blog/why-a-scanned-pdf-needs-ocr',
      label: 'Why a Scanned PDF Needs OCR Before Editing',
      description: 'Understand image-only PDFs vs. selectable text layers.',
    },
    {
      to: '/blog/extract-tamil-hindi-text-ocr',
      label: 'Extract Tamil & Hindi Text with Browser OCR',
      description: 'Tips for crisp 300 DPI contrast and offline language-pack caching.',
    },
  ],
  faqs: [
    {
      question: 'Does Tamil and Hindi OCR work on low-quality phone scans?',
      answer:
        'Tesseract OCR works best on clear, straight, high-contrast scans. Dim lighting, curved book pages, or blurry text will introduce errors—use the editable preview to correct typos before downloading.',
    },
    {
      question: 'Can I edit the extracted OCR text before exporting DOCX?',
      answer:
        'Yes. Formzilo displays an editable preview box so you can fix misread characters, spacing, or headings before generating the final .docx file.',
    },
    {
      question: 'Is the exported DOCX compatible with Microsoft Word and Google Docs?',
      answer:
        'Yes. The generated .docx uses standard OpenXML paragraph and heading elements that open cleanly in Word, Google Docs, and LibreOffice.',
    },
    {
      question: 'Are my PDFs uploaded to a server during OCR?',
      answer:
        'No. Your PDF is processed 100% locally in your browser. Only the public Tesseract language model is fetched from this site on first use and may be cached locally.',
    },
    {
      question: 'Why does a 20-page scanned PDF take longer than a digital PDF?',
      answer:
        'Digital PDFs already store text coordinates, whereas scanned PDFs must render each page to an image and run optical character recognition locally on your CPU.',
    },
  ],
};
