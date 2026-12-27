/**
 * Original 500-700 word editorial content, mode comparisons, honest limitations,
 * privacy guarantees, and 5-8 FAQs per Document Tool route.
 */

const SHARED_PRIVACY =
  'Every file you drop into this Formzilo tool is decoded, transformed, and exported exclusively inside your browser RAM using Web Workers, HTML5 Canvas, pdf-lib, pdf.js, Mammoth, SheetJS, or JSZip. Zero bytes are ever uploaded to a remote server, and temporary object URLs are revoked as soon as you clear or leave the page.';

export const DOCUMENT_TOOL_CONTENT = {
  'pdf-compressor': {
    whatItDoes:
      'The Formzilo PDF Compressor shrinks oversized PDF documents directly inside your browser using two distinct engines: Light (lossless structural rewrite via pdf-lib that strips unused objects, compresses object streams, and keeps text selectable) and Strong (page-by-page rendering via pdf.js with adaptive JPEG binary search to hit strict KB limits such as 50 KB, 100 KB, or 200 KB). You can inspect thumbnails of every page, rotate sideways scans, delete unnecessary pages, or batch-compress multiple PDFs into a single ZIP archive.',
    howToTitle: 'How to Compress a PDF Without Uploading It',
    steps: [
      'Drop one or more PDF files (up to 50 MB recommended on phones) into the upload zone or tap to select from your device.',
      'Review the page thumbnails: delete blank or trailing pages and rotate any sideways scans before compressing.',
      'Choose Light mode to preserve selectable text, or Strong mode with a target KB preset (50 KB, 100 KB, 200 KB, 500 KB, 1 MB, 2 MB) for strict portal limits.',
      'Click Compress PDF, inspect the achieved file size and quality readout, and download the compressed PDF or batch ZIP.',
    ],
    limitationsTitle: 'Limitations & Quality Expectations',
    limitations: [
      'Best for scanned certificates, forms, and mixed image PDFs. Strong mode rasterizes pages to JPEG, which makes text inside the output PDF unselectable.',
      'If a 15-page high-density PDF is asked to fit under 50 KB, binary search will report honestly that the target is unreachable without making text unreadable.',
      'Password-protected PDFs with an open password must be unlocked first using the Unlock PDF tool before compression.',
    ],
    modeComparison: [
      {
        mode: 'Light (Lossless Rewrite)',
        bestFor: 'Digital PDFs exported from Word/Chrome where text must stay selectable.',
        tradeoff: 'Usually saves 5%–35%; cannot shrink multi-megabyte camera scans down to 100 KB.',
      },
      {
        mode: 'Strong (Target KB Search)',
        bestFor: 'Scanned mark sheets, ID proofs, and portal forms with strict 50–200 KB caps.',
        tradeoff: 'Rasterizes pages into JPEG images, so text is no longer selectable or searchable.',
      },
    ],
    comparisonTitle: 'Page Count vs. Expected Readability by Target KB',
    inputLabel: 'Document Length',
    outputLabel: 'Recommended Target & Expected Sharpness',
    formatComparison: [
      { aspect: '1 Page (Slip / Declaration)', inputValue: '1 A4 or cropped card scan', outputValue: '50 KB – 100 KB stays crisp and easily readable' },
      { aspect: '2 – 4 Pages (Certificate / Marksheet)', inputValue: '2–4 scanned A4 sheets', outputValue: '200 KB keeps seals, marks, and QR codes legible' },
      { aspect: '5 – 10 Pages (Multi-Page Dossier)', inputValue: '5–10 dense scanned pages', outputValue: '500 KB – 1 MB recommended to avoid soft small text' },
      { aspect: '10+ Pages (Digital Text PDF)', inputValue: 'Word/Chrome exported PDF', outputValue: 'Use Light mode first to preserve selectable vector text' },
    ],
    guidanceTitle: 'Practical Compression Tips',
    guidancePoints: [
      'Remove cover pages, blank backs, or unnecessary instruction sheets in the thumbnail strip before running Strong compression—every removed page leaves more kilobytes for important text.',
      'For multi-page mark sheets under 200 KB, prefer 1.0x–1.3x render scale first so stamps and QR codes remain legible.',
      'If Light mode barely reduces a PDF, it means the file is already dominated by high-resolution embedded JPEG/PNG scans—switch to Strong mode.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'What is the difference between Light and Strong PDF compression?',
        answer:
          'Light mode rewrites the PDF structure using pdf-lib, removing redundant objects and metadata while keeping all vector text selectable. Strong mode renders each page via pdf.js and runs an adaptive JPEG quality + scale binary search to hit exact KB targets, which makes text unselectable.',
      },
      {
        question: 'Why did Strong mode say my target KB is unreachable?',
        answer:
          'Every page has a minimum readable byte floor. Trying to squeeze 10 full-page scans under 50 KB exceeds physical JPEG limits; removing extra pages or choosing 200 KB solves this cleanly.',
      },
      {
        question: 'Can I rotate or delete pages before compressing?',
        answer:
          'Yes. Every uploaded PDF displays a page thumbnail strip where you can rotate individual pages 90 degrees or remove unwanted pages before compression starts.',
      },
      {
        question: 'Does batch PDF compression work offline?',
        answer:
          'Yes. Once loaded, both single-file and multi-file ZIP compression run completely offline inside your browser.',
      },
      {
        question: 'Is there a file size limit?',
        answer:
          'There is no hard server cap, though files above 50 MB on budget mobile phones can exhaust browser tab memory. Formzilo warns you above 50 MB so you can split large files first.',
      },
    ],
  },

  'compress-pdf-to-50kb': {
    whatItDoes:
      'The 50 KB PDF Compressor is tuned for ultra-strict single-page uploads—such as handwritten exam declarations, fee challans, ration card slips, or single-side ID proofs—where portals reject anything above 50 KB. Because 50 KB leaves almost no budget for uncompressed scanner bitmaps, Formzilo runs Strong mode directly inside your browser: rendering the page via pdf.js and iterating JPEG quality and scale via binary search until the final PDF bytes sit at or below 50 KB without uploading your file.',
    howToTitle: 'How to Shrink a 1-Page PDF Under 50 KB Locally',
    steps: [
      'Drop your single-page declaration, challan, or scanned ID PDF into the browser workspace.',
      'Delete any accidental blank second page in the thumbnail strip—at 50 KB, a spare blank page wastes half your budget.',
      'Keep the pre-selected 50 KB target in Strong mode and click Compress PDF.',
      'Open the downloaded PDF and zoom to 100% to verify names, numbers, and barcodes remain readable before uploading.',
    ],
    limitationsTitle: 'Quality Trade-Offs at 50 KB',
    limitations: [
      'A 50 KB cap is realistic only for 1-page (or occasionally 2-page) documents. Multi-page mark sheets will either blur heavily or report that 50 KB is unreachable without destroying legibility.',
      'On our synthetic 1-page test file (formzilo-compression-sample.pdf, 371.2 KB), Light structural rewrite via pdf-lib only trims object streams to 370.7 KB because the embedded scan dominates the bytes; Strong mode re-encodes the page canvas to reach <= 50 KB.',
      'Strong compression converts vector text into JPEG page images, so text is no longer selectable.',
    ],
    modeComparison: [
      {
        mode: 'Strong 50 KB Target',
        bestFor: '1-page declarations, payment receipts, and single-side ID scans under strict 50 KB limits.',
        tradeoff: 'Rasterizes text to JPEG; fine print below 8 pt softens if source scan is noisy.',
      },
      {
        mode: 'Need 2–4 Pages Instead?',
        bestFor: 'Certificates, PAN/Aadhaar KYC, or mark sheets that look soft at 50 KB.',
        tradeoff: 'Switch to the 100 KB PDF Compressor or full PDF Compressor for higher clarity.',
      },
    ],
    comparisonTitle: '50 KB Compression: Real Sample & Document Fit',
    inputLabel: 'Source PDF',
    outputLabel: 'Expected Result at 50 KB',
    formatComparison: [
      { aspect: '1-Page Sample (371.2 KB)', inputValue: 'Light mode: 370.7 KB (0.15% saved)', outputValue: 'Strong mode reaches <= 50 KB cleanly' },
      { aspect: '1-Page Receipt / Declaration', inputValue: 'Clean black-on-white scan', outputValue: 'Crisp legible text around 38–48 KB' },
      { aspect: '3+ Dense Scanned Pages', inputValue: 'Multi-page mark sheet', outputValue: 'Honest warning if 50 KB hurts readability—use 100 KB instead' },
    ],
    guidanceTitle: 'Getting Clear Text Under 50 KB',
    guidancePoints: [
      'Crop tight margins before converting camera photos to PDF so white wall space does not waste pixels.',
      'Read our guides on Light vs Strong PDF Compression and Making PDFs Under 200 KB when deciding between 50 KB and 100 KB.',
      'Need a larger cap or custom KB? Open the full PDF Compressor or switch to the 100 KB PDF Compressor.',
    ],
    privacyExplanation:
      'Your declaration, challan, or ID PDF stays strictly inside browser RAM. Zero bytes leave your device, and temporary object URLs are cleared automatically.',
    faqs: [
      {
        question: 'Can a 5-page PDF be compressed to 50 KB clearly?',
        answer:
          'Usually no. Five full A4 pages inside 50 KB leaves under 10 KB per page, which blurs small print. For multi-page documents, remove extra pages or use our 100 KB PDF Compressor or 200 KB preset.',
      },
      {
        question: 'Why did Light mode barely shrink my scanned 371 KB PDF?',
        answer:
          'Light mode only optimizes PDF object streams via pdf-lib (for example, 371.2 KB to 370.7 KB on our sample scan) while keeping embedded images intact. Hitting 50 KB on scans requires Strong mode.',
      },
      {
        question: 'Does the 50 KB PDF Compressor upload my file to a server?',
        answer:
          'Never. Both pdf.js rendering and JPEG binary search run locally in your browser.',
      },
      {
        question: 'What if the tool says 50 KB could not be reached?',
        answer:
          'Formzilo refuses to produce unreadable 2-pixel blurs. If your document is too dense for 50 KB, it outputs the smallest readable file and lets you try 100 KB or delete spare pages.',
      },
      {
        question: 'Can I switch to 100 KB or custom KB from this page?',
        answer:
          'Yes. You can tap any preset pill right inside the tool or visit the 100 KB PDF Compressor or main PDF Compressor directly.',
      },
    ],
  },

  'compress-pdf-to-100kb': {
    whatItDoes:
      'The 100 KB PDF Compressor is built for Indian KYC uploads (mutual fund e-PAN, Aadhaar, ration card), scholarship certificates, and job portal forms that cap PDFs at 100 KB. Instead of uploading private identity documents to cloud servers, Formzilo runs Strong target-KB compression locally in your browser—previewing every page, rotating sideways phone scans, and tuning JPEG quality via binary search until the output lands at or below 100 KB.',
    howToTitle: 'How to Compress a PDF to 100 KB Without Uploads',
    steps: [
      'Drop your Aadhaar, PAN, income certificate, or 1–2 page mark sheet PDF into the workspace.',
      'Check the thumbnail preview to rotate sideways scans and delete any unwanted cover or blank pages.',
      'Keep the pre-selected 100 KB Strong target and click Compress PDF.',
      'Verify the achieved file size (typically 82–98 KB) and zoom in on QR codes and registration numbers before downloading.',
    ],
    limitationsTitle: 'Quality Expectations at 100 KB',
    limitations: [
      'Ideal for 1 to 3 scanned pages. Above 4 dense pages, Strong compression lowers resolution further to stay under 100 KB.',
      'On our 1-page benchmark (formzilo-compression-sample.pdf, 371.2 KB), Light mode rewrites structure to 370.7 KB, whereas Strong mode re-encodes the rendered page cleanly under 100 KB with noticeably sharper text than 50 KB.',
      'If your e-Aadhaar or e-PAN PDF is password-locked, unlock it first with Formzilo Unlock PDF before compressing.',
    ],
    modeComparison: [
      {
        mode: 'Strong 100 KB Target',
        bestFor: '1–3 page PAN/Aadhaar KYC, caste/income certificates, and scholarship portals.',
        tradeoff: 'Rasterizes text into JPEG pages; double-check small QR codes at 100% zoom.',
      },
      {
        mode: 'Light Structural Rewrite',
        bestFor: 'Text-only Word/Chrome PDFs already around 110–130 KB that must keep selectable text.',
        tradeoff: 'Only trims 5%–35% on vector PDFs and barely shrinks camera-scan PDFs.',
      },
    ],
    comparisonTitle: '100 KB vs. 50 KB vs. 200 KB Comparison',
    inputLabel: 'Target Limit',
    outputLabel: 'Best Use Case & Clarity',
    formatComparison: [
      { aspect: '50 KB Preset', inputValue: '1-page receipt / declaration', outputValue: 'Maximum shrink; tightest budget for fine print' },
      { aspect: '100 KB Preset (This Page)', inputValue: '1–3 page KYC / certificate', outputValue: 'Balanced clarity for QR codes, stamps, and text' },
      { aspect: '200 KB Preset (/pdf-compressor)', inputValue: '2–5 page mark sheets', outputValue: 'Higher sharpness for multi-page university dossiers' },
    ],
    guidanceTitle: 'Tips for Legible 100 KB KYC & Certificate PDFs',
    guidancePoints: [
      'If your portal allows up to 200 KB, use the main PDF Compressor at 200 KB; use 100 KB when the form explicitly caps uploads at 100 KB.',
      'Read our guides on Light vs Strong PDF Compression and Making PDFs Under 200 KB for step-by-step scan tips.',
      'Need an even smaller 1-page file? Try the 50 KB PDF Compressor.',
    ],
    privacyExplanation:
      'Identity PDFs like Aadhaar and PAN never leave your phone or laptop. All PDF decoding, rendering, and compression run locally in browser memory.',
    faqs: [
      {
        question: 'Is 100 KB enough to keep an Aadhaar or PAN QR code readable?',
        answer:
          'Yes for 1–2 page documents. Compared to 50 KB, a 100 KB budget preserves significantly sharper QR modules and 12-digit numbers—always zoom in on the preview before submitting.',
      },
      {
        question: 'How does 100 KB Strong mode differ from Light mode on a 371 KB scan?',
        answer:
          'Light mode only rewrites PDF streams (371.2 KB to 370.7 KB on our sample scan), which will still fail a 100 KB portal limit. Strong mode re-encodes the page image via binary search to hit <= 100 KB.',
      },
      {
        question: 'Why does my password-protected e-Aadhaar fail to load?',
        answer:
          'Browsers cannot render encrypted PDFs without the open password. Use Formzilo Unlock PDF locally first, then compress the unlocked file to 100 KB.',
      },
      {
        question: 'Are my KYC documents uploaded to any cloud server?',
        answer:
          'No. Formzilo processes every PDF 100% locally in your browser with zero server uploads.',
      },
      {
        question: 'Where can I compress a PDF to 50 KB or 200 KB instead?',
        answer:
          'Switch directly inside the preset pills above, or open our 50 KB PDF Compressor or full PDF Compressor.',
      },
    ],
  },

  'compress-pdf-to-200kb': {
    whatItDoes:
      'This dedicated 200 KB PDF Compressor is pre-configured for Indian government recruitment, scholarship, and university portals (such as UPSC DAF, TNPSC, SSC, and state counselling uploads) that strictly reject any PDF larger than 200 KB. Instead of guessing quality percentages, Formzilo runs an adaptive binary search over JPEG quality and render scale inside your browser until the verified PDF byte count lands cleanly at or below 200 KB.',
    howToTitle: 'How to Compress a PDF to Under 200 KB',
    steps: [
      'Select or drop your PDF document (mark sheet, caste/community certificate, or multi-page application).',
      'Use the page thumbnails to remove any unnecessary pages or rotate sideways scans upright.',
      'Keep the pre-selected 200 KB target (Strong mode) and click Compress PDF.',
      'Verify the final size badge (e.g. 178 KB) and download your portal-ready PDF.',
    ],
    limitationsTitle: 'When 200 KB Quality May Differ',
    limitations: [
      'Best for 1 to 5 pages of scanned certificates or forms. Above 6 dense pages, text sharpness drops noticeably to fit inside 200 KB.',
      'Strong target-KB compression converts pages into JPEG bitmaps, so text becomes non-selectable.',
      'Encrypted PDFs requiring an open password cannot be compressed until unlocked.',
    ],
    modeComparison: [
      {
        mode: 'Strong 200 KB Target',
        bestFor: '1–5 page certificate PDFs for UPSC, TNPSC, SSC, and university portals.',
        tradeoff: 'Text becomes rasterized (image-based) inside the PDF.',
      },
      {
        mode: 'Light Structural Rewrite',
        bestFor: 'Text-only PDFs already close to 220–250 KB where selectable text is mandatory.',
        tradeoff: 'Cannot guarantee hitting 200 KB if large embedded scans are present.',
      },
    ],
    comparisonTitle: 'Page Count vs. Readability Under 200 KB',
    inputLabel: 'Page Count',
    outputLabel: 'Clarity at 200 KB Ceiling',
    formatComparison: [
      { aspect: '1 Page (ID / Single Certificate)', inputValue: '1 page (~200 KB budget)', outputValue: 'Very sharp; QR codes and small seals stay crisp' },
      { aspect: '2 – 3 Pages (Mark Sheet / Degree)', inputValue: '2–3 pages (~65–95 KB/page)', outputValue: 'Clear and readable for UPSC, TNPSC, and SSC uploads' },
      { aspect: '4 – 5 Pages (Combined Annexures)', inputValue: '4–5 pages (~40–50 KB/page)', outputValue: 'Readable if margins are cropped; inspect small digits' },
      { aspect: '6+ Pages (Long Booklet)', inputValue: '6+ dense pages', outputValue: 'Split or delete extra pages first for clean text' },
    ],
    guidanceTitle: 'Tips for Crisp 200 KB Certificates',
    guidancePoints: [
      'Crop excess dark borders from phone camera photos before converting to PDF so all 200 KB preserve text and official seals.',
      'If a 4-page PDF looks slightly soft at 200 KB, check if page 4 is a blank terms sheet you can delete in the thumbnail preview.',
      'Always open the downloaded PDF once and zoom into registration numbers and QR codes before portal submission.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'How many pages can fit cleanly inside a 200 KB PDF?',
        answer:
          'Typically 1 to 4 cleanly scanned A4 pages stay sharp and easily readable under 200 KB. Longer 8–10 page documents will need to be split or compressed at a lower resolution.',
      },
      {
        question: 'Will my 200 KB PDF keep selectable text?',
        answer:
          'Only in Light mode. To guarantee a hard 200 KB ceiling on scanned or image-heavy PDFs, Strong mode re-encodes pages as compressed JPEGs.',
      },
      {
        question: 'Why does the output sometimes land at 185 KB instead of 200 KB?',
        answer:
          'Binary search picks the highest quality step that stays strictly <= 200 KB (204,800 bytes) without risking an accidental 201 KB portal rejection.',
      },
      {
        question: 'Can I compress multiple PDFs to 200 KB at once?',
        answer:
          'Yes. Drop multiple PDFs and Formzilo compresses each one sequentially to <= 200 KB and bundles them into a ZIP file.',
      },
      {
        question: 'Are watermarks added to my 200 KB PDF?',
        answer:
          'Never. Your downloaded PDF contains only your pages with zero watermarks or branding.',
      },
    ],
  },

  'compress-pdf-to-100kb': {
    whatItDoes:
      'Designed specifically for strict 100 KB upload slots—commonly enforced for single-page income certificates, community certificates, bonafide letters, admit card attachments, and bank KYC forms—this tool pre-selects a 100 KB ceiling and runs adaptive scale + JPEG binary search directly inside your browser. You can inspect page thumbnails, delete trailing blank sheets, rotate sideways scans, and verify the exact byte size before downloading.',
    comparisonTitle: 'Page Count vs. Readability Under 100 KB',
    inputLabel: 'Page Count',
    outputLabel: 'Clarity at 100 KB Ceiling',
    formatComparison: [
      { aspect: '1 Page (Single Certificate / Slip)', inputValue: '1 page (~100 KB budget)', outputValue: 'Sharp text, stamps, and registration numbers' },
      { aspect: '2 Pages (Front & Back ID)', inputValue: '2 pages (~48 KB/page)', outputValue: 'Good legibility when cropped close to card edges' },
      { aspect: '3+ Pages (Multi-Page Scan)', inputValue: '3+ pages (<33 KB/page)', outputValue: 'Consider 200 KB or splitting pages if text is tiny' },
    ],
    howToTitle: 'How to Shrink a PDF Under 100 KB',
    steps: [
      'Drop your PDF into the workspace or tap to pick it from phone storage.',
      'Delete any extra pages in the thumbnail bar—100 KB works best for 1–2 pages.',
      'Click Compress PDF with the pre-selected 100 KB preset.',
      'Check the before/after size comparison and save your compressed PDF.',
    ],
    limitationsTitle: 'Honest Limits at 100 KB',
    limitations: [
      'Best for 1 to 2 page documents. Compressing 5+ pages into 100 KB leaves less than 20 KB per page, which blurs small print.',
      'Strong compression rasterizes pages to JPEG so text is not selectable.',
      'Very large raw PDFs (>50 MB) may slow down low-RAM phones during page rendering.',
    ],
    modeComparison: [
      {
        mode: 'Strong 100 KB Target',
        bestFor: '1–2 page KYC, caste, income, or ID PDFs with hard 100 KB limits.',
        tradeoff: 'Rasterizes text; automatically lowers scale if needed to fit 100 KB.',
      },
      {
        mode: 'Strong 200 KB Target',
        bestFor: '3–5 page mark sheets where 100 KB would blur fine numbers.',
        tradeoff: 'Slightly larger file size if your portal permits 200 KB.',
      },
    ],
    guidanceTitle: 'Getting Clear Text Under 100 KB',
    guidancePoints: [
      'Keep only the essential 1 or 2 pages in the PDF. Splitting a 6-page PDF first makes 100 KB compression dramatically sharper.',
      'High-contrast black-and-white or bright daylight scans compress much better at 100 KB than dim, shadowy phone photos.',
      'If the target is reported as unreachable, switch to 200 KB or split the PDF into separate files.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'Can a 3-page mark sheet fit in 100 KB?',
        answer:
          'Sometimes, if the pages are clean black-and-white text, but small table numbers may soften. For 3+ pages, 200 KB is safer if the portal allows it.',
      },
      {
        question: 'Does 100 KB compression upload my Aadhaar or PAN PDF?',
        answer:
          'No. Everything runs 100% locally in your browser memory with zero network transfer.',
      },
      {
        question: 'What happens if 100 KB is impossible for my file?',
        answer:
          'Formzilo reports the lowest achievable size and lets you know transparently instead of silently failing or returning a broken file.',
      },
      {
        question: 'Can I rotate a sideways page before compressing to 100 KB?',
        answer:
          'Yes, use the rotate button on any page thumbnail before clicking Compress.',
      },
      {
        question: 'Does this work on Android Chrome and iOS Safari?',
        answer:
          'Yes, all processing uses standard browser APIs and Web Workers/Canvas with 44px touch controls.',
      },
    ],
  },

  'compress-pdf-to-50kb': {
    whatItDoes:
      'Many portals enforce an ultra-tight 50 KB cap for single-page slips, declarations, receipts, or miniature ID PDFs. This page pre-configures the compressor to 50 KB and combines downscaling with JPEG quality binary search to squeeze single-page PDFs below 51,200 bytes while warning you honestly if a multi-page PDF cannot remain legible at 50 KB.',
    comparisonTitle: 'Page Count vs. Readability Under 50 KB',
    inputLabel: 'Page Count',
    outputLabel: 'Clarity at 50 KB Ceiling',
    formatComparison: [
      { aspect: '1 Page (Slip / Declaration / Receipt)', inputValue: '1 clean page (~50 KB budget)', outputValue: 'Legible signatures, stamps, and short text' },
      { aspect: '2 Pages (Dense Scan)', inputValue: '2 pages (~24 KB/page)', outputValue: 'Small print softens; crop white margins first' },
      { aspect: '3+ Pages', inputValue: '3+ pages', outputValue: 'Typically unreachable cleanly; split or use 100–200 KB' },
    ],
    howToTitle: 'How to Compress a PDF to 50 KB',
    steps: [
      'Upload a 1-page PDF (or use the thumbnail strip to delete extra pages down to 1 page).',
      'Confirm the 50 KB preset is selected.',
      'Click Compress PDF and wait for the adaptive scale + quality search to finish.',
      'Preview the achieved KB size and download your file.',
    ],
    limitationsTitle: 'Strict 50 KB Limitations',
    limitations: [
      'Best strictly for 1-page simple documents (receipts, short slips, single ID cards). Multi-page dense certificates generally cannot fit under 50 KB legibly.',
      'Strong compression rasterizes text and lowers render resolution when necessary to stay under 50 KB.',
      'If your PDF has heavy color backgrounds or 4+ pages, 50 KB may be unreachable.',
    ],
    modeComparison: [
      {
        mode: 'Strong 50 KB Target',
        bestFor: 'Single-page declarations, fee receipts, and compact slips.',
        tradeoff: 'Aggressive downscaling on dense pages; text is rasterized.',
      },
      {
        mode: 'Strong 100 KB Target',
        bestFor: 'Full A4 certificates with fine print or QR codes.',
        tradeoff: 'Double the byte budget for noticeably sharper small text.',
      },
    ],
    guidanceTitle: 'Tips for 50 KB PDFs',
    guidancePoints: [
      'Always reduce multi-page PDFs down to 1 page before targeting 50 KB.',
      'If you are starting from a JPG image, our Image to PDF tool with a 50 KB limit can also build a tight 1-page PDF directly.',
      'Inspect the downloaded 50 KB PDF at 100% zoom to confirm barcodes and signatures are still clear.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'Why did my 5-page PDF fail to reach 50 KB?',
        answer:
          '5 pages inside 50 KB allows under 10 KB per page, which is below the minimum readable JPEG + PDF wrapper size. Trim to 1 page or pick 100–200 KB.',
      },
      {
        question: 'Is 50 KB enough for a single-page receipt?',
        answer:
          'Yes, a clean single-page receipt or short letter usually fits comfortably between 30 KB and 48 KB.',
      },
      {
        question: 'Does Formzilo store my compressed PDFs?',
        answer:
          'No. Files stay strictly on your device and are cleared when you close the tab.',
      },
      {
        question: 'Can I batch compress multiple 1-page PDFs to 50 KB?',
        answer:
          'Yes, drop multiple 1-page PDFs and download them together in a ZIP.',
      },
      {
        question: 'Why is the output sometimes 44 KB instead of 50 KB?',
        answer:
          'The binary search chooses the highest quality step strictly under 50 KB so portals never reject it for exceeding the byte limit by a few bytes.',
      },
    ],
  },

  'word-to-pdf': {
    whatItDoes:
      'The Word to PDF Converter turns `.docx` documents into PDF files inside your browser. It parses `.docx` structure locally with Mammoth (headings, paragraphs, bold/italic styles, lists, simple tables, and embedded PNG/JPEG images). English/Latin pages are drawn as selectable vector text via jsPDF using built-in core fonts (Helvetica, Times, or Courier); pages containing Tamil, Hindi (Devanagari), or ₹ use locally bundled Noto Sans fonts rendered via browser Canvas at ~180 DPI as visual page images to preserve accurate shaping.',
    howToTitle: 'How to Convert Word (DOCX) to PDF Locally',
    steps: [
      'Drop or select a `.docx` file from your phone or computer.',
      'Choose page size (A4 or US Letter), orientation (Portrait or Landscape), margins, and Latin font (Helvetica, Times, or Courier).',
      'Click Convert to PDF and review the live preview, page count, and any script warning.',
      'Download your `.pdf` and verify line breaks in a viewer (keep the `.docx` for accessible editing if your file contains Tamil or Hindi).',
    ],
    limitationsTitle: 'Best for Simple Documents (Honest Limits)',
    limitations: [
      'Best for text documents, resumes, cover letters, assignments, and reports with standard headings, paragraphs, lists, and simple tables.',
      'Complex Word layouts—such as floating text boxes, SmartArt diagrams, multi-column grids, headers/footers, merged-cell tables, or custom proprietary fonts—may reflow or look different.',
      'Legacy binary `.doc` (Word 97-2003) files are not supported; save as `.docx` first. Tamil, Hindi (Devanagari), and ₹ pages export as ~180 DPI visual page images (not selectable, searchable, or directly screen-reader readable without OCR). Eighteen other scripts (including Telugu, Kannada, Malayalam, Bengali, and Arabic) are stopped cleanly to prevent garbled characters.',
    ],
    modeComparison: [
      {
        mode: 'Browser PDF (Mammoth + jsPDF)',
        bestFor: 'English/Latin resumes and letters needing selectable text, plus shaped Tamil/Hindi visual export without uploads.',
        tradeoff: 'Complex Word positioning simplifies to linear flow; Tamil/Hindi/₹ pages are rasterized (~180 DPI) and non-selectable.',
      },
      {
        mode: 'Desktop Word / LibreOffice Print',
        bestFor: 'Complex brochures, merged-cell legal forms, selectable Indic PDFs, and unsupported scripts.',
        tradeoff: 'Requires desktop software installed locally.',
      },
    ],
    guidanceTitle: 'Tips for Cleaner Word-to-PDF Output',
    guidancePoints: [
      'Use standard Word Heading 1/2/3 styles, bulleted lists, and simple unmerged tables for the cleanest PDF conversion.',
      'Choose Times font for academic assignments and Helvetica for clean modern resumes.',
      'Keep embedded photos under a few megabytes so mobile browsers convert multi-page documents quickly.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'Is the text inside the converted PDF selectable and searchable?',
        answer:
          'For English and Latin-script pages, yes—jsPDF renders vector text that you can highlight, copy, and search. Pages containing Tamil, Hindi (Devanagari), or ₹ are exported as ~180 DPI visual page images to preserve shaping, so text on those pages is not selectable, searchable, or directly readable by screen readers without OCR.',
      },
      {
        question: 'Are images inside my DOCX included in the PDF?',
        answer:
          'Yes, standard inline PNG/JPEG images embedded in `.docx` are extracted locally and placed into the PDF.',
      },
      {
        question: 'Why did a complex table or text box shift slightly?',
        answer:
          'Browser-side `.docx` conversion prioritizes privacy and selectable text over proprietary Microsoft Word layout engines. Floating text boxes and deeply nested merged cells are simplified into linear blocks.',
      },
      {
        question: 'Can I convert old `.doc` files?',
        answer:
          'Only modern `.docx` files (Office 2007+) are supported. Open `.doc` in Word or Google Docs and save as `.docx` first.',
      },
      {
        question: 'Does my resume or legal letter get uploaded anywhere?',
        answer:
          'Never. Both Mammoth parsing and jsPDF rendering happen locally in your browser.',
      },
    ],
  },

  'pdf-to-word': {
    whatItDoes:
      'The PDF to Word Converter extracts text coordinates, headings, bulleted lists, simple tables, and images from PDFs directly in your browser and builds an editable `.docx` file using the `docx` library. When you upload a scanned PDF that has no text layer, Formzilo detects it automatically and offers built-in Tesseract.js OCR with English, Tamil, and Hindi language packs (cached locally for offline use). You can review and edit extracted text before generating the `.docx`.',
    howToTitle: 'How to Convert PDF to Editable Word (DOCX)',
    steps: [
      'Upload a PDF file. Formzilo inspects whether pages contain a real text layer or scanned images.',
      'For text PDFs, text blocks are clustered into headings, paragraphs, lists, and simple tables automatically.',
      'For scanned PDFs, enable OCR, pick your language (English, Tamil, Hindi, or combined) and Fast vs Accurate mode.',
      'Edit any obvious typos in the live text preview, then click Download DOCX.',
    ],
    limitationsTitle: 'Accuracy Limits & Best Use Cases',
    limitations: [
      'Best for text-heavy PDFs, single-column letters, articles, and clear scanned pages.',
      'Multi-column magazines, complex mathematical equations, overlapping graphics, or handwritten scans will lose exact visual layout and require light editing in Word.',
      'First-time OCR downloads the selected language pack once and can cache it locally in your browser; Tamil/Hindi OCR takes longer on low-end phones.',
    ],
    modeComparison: [
      {
        mode: 'Direct Text Extraction (pdf.js)',
        bestFor: 'Digital PDFs with selectable text—instant, crisp, and preserves headings/lists.',
        tradeoff: 'Cannot read scanned paper photos that lack an embedded text layer.',
      },
      {
        mode: 'Tesseract OCR (EN / TA / HI)',
        bestFor: 'Scanned paper PDFs, camera scans, and image-only documents.',
        tradeoff: 'Slower (runs per page) and accuracy depends on scan contrast and straightness.',
      },
    ],
    guidanceTitle: 'Tips for Better PDF-to-Word & OCR Results',
    guidancePoints: [
      'Use the built-in editable preview before downloading `.docx` to quickly fix any header or OCR typo.',
      'For Tamil or Hindi scanned PDFs, pick Accurate OCR mode when scan contrast is low, or Fast mode for crisp 300 DPI scans.',
      'If a PDF has both text and tables you specifically want in Excel, use our PDF Table to Excel tool instead.',
    ],
    privacyExplanation:
      SHARED_PRIVACY +
      ' OCR language packs (English, Tamil, Hindi) are fetched from this site when you trigger OCR and may be cached on your device for offline reuse—your PDF itself never leaves your device.',
    faqs: [
      {
        question: 'How does Formzilo handle scanned PDFs with no selectable text?',
        answer:
          'When pdf.js detects zero text characters on a page, Formzilo offers built-in Tesseract.js OCR supporting English, Tamil, and Hindi directly in your browser.',
      },
      {
        question: 'Are Tamil and Hindi OCR supported offline?',
        answer:
          'After your first OCR run downloads the Tamil or Hindi traineddata pack into browser cache, subsequent runs work offline.',
      },
      {
        question: 'Can I edit extracted text before creating the Word file?',
        answer:
          'Yes! Formzilo displays an editable preview of the extracted paragraphs per page so you can fix typos before exporting `.docx`.',
      },
      {
        question: 'Will my exact PDF layout and fonts stay identical?',
        answer:
          'No browser converter replicates complex desktop publishing layouts identically. Formzilo focuses on clean editable paragraphs, headings, lists, and simple tables.',
      },
      {
        question: 'Can I cancel a long OCR job?',
        answer:
          'Yes, a Cancel button stops page processing cleanly at any time.',
      },
    ],
  },

  'text-to-excel': {
    whatItDoes:
      'Messy Data to Spreadsheet turns pasted text (from WhatsApp messages, web tables, PDFs, or plain `.txt`/`.csv`/`.xlsx` files) into a clean, structured Excel (`.xlsx`) or CSV file. It automatically detects delimiters (comma, tab, pipe `|`, semicolon, or multiple spaces), identifies the header row, cleans whitespace, removes blank rows, deduplicates chosen columns, normalizes Indian numbers (`1,00,000`) and `dd/mm/yyyy` dates, and lets you edit cells in a fast virtualised grid with undo/redo before downloading.',
    howToTitle: 'How to Convert Messy Text to Excel',
    steps: [
      'Paste messy text directly or drop a `.txt`, `.csv`, `.xlsx`, or `.pdf` file.',
      'Let Auto-Detect pick the delimiter (or override comma/tab/pipe/spaces) and inspect column types.',
      'Apply one-click cleanups: trim spaces, remove blank rows, fix Indian numbers/dates, standardize case, find & replace, or deduplicate.',
      'Review the Clean Report, edit any cell in the grid, and export styled `.xlsx` or `.csv`.',
    ],
    limitationsTitle: 'Limits & Edge Cases',
    limitations: [
      'Best for tabular text with consistent line breaks. Free-form paragraphs without column separators cannot be split automatically without a custom delimiter.',
      'Very large files (>50 MB or 100,000+ rows) may feel sluggish on mobile devices; the virtualised grid keeps rendering fast for thousands of rows.',
      'Ambiguous dates like `04/05/2026` assume Indian `dd/mm/yyyy` convention unless configured otherwise.',
    ],
    modeComparison: [
      {
        mode: 'Auto-Detect Delimiter',
        bestFor: 'Copied tables from websites, WhatsApp lists, TSV, CSV, and pipe-delimited logs.',
        tradeoff: 'If lines mix tabs and multiple spaces, manual delimiter override gives cleaner columns.',
      },
      {
        mode: 'PDF Table Extraction',
        bestFor: 'Text-based PDFs with tabular lists where you want to adjust column boundaries.',
        tradeoff: 'Requires selectable text in the PDF (not scanned image PDFs).',
      },
    ],
    guidanceTitle: 'Tips for Cleaning Messy Lists',
    guidancePoints: [
      'Use Undo/Redo freely while testing find-and-replace or column split/merge rules.',
      'Check the Clean Report badge to verify exactly how many blank rows, duplicate rows, and messy cells were fixed.',
      'Export to `.xlsx` when you want auto-fitted column widths and styled headers ready for Excel or Google Sheets.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'Can it clean numbers formatted like 1,00,000 or 2,50,000.50?',
        answer:
          'Yes. The Indian number normalizer strips grouping commas cleanly into standard numeric values so Excel formulas (`SUM`, `AVERAGE`) work immediately.',
      },
      {
        question: 'How does date standardization work?',
        answer:
          'Dates like `5/3/2026` or `05-03-2026` (`dd/mm/yyyy`) are normalized consistently to ISO `2026-03-05` or `05/03/2026` as selected.',
      },
      {
        question: 'Can I split one column (like Full Name) into two columns?',
        answer:
          'Yes. Use the Split/Merge Column control to split by space, comma, or custom separator, or merge two columns together.',
      },
      {
        question: 'Is my pasted customer or student data sent to a server?',
        answer:
          'Never. Parsing, cleaning, virtual grid editing, and SheetJS `.xlsx` generation run 100% locally in your browser.',
      },
      {
        question: 'What is the Clean Report?',
        answer:
          'It is an audit summary showing exact counts of blank rows removed, duplicate rows removed, spaces trimmed, and numbers/dates standardized.',
      },
    ],
  },

  'pdf-table-to-excel': {
    whatItDoes:
      'PDF Table to Excel extracts tabular data from text-based PDFs directly inside your browser. Using pdf.js coordinate clustering, it groups text items into rows and detects column boundaries automatically—then lets you fine-tune column split lines visually, pick a specific page range, clean formatting, and export a styled `.xlsx` or `.csv` file.',
    howToTitle: 'How to Extract a PDF Table into Excel',
    steps: [
      'Upload a text-based PDF containing tables (bank statements, fee schedules, exam merit lists).',
      'Select the page or page range you want to extract.',
      'Adjust the detected column split boundaries if any column merged or split unexpectedly.',
      'Clean spaces/numbers in the editable grid and download `.xlsx` or `.csv`.',
    ],
    limitationsTitle: 'Honest PDF Table Limits',
    limitations: [
      'Best for digital PDFs with selectable text. Scanned image-only PDFs do not have text coordinates—run them through PDF to Word (OCR) first.',
      'Tables with multi-line wrapped cells or slanted scanned baselines may need quick manual adjustment in the editable grid.',
      'Exported `.xlsx` contains clean values and auto-sized columns rather than PDF background colors.',
    ],
    modeComparison: [
      {
        mode: 'Coordinate Column Clustering',
        bestFor: 'Bank statements, invoices, exam result tables, and government PDF schedules.',
        tradeoff: 'Works only on PDFs with an embedded text layer.',
      },
      {
        mode: 'Paste Text to Excel',
        bestFor: 'Quickly pasting a copied table selection from a PDF viewer or website.',
        tradeoff: 'PDF copy-paste often loses tab alignment unless cleaned with our delimiter detector.',
      },
    ],
    guidanceTitle: 'Tips for Accurate PDF Table Extraction',
    guidancePoints: [
      'If two adjacent columns merge together, click to add or drag a column boundary between their X-coordinates.',
      'Use the Remove Blank Rows and Fix Indian Numbers options right after extraction to make numeric columns ready for `SUM`.',
      'For 50+ page PDFs, extract a few pages at a time on mobile devices for instant responsiveness.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'Why does PDF Table to Excel require selectable text?',
        answer:
          'It reads exact X/Y coordinates of text objects from the PDF via pdf.js. Pure image scans contain pixels instead of text coordinates.',
      },
      {
        question: 'Can I adjust column boundaries before downloading?',
        answer:
          'Yes, you can add, remove, or shift column X-positions and re-cluster the selected pages live.',
      },
      {
        question: 'Can I remove header/footer lines that repeat on every PDF page?',
        answer:
          'Yes, you can delete unwanted rows directly in the editable grid or filter/deduplicate them before export.',
      },
      {
        question: 'Does it support multi-page tables?',
        answer:
          'Yes, pick All Pages or a custom range like `1-5` and Formzilo combines extracted rows into one sheet.',
      },
      {
        question: 'Are financial statements safe to use here?',
        answer:
          'Yes. Nothing leaves your browser RAM—no server ever sees your PDF or exported Excel file.',
      },
    ],
  },

  'csv-cleaner': {
    whatItDoes:
      'The CSV Cleaner & Formatter fixes broken, messy `.csv` and `.txt` exports directly in your browser. It trims leading/trailing/double spaces, deletes blank rows, removes duplicates, fixes Indian number formatting (`1,00,000`) and `dd/mm/yyyy` dates, standardizes text case, runs find-and-replace, and lets you inspect every change in a Clean Report before exporting clean UTF-8 CSV or styled XLSX.',
    howToTitle: 'How to Clean a Messy CSV File',
    steps: [
      'Drop your `.csv` or `.txt` file (or paste raw CSV text).',
      'Verify the auto-detected delimiter (comma, semicolon, tab, or pipe).',
      'Toggle the cleanup rules you need (trim spaces, remove blank rows, fix numbers/dates, case, dedupe).',
      'Review the Clean Report and download your cleaned `.csv` or `.xlsx`.',
    ],
    limitationsTitle: 'CSV Limits & Notes',
    limitations: [
      'Best for standard tabular CSV/TSV files up to ~50 MB on desktop and ~20 MB on mobile.',
      'Deeply malformed files with unescaped quotes spanning multiple lines may require manual cell edits in the preview grid.',
    ],
    modeComparison: [
      {
        mode: 'Clean & Export CSV',
        bestFor: 'Re-importing into databases, portals, Tally, or Python/R scripts.',
        tradeoff: 'Plain CSV cannot store column widths or bold header styling.',
      },
      {
        mode: 'Clean & Export XLSX',
        bestFor: 'Sharing readable reports with auto-sized columns and styled headers.',
        tradeoff: 'Slightly larger binary file than plain CSV.',
      },
    ],
    guidanceTitle: 'CSV Cleanup Best Practices',
    guidancePoints: [
      'Use Trim Spaces + Remove Blank Rows first—invisible trailing spaces are the #1 reason `VLOOKUP` fails.',
      'Convert `dd/mm/yyyy` strings consistently before opening in US-locale Excel so dates do not flip month and day.',
      'Use Undo anytime if a find-and-replace rule matched more cells than intended.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'Why does Excel break Indian UTF-8 CSV files with Tamil or Hindi text?',
        answer:
          'Excel sometimes needs a UTF-8 BOM or `.xlsx` format for non-ASCII scripts. Exporting to `.xlsx` or UTF-8 CSV with BOM avoids garbled characters.',
      },
      {
        question: 'Can I undo a cleanup operation?',
        answer:
          'Yes, the grid maintains an undo/redo history stack while you work.',
      },
      {
        question: 'Does it preserve leading zeros like PIN codes or phone numbers?',
        answer:
          'Yes, unless you explicitly run number normalization on that column, string values keep leading zeros.',
      },
      {
        question: 'Can I fix semicolon-separated CSVs from European exports?',
        answer:
          'Yes, semicolon (`;`) is auto-detected and normalized cleanly to standard CSV or XLSX.',
      },
      {
        question: 'Are my CSV files stored anywhere?',
        answer:
          'No, all parsing and cleanup run locally in browser memory.',
      },
    ],
  },

  'remove-duplicates-excel': {
    whatItDoes:
      'Remove Duplicates from Excel & CSV lets you upload `.xlsx`, `.csv`, or `.txt` sheets, pick one or multiple key columns (such as Email, Phone, Roll Number, or Student ID), and strip duplicate rows locally in your browser. You see exact counts of duplicate rows removed in the Clean Report and can undo or edit before exporting.',
    howToTitle: 'How to Deduplicate an Excel or CSV Sheet',
    steps: [
      'Drop your `.xlsx` or `.csv` file (or paste tabular data).',
      'Select the column(s) that define uniqueness—or check All Columns for exact full-row deduplication.',
      'Click Remove Duplicates (optionally trimming spaces and ignoring case first).',
      'Inspect the Clean Report and export the deduplicated `.xlsx` or `.csv`.',
    ],
    limitationsTitle: 'Deduplication Limits',
    limitations: [
      'Keeps the first matching row and removes subsequent duplicates. Fuzzy spelling matches (like "Jon" vs "John") are not merged automatically.',
      'Formulas inside `.xlsx` are evaluated/exported as values when re-written via SheetJS.',
    ],
    modeComparison: [
      {
        mode: 'Trim + Case-Insensitive Dedupe',
        bestFor: 'Email lists, names, and registration numbers with inconsistent casing or trailing spaces.',
        tradeoff: 'Treats "ABC123" and "abc123 " as the same record.',
      },
      {
        mode: 'Exact Match Dedupe',
        bestFor: 'Case-sensitive IDs and strict audit logs.',
        tradeoff: 'Trailing spaces or case differences are treated as distinct.',
      },
    ],
    guidanceTitle: 'Tips for Reliable Deduplication',
    guidancePoints: [
      'Run Trim Extra Spaces before deduplicating so `"9876543210 "` and `"9876543210"` match properly.',
      'Choose a unique identifier column (like Roll No or Email) rather than Name alone to avoid accidentally dropping two different people with the same name.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'Which duplicate row is kept?',
        answer:
          'Formzilo keeps the first occurrence in top-to-bottom row order and removes later duplicates.',
      },
      {
        question: 'Can I deduplicate based on two columns combined (e.g. First Name + DOB)?',
        answer:
          'Yes, select multiple key columns and rows are only considered duplicates when all selected columns match.',
      },
      {
        question: 'Does it work on multi-sheet Excel workbooks?',
        answer:
          'You can pick which sheet from the `.xlsx` workbook to deduplicate.',
      },
      {
        question: 'Can I undo if I selected the wrong column?',
        answer:
          'Yes, click Undo to restore all removed rows immediately.',
      },
      {
        question: 'Is my contact or student list private?',
        answer:
          'Private—processing happens locally inside your browser without uploading your list.',
      },
    ],
  },

  'excel-csv-merger': {
    whatItDoes:
      'Excel & CSV Merger combines multiple `.xlsx` and `.csv` files into a single unified spreadsheet locally in your browser. It aligns columns by header name (or position), tracks source file names if needed, optionally removes duplicates across merged files, and exports one clean `.xlsx` or `.csv`.',
    howToTitle: 'How to Merge Multiple Excel & CSV Files',
    steps: [
      'Drop two or more `.xlsx` or `.csv` files into the upload zone.',
      'Choose whether to align columns by header name or append rows directly.',
      'Optionally run Cleanup / Deduplicate on the combined dataset.',
      'Download the merged `.xlsx` or `.csv` file.',
    ],
    limitationsTitle: 'Merging Limits',
    limitations: [
      'Best for files with matching or overlapping header columns. Complex Excel macros, charts, and cell formulas are not carried over into merged output.',
      'Keep total combined file size under ~50 MB on mobile browsers.',
    ],
    modeComparison: [
      {
        mode: 'Merge by Header Name',
        bestFor: 'Monthly reports or regional sheets where columns might be in slightly different orders.',
        tradeoff: 'Misspelled headers create separate columns until renamed.',
      },
      {
        mode: 'Export Merged XLSX',
        bestFor: 'Clean styled workbook ready for filtering and pivot tables.',
        tradeoff: 'Rebuilds cell styling cleanly rather than copying legacy macros.',
      },
    ],
    guidanceTitle: 'Tips Before Merging Sheets',
    guidancePoints: [
      'Check that header names match (e.g. `Phone` vs `Mobile`) before merging, or rename headers in the preview grid.',
      'Run Remove Duplicates after merging to catch overlapping records between two months.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'Can I merge a CSV file with an XLSX file together?',
        answer:
          'Yes! You can mix `.csv` and `.xlsx` files in the same merge batch.',
      },
      {
        question: 'What if one file has an extra column?',
        answer:
          'Header-based merging includes all unique columns and leaves missing cells blank in rows from files that lacked that column.',
      },
      {
        question: 'Does merging upload my spreadsheets?',
        answer:
          'No, SheetJS reads and merges every sheet strictly in browser RAM.',
      },
      {
        question: 'Can I remove duplicates across the merged files?',
        answer:
          'Yes, pick your key column in the Deduplicate panel right after merging.',
      },
      {
        question: 'Are column widths adjusted automatically?',
        answer:
          'Yes, `.xlsx` export calculates column widths automatically so text is not truncated.',
      },
    ],
  },

  'csv-to-excel': {
    whatItDoes:
      'CSV to Excel Converter transforms `.csv` and `.tsv` files into clean `.xlsx` workbooks directly inside your browser. It automatically detects comma, tab, semicolon, or pipe delimiters, lets you clean spaces or standardize dates, auto-sizes column widths, styles the header row, and exports a real `.xlsx` file via SheetJS.',
    howToTitle: 'How to Convert CSV to Excel (XLSX)',
    steps: [
      'Drop your `.csv` or `.txt` file into the tool.',
      'Verify the preview grid and detected delimiter.',
      'Optionally trim spaces, fix Indian numbers (`1,00,000`), or fix `dd/mm/yyyy` dates.',
      'Click Download XLSX to save a styled Excel spreadsheet.',
    ],
    limitationsTitle: 'Conversion Notes',
    limitations: [
      'Best for standard tabular CSV data. Excel formulas are not inferred from plain text unless explicitly formatted.',
      'Community SheetJS exports clean cell values, column widths, and structured sheets; advanced pivot tables are not generated automatically.',
    ],
    modeComparison: [
      {
        mode: 'Direct CSV to XLSX',
        bestFor: 'Fast conversion with auto column widths and clean UTF-8 handling.',
        tradeoff: 'Keeps existing spacing/formatting as-is unless cleanup toggles are enabled.',
      },
      {
        mode: 'Clean + Convert to XLSX',
        bestFor: 'Messy exports with extra spaces, blank rows, or comma-formatted numbers.',
        tradeoff: 'Modifies cell text according to selected cleanup rules (shown in Clean Report).',
      },
    ],
    guidanceTitle: 'Tips for CSV to Excel',
    guidancePoints: [
      'Enable Indian number normalization if numeric columns contain commas like `1,25,000` so Excel treats them as numbers.',
      'Review the column type badges (Number, Date, Text) in the preview header before exporting.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'Does CSV to Excel preserve Tamil, Hindi, and other Unicode text?',
        answer:
          'Yes. Exporting to `.xlsx` preserves Unicode scripts cleanly without Excel CSV encoding bugs.',
      },
      {
        question: 'Are column widths auto-fitted?',
        answer:
          'Yes, SheetJS `!cols` widths are computed from your longest cell values per column.',
      },
      {
        question: 'Can I clean duplicates before exporting to XLSX?',
        answer:
          'Yes, all Data Cleaner tools are available right above the preview grid.',
      },
      {
        question: 'Is there any row limit?',
        answer:
          'Browser RAM is the only limit; typical sheets up to 50,000+ rows convert smoothly.',
      },
      {
        question: 'Are my CSV files uploaded?',
        answer:
          'No, everything runs 100% locally in your browser.',
      },
    ],
  },

  'excel-to-csv': {
    whatItDoes:
      'Excel to CSV Converter converts `.xlsx` workbooks into clean, standard UTF-8 `.csv` files directly in your browser. Choose which worksheet tab to export, optionally clean spaces, blank rows, or duplicates, preview the rows in a virtualised grid, and download a clean `.csv` file with zero server upload.',
    howToTitle: 'How to Convert Excel (XLSX) to CSV',
    steps: [
      'Drop your `.xlsx` file into the upload area.',
      'Pick the worksheet tab if your workbook has multiple sheets.',
      'Preview the table and apply any optional cleanup (trim spaces, remove blank rows).',
      'Click Download CSV to save a clean UTF-8 `.csv` file.',
    ],
    limitationsTitle: 'Excel to CSV Limitations',
    limitations: [
      'CSV is a plain-text single-sheet format: charts, colors, macros, and multiple tabs cannot be stored in one `.csv` file.',
      'Formulas are exported as their cached/evaluated values.',
    ],
    modeComparison: [
      {
        mode: 'Standard UTF-8 CSV',
        bestFor: 'Uploading to web portals, databases, Tally, or Python/SQL tools.',
        tradeoff: 'Plain text only—no colors, widths, or multi-sheet support.',
      },
      {
        mode: 'Split Sheet by Column',
        bestFor: 'When you need separate CSV files per department, branch, or category.',
        tradeoff: 'Downloads a ZIP archive containing one CSV per unique value.',
      },
    ],
    guidanceTitle: 'Tips for Clean CSV Exports',
    guidancePoints: [
      'Always remove trailing blank rows before uploading CSVs to strict government or banking bulk-upload portals.',
      'Check dates and phone numbers in the preview grid to ensure Excel did not store unexpected scientific notation.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'Can I pick a specific sheet from a multi-tab Excel file?',
        answer:
          'Yes, a sheet selector appears automatically whenever your `.xlsx` workbook has multiple tabs.',
      },
      {
        question: 'Does it work offline?',
        answer:
          'Yes, SheetJS runs completely offline in your browser once the page is cached.',
      },
      {
        question: 'Are quotes and commas inside cells escaped properly?',
        answer:
          'Yes, standard RFC-4180 CSV quoting wraps cells containing commas, quotes, or newlines.',
      },
      {
        question: 'Can I edit cells before exporting CSV?',
        answer:
          'Yes, click any cell in the preview grid to edit it directly.',
      },
      {
        question: 'Is my Excel file uploaded anywhere?',
        answer:
          'Never. Your workbook never leaves your device.',
      },
    ],
  },

  'split-sheet-by-column': {
    whatItDoes:
      'Split Sheet by Column Value takes any `.xlsx` or `.csv` table, lets you pick a grouping column (such as Department, District, Branch, or Exam Center), and splits the rows into separate `.xlsx` or `.csv` files—one per unique value—bundled into a single ZIP download locally in your browser.',
    howToTitle: 'How to Split an Excel or CSV Sheet by Column',
    steps: [
      'Upload your `.xlsx` or `.csv` spreadsheet.',
      'Select the column you want to split by and preview the unique groups and row counts.',
      'Choose whether each split file should be `.xlsx` or `.csv`.',
      'Click Split & Download ZIP to generate all files locally.',
    ],
    limitationsTitle: 'Splitting Limits',
    limitations: [
      'Best when the chosen column has a reasonable number of unique groups (e.g. 2 to 200 groups). Splitting by a unique ID column with 10,000 distinct values would generate 10,000 tiny files.',
      'Rows with an empty value in the split column are grouped cleanly into `Uncategorized`.',
    ],
    modeComparison: [
      {
        mode: 'Split to XLSX Files (ZIP)',
        bestFor: 'Distributing formatted department/branch sheets to team members.',
        tradeoff: 'Slightly larger ZIP than CSV.',
      },
      {
        mode: 'Split to CSV Files (ZIP)',
        bestFor: 'Lightweight data imports per category.',
        tradeoff: 'Plain text without auto column widths.',
      },
    ],
    guidanceTitle: 'Tips Before Splitting',
    guidancePoints: [
      'Run Trim Spaces + Standardize Case first so `"Chennai"` and `"chennai "` are grouped into one file instead of two.',
      'Preview the group summary count before downloading the ZIP.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'Are headers kept in every split file?',
        answer:
          'Yes, the original header row is included at the top of every generated file.',
      },
      {
        question: 'What happens if some rows have a blank value in the chosen column?',
        answer:
          'They are placed together in an `empty-or-blank` file so no data is silently lost.',
      },
      {
        question: 'Can I clean typos in the group column before splitting?',
        answer:
          'Yes, use Find & Replace or Trim Spaces in the cleaner panel before splitting.',
      },
      {
        question: 'Does splitting work with Tamil or Hindi column values?',
        answer:
          'Yes, Unicode values are handled cleanly and file names are sanitized safely for Windows/macOS/Android.',
      },
      {
        question: 'Is any spreadsheet data uploaded?',
        answer:
          'No, SheetJS and JSZip execute entirely in browser memory.',
      },
    ],
  },

  'word-document-formatter': {
    whatItDoes:
      'The Word Document Formatter cleans and styles `.docx` files directly inside your browser by editing the underlying DOCX XML (`word/document.xml` and `word/styles.xml`) via JSZip. Because it edits XML in place whenever possible, your existing embedded images, headers, and structure are preserved while applying clean alignment, font family/size, line spacing, paragraph spacing, margins, first-line indent, page numbers, and extra-space/blank-line cleanup. You can download both `.docx` and `.pdf`.',
    howToTitle: 'How to Format a Word Document (DOCX) Locally',
    steps: [
      'Upload a `.docx` file (or paste plain text to generate a new formatted `.docx`).',
      'Pick a saved preset (Assignment/Thesis, Modern Resume, Official Letter, Tamil Document) or customize alignment, font, size, line spacing, margins, and indents.',
      'Toggle Extra Space & Blank Line Cleanup or Add Page Numbers if needed.',
      'Inspect the before/after preview and download `.docx` or export `.pdf`.',
    ],
    limitationsTitle: 'DOCX Formatting Limits',
    limitations: [
      'Best for standard text documents, assignments, letters, and resumes. Deeply nested WordArt, complex custom themes, or tracked-changes markup may behave inconsistently.',
      'When plain text is pasted instead of uploading a `.docx`, Formzilo builds a fresh `.docx` via the `docx` library.',
      'PDF export uses our browser Word-to-PDF engine, so complex floating boxes simplify to clean linear flow.',
    ],
    modeComparison: [
      {
        mode: 'In-Place DOCX XML Edit (JSZip)',
        bestFor: 'Existing `.docx` files with images, tables, or existing sections you want to preserve.',
        tradeoff: 'Targets standard paragraph/section XML nodes.',
      },
      {
        mode: 'Fresh DOCX Generation',
        bestFor: 'Pasted plain text or ChatGPT/notes text you want to turn into a clean formatted `.docx`.',
        tradeoff: 'Starts from clean uniform paragraphs.',
      },
    ],
    guidanceTitle: 'Formatting Tips',
    guidancePoints: [
      'Save your own favorite formatting rule combination locally as a custom preset for repeat assignments.',
      'Enable Remove Extra Blank Lines when pasting text from PDFs or web pages that inserted double line breaks.',
      'Use the Tamil Document preset (`Nirmala UI` / `Latha`) for clean Tamil Unicode spacing.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'Will formatting my DOCX delete embedded images or logos?',
        answer:
          'No. Because Formzilo edits the DOCX XML package in place via JSZip, embedded media inside `word/media/` stays intact.',
      },
      {
        question: 'Can I save my university’s custom formatting rules?',
        answer:
          'Yes, you can edit any preset and save custom presets locally in your browser `localStorage`.',
      },
      {
        question: 'Does it fix double spaces and empty paragraphs?',
        answer:
          'Yes, toggling extra space and blank line cleanup removes redundant spaces and empty paragraphs automatically.',
      },
      {
        question: 'Can I download the formatted document directly as PDF too?',
        answer:
          'Yes, click Download PDF to pass the formatted document through our local Word-to-PDF engine.',
      },
      {
        question: 'Are my assignments or letters uploaded?',
        answer:
          'Never. Both XML editing and PDF export stay 100% inside your browser.',
      },
    ],
  },

  'justify-text-online': {
    whatItDoes:
      'Justify Text & DOCX Online instantly applies clean left, center, right, or full-justified paragraph alignment to `.docx` files or pasted text—removing stray double spaces, ragged line breaks, and inconsistent spacing—then exports a ready-to-submit `.docx` or `.pdf` right in your browser.',
    howToTitle: 'How to Justify Text or a Word Document',
    steps: [
      'Upload a `.docx` file or paste your unformatted text.',
      'Confirm Justify alignment (or switch to Left/Center/Right) and set font, size, and line spacing.',
      'Enable Clean Extra Spaces and Remove Blank Lines to fix messy copy-paste gaps.',
      'Preview the clean justified layout and download `.docx` or `.pdf`.',
    ],
    limitationsTitle: 'Justification Notes',
    limitations: [
      'Full justification works best on multi-line paragraphs. Very short single-line headings look cleaner when kept Left or Center aligned.',
      'PDF export uses browser vector layout; complex floating Word shapes are simplified.',
    ],
    modeComparison: [
      {
        mode: 'Justified + 1.5 Spacing',
        bestFor: 'Essays, college assignments, project reports, and formal petitions.',
        tradeoff: 'Can create wide word gaps in narrow columns with long URLs.',
      },
      {
        mode: 'Left-Aligned + 1.15 Spacing',
        bestFor: 'Resumes, cover letters, and technical notes.',
        tradeoff: 'Right edge remains ragged (which is preferred for modern CVs).',
      },
    ],
    guidanceTitle: 'Tips for Clean Justified Documents',
    guidancePoints: [
      'Always clean extra spaces before justifying; double spaces look magnified when Word stretches lines to both margins.',
      'Use `0.5 in` first-line indent or `6–8 pt` space-after paragraphs so justified blocks remain easy to scan.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'Why does pasted text from a PDF look broken before justifying?',
        answer:
          'PDF copy-paste often inserts hard line breaks at the end of every line and extra spaces. Our cleanup options strip extra spaces and blank lines cleanly.',
      },
      {
        question: 'Can I export directly to PDF after justifying?',
        answer:
          'Yes, download either `.docx` or `.pdf` locally.',
      },
      {
        question: 'Does it preserve existing bold headings and images in `.docx`?',
        answer:
          'Yes, `.docx` XML editing preserves embedded images and run formatting.',
      },
      {
        question: 'Can I use Tamil or Hindi text?',
        answer:
          'Yes, Unicode Tamil and Hindi text are preserved in `.docx` output; pick the Tamil Document preset for `Nirmala UI` font metadata.',
      },
      {
        question: 'Is my text stored anywhere?',
        answer:
          'No, everything runs locally in your browser.',
      },
    ],
  },

  'assignment-format-tool': {
    whatItDoes:
      'The Assignment Format Tool is pre-configured with standard university assignment and thesis formatting: Times New Roman 12pt, 1.5 line spacing, justified body alignment, 1-inch margins, optional 0.5-inch first-line indent, and page numbers. Upload your `.docx` draft or paste raw text, tweak any rule if your department differs, and download a submission-ready `.docx` or `.pdf`.',
    howToTitle: 'How to Format an Assignment in Seconds',
    steps: [
      'Upload your `.docx` draft or paste your assignment text.',
      'Review the pre-loaded Assignment / Thesis preset (Times New Roman 12pt, 1.5 spacing, 1-inch margins, justified).',
      'Adjust margins, font size, or page numbers if your college rubric specifies different values, and save your own custom preset if needed.',
      'Download your formatted `.docx` or `.pdf` locally.',
    ],
    limitationsTitle: 'Assignment Formatting Limits',
    limitations: [
      'Best for text essays, reports, and dissertations. Complex bibliography plugins (like Zotero field codes) or equation objects may not style identically.',
      'Always review page breaks and table widths in Word or LibreOffice before final binding/submission.',
    ],
    modeComparison: [
      {
        mode: 'Assignment / Thesis Preset',
        bestFor: 'University essays, lab reports, and dissertation chapters.',
        tradeoff: 'Applies uniform body typography; keep manual cover-page centering if needed.',
      },
      {
        mode: 'Tamil Document Preset',
        bestFor: 'Tamil-medium assignments using Nirmala UI / Latha 12pt at 1.5 spacing.',
        tradeoff: 'Requires Tamil Unicode text (not legacy Bamini font encoding).',
      },
    ],
    guidanceTitle: 'Academic Submission Checklist',
    guidancePoints: [
      'Enable page numbers for any assignment longer than 3 pages.',
      'Run Clean Extra Spaces to remove AI/web copy-paste artifacts before exporting.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'What are the default Assignment preset settings?',
        answer:
          'Times New Roman 12pt, 1.5 line spacing, justified alignment, 1-inch margins on all sides, 0.5-inch first-line indent, and bottom page numbers.',
      },
      {
        question: 'Can I customize it for Arial 11pt or 1.25-inch left margin?',
        answer:
          'Yes, all sliders and dropdowns are editable and you can save your college’s rule as a reusable local preset.',
      },
      {
        question: 'Will my inserted diagrams/images in `.docx` be kept?',
        answer:
          'Yes, JSZip XML editing preserves images inside your `.docx`.',
      },
      {
        question: 'Can I convert the formatted assignment to PDF right away?',
        answer:
          'Yes, use the Download PDF button on the same screen.',
      },
      {
        question: 'Are my assignment drafts private?',
        answer:
          'Private—files stay inside your browser with no server upload.',
      },
    ],
  },

  'pdf-to-jpg': {
    whatItDoes:
      'PDF to JPG / PNG renders every page of a local PDF into crisp JPG or PNG images inside your browser using pdf.js. Choose output format (JPG or PNG), render scale/quality, preview every rendered page, and download individual images or all pages bundled in a ZIP archive.',
    howToTitle: 'How to Convert PDF Pages to JPG or PNG',
    steps: [
      'Drop your PDF file into the upload zone.',
      'Select JPG (smaller file size) or PNG (lossless crisp text) and pick render quality/scale (1x, 1.5x, 2x).',
      'Click Convert Pages and watch live per-page progress.',
      'Download individual page images or click Download All (ZIP).',
    ],
    limitationsTitle: 'Memory & Resolution Limits',
    limitations: [
      'Best for PDFs up to 30–40 pages on mobile phones. Rendering 100+ pages at 2x scale in one pass can exhaust mobile browser memory; use page ranges for huge PDFs.',
      'Password-protected PDFs must be unlocked first.',
    ],
    modeComparison: [
      {
        mode: 'JPG (85–92% Quality)',
        bestFor: 'Sharing pages on WhatsApp, exam uploads, and compact ZIP downloads.',
        tradeoff: 'Slight lossy compression around tiny text at low quality.',
      },
      {
        mode: 'PNG (Lossless)',
        bestFor: 'Screenshots, diagrams, signatures, and crisp black-and-white text.',
        tradeoff: 'Larger file size per page than JPG.',
      },
    ],
    guidanceTitle: 'Tips for Sharp PDF-to-Image Output',
    guidancePoints: [
      'Choose 2x scale (approx. 144–150 DPI) when you plan to print or crop a signature/photo out of a PDF page.',
      'Need exact KB limits (like 20–50 KB) after extracting? Open the downloaded JPG in our Custom KB Resizer.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'Can I convert only specific pages like 1-3?',
        answer:
          'Yes, enter an optional page range such as `1-3` or `2,4` to avoid rendering unnecessary pages.',
      },
      {
        question: 'Should I pick JPG or PNG?',
        answer:
          'Pick JPG for smaller files and photo-heavy pages; pick PNG for razor-sharp text, forms, or transparent diagrams.',
      },
      {
        question: 'Does it work offline?',
        answer:
          'Yes, pdf.js renders pages completely locally without server calls.',
      },
      {
        question: 'Can I cancel mid-conversion on a large PDF?',
        answer:
          'Yes, click Cancel anytime to stop rendering.',
      },
      {
        question: 'Are watermarks added to exported images?',
        answer:
          'Never.',
      },
    ],
  },

  'add-page-numbers-pdf': {
    whatItDoes:
      'Add Page Numbers to PDF stamps clean, vector page numbers (`1`, `1 / 10`, or `Page 1 of 10`) onto every page of your PDF locally using `pdf-lib`. Customize position (bottom center, bottom right, top right), font size, margin offset, and starting page number without altering your underlying text or images.',
    howToTitle: 'How to Add Page Numbers to a PDF',
    steps: [
      'Drop your PDF file into the workspace.',
      'Choose format (`1`, `Page 1`, `Page 1 of N`), position, font size, and optional skip-first-page.',
      'Click Apply Page Numbers to stamp vector text locally via pdf-lib.',
      'Verify the page count and download your numbered PDF.',
    ],
    limitationsTitle: 'Page Numbering Limits',
    limitations: [
      'Best for standard unencrypted PDFs. Existing page numbers already baked into the PDF cannot be automatically erased before stamping new ones.',
      'Very tight bottom margins (<0.3 in) on existing pages may overlap with footer text; adjust margin offset if needed.',
    ],
    modeComparison: [
      {
        mode: 'Skip Cover Page (Start on Page 2)',
        bestFor: 'Assignments, project reports, and portfolios with a title cover page.',
        tradeoff: 'Numbering begins cleanly at `1` on the second sheet.',
      },
      {
        mode: 'Number All Pages',
        bestFor: 'Legal annexures, merged mark sheets, and reference packets.',
        tradeoff: 'Includes page 1 in numbering.',
      },
    ],
    guidanceTitle: 'Page Numbering Tips',
    guidancePoints: [
      'Use Bottom Right or Bottom Center with `Page X of Y` format for multi-certificate bundles so reviewers immediately know no pages are missing.',
      'Combine with PDF Merger first if you are numbering several separate PDFs into one packet.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'Does adding page numbers reduce PDF quality?',
        answer:
          'No. pdf-lib draws crisp vector text directly onto existing PDF pages without re-compressing images or text.',
      },
      {
        question: 'Can I skip numbering on the cover page?',
        answer:
          'Yes, toggle "Skip first page" and optionally start counting from 1 on page 2.',
      },
      {
        question: 'Does it work on both A4 and Letter PDFs?',
        answer:
          'Yes, coordinates are calculated dynamically from each page’s actual width and height.',
      },
      {
        question: 'Can I number a password-protected PDF?',
        answer:
          'Unlock it first using our Unlock PDF tool, then apply page numbers.',
      },
      {
        question: 'Is any file uploaded to add page numbers?',
        answer:
          'No, everything runs locally in your browser.',
      },
    ],
  },

  'watermark-pdf': {
    whatItDoes:
      'Add Watermark to PDF stamps custom vector text watermarks (such as `SELF ATTESTED`, `CONFIDENTIAL`, `DRAFT`, or `FOR BANK KYC ONLY`) across every page of your PDF inside your browser. Adjust rotation angle, opacity, font size, color, and placement (diagonal center or subtle footer) with zero server uploads.',
    howToTitle: 'How to Watermark a PDF Locally',
    steps: [
      'Upload your PDF document.',
      'Type your watermark text (e.g. `SELF ATTESTED — FOR KYC ONLY`) and choose Diagonal Center or Footer placement.',
      'Adjust opacity (15%–60%), font size, and color.',
      'Click Apply Watermark and download your protected PDF.',
    ],
    limitationsTitle: 'Watermark Limits',
    limitations: [
      'Best for adding visual ownership, self-attestation notes, or KYC purpose labels. Vector watermarks are not digital cryptographic signatures.',
      'Keep opacity moderate (20%–35%) so underlying document numbers and QR codes stay readable.',
    ],
    modeComparison: [
      {
        mode: 'Diagonal Center Watermark',
        bestFor: 'KYC ID copies, draft proposals, and sample portfolios.',
        tradeoff: 'Crosses over central content; keep opacity light.',
      },
      {
        mode: 'Footer / Corner Stamp',
        bestFor: 'Self-attested exam certificates where center text must remain unobstructed.',
        tradeoff: 'Easier to crop off if someone edits the page.',
      },
    ],
    guidanceTitle: 'Practical Watermarking Tips',
    guidancePoints: [
      'When submitting Aadhaar or PAN copies for rentals or KYC, include the purpose and date in the watermark text (e.g. `FOR RENT AGREEMENT ONLY - DEC 2026`).',
      'Preview the output or keep opacity around 25% so verification officers can still scan QR codes clearly.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'Does watermarking blur my PDF text?',
        answer:
          'No, pdf-lib overlays vector text cleanly without rasterizing your original document.',
      },
      {
        question: 'Can I watermark every page at once?',
        answer:
          'Yes, the watermark is applied across all pages in one pass.',
      },
      {
        question: 'What opacity should I use so text stays readable?',
        answer:
          '20% to 35% opacity is clearly visible without obscuring underlying numbers or signatures.',
      },
      {
        question: 'Does it work offline?',
        answer:
          'Yes, it runs 100% locally in your browser.',
      },
      {
        question: 'Are my KYC documents ever sent to a server?',
        answer:
          'Never.',
      },
    ],
  },

  'unlock-pdf': {
    whatItDoes:
      'Unlock PDF lets you remove the password from a PDF you legally own (such as bank statements, credit card bills, or e-Aadhaar PDFs) locally in your browser. Enter your document’s open password once; Formzilo decrypts it locally via pdf.js and rebuilds a clean, unlocked copy you can print, merge, or compress without re-entering the password every time.',
    howToTitle: 'How to Unlock a PDF You Own Locally',
    steps: [
      'Select your password-protected PDF file.',
      'Enter the PDF’s current password with authorization to make a copy.',
      'Click Unlock PDF—Formzilo decrypts the pages strictly in your browser memory.',
      'Download the unlocked PDF.',
    ],
    limitationsTitle: 'Important Security & Quality Notes',
    limitations: [
      'This tool does NOT crack or bypass unknown passwords—you must know and enter the valid password for a PDF you own.',
      'For PDFs encrypted with a user open-password, pages are rendered locally via pdf.js and rebuilt into a clean PDF, which rasterizes text into high-clarity images. Print and copy restrictions are not removed.',
    ],
    modeComparison: [
      {
        mode: 'Original PDF',
        bestFor: 'Documents with restricted permissions or signatures.',
        tradeoff: 'Request an authorized copy from the issuer.',
      },
      {
        mode: 'User Password Unlock (pdf.js + pdf-lib)',
        bestFor: 'Bank statements and e-certificates where you know the open password.',
        tradeoff: 'Re-renders pages at crisp 2x scale into a fresh unlocked PDF.',
      },
    ],
    guidanceTitle: 'Privacy & Safe Usage',
    guidancePoints: [
      'Never upload bank statements or e-Aadhaar PDFs together with their passwords to cloud websites—always unlock sensitive financial PDFs locally in your browser.',
      'After unlocking, you can immediately compress or merge the PDF using our other PDF tools.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'Can this tool unlock a PDF if I forgot the password?',
        answer:
          'No. Formzilo does not brute-force or crack passwords. You must enter the valid password for a file you own.',
      },
      {
        question: 'Is it safe to enter my e-Aadhaar or bank statement password here?',
        answer:
          'Yes, because neither the PDF nor your password ever leaves your browser tab.',
      },
      {
        question: 'Why did a password-locked PDF grow slightly in size after unlocking?',
        answer:
          'Decrypted pages are rendered at crisp 2x resolution for readability; you can pass the unlocked PDF through our PDF Compressor if you need a smaller size.',
      },
      {
        question: 'What if my PDF has no open password, only print restrictions?',
        answer:
          'This tool cannot lift those restrictions. Request an authorized copy from the issuer.',
      },
      {
        question: 'Does this work offline?',
        answer:
          'Yes, once loaded it works completely offline.',
      },
    ],
  },

  'word-counter': {
    whatItDoes:
      'Word Counter & Text Cleaner gives instant counts of words, characters (with and without spaces), sentences, paragraphs, lines, and estimated reading/speaking time—plus one-click text cleaning tools to strip extra spaces, remove blank lines, normalize smart quotes, and convert case (`UPPERCASE`, `lowercase`, `Title Case`, `Sentence case`) locally in your browser.',
    howToTitle: 'How to Count Words & Clean Text',
    steps: [
      'Paste or type your essay, statement of purpose (SOP), email, or social post—or drop a `.txt` file.',
      'Check live counters for words, characters, sentences, paragraphs, and reading time, plus optional target word limit progress.',
      'Use one-click cleaner actions (Trim Extra Spaces, Remove Blank Lines, Case Conversion) as needed.',
      'Copy the cleaned text or download it as `.txt`.',
    ],
    limitationsTitle: 'Counting Conventions & Notes',
    limitations: [
      'Words are counted by whitespace-separated tokens; hyphenated words (like `well-known`) count as 1 word, matching standard Microsoft Word behavior.',
      'Reading time assumes an average 200 words per minute.',
    ],
    modeComparison: [
      {
        mode: 'Essay / SOP Word Limit Check',
        bestFor: 'University SOPs, UPSC essays, and scholarship applications with strict word/character caps.',
        tradeoff: 'Set your target word limit to see remaining words live.',
      },
      {
        mode: 'Copy-Paste Text Cleaner',
        bestFor: 'Fixing broken line breaks and double spaces copied from PDFs or AI drafts.',
        tradeoff: 'Single-line join merges hard line breaks while keeping paragraph breaks.',
      },
    ],
    guidanceTitle: 'Writing & Editing Tips',
    guidancePoints: [
      'Use "Fix PDF Line Breaks" before pasting into Word or Google Docs to remove awkward mid-sentence line wraps.',
      'Need full `.docx` formatting with Times New Roman 12pt and 1.5 spacing? Send your cleaned text straight to our Word Formatter.',
    ],
    privacyExplanation: SHARED_PRIVACY,
    faqs: [
      {
        question: 'Does Word Counter support Tamil and Hindi text?',
        answer:
          'Yes. Word, character, and paragraph counters handle Unicode Tamil, Hindi, and English text accurately.',
      },
      {
        question: 'Is my essay or SOP saved or logged anywhere?',
        answer:
          'No. Everything stays inside your current browser tab.',
      },
      {
        question: 'Can I check both characters with spaces and without spaces?',
        answer:
          'Yes, both metrics update live on every keystroke.',
      },
      {
        question: 'What does "Clean Extra Spaces" do?',
        answer:
          'It collapses multiple consecutive spaces/tabs into single spaces and trims leading/trailing whitespace on every line.',
      },
      {
        question: 'Can I download the cleaned text?',
        answer:
          'Yes, copy to clipboard in one tap or download as a clean `.txt` file.',
      },
    ],
  },
};
