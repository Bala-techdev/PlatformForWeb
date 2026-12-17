export default {
  path: '/text-cleaner',
  intro:
    'Copied lists, scraped tables, email threads, and OCR outputs often arrive packed with double spaces, empty lines, duplicate entries, and stray line breaks. Text Cleaner strips extra whitespace, collapses blank lines, removes duplicate rows, sorts lines alphabetically, and extracts email addresses or phone numbers—all inside your browser memory so sensitive contact lists or drafts never leave your device.',
  steps: [
    'Paste your raw text, list, or OCR output into the main editor box.',
    'Choose a cleaning action tab or toggle: Trim Extra Spaces, Remove Blank Lines, Deduplicate Lines, Sort A–Z, or Extract Emails/Numbers.',
    'Check the updated word, line, and character counts, then click Copy Cleaned Text or Download .TXT.',
  ],
  whyRejected: [
    {
      reason: 'Duplicate entries inflate student roll lists or email mailing lists.',
      detail:
        'Trailing spaces make identical lines look different to simple filters. Trimming whitespace before deduplicating catches hidden duplicates.',
    },
    {
      reason: 'OCR scans insert stray blank lines and double spaces between words.',
      detail:
        'Running Trim Extra Spaces and Remove Blank Lines cleans Tesseract OCR exports before pasting into Word or Excel.',
    },
    {
      reason: 'Form fields reject pasted text due to hidden whitespace.',
      detail:
        'Invisible leading/trailing spaces count toward strict character limits in exam bio-data and scholarship forms.',
    },
  ],
  beforeUpload: [
    'Keep a copy of your raw text if you need original line order before running Sort A–Z.',
    'Check whether case sensitivity matters when removing duplicate lines.',
    'Verify extracted emails or phone numbers before importing into a spreadsheet.',
  ],
  mistakes: [
    {
      mistake: 'Sorting lines before removing trailing spaces.',
      fix: 'Trim spaces first so lines like "Chennai " and "Chennai" merge cleanly during deduplication.',
    },
    {
      mistake: 'Pasting raw CSV columns into Text Cleaner when you actually need structured Excel columns.',
      fix: 'Use Formzilo CSV Cleaner or Messy Text to Excel if you want delimiter-aware column splitting.',
    },
  ],
  decisionTable: {
    title: 'Worked Examples: Text Cleaning Operations',
    subtitle: 'Exact transformations performed locally on messy inputs.',
    columns: ['Raw Input', 'Applied Operation', 'Cleaned Output'],
    rows: [
      ['"  Ram   Kumar  \\n\\n  Priya  "', 'Trim Spaces + Remove Blank Lines', '"Ram Kumar\\nPriya" (2 clean lines)'],
      ['"roll101\\nroll102\\nroll101"', 'Deduplicate Lines', '"roll101\\nroll102" (1 duplicate removed)'],
      ['"Contact a@b.in or c@d.org"', 'Extract Emails', '"a@b.in\\nc@d.org" (2 emails extracted)'],
    ],
  },
  faqs: [
    {
      question: 'Does Text Cleaner upload my contact lists or notes?',
      answer:
        'No. Every space trim, deduplication, sort, and regex extraction runs locally in your browser without sending text over the network.',
    },
    {
      question: 'Can I remove duplicate lines while keeping the first occurrence order?',
      answer:
        'Yes. Deduplicate preserves the first occurrence of each unique line in order unless you explicitly run Sort A–Z.',
    },
    {
      question: 'Does it work on Tamil and Hindi Unicode text?',
      answer:
        'Yes. Whitespace trimming, blank-line removal, and line deduplication handle UTF-8 Tamil and Devanagari text cleanly.',
    },
    {
      question: 'How is Text Cleaner different from Remove Line Breaks?',
      answer:
        'Text Cleaner cleans spaces, blank lines, and duplicate rows line-by-line, whereas Remove Line Breaks joins wrapped PDF lines into paragraphs.',
    },
    {
      question: 'Can I download the cleaned result as a file?',
      answer:
        'Yes. You can copy directly to your clipboard or download a plain .txt file.',
    },
  ],
  featuredGuides: [
    {
      to: '/blog/clean-messy-data-before-importing-to-excel',
      label: 'Clean Messy Data Before Importing to Excel',
      description: 'Prepare raw copied lists before converting them into spreadsheets.',
    },
    {
      to: '/blog/why-a-scanned-pdf-needs-ocr',
      label: 'Why a Scanned PDF Needs OCR',
      description: 'Extract text from scans and tidy up spacing afterward.',
    },
  ],
};
