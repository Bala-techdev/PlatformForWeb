export default {
  path: '/compress-pdf-to-100kb',
  intro:
    'Compress 1–2 page PDF certificates, KYC attachments, front-and-back IDs, and scholarship forms under 100 KB directly in your browser. Pre-set to Strong 100 KB target search with page thumbnails, rotation, deletion, and 2× detail inspection, every byte stays locally on your device.',
  steps: [
    'Select a 1–2 page certificate, ID, or application PDF from your phone or computer.',
    'Rotate any sideways scans upright and delete unnecessary trailing pages using the thumbnail controls.',
    'Keep Strong Mode active on the 100 KB preset (or adjust the custom KB box) and click Compress PDF.',
    'Verify the achieved byte count, inspect matrix blocks, seals, and small registration digits at 2× zoom, and download.',
  ],
  whyRejected: [
    {
      reason: 'Exceeding a strict 100,000-byte decimal limit with a 99–100 KiB file.',
      detail:
        'Some portals calculate 100 KB as 100,000 bytes instead of 102,400 bytes (100 KiB). Our 2-page synthetic sample landed at 101,572 bytes (99.2 KiB)—if a strict decimal portal rejects right near the edge, enter 95 KB manually.',
    },
    {
      reason: 'Trying to fit 4 or more dense pages into a single 100 KB PDF.',
      detail:
        'With 4+ pages sharing 100 KB, each page gets less than 25 KB, which softens official stamps and tabular marksheet digits. Split pages or use 200 KB (/pdf-compressor) if the portal permits.',
    },
    {
      reason: 'Uploading password-locked e-Aadhaar or e-PAN PDFs directly.',
      detail:
        'Encrypted PDFs cannot be rendered without the open password. Unlock your own file locally first with Unlock PDF (/unlock-pdf), then compress the unlocked copy.',
    },
  ],
  beforeUpload: [
    'Confirm whether the active form checks 100 KB decimal (100,000 B) or binary (102,400 B)—set Custom KB to 95 KB if unsure.',
    'Remove blank second sheets, instructions, or envelope margins before running compression.',
    'Enlarge exported pages at 2× zoom to inspect seals, small dates, and any QR/matrix codes.',
    'Keep an unmodified original copy whenever a document carries an official digital signature.',
  ],
  mistakes: [
    {
      mistake: 'Using 50 KB compression when the portal allows up to 100 KB.',
      fix: 'Use the full 100 KB budget—on our 1-page synthetic scan, 100 KB kept JPEG 88% versus JPEG 39% at 50 KB, preserving dramatically sharper fine print.',
    },
    {
      mistake: 'Compressing a digitally signed certificate without backing up the signed original.',
      fix: 'Rebuilding or rasterizing a PDF breaks cryptographic signatures. Archive the signed original separately.',
    },
    {
      mistake: 'Ignoring Light Mode for vector-only documents around 110–125 KB.',
      fix: 'Try Light Mode first on clean Word-exported text PDFs to see if structural cleanup alone preserves selectable text under 100 KB.',
    },
  ],
  deviceTips: {
    phone: [
      'Photograph front and back card scans separately in even daylight, crop tightly to card edges, and combine into a 2-page PDF before compressing to 100 KB.',
      'Very large raw PDFs (>50 MB) may process slowly on lower-RAM phones; split pages first if rendering stalls.',
    ],
    laptop: [
      'Use a wide monitor to inspect the 2× enlarged Page Review output side-by-side with your original file.',
      'Switch to 95 KB in Custom KB if a government upload widget enforces decimal 100,000 bytes strictly.',
    ],
  },
  decisionTable: {
    title: 'Real Measured Results: 100 KB vs. 50 KB on Synthetic Scans',
    subtitle: 'Exact outputs measured with Formzilo’s Chromium PDF engine — zero personal data.',
    columns: ['Synthetic Input', 'Mode / Target', 'Measured Output', 'Observed Quality Note'],
    rows: [
      ['sample-kyc-2page.pdf (369,303 B · 2 pp.)', 'Light (Lossless)', '369,297 B (−0.0%)', 'Keeps structure; barely changes embedded JPEG scans'],
      ['sample-kyc-2page.pdf (369,303 B · 2 pp.)', 'Strong · 100 KB', '101,572 B (−72.5%)', 'JPEG 44% · 1.5× · ~108 DPI (100 KiB; use 95 KB if decimal cap)'],
      ['sample-kyc-2page.pdf (369,303 B · 2 pp.)', 'Strong · 50 KB', '51,072 B (−86.2%)', 'JPEG 54% · 0.9× · ~65 DPI (visibly softer on small digits)'],
      ['sample-declaration-1page.pdf (182,684 B · 1 p.)', 'Strong · 100 KB', '100,271 B (−45.1%)', 'JPEG 88% · 1.5× · ~108 DPI (very crisp 1-page detail)'],
    ],
  },
  deepDiveSections: [
    {
      title: '100 KB Binary vs. Decimal Limit Check',
      intro:
        'A subtle real-world reason uploads right near 100 KB get rejected is the difference between 100 KiB (102,400 bytes) and 100 kB decimal (100,000 bytes). Checking the exact byte readout solves this immediately:',
      bullets: [
        'In our 2-page synthetic run, Strong 100 KB produced 101,572 bytes (99.2 KiB)—under 102,400 bytes but 1,572 bytes above 100,000 bytes.',
        'In our 1-page synthetic run, Strong 100 KB produced 100,271 bytes (97.9 KiB)—271 bytes above 100,000 bytes.',
        'Whenever a portal enforces a strict decimal 100,000-byte check, enter 95 KB in the Custom KB field for a safe cushion without losing meaningful clarity.',
      ],
    },
  ],
  featuredGuides: [
    {
      to: '/blog/make-pdf-under-200kb',
      label: 'Keep Certificate Scans Sharp Under Portal Limits',
      description: 'Lighting, cropping, and page-count tips before compression.',
    },
    {
      to: '/compress-pdf-to-50kb',
      label: 'Need Under 50 KB Instead? (1-Page Tool)',
      description: 'Dedicated 50 KB workspace for single-page slips and declarations.',
    },
  ],
  workedExample: {
    type: 'pdf',
    asset: '/samples/sample-kyc-2page.pdf',
    targetKb: 100,
    alt: 'Synthetic 2-page certificate and KYC scan sample for 100 KB local PDF compression',
    caption:
      'Run our real 100 KB Strong compression engine locally on this fictional 2-page scan (369,303 bytes, with an illustrative matrix block) to check exact output size and legibility at 2× zoom.',
  },
  faqs: [
    {
      question: 'Why might a 99.2 KB PDF still be rejected by a 100 KB upload box?',
      answer:
        'Some portals treat 100 KB as decimal 100,000 bytes rather than binary 102,400 bytes (100 KiB). Our 2-page test produced 101,572 bytes—if that happens, set Custom KB to 95 KB and re-export.',
    },
    {
      question: 'How much sharper is 100 KB than 50 KB on the same 1-page scan?',
      answer:
        'On our synthetic 1-page declaration (182,684 bytes), 100 KB held JPEG 88% at 1.5× (~108 DPI), while 50 KB dropped to JPEG 39% at 1.5×. Always use the highest ceiling your portal permits.',
    },
    {
      question: 'Can a 2-page front-and-back ID or certificate remain readable at 100 KB?',
      answer:
        'Yes in many cases when cropped cleanly around the card edges and photographed in bright light. Our 2-page synthetic scan kept 1.5× (~108 DPI) at JPEG 44%; inspect small digits and matrix blocks at 2× zoom.',
    },
    {
      question: 'What if my portal allows up to 200 KB?',
      answer:
        'Use the main PDF Compressor (/pdf-compressor) at 200 KB for extra clarity on multi-page mark sheets or dense fine print.',
    },
    {
      question: 'Why won’t my password-protected e-Aadhaar or e-PAN PDF compress?',
      answer:
        'Encrypted files must be opened with their known password first. Use Formzilo’s browser-local Unlock PDF tool (/unlock-pdf) on documents you own, then compress the unlocked copy.',
    },
    {
      question: 'Are my KYC documents uploaded to any cloud server?',
      answer:
        'No. PDF decoding, thumbnail previews, and target-KB compression execute 100% locally in your browser memory.',
    },
  ],
};
