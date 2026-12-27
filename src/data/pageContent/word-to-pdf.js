export default {
  path: '/word-to-pdf',
  intro:
    'Convert Microsoft Word (.docx) resumes, college assignments, bio-data, and formal letters into A4 or Letter PDFs locally in your browser without uploading files. English/Latin pages export as selectable vector text via Mammoth and jsPDF; Tamil, Hindi (Devanagari), and ₹ pages export as shaped visual page images using bundled Noto Sans fonts so vowel signs and conjuncts render properly.',
  steps: [
    'Select or drop your .docx file (resumes, assignments, or application letters) into the browser workspace.',
    'Choose A4 or Letter page size, margin width, and portrait or landscape orientation.',
    'Click Convert to PDF: English/Latin pages render as selectable vector text, while Tamil/Hindi/₹ pages render as high-resolution shaped page images (non-selectable).',
    'Inspect the page count and downloaded PDF in a viewer to confirm clean margins and readable fonts.',
  ],
  whyRejected: [
    {
      reason: 'Legacy binary .doc files uploaded instead of modern .docx.',
      detail:
        'Older Word 97–2003 (.doc) files use a proprietary binary format. Resave as .docx in Word, LibreOffice, or Google Docs before converting here.',
    },
    {
      reason: 'Complex floating text boxes, WordArt, or multi-level merged tables shift.',
      detail:
        'Browser-local DOCX-to-PDF conversion works best on clean single-column documents. Simplify floating shapes into standard paragraphs before exporting.',
    },
    {
      reason: 'Unsupported scripts or legacy non-Unicode Tamil/Hindi fonts.',
      detail:
        'Legacy fonts like Bamini or Kruti Dev do not map to Unicode glyphs—convert Tamil text to Unicode first. Tamil and Hindi (Devanagari) are supported via bundled Noto Sans visual rendering; 18 other scripts (including Telugu, Kannada, Malayalam, Bengali, and Arabic) are stopped cleanly to prevent garbled output.',
    },
  ],
  beforeUpload: [
    'Confirm your source file ends in .docx and uses single-column paragraphs/headings.',
    'Check that Tamil or Hindi text is stored in Unicode rather than legacy 8-bit fonts.',
    'For Tamil, Hindi, or ₹ pages, note that text is rendered as visual images (not selectable or searchable); keep the .docx for editing.',
  ],
  mistakes: [
    {
      mistake: 'Expecting a heavy multi-column brochure with floating graphics to convert identically.',
      fix: 'Use clean single-column layouts for resumes and assignments, or export directly from desktop Word for complex graphic brochures.',
    },
    {
      mistake: 'Forgetting to check KB size after converting a DOCX containing embedded photos.',
      fix: 'If your exported PDF exceeds a 200 KB portal cap, follow up with Formzilo’s local PDF Compressor.',
    },
    {
      mistake: 'Converting scanned images pasted inside a Word file and expecting searchable text.',
      fix: 'A pasted photo inside DOCX remains an image; run OCR if you need searchable text.',
    },
  ],
  deviceTips: {
    phone: [
      'Use A4 portrait mode for Indian college assignments, bio-data, and scholarship letters.',
      'Check the downloaded PDF in your phone’s PDF viewer before emailing or uploading.',
    ],
    laptop: [
      'Keep headings structured with Word Heading 1/2 styles so converted PDFs remain tidy and scannable.',
      'If a resume exceeds 1 page after conversion, tighten paragraph spacing in your DOCX and re-export.',
    ],
  },
  workedExample: {
    type: 'pdf',
    asset: '/samples/formzilo-compression-sample.pdf',
    alt: 'Synthetic Formzilo sample PDF illustrating selectable vector A4 conversion',
    caption:
      'Formzilo parses .docx structure locally via Mammoth. English/Latin pages export as selectable vector text, while Tamil/Hindi/₹ pages export as ~180 DPI visual page images to preserve script shaping.',
  },
  visualGuide: {
    type: 'word-to-pdf-preview',
    title: 'Before & After: DOCX Resume / Assignment to Selectable A4 PDF',
    subtitle: 'Clean single-column paragraphs, headings, and lists convert into crisp searchable PDF text.',
    notes: [
      'Best For: Resumes, bio-data, college assignments, cover letters, and text-based declarations.',
      'Regional Text Tip: Always use Unicode Tamil/Hindi fonts—legacy Bamini/Kruti Dev fonts should be converted to Unicode first.',
    ],
  },
  deepDiveSections: [
    {
      title: 'Word to PDF for Indian Exam Applications & Regional Language Documents',
      intro:
        'Indian students frequently convert Word documents for fresher resumes, college bonafide/project reports, and typed declarations. Watch for two common pitfalls:',
      bullets: [
        'Garbled Tamil or Hindi Text: If your .docx uses legacy Bamini, TAM, or Kruti Dev fonts, convert the text to Unicode first using Formzilo’s Tamil Font Converter (/bamini-to-unicode) so characters render cleanly.',
        'Embedded Passport Photos: If your bio-data DOCX includes a high-res 4 MB portrait, resize the photo first with Custom KB Resizer so the resulting PDF stays compact.',
      ],
    },
  ],
  featuredGuides: [
    {
      to: '/blog/convert-word-to-pdf-without-losing-formatting',
      label: 'Convert Word to PDF Without Losing Formatting',
      description: 'Clean margins, font fallback, and table tips for Indian applications.',
    },
    {
      to: '/blog/how-to-format-an-assignment-in-word',
      label: 'How to Format a College Assignment in Word',
      description: 'Margins, headings, and clean PDF export before submission.',
    },
  ],
  faqs: [
    {
      question: 'Can I convert a legacy .doc file here?',
      answer:
        'No. Only modern .docx files are supported locally. Open your .doc file in Word, Google Docs, or LibreOffice and save it as .docx first.',
    },
    {
      question: 'Does formatting survive Word to PDF conversion?',
      answer:
        'Standard headings, bold/italic text, bullet lists, and simple tables convert cleanly. Complex floating text boxes or multi-column layouts may simplify into linear order.',
    },
    {
      question: 'Is the exported PDF searchable and selectable?',
      answer:
        'For English and Latin-script pages, yes—jsPDF writes real selectable vector text. Pages containing Tamil, Hindi (Devanagari), or the ₹ symbol are rendered via browser Canvas at ~180 DPI as visual page images to preserve accurate shaping, so text on those pages cannot be selected, copied, searched (Ctrl+F), or read directly by screen readers without OCR.',
    },
    {
      question: 'Can I convert a scanned image pasted inside a Word document?',
      answer:
        'It will convert into a PDF page, though the embedded image remains non-searchable unless processed through OCR.',
    },
    {
      question: 'Are my Word files uploaded to a server?',
      answer:
        'No. Document parsing, font loading (from this site when Tamil/Hindi text is detected), and PDF generation run locally inside your browser.',
    },
  ],
};
