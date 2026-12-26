export default {
  path: '/tamil-ocr',
  intro:
    'Convert scanned Tamil images (JPG, PNG, WebP) and printed Tamil PDF pages into editable Unicode (UTF-8) text directly in your browser. Pre-configured with the local Tamil OCR pack and bilingual English + Tamil support, it processes circulars, textbooks, and notes without uploading your files.',
  steps: [
    'Keep Tamil (tam) selected for pure Tamil pages, or choose English + Tamil (eng+tam) when a notice contains English codes, headings, or email addresses.',
    'Select a flat, legible image or a scanned PDF (up to 10 pages per batch) from your phone or computer.',
    'Allow WebAssembly OCR to finish; the first run fetches the Tamil language pack from this site once and can store it in local browser cache.',
    'Review vowel signs and pulli marks in the editable Unicode preview box, fix any misread words, and copy or download as .txt or .docx.',
  ],
  whyRejected: [
    {
      reason: 'Missing or faint pulli dots (்) alter consonant meaning.',
      detail:
        'Small dots above consonants such as க், ம், த், and ண் vanish easily on light photocopies or overly compressed WhatsApp images, causing words to lose their exact Tamil spelling.',
    },
    {
      reason: 'Separated vowel signs (ெ, ே, ை, ொ, ோ) get reordered on low-contrast scans.',
      detail:
        'Tamil places certain vowel modifiers before or on both sides of the base consonant. Skewed scans, shadows, or tight line spacing can cause OCR to split a compound glyph into separate characters.',
    },
    {
      reason: 'Legacy non-Unicode Tamil fonts (such as Bamini or TAM) behave differently from OCR.',
      detail:
        'If your PDF already has selectable text that copies out as unreadable Latin gibberish, OCR is usually unnecessary—use the Tamil Font Converter (/tamil-font-converter) for digital legacy encodings.',
    },
    {
      reason: 'Handwritten pages, curved book spines, and stamped seals obscure fine curves.',
      detail:
        'Printed modern Tamil Unicode fonts scan far more cleanly than cursive notes, newspaper columns, or heavily rubber-stamped certificates.',
    },
  ],
  beforeUpload: [
    'Capture Tamil pages in even daylight with the phone held parallel to the page so lines remain level from edge to edge.',
    'Avoid heavily compressed messenger forwards when an original camera photo or 200–300 DPI PDF scan is available.',
    'Crop out dark table edges, staple marks, and adjacent newspaper columns so the OCR engine reads one column cleanly.',
    'Select English + Tamil mode whenever the page includes English abbreviations, dates, roll numbers, or web links.',
  ],
  mistakes: [
    {
      mistake: 'Running OCR on a Bamini-encoded digital PDF instead of converting its font encoding.',
      fix: 'Check if you can highlight text in the PDF viewer. If text is selectable but pastes as odd ASCII characters, convert it cleanly in Tamil Font Converter (/tamil-font-converter).',
    },
    {
      mistake: 'Skipping proofreading on look-alike Tamil letters (ல/ள/ழ, ர/ற, ந/ன/ண).',
      fix: 'Always inspect names, place names, and official numbers inside the editable text box before exporting to Word or pasting into an application.',
    },
    {
      mistake: 'Closing or refreshing the browser during the initial Tamil language-pack download.',
      fix: 'Wait for the first download to finish so the traineddata file caches locally; repeat sessions will skip re-downloading.',
    },
    {
      mistake: 'Feeding a 30-page scanned book in one go on a mobile browser.',
      fix: 'Work in small 1–5 page batches on phones to avoid running out of tab memory during page rasterization.',
    },
  ],
  deviceTips: {
    phone: [
      'Turn off flash glare on glossy magazine or textbook paper and use natural window light so pulli dots stay crisp without white-out spots.',
      'Use Document Scanner (/document-scanner) first if your phone photo has deep shadows or skewed corners.',
    ],
    laptop: [
      'Check extracted Tamil Unicode side-by-side against the original scan on a wider screen, especially around dates and reference codes.',
      'When saving to .docx, open the file in a Unicode-capable viewer with Noto Sans Tamil or Nirmala UI installed so glyphs display accurately.',
    ],
  },
  decisionTable: {
    title: 'Which Tamil Text Tool Should You Use?',
    subtitle: 'Pick OCR for scanned images and encoding conversion for legacy digital text.',
    columns: ['Document Situation', 'Best Tool', 'Notes'],
    rows: [
      ['Printed Tamil photo, circular, or image-only PDF', 'Tamil OCR (This Page)', 'Extracts Unicode (UTF-8) text locally with editable preview'],
      ['Digital Tamil text stuck in Bamini / TAM / TAB font', 'Tamil Font Converter (/tamil-font-converter)', 'Converts legacy encoded strings cleanly without pixel scanning'],
      ['Multi-page scanned Tamil PDF straight to Word', 'PDF to Word (/pdf-to-word)', 'Combines extraction and local OCR into .docx paragraphs'],
      ['Practice Tamil Unicode typing speed', 'Tamil Typing Test (/tamil-typing-test)', 'Browser-local Tamil typing practice without uploads'],
    ],
  },
  deepDiveSections: [
    {
      title: 'Synthetic Tamil OCR Reference Example',
      intro:
        'Our synthetic sample image (/samples/tamil-ocr-sample.png) uses Noto Sans Tamil Unicode to illustrate clean printed input with vowel signs, pulli dots, punctuation, and mixed Latin reference codes.',
      bullets: [
        'Use Tamil (tam) for pure Tamil pages and English + Tamil (eng+tam) to preserve codes such as DEMO-2026/028 and OCR.',
        'Always verify vowel combinations (கு, றூ, தே, பௌ, ட்) and similar-looking consonants (ல/ள/ழ) before using extracted text in formal drafts.',
        'This sample is fictional and contains no personal, student, or government applicant data.',
      ],
      templateBox: {
        label: 'Synthetic Sample Source Text (tam + eng)',
        text: 'அறிவிப்பு (மாதிரி ஆவணம்) · எண்: DEMO-2026/028 · தேதி: 26 டிசம்பர் 2026 · பொருள்: பொது நூலக வாசிப்பு அறை நேர மாற்றம். மாணவர்கள் மற்றும் வாசகர்களுக்குத் தெரிவிப்பது என்னவென்றால், வாசிப்பு அறை திங்கள் முதல் சனி வரை காலை 8:00 மணி முதல் மாலை 7:00 மணி வரை செயல்படும். உறுப்பினர் அட்டை மற்றும் பதிவு எண்ணை உடன் கொண்டு வரவும்.',
      },
    },
    {
      title: 'Troubleshooting Tamil OCR Output',
      intro:
        'If extracted Tamil characters appear broken, missing, or slow to load, run through these checks:',
      bullets: [
        'Question-mark boxes after downloading .txt: ensure your text editor opens the file as UTF-8 rather than ANSI/Latin-1.',
        'Broken spacing around Tamil words: try re-cropping tightly around one text block and avoid multi-column layouts in a single pass.',
        'First run slow or offline error: an internet connection is needed once to download the Tamil traineddata pack from this site; subsequent runs can use the local cache.',
        'Sideways or upside-down scan: rotate the photo upright before starting OCR.',
      ],
    },
  ],
  featuredGuides: [
    {
      to: '/blog/extract-tamil-hindi-text-ocr',
      label: 'Extract Tamil & Hindi Text with Browser OCR',
      description: 'Scanning, lighting, and language-selection tips for Indic text extraction.',
    },
    {
      to: '/blog/how-to-convert-bamini-to-unicode',
      label: 'How to Convert Bamini, TAM & TAB Tamil Fonts to Unicode',
      description: 'When to use font-encoding conversion instead of OCR.',
    },
  ],
  workedExample: {
    asset: '/samples/tamil-ocr-sample.png',
    alt: 'Synthetic Tamil Unicode notice sample image created for local OCR testing',
    caption:
      'Synthetic Tamil circular rendered with Noto Sans Tamil (zero personal data). Inspect or download this image to test local Tamil Unicode extraction right inside your browser.',
    width: 1600,
    height: 1040,
    fit: 'contain',
  },
  faqs: [
    {
      question: 'Does Tamil OCR support mixed Tamil and English text on the same page?',
      answer:
        'Yes. Select English + Tamil (eng+tam) in the language dropdown so Tamil paragraphs, English headings, email addresses, and alphanumeric codes are recognized together.',
    },
    {
      question: 'Should I use Tamil OCR or Tamil Font Converter for Bamini PDFs?',
      answer:
        'If text is already selectable in your PDF viewer and pastes out in Bamini/TAM encoding, use Tamil Font Converter (/tamil-font-converter) for cleaner results. Use Tamil OCR only for photos, scans, and image-only PDFs.',
    },
    {
      question: 'Does Tamil OCR guarantee exact spelling on old books or handwriting?',
      answer:
        'No. Older Tamil glyphs, faded newsprint, thin pulli dots, and handwriting can cause letter substitutions. Always proofread names, dates, and numbers in the editable preview before exporting.',
    },
    {
      question: 'Why does the Tamil language pack download on the first run?',
      answer:
        'Tesseract needs the trained Tamil model (tam.traineddata.gz) to recognize Tamil script locally. It downloads from this site once and can stay cached inside your browser for repeat offline use.',
    },
    {
      question: 'Can I export extracted Tamil text to Microsoft Word or Notepad?',
      answer:
        'Yes. Copy the UTF-8 Unicode output directly or download an editable .txt (UTF-8) or .docx Word file.',
    },
    {
      question: 'Are my Tamil documents uploaded to any external server?',
      answer:
        'No. All image rendering and OCR recognition run inside your browser WebAssembly runtime; your document bytes are never uploaded to a backend.',
    },
  ],
};
