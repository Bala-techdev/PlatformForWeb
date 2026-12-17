export default {
  path: '/pdf-compressor',
  intro:
    'Compress a PDF in your browser, inspect the result, and choose a target that matches the destination form. Light mode preserves selectable text where possible; strong mode re-renders pages for size reduction. No target shown here is an official application limit.',
  steps: [
    'Choose a PDF and wait for its local page previews to load.',
    'Rotate pages that are sideways or remove pages the recipient does not need.',
    'Choose Light mode for a structural rewrite or Strong mode with a target you have confirmed for your task.',
    'Review the generated PDF, compare readability and byte size, and download only if it remains legible.',
  ],
  whyRejected: [
    {
      reason: 'The result does not meet the destination form’s current size limit.',
      detail:
        'The tool can target a size, but it cannot know the limit for your specific portal. Read the current instructions first and select that value yourself.',
    },
    {
      reason: 'Text or fine details become difficult to read after strong compression.',
      detail:
        'Strong mode rasterizes page content. Small print, stamps, QR codes, and signatures may lose detail, so inspect the output at useful zoom before submission.',
    },
    {
      reason: 'Unneeded pages remain in the file.',
      detail:
        'A blank scan or extra cover page consumes part of the output budget. Remove only pages that the recipient does not require.',
    },
    {
      reason: 'The PDF is encrypted or damaged.',
      detail:
        'A password-protected or malformed source may not render for editing. Resolve access with the document owner or create a fresh valid copy before processing.',
    },
    {
      reason: 'The user checks file size but not page integrity.',
      detail:
        'A small byte count is not enough. Open the exported document and check page order, orientation, legibility, and that no required information is missing.',
    },
  ],
  beforeUpload: [
    'Confirm the recipient’s current maximum size and allowed page count.',
    'Keep an untouched copy of the original PDF before removing or transforming pages.',
    'Decide whether searchable text matters; strong mode can turn text into page images.',
    'Inspect page order, rotation, stamps, signatures, and any QR code after compression.',
    'Open the downloaded file in a separate viewer before attaching it to a form.',
  ],
  mistakes: [
    {
      mistake: 'Choosing the demo target as though it were a portal rule.',
      fix: 'Read the destination instructions first. The example target is only an illustration; enter the actual limit required for your task.',
    },
    {
      mistake: 'Using strong mode when selectable text must be preserved.',
      fix: 'Try Light mode first. If it cannot meet the size target, compare a strong-mode output carefully and decide whether an image-only PDF is acceptable.',
    },
    {
      mistake: 'Compressing every page when some are unnecessary.',
      fix: 'Review thumbnails and remove only genuinely unneeded pages before processing; never remove a page required by the recipient.',
    },
    {
      mistake: 'Accepting the smallest result without checking readability.',
      fix: 'Zoom in on small print and codes. If they blur, try a higher target or keep the original and ask the recipient about an allowed alternative.',
    },
  ],
  deviceTips: {
    phone: [
      'Close unrelated large apps before processing a multi-page scan so the browser has memory available.',
      'Use the page thumbnails to remove accidental blank scans, then inspect the generated PDF in a viewer.',
      'Keep the original file in a separate folder so you can recover if a compressed version is not readable.',
    ],
    laptop: [
      'Use a larger display to compare fine text, seals, and QR codes at normal zoom before downloading.',
      'Keep the source and output in separate filenames; do not overwrite the original.',
      'For a very large file, split it only if the recipient permits separate documents and page order is preserved.',
    ],
  },
  workedExample: {
    type: 'pdf',
    asset: '/samples/formzilo-compression-sample.pdf',
    alt: 'Synthetic one-page Formzilo sample PDF with no personal information',
    caption:
      'This original synthetic page contains no real identity or application data. Run the existing strong-compression engine locally to see actual before-and-after byte counts; the demonstration target is not an official requirement.',
  },
  faqs: [
    {
      question: 'Does compression upload my PDF?',
      answer:
        'The supported compression operation runs in your browser. You can verify this by watching the Network panel while selecting and processing the file; the document itself should not be sent in a request.',
    },
    {
      question: 'What if my file is still too large?',
      answer:
        'Confirm the permitted size first, remove only unnecessary pages, and try a stronger setting while checking readability. Some documents cannot meet a very small target without losing detail.',
    },
    {
      question: 'Will strong compression preserve searchable text?',
      answer:
        'Strong mode renders pages into images, so text may no longer be selectable or searchable. Use Light mode when preserving text is more important than a large reduction.',
    },
    {
      question: 'Can I choose a size such as 200 KB?',
      answer:
        'The tool offers example target values, but you should select a target only after checking the current instructions for the form or recipient.',
    },
    {
      question: 'Can I remove or rotate pages?',
      answer:
        'Yes. Use the local page previews to rotate sideways pages or remove pages that are genuinely not needed before compression.',
    },
    {
      question: 'Can I compress a scanned PDF under 100 KB without blurring?',
      answer:
        'For a clean 1-page certificate or ID card, yes—especially after cropping dark edges. For 4+ dense pages of small text, 100 KB often blurs digits; check readability at 100% zoom or use a higher allowed cap.',
    },
    {
      question: 'What is the minimum readable size for a marksheet PDF?',
      answer:
        'A single-page marksheet typically stays sharp around 80–150 KB, whereas a 4–8 page semester marksheet bundle usually needs 250–500 KB to keep subject codes and CGPA digits legible.',
    },
  ],
  visualGuide: {
    type: 'pdf-compression-clarity',
    title: 'Over-Compressed vs. Readable PDF Output',
    subtitle: 'Why forcing too many pages into a tiny KB target breaks small digits and QR codes.',
    notes: [
      'Balanced Target: Roll numbers, decimal CGPA digits, and verification QR codes stay crisp.',
      'Over-Compressed: Aggressive downscaling smudges 0/8/B digits and makes QR codes unscannable.',
    ],
  },
  decisionTable: {
    title: 'Realistic KB Target by Document Type & Page Count',
    subtitle: 'Use this practical guide to pick a target KB that preserves legibility.',
    columns: ['Document & Pages', 'Realistic Target Range', 'Best Compression Mode'],
    rows: [
      ['1-Page Fee Receipt / Admit Card', '50 KB – 100 KB', 'Strong mode (single page retains clean readability)'],
      ['1–2 Page e-Aadhaar / PAN / Caste Cert', '100 KB – 200 KB', 'Light mode first; Strong 150 KB if still oversized'],
      ['4–8 Page Semester Marksheets', '250 KB – 500 KB', 'Strong mode with 200–500 KB target or split PDFs'],
      ['Digital Text-Only Word Export (1–5 Pages)', '50 KB – 200 KB', 'Light mode (keeps selectable, crisp vector text)'],
    ],
  },
  deepDiveSections: [
    {
      title: 'When to Split a PDF Instead of Compressing Further',
      intro:
        'If your PDF still looks blurry after reaching the portal’s KB cap, compressing harder will only destroy evidence.',
      bullets: [
        'Remove Unnecessary Pages First: Delete blank back pages or instruction cover sheets using the thumbnail trash button before compressing.',
        'Split Multi-Document Bundles: If the portal provides separate upload boxes (for example, 10th Marksheet and 12th Marksheet), split them with PDF Split & Rotate (/pdf-tools) instead of cramming both into one 200 KB file.',
        'Switch to Light Mode for Digital PDFs: Vector PDFs exported from Word or DigiLocker often shrink cleanly in Light mode without rasterizing text.',
      ],
    },
  ],
  featuredGuides: [
    {
      to: '/blog/how-to-compress-pdf-to-specific-size',
      label: 'How to Compress a PDF to 50 KB, 100 KB, or 200 KB',
      description: 'Compare Light vs. Strong compression on real exam documents.',
    },
    {
      to: '/blog/light-vs-strong-pdf-compression',
      label: 'Light Lossless vs. Strong Target-KB PDF Compression',
      description: 'Know which mode preserves selectable text vs. shrinks phone scans.',
    },
  ],
};
