export default {
  path: '/compress-pdf-to-50kb',
  intro:
    'Shrink single-page PDF declarations, fee receipts, consent slips, and short scans to 50 KB or less directly inside your browser. Pre-set to Strong 50 KB target search with thumbnail rotate/delete controls and honest density warnings, it keeps private files completely on your device.',
  steps: [
    'Select a 1-page PDF (or a multi-page file you want to trim down first) from your phone or laptop.',
    'Use the page thumbnails to rotate sideways scans upright and delete any blank, terms, or cover pages.',
    'Keep Strong Mode selected with the 50 KB preset (or enter a custom KB limit) and click Compress PDF.',
    'Review the actual byte count and render DPI note, zoom into fine digits at 2× in Page Review, then download your PDF.',
  ],
  whyRejected: [
    {
      reason: 'Forcing 2 or more dense pages into 50 KB drops resolution sharply.',
      detail:
        'In our synthetic 2-page scan test (360.6 KB), hitting 50 KB forced downscaling to 0.9× (~65 DPI, 51,072 bytes)—degrading small serial numbers and matrix blocks. For multi-page scans, keep only 1 essential page or switch to 100 KB / 200 KB if your portal permits.',
    },
    {
      reason: 'Light structural mode cannot shrink embedded JPEG camera scans to 50 KB.',
      detail:
        'On our 1-page synthetic scan (182,684 bytes), Light mode only trimmed 8 bytes (to 182,676 bytes) because the weight sits inside the page photograph itself. Use Strong Mode to hit 50 KB.',
    },
    {
      reason: 'Decimal KB confusion (50,000 bytes vs. 51,200 bytes).',
      detail:
        'Strict upload portals sometimes check decimal 50,000 bytes rather than binary 51,200 bytes (50 KiB). Check the exact byte figure shown in the output summary before submitting.',
    },
  ],
  beforeUpload: [
    'Confirm your portal actually demands 50 KB rather than 100 KB or 200 KB—extra headroom preserves noticeably sharper small text.',
    'Crop away dark tables, desk edges, and excess blank margins before exporting your PDF.',
    'Inspect the smallest serial numbers, decimals, and signatures at 2× zoom inside the exported preview.',
    'Preserve untouched originals separately if a PDF holds a digital signature, because Strong Mode removes selectable text and invalidates signatures.',
  ],
  mistakes: [
    {
      mistake: 'Compressing a tiny 1–2 KB vector text PDF in Strong 50 KB mode.',
      fix: 'Strong Mode rasterizes text into JPEG images and can inflate tiny vector PDFs to tens of kilobytes. If your original PDF is already under 50 KB, upload the original unchanged.',
    },
    {
      mistake: 'Leaving a second blank or instructions page attached to a 1-page declaration.',
      fix: 'Delete every unnecessary page in the thumbnail bar first so the entire 50 KB budget serves your single essential sheet.',
    },
    {
      mistake: 'Assuming compressed scanned PDFs remain text-searchable.',
      fix: 'Strong Mode converts pages into JPEG images. Keep an untouched digital original whenever text searchability or accessibility is required.',
    },
  ],
  deviceTips: {
    phone: [
      'Capture 1-page slips in bright, shadow-free daylight so the page compresses cleanly even at tighter JPEG quality.',
      'Check downloaded bytes inside your Files app if a portal rejects an upload right around 49–50 KB.',
    ],
    laptop: [
      'Open Page Review after compression and use the 2× enlarged preview to compare fine digits side-by-side with your original.',
      'If 50 KB renders small text too soft, try trimming borders or switching to a cleaner scan in Document Scanner first.',
    ],
  },
  decisionTable: {
    title: 'Real Measured Results on Our Synthetic PDF Samples (Local Browser Engine)',
    subtitle: 'Exact outputs measured with Formzilo’s Chromium PDF engine — zero personal data.',
    columns: ['Synthetic Input', 'Mode / Target', 'Measured Output', 'Observed Quality Note'],
    rows: [
      ['sample-declaration-1page.pdf (182,684 B · 1 p.)', 'Light (Lossless)', '182,676 B (−0.0%)', 'Keeps structure; barely changes raster scan bytes'],
      ['sample-declaration-1page.pdf (182,684 B · 1 p.)', 'Strong · 50 KB', '49,876 B (−72.7%)', 'JPEG 39% · 1.5× · ~108 DPI (fine print check advised)'],
      ['sample-declaration-1page.pdf (182,684 B · 1 p.)', 'Strong · 100 KB', '100,271 B (−45.1%)', 'JPEG 88% · 1.5× · ~108 DPI (much crisper detail)'],
      ['sample-kyc-2page.pdf (369,303 B · 2 pp.)', 'Strong · 50 KB', '51,072 B (−86.2%)', 'JPEG 54% · 0.9× · ~65 DPI (visibly softer on 2 pages)'],
    ],
  },
  deepDiveSections: [
    {
      title: 'When 50 KB Is Realistic — And When to Avoid It',
      intro:
        'A 50 KB ceiling works best when a portal strictly caps a single clean sheet such as a fee receipt, handwritten undertaking, or short one-page declaration. It is poorly suited for multi-page mark sheets, dense bank statements, or micro-print certificates.',
      bullets: [
        'Good fit: 1-page high-contrast black-and-white declaration or simple fee slip.',
        'Borderline fit: 1-page photo ID or certificate carrying tiny registration digits—always zoom in after compression.',
        'Poor fit: 2+ dense pages with small tables or QR codes—prefer 100 KB (/compress-pdf-to-100kb) or 200 KB (/pdf-compressor) whenever the portal allows.',
      ],
    },
  ],
  featuredGuides: [
    {
      to: '/blog/light-vs-strong-pdf-compression',
      label: 'Light vs. Strong PDF Compression',
      description: 'Understand lossless stream cleanup versus raster target-KB compression.',
    },
    {
      to: '/blog/how-to-compress-pdf-to-specific-size',
      label: 'Choosing Between 50 KB, 100 KB & 200 KB PDFs',
      description: 'Practical guidelines for keeping scanned certificates legible.',
    },
  ],
  workedExample: {
    type: 'pdf',
    asset: '/samples/sample-declaration-1page.pdf',
    targetKb: 50,
    alt: 'Synthetic 1-page self-declaration scan sample for 50 KB local PDF compression',
    caption:
      'Run our real 50 KB Strong compression engine directly in your browser on this fictional 1-page declaration scan (182,684 bytes) to inspect exact output size and fine-print quality yourself.',
  },
  faqs: [
    {
      question: 'Why did my 50 KB PDF output show 49,876 bytes instead of 50,000?',
      answer:
        'Formzilo targets strictly below the binary 50 KiB boundary (51,200 bytes) and leaves safety margin using discrete JPEG quality steps. Checking the exact byte count helps satisfy strict decimal (50,000-byte) portals too.',
    },
    {
      question: 'Can a 2-page PDF stay sharp at 50 KB?',
      answer:
        'Usually not for dense text. In our synthetic 2-page test (369,303 bytes), squeezing into 50 KB lowered render density to 0.9× (~65 DPI). Use 100 KB or split the pages whenever possible.',
    },
    {
      question: 'Why did Light Mode barely shrink my 1-page scanned PDF?',
      answer:
        'Light Mode only strips metadata and rewrites PDF structure while keeping embedded images untouched. On our 1-page scan it changed 182,684 bytes to 182,676 bytes. Switch to Strong Mode to re-encode scan pixels.',
    },
    {
      question: 'Will my compressed 50 KB PDF still have selectable text?',
      answer:
        'No. Strong Mode renders pages as compressed JPEG images to reach 50 KB reliably. Keep your original PDF if selectable text or digital signatures are needed.',
    },
    {
      question: 'My original PDF is already 25 KB—should I compress it here?',
      answer:
        'No. Running Strong Mode on an already tiny vector PDF can rasterize and enlarge it. Upload your original file directly if it already fits under the portal limit.',
    },
    {
      question: 'Are my 50 KB declarations or receipts uploaded anywhere?',
      answer:
        'No. All PDF decoding, rendering, and compression run locally inside your browser tab with zero server uploads.',
    },
  ],
};
