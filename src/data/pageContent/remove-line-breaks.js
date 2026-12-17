export default {
  path: '/remove-line-breaks',
  intro:
    'PDF viewers, court orders, academic journals, and multi-column emails insert hard newline breaks at the end of every visual line. When you paste that text into Word, Google Docs, or an online application form, every sentence fragments into short ragged lines. Remove Line Breaks unwraps single line breaks into flowing paragraphs while preserving intentional double-newline paragraph breaks—100% locally in your browser memory with zero server uploads.',
  steps: [
    'Paste your broken PDF or email text into the input editor box (or click Sample to test with a broken snippet).',
    'Select the "Remove Line Breaks" mode tab inside the workspace to keep double-newline paragraph boundaries intact.',
    'Review live word, character, and paragraph counts, then click Copy Cleaned Text or Download .TXT.',
  ],
  whyRejected: [
    {
      reason: 'Every sentence breaks mid-line after copying from a PDF syllabus or notification.',
      detail:
        'PDF text extraction preserves visual column widths as hard \\n breaks. Unwrapping single newlines rejoins hyphenated or wrapped sentences automatically.',
    },
    {
      reason: 'All paragraphs collapse into one unreadable wall of text.',
      detail:
        'Blindly replacing every newline destroys section breaks. Formzilo preserves double-newline (blank-line) boundaries so headings and paragraphs stay separated.',
    },
    {
      reason: 'Trailing spaces or mixed Windows CRLF breaks cause misaligned form fields.',
      detail:
        'Normalizing line endings before pasting into ATS resume builders or online Statement of Purpose boxes prevents unexpected character counts.',
    },
  ],
  beforeUpload: [
    'Check whether your source PDF has numbered lists or bullet points you want to keep on separate lines.',
    'Verify paragraph gaps (blank lines) before copying into Word or an online application form.',
    'Confirm your pasted text stays strictly in browser RAM—Formzilo never logs or transmits clipboard text.',
  ],
  mistakes: [
    {
      mistake: 'Unwrapping a bulleted list without inserting blank lines between bullets.',
      fix: 'Add a blank line before key headings or switch to Text Cleaner if you want to sort or deduplicate list items line by line.',
    },
    {
      mistake: 'Pasting raw PDF columns directly into a Statement of Purpose text box.',
      fix: 'Run Remove Line Breaks first so character counters and line-wrapping in the portal behave naturally.',
    },
  ],
  decisionTable: {
    title: 'Worked Examples: Before vs. After Line-Break Unwrapping',
    subtitle: 'Real input-to-output transformations using the browser text processor.',
    columns: ['Source Scenario', 'Input Structure', 'Cleaned Output Result'],
    rows: [
      ['PDF Notification Paragraph (3 wrapped lines, 42 words)', '3 hard \\n breaks mid-sentence, 268 chars', '1 smooth 42-word paragraph, 266 chars (double \\n preserved)'],
      ['2-Paragraph Email Quote (8 lines, 74 words)', '6 single \\n breaks + 1 blank line', '2 clean paragraphs separated by 1 blank line (74 words)'],
      ['Copy-Pasted Abstract (12 lines, 110 words)', '11 hard \\n breaks from 2-column PDF', '1 unified paragraph ready for Word / DOCX formatter'],
    ],
  },
  faqs: [
    {
      question: 'Does Remove Line Breaks delete paragraph gaps?',
      answer:
        'No. Single line breaks inside a sentence are joined with a space, while double-newline blank lines between paragraphs are preserved.',
    },
    {
      question: 'Can I use this for Tamil or Hindi text copied from PDFs?',
      answer:
        'Yes. The processor uses Unicode-safe string handling and Intl.Segmenter grapheme counting, so Tamil and Devanagari vowel signs remain intact.',
    },
    {
      question: 'Why do PDFs add line breaks at the end of every line?',
      answer:
        'PDFs store positioned text fragments rather than reflowable paragraphs, so copying text inserts a newline at the end of each visual row.',
    },
    {
      question: 'Is my pasted resume, email, or legal text uploaded anywhere?',
      answer:
        'No. All text normalization and counting run 100% locally in your browser memory with zero network transmission.',
    },
    {
      question: 'What if I also need to remove duplicate lines or extra spaces?',
      answer:
        'Switch to the Text Cleaner tool or tab to strip multiple spaces, blank lines, and duplicate rows in one pass.',
    },
  ],
  featuredGuides: [
    {
      to: '/blog/how-to-format-an-assignment-in-word',
      label: 'How to Format an Assignment in Word',
      description: 'Clean up pasted research text before exporting a formatted DOCX.',
    },
    {
      to: '/blog/why-a-scanned-pdf-needs-ocr',
      label: 'Why a Scanned PDF Needs OCR',
      description: 'Extract selectable text from scanned pages before unwrapping line breaks.',
    },
  ],
};
