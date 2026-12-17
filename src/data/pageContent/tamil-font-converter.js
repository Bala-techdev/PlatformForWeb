export default {
  path: '/tamil-font-converter',
  intro:
    'Older Tamil circulars, DTP layouts, and archive Word documents were often typed in legacy non-Unicode encodings such as Bamini, TAM, TAB, or Shree Tam, which display as garbled English letters on modern phones and web portals. Tamil Font Converter provides two-way local conversion between Tamil Unicode and Bamini or TAM/TAB, plus phonetic Tamil typing and a Tamil99 keyboard pad—running completely inside your browser.',
  steps: [
    'Select the conversion direction from the mode bar (e.g., Bamini -> Unicode, Unicode -> Bamini, TAM/TAB -> Unicode, or Phonetic Typing).',
    'Paste your source text into the left box (or click a built-in test sample).',
    'Inspect the live converted text in the right box, click Copy Output, or export as .txt or .docx.',
    'If converting to Bamini or TAM/TAB for print, apply the matching legacy font inside Word or PageMaker.',
  ],
  whyRejected: [
    {
      reason: 'Legacy Tamil text pastes as unreadable symbols ("tzf;fk;") on web forms.',
      detail:
        'Websites require UTF-8 Tamil Unicode. Convert legacy Bamini or TAM/TAB text to Unicode first before pasting into portals.',
    },
    {
      reason: 'Wrong source encoding selected (for example, running Bamini converter on TAM text).',
      detail:
        'Bamini, TAM, and TAB use different character maps. If output still looks scrambled, switch to the TAM/TAB mode tab.',
    },
    {
      reason: 'Rare conjuncts or English mixed words shift slightly during legacy conversion.',
      detail:
        'Always proofread proper nouns, numbers, and official headings after converting legacy documents.',
    },
  ],
  beforeUpload: [
    'Identify whether your source document uses Bamini, TAM, TAB, or Shree Tam before converting.',
    'Keep a copy of the original file before overwriting text in Word or PageMaker.',
    'Proofread names and official numbers carefully, especially in legal or exam documents.',
  ],
  mistakes: [
    {
      mistake: 'Converting modern Unicode text through Bamini -> Unicode by mistake.',
      fix: 'If your input already displays readable Tamil letters in the browser, it is already Unicode—no legacy-to-Unicode conversion is needed.',
    },
    {
      mistake: 'Uploading legacy Bamini files to online forms.',
      fix: 'Always convert to Tamil Unicode before submitting to government portals or emails.',
    },
  ],
  decisionTable: {
    title: 'Worked Examples: Two-Way Tamil Encoding Modes',
    subtitle: 'Common conversions supported locally inside the workspace.',
    columns: ['Mode Selected', 'Sample Input', 'Converted Output'],
    rows: [
      ['Bamini -> Unicode', 'tzf;fk; jkpo;', 'வணக்கம் தமிழ் (web-ready Unicode)'],
      ['Unicode -> Bamini', 'வணக்கம் தமிழ்', 'tzf;fk; jkpo; (for Bamini TTF DTP)'],
      ['Phonetic Tamil Typing', 'vanakkam thamizh', 'வணக்கம் தமிழ் (instant transliteration)'],
    ],
  },
  faqs: [
    {
      question: 'Which Tamil font encodings are supported?',
      answer:
        'Two-way conversion between Tamil Unicode and Bamini, TAM/TAB (including Shree Tam patterns), plus Phonetic Tamil typing and a Tamil99 keyboard pad.',
    },
    {
      question: 'Can I export the converted Tamil text as a Word (.docx) file?',
      answer:
        'Yes. Click Download .DOCX or Download .TXT to save the converted output directly from your browser.',
    },
    {
      question: 'Why does Bamini output look like English letters in the browser?',
      answer:
        'Bamini is a legacy ASCII-mapped font. Paste the converted string into Word, PageMaker, or CorelDraw and select the Bamini font to view Tamil glyphs.',
    },
    {
      question: 'Is my Tamil document uploaded to any server?',
      answer:
        'No. All conversion tables and DOCX generation execute locally in your browser.',
    },
    {
      question: 'Can I type Tamil without installing a Tamil keyboard?',
      answer:
        'Yes. Switch to the Phonetic Tamil Typing or Tamil99 Keyboard Pad mode inside the tool.',
    },
  ],
  featuredGuides: [
    {
      to: '/blog/how-to-convert-bamini-to-unicode',
      label: 'How to Convert Bamini to Unicode',
      description: 'Identify legacy Tamil fonts and convert them cleanly for web use.',
    },
    {
      to: '/blog/extract-tamil-hindi-text-ocr',
      label: 'Extract Tamil & Hindi Text with OCR',
      description: 'Turn scanned Tamil pages into editable Unicode text offline.',
    },
  ],
};
