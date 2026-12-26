export default {
  path: '/image-to-text',
  intro:
    'Extract editable text from screenshots, photos, receipts, and scanned PDFs locally inside your browser using WebAssembly Tesseract OCR. Supports English plus Tamil, Hindi, and bilingual modes, letting you proofread extracted text side-by-side and export clean .txt or Word (.docx) files with zero uploads.',
  steps: [
    'Select your document language—English (eng) by default, or switch to Tamil, Hindi, or a bilingual pair if the page mixes scripts.',
    'Choose an image (JPG, PNG, WebP) or a scanned PDF (up to 10 pages per batch) from your device, or paste a screenshot directly.',
    'Wait for browser-local OCR to initialize and extract text; first use fetches only the selected language pack from this site.',
    'Review highlighted low-confidence words, fix any punctuation or character slips in the editable preview, and export as .txt or .docx.',
  ],
  whyRejected: [
    {
      reason: 'Low-resolution screenshots or zoomed-out photos blur small characters.',
      detail:
        'Tiny UI fonts, 1-pixel compressed JPEGs, and distant camera shots lack enough stroke detail for reliable character recognition, causing O/0, I/l/1, and rn/m confusion.',
    },
    {
      reason: 'Multi-column layouts and dense grid tables scramble reading order.',
      detail:
        'General OCR reads line by line across a region. Newspaper columns, invoices, and bank statements with borders often merge adjacent cells unless cropped into single columns or sent to a table tool.',
    },
    {
      reason: 'Stylized logos, inverted white-on-dark UIs, and handwritten notes degrade accuracy.',
      detail:
        'Tesseract performs best on dark printed text over a plain light background. Bright glare, diagonal watermarks, or messy handwriting require heavier manual editing.',
    },
    {
      reason: 'Selecting the wrong language model drops accented or Indic characters.',
      detail:
        'Running English-only OCR on a Hindi or Tamil circular turns Indic scripts into unrelated Latin characters. Choose the matching script or bilingual option before clicking extract.',
    },
  ],
  beforeUpload: [
    'Use crisp PNG screenshots when capturing software screens or slides to avoid JPEG compression halos around thin letters.',
    'Straighten rotated phone photos and crop out backgrounds, desks, or extra columns before running extraction.',
    'Check whether a PDF is already digital (text-selectable)—if you can highlight text with your mouse, direct extraction in PDF to Word (/pdf-to-word) is faster and avoids OCR typos.',
    'Keep sensitive IDs, passwords, and financial numbers local and review extracted digits carefully before sharing or submitting.',
  ],
  mistakes: [
    {
      mistake: 'Trusting extracted numbers, IBANs, or serial codes without manual comparison.',
      fix: 'Characters like 0/O, 1/l/I, 5/S, and 8/B can swap in faint scans. Verify every critical figure against the original preview.',
    },
    {
      mistake: 'Using general Image-to-Text OCR to rebuild an Excel spreadsheet from a bordered table.',
      fix: 'For structured rows and columns, use PDF Table to Excel (/pdf-table-to-excel) or review carefully inside a spreadsheet tool.',
    },
    {
      mistake: 'Feeding dark-mode screenshots with very thin grey text.',
      fix: 'Use light-mode high-contrast captures whenever possible, or crop tightly around the target paragraph so contrast detection works cleanly.',
    },
    {
      mistake: 'Forgetting to unlock an encrypted PDF before running OCR.',
      fix: 'Remove known open passwords locally on files you own via Unlock PDF (/unlock-pdf), then run OCR.',
    },
  ],
  deviceTips: {
    phone: [
      'Take photos straight overhead rather than at an angle, using even daylight instead of direct flash.',
      'For multi-page paper documents on mobile, clean and flatten pages first with Document Scanner (/document-scanner) before running OCR.',
    ],
    laptop: [
      'Copy screenshots directly from your clipboard (Ctrl+V) on desktop to pull text out of slide decks, error dialogs, or locked web previews.',
      'Compare low-confidence highlights next to the source image on a wide monitor before exporting .docx.',
    ],
  },
  decisionTable: {
    title: 'Choose the Right Text Extraction Tool',
    subtitle: 'Pick the dedicated mode that matches your language and output format.',
    columns: ['Goal', 'Best Tool', 'Why'],
    rows: [
      ['English screenshots, receipts, or mixed printed scans', 'Image to Text OCR (This Page)', 'Fast default eng model with instant copy, .txt, and .docx export'],
      ['Pure or bilingual Hindi (Devanagari) pages', 'Hindi OCR (/hindi-ocr)', 'Pre-configured hin pack with Devanagari proofreading notes'],
      ['Pure or bilingual Tamil Unicode pages', 'Tamil OCR (/tamil-ocr)', 'Pre-configured tam pack with vowel-sign and Bamini guidance'],
      ['Multi-page digital or scanned PDF into Word', 'PDF to Word (/pdf-to-word)', 'Uses direct coordinate extraction when text already exists'],
    ],
  },
  deepDiveSections: [
    {
      title: 'Synthetic English OCR Reference Example',
      intro:
        'Our synthetic sample image (/samples/english-ocr-sample.png) illustrates clean printed English with dates, times, reference codes, and punctuation—with no personal or sensitive data.',
      bullets: [
        'Expect the cleanest output on clear dark-on-white sans-serif or serif printed text like this reference notice.',
        'Watch out for punctuation slips (periods vs. commas), hyphens inside codes (DEMO-2026/042), and ambiguous digit/letter pairs (0/O, 1/I/l) on real-world photos.',
        'Use the editable preview to correct line breaks and spacing before downloading .docx or pasting elsewhere.',
      ],
      templateBox: {
        label: 'Synthetic Sample Source Text (eng)',
        text: 'Study Room Notice (Sample Document) · Ref: DEMO-2026/042 · Date: 26 December 2026 · Subject: Revised Reading Room Hours for Students. Please note that the public reading room will remain open Monday through Saturday from 8:00 AM to 7:00 PM. Quiet study tables are reserved in Hall B. Carry your library card and reference ID at the entry desk.',
      },
    },
    {
      title: 'Troubleshooting Blank or Noisy OCR Output',
      intro:
        'If OCR returns empty text, unexpected symbols, or stalls on startup, check these common causes:',
      bullets: [
        'Zero text extracted: verify the image is upright, well-lit, and not an unsupported format; try re-saving as PNG or JPG.',
        'First run pauses while initializing: WebAssembly and the selected traineddata file load once from this site and may be cached locally for offline repeat runs.',
        'Slow processing on long PDFs: split large documents or process 1–5 pages at a time, especially on mobile devices.',
        'Mixed scripts look garbled: switch from English (eng) to English + Hindi or English + Tamil and re-run.',
      ],
    },
  ],
  featuredGuides: [
    {
      to: '/blog/why-a-scanned-pdf-needs-ocr',
      label: 'Why a Scanned PDF Needs OCR (And How Local OCR Works)',
      description: 'Understand image-only scans, WebAssembly OCR, and offline caching.',
    },
    {
      to: '/blog/extract-tamil-hindi-text-ocr',
      label: 'Extract Tamil & Hindi Text from Images and Scanned PDFs',
      description: 'Practical tips when working with bilingual or regional Indian documents.',
    },
  ],
  workedExample: {
    asset: '/samples/english-ocr-sample.png',
    alt: 'Synthetic English study room notice sample image created for local OCR testing',
    caption:
      'Synthetic printed English notice with reference code, date, and times (zero personal data). Inspect or download the image to test browser-local OCR without uploading private files.',
    width: 1600,
    height: 1040,
    fit: 'contain',
  },
  faqs: [
    {
      question: 'Which languages are supported by Image to Text OCR?',
      answer:
        'English (eng) is pre-selected by default. You can switch to Tamil (tam), Hindi (hin), English + Tamil, or English + Hindi directly inside the tool—each pack downloads once from this site and can cache locally.',
    },
    {
      question: 'Can I extract text from a scanned multi-page PDF?',
      answer:
        'Yes. You can process scanned PDFs up to 10 pages per batch inside your browser. For longer files, split them into smaller batches first to keep memory usage steady.',
    },
    {
      question: 'Does browser OCR work perfectly on handwriting or blurry photos?',
      answer:
        'No. Tesseract OCR is designed mainly for clean printed text. Handwritten notes, heavy shadows, curved pages, and low-resolution photos will introduce errors—always proofread inside the editable preview.',
    },
    {
      question: 'What is the difference between OCR and direct PDF text extraction?',
      answer:
        'Digital PDFs created in Word or Google Docs already store selectable text characters, so they extract instantaneously without OCR. Scanned PDFs and screenshots contain only pixels and require OCR to recognize characters.',
    },
    {
      question: 'What file formats can I download after extracting text?',
      answer:
        'You can copy the extracted text directly to your clipboard, or export it as a plain UTF-8 .txt file or an editable Microsoft Word (.docx) document.',
    },
    {
      question: 'Does Image to Text OCR upload my screenshots or PDFs to a server?',
      answer:
        'No. Image decoding, PDF rendering, and Tesseract recognition run strictly inside your browser memory using WebAssembly. Only public OCR runtime and language files are downloaded from this site.',
    },
  ],
};
