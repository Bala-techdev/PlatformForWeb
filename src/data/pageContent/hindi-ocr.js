export default {
  path: '/hindi-ocr',
  intro:
    'Extract editable Hindi (Devanagari) Unicode text from scanned JPG, PNG, WebP images and multi-page PDF documents directly inside your browser. Pre-configured with the local Hindi OCR pack and English + Hindi bilingual mode, it keeps private notices, study notes, and exam papers completely on your device.',
  steps: [
    'Keep Hindi (hin) selected for pure Devanagari pages, or switch to English + Hindi (eng+hin) for bilingual circulars and question papers.',
    'Select a clear photo (JPG, PNG, WebP) or a scanned PDF up to 10 pages per batch directly from your device.',
    'Wait for the local WebAssembly OCR pass to finish; the first run fetches the public Hindi language pack once and can cache it locally.',
    'Inspect low-confidence highlights, correct any matra or conjunct mistakes in the editable text box, and export as .txt or Word (.docx).',
  ],
  whyRejected: [
    {
      reason: 'Tilted or curved pages break the Devanagari Shirorekha headline.',
      detail:
        'Hindi characters connect along the top horizontal bar (शिरोरेखा). Even a small camera tilt or page bend in a book photo can cause the OCR engine to split words or misread half-letters and conjuncts (संयुक्ताक्षर).',
    },
    {
      reason: 'Dim lighting blurs tiny vowel signs (matras) and nukta dots.',
      detail:
        'Shadows across photocopies often erase small marks such as इ/ई hooks, अनुस्वार dots, चंद्रबिंदु, and nukta characters (ज़, फ़, क़), leading to subtle spelling substitutions that need manual proofreading.',
    },
    {
      reason: 'Handwriting, decorative display fonts, and dense watermarks reduce legibility.',
      detail:
        'Tesseract is trained primarily on clean printed Devanagari typefaces. Cursive Hindi handwriting, ink stamps crossing text, or shaded exam-paper watermarks frequently introduce garbled characters.',
    },
    {
      reason: 'Mixed English headings or numbers can confuse pure Hindi mode.',
      detail:
        'Leaving the selector on Hindi-only when a circular mixes English reference IDs, URLs, or Latin abbreviations may produce Devanagari look-alike characters instead of Latin letters.',
    },
  ],
  beforeUpload: [
    'Photograph or scan pages flat under even daylight so the top horizontal bar of every line runs straight across the frame.',
    'Crop out table borders, spiral bindings, fingers, and unrelated side columns before running OCR on long passages.',
    'For scanned PDFs, use a crisp 200–300 DPI source and split long booklets into smaller batches of 1 to 10 pages.',
    'Check whether a PDF already contains selectable digital text first—if it does, extract text directly in PDF to Word (/pdf-to-word) instead of running OCR.',
  ],
  mistakes: [
    {
      mistake: 'Copying extracted Hindi Unicode without checking numbers, dates, and matras.',
      fix: 'Always compare roll numbers, dates, reference codes, and words containing half-letters (प्र, क्र, त्य, द्य) side-by-side against the original image inside the editor.',
    },
    {
      mistake: 'Reloading the tab during the first Hindi language-pack download.',
      fix: 'On the first run, the browser fetches the Hindi traineddata model from this site. Keep the tab open until the progress indicator finishes so it can cache locally for future offline runs.',
    },
    {
      mistake: 'Uploading sideways mobile photos directly into OCR.',
      fix: 'Rotate the image upright before selecting it; horizontal Devanagari recognition fails sharply on 90-degree rotated pages.',
    },
    {
      mistake: 'Running OCR on a password-protected circular PDF.',
      fix: 'Unlock your owned PDF locally first with Unlock PDF (/unlock-pdf), then pass the unlocked copy into Hindi OCR.',
    },
  ],
  deviceTips: {
    phone: [
      'Hold the camera directly above the page instead of shooting at an angle, and tap to focus on a mid-page line of Devanagari text.',
      'Process 1 to 4 pages at a time on budget Android phones to keep browser memory responsive during WebAssembly recognition.',
    ],
    laptop: [
      'Use a wide screen to place the original scan beside the editable text preview so matra corrections take seconds rather than scrolling back and forth.',
      'Export to .docx when you need formatted paragraphs in Microsoft Word, Google Docs, or LibreOffice; use .txt for plain Unicode pasting.',
    ],
  },
  decisionTable: {
    title: 'Choosing the Right Hindi & OCR Tool',
    subtitle: 'Match your input document type to the fastest browser-local workflow.',
    columns: ['Your File or Task', 'Recommended Tool', 'Why It Fits'],
    rows: [
      ['Scanned Hindi image or printed circular PDF', 'Hindi OCR (This Page)', 'Pre-selected hin model with bilingual eng+hin option and editable preview'],
      ['Bilingual Hindi + English textbook scan into Word', 'PDF to Word (/pdf-to-word)', 'Combines digital extraction and browser OCR into editable .docx'],
      ['Practice Hindi typing speed (Unicode / Mangal)', 'Hindi Typing Test (/hindi-typing-test)', 'Local WPM and accuracy practice with Devanagari passages'],
      ['Clean tilted, dark, or shadowed phone photo first', 'Document Scanner (/document-scanner)', 'Brightens paper background and exports clean pages before OCR'],
    ],
  },
  deepDiveSections: [
    {
      title: 'Synthetic Hindi OCR Reference Example',
      intro:
        'Below is the plain Unicode text encoded inside our synthetic sample notice (/samples/hindi-ocr-sample.png). Download or inspect the image to test Devanagari recognition locally and verify how your browser handles conjuncts, dates, and mixed Latin reference codes.',
      bullets: [
        'Use Hindi (hin) for pure Devanagari paragraphs; switch to English + Hindi (eng+hin) to keep DEMO-2026/014 and OCR in Latin script.',
        'Notice non-fatal Tesseract console parameter warnings can appear in Hindi mode without stopping Unicode text output—always judge quality by inspecting the extracted words.',
        'Printed modern Noto/Mangal-style text generally recognizes far more reliably than faded photocopies, ink stamps, or handwritten notebooks.',
      ],
      templateBox: {
        label: 'Synthetic Sample Source Text (hin + eng)',
        text: 'सार्वजनिक सूचना (नमूना दस्तावेज़) · संख्या: DEMO-2026/014 · दिनांक: 26 दिसम्बर 2026 · विषय: पुस्तकालय अध्ययन समय में संशोधन की सूचना। सभी विद्यार्थियों को सूचित किया जाता है कि सामान्य अध्ययन कक्ष सोमवार से शनिवार प्रातः 8:00 बजे से सायं 7:00 बजे तक खुला रहेगा। पहचान-पत्र और पंजीकरण संख्या साथ लाना आवश्यक है।',
      },
    },
    {
      title: 'Troubleshooting Common Hindi OCR Issues',
      intro:
        'When Hindi recognition looks noisy or stalls on a specific document, try these targeted fixes before re-running:',
      bullets: [
        'Stuck at downloading model: check your internet connection for the initial language-pack download only. Once cached locally, repeat OCR runs need no network transfer.',
        'Missing half-letters or broken matras: re-scan at higher contrast or crop a single paragraph block instead of feeding a dense two-column newspaper page at once.',
        'Garbled English codes (e.g., DEMO-2026/014): change the OCR language selector from Hindi (hin) to English + Hindi (eng+hin) and re-run the page.',
        'Low-memory crash on mobile: convert a long PDF into smaller page ranges or test one page at a time as PNG/JPG.',
      ],
    },
  ],
  featuredGuides: [
    {
      to: '/blog/extract-tamil-hindi-text-ocr',
      label: 'Extract Tamil & Hindi Text from Images and PDFs',
      description: 'Practical scanning, contrast, and bilingual selection advice for Indic OCR.',
    },
    {
      to: '/blog/why-a-scanned-pdf-needs-ocr',
      label: 'Why a Scanned PDF Needs OCR Before Editing',
      description: 'Learn the difference between image-only scans and selectable text layers.',
    },
  ],
  workedExample: {
    asset: '/samples/hindi-ocr-sample.png',
    alt: 'Synthetic Hindi Devanagari notice sample image created for local OCR testing',
    caption:
      'Synthetic Hindi notice rendered with Noto Sans Devanagari (zero personal data). Inspect the sample image or download it to run your own local Hindi OCR test without uploading any private file.',
    width: 1600,
    height: 1040,
    fit: 'contain',
  },
  faqs: [
    {
      question: 'Does Hindi OCR support mixed English and Hindi documents?',
      answer:
        'Yes. Select English + Hindi (eng+hin) before processing to recognize Devanagari paragraphs alongside English headings, acronyms, URLs, and reference numbers in the same page.',
    },
    {
      question: 'How accurate is browser-based Devanagari OCR on printed vs. handwritten text?',
      answer:
        'No OCR engine is error-free. Clean, straight, high-contrast printed Hindi text typically yields usable drafts that need quick proofreading of matras and conjuncts, while cursive handwriting, tilted phone shots, and faded photocopies produce substantially more errors.',
    },
    {
      question: 'Which image and PDF formats work with Hindi OCR?',
      answer:
        'You can select JPG, PNG, WebP images or scanned PDF documents (up to 10 pages per batch). Password-protected PDFs must be unlocked locally first using the Unlock PDF tool.',
    },
    {
      question: 'Why does the first Hindi OCR run take longer than later runs?',
      answer:
        'On first use, your browser downloads the Hindi Tesseract language model and WebAssembly core from this site. After caching locally, subsequent Hindi OCR jobs start much faster and avoid re-downloading the pack.',
    },
    {
      question: 'What export formats are available after extracting Hindi text?',
      answer:
        'You can copy UTF-8 Hindi Unicode text directly to your clipboard, or export the corrected text as a plain .txt file or an editable Microsoft Word (.docx) document.',
    },
    {
      question: 'Are my Hindi PDFs, ID scans, or notes uploaded to any server?',
      answer:
        'No. PDF rendering and Devanagari OCR execute locally inside your browser using WebAssembly. Only public OCR engine and language-pack files are downloaded from this site when needed.',
    },
  ],
};
