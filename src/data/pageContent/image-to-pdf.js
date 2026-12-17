export default {
  path: '/image-to-pdf',
  intro:
    'Convert JPG, PNG, WebP, or HEIC images and scanned certificates into a single ordered PDF locally in your browser, with page reordering, quality presets, and approximate target-size control under 100 KB, 200 KB, 500 KB, or 1 MB.',
  steps: [
    'Select one or multiple images (marksheets, caste/income certificates, ID cards, or handwritten pages) from your device.',
    'Drag or tap reorder buttons to arrange pages in the exact sequence required by your form or college portal.',
    'Choose a quality preset or target KB cap, select page orientation/margins, and generate the PDF locally.',
    'Inspect the resulting file size in KB and open the downloaded PDF in a viewer to confirm every roll number and seal is legible.',
  ],
  whyRejected: [
    {
      reason: 'Combined PDF exceeds the portal’s 200 KB or 500 KB upload limit.',
      detail:
        'High-resolution phone camera scans easily reach 3–5 MB per page. Use our target-size optimization or compress the generated PDF to stay under the cap.',
    },
    {
      reason: 'Pages appear rotated sideways or in the wrong sequence.',
      detail:
        'Always check thumbnails and reorder pages before exporting so examiners or verification officers do not have to rotate pages.',
    },
    {
      reason: 'Over-aggressive compression blurs QR codes, stamps, or small marksheet numbers.',
      detail:
        'Multi-page documents cannot always shrink to 100 KB without losing legibility. Inspect small print at 100% zoom and use a realistic quality setting.',
    },
    {
      reason: 'Shadowed or skewed mobile photos make dark margins that inflate PDF size.',
      detail:
        'Crop background table edges and capture in bright even light before converting images to PDF.',
    },
  ],
  beforeUpload: [
    'Verify the maximum PDF size (for example, 100 KB, 200 KB, 500 KB, or 1 MB) in the portal instructions.',
    'Confirm all pages are upright, properly ordered, and not missing any back-side scan.',
    'Zoom into roll numbers, signatures, seals, and QR codes inside the downloaded PDF.',
    'Ensure the file extension is .pdf and the filename uses simple letters or numbers.',
  ],
  mistakes: [
    {
      mistake: 'Expecting a 10-page colour scan to fit under 100 KB with crisp print.',
      fix: 'Fewer pages or higher KB limits allow sharper text. Remove unnecessary blank pages or check if the portal allows separate PDFs.',
    },
    {
      mistake: 'Converting screenshots instead of original scans.',
      fix: 'Use original camera scans or clean PDFs so text edges stay sharp during export.',
    },
    {
      mistake: 'Forgetting to test the downloaded PDF on your device before submitting.',
      fix: 'Open the generated PDF in Chrome, Edge, or Adobe Reader to verify page count and readability.',
    },
  ],
  deviceTips: {
    phone: [
      'Use your phone’s mobile reorder buttons to move front and back pages of an ID card into the right order.',
      'Close heavy background tabs when converting 5+ high-resolution camera photos into a single PDF.',
    ],
    laptop: [
      'Drag and drop an entire folder of certificate scans at once, sort them visually, and export one clean PDF.',
      'If a multi-page PDF still exceeds your target KB, follow up with Formzilo’s local PDF Compressor.',
    ],
  },
  workedExample: {
    type: 'pdf',
    asset: '/samples/formzilo-compression-sample.pdf',
    alt: 'Synthetic Formzilo PDF sample demonstrating local image-to-PDF conversion',
    caption:
      'Synthetic one-page sample PDF illustrating how Formzilo builds and verifies document outputs locally without uploading files.',
  },
  faqs: [
    {
      question: 'Can I convert JPG to PDF under 100 KB or 200 KB here?',
      answer:
        'Yes. You can adjust quality and target size controls locally to keep single-page or short JPG-to-PDF exports compact. Exact achievable KB depends on image count and visual detail.',
    },
    {
      question: 'Are my marksheets or ID card images uploaded to a server?',
      answer:
        'No. Image decoding, page layout, and PDF generation run 100% inside your browser.',
    },
    {
      question: 'Can I combine multiple JPG and PNG photos into one PDF?',
      answer:
        'Yes. Select multiple images, reorder them as needed, and export them together in a single PDF document.',
    },
    {
      question: 'What if the exported PDF is still slightly above my portal’s KB limit?',
      answer:
        'Open the exported PDF in our local PDF Compressor to fine-tune compression while inspecting page readability.',
    },
    {
      question: 'Can I convert iPhone HEIC photos directly to PDF?',
      answer:
        'Yes. Formzilo decodes HEIC and HEIF images locally in your browser before arranging them into your PDF, so you do not need a separate converter first.',
    },
    {
      question: 'Why is my PDF still too large after conversion?',
      answer:
        'Multi-page 12 MP or 24 MP phone camera photos contain huge pixel dimensions. Crop table margins first, choose Balanced or Compact quality, or pass the exported PDF through Formzilo’s PDF Compressor.',
    },
  ],
  decisionTable: {
    title: 'Recommended Settings by Document Type',
    subtitle: 'Match quality and approximate target KB to the certificate you are preparing.',
    columns: ['Document Type', 'Typical Portal Target', 'Recommended Mode & Tips'],
    rows: [
      ['1-Page Caste / Income Certificate', '100 KB – 200 KB', 'Balanced A4; crop table edges so seals and QR codes stay crisp.'],
      ['ID Card (Front + Back on 2 Pages)', '100 KB – 200 KB', 'Compact or 150 KB target; inspect 12-digit ID numbers at 100% zoom.'],
      ['Multi-Page Semester Marksheets (4–8 Pages)', '300 KB – 1 MB', 'Use 300–500 KB+ where allowed; never force 8 dense pages under 100 KB.'],
      ['Handwritten Assignment / Self-Declaration', '150 KB – 500 KB', 'Shoot in bright daylight without flash glare before converting.'],
    ],
  },
  deepDiveSections: [
    {
      title: 'How to Verify Certificate Legibility Before Upload (Zoom Checklist)',
      intro:
        'Never judge a converted PDF from a tiny thumbnail. Open the downloaded PDF in your browser or PDF viewer and check these three zoom checkpoints:',
      bullets: [
        '100% Zoom Check: Confirm the entire page is upright, borders are not clipped, and every heading is readable without squinting.',
        '200% Zoom Check on Numbers & Seals: Zoom into roll numbers, CGPA digits, registration dates, and registrar stamps to verify there is no JPEG ringing.',
        'QR Code & Barcode Check: If the certificate has a digital verification QR code (such as e-Aadhaar, caste, or marksheet QR), ensure every square module remains sharp and unblurred.',
      ],
    },
  ],
  featuredGuides: [
    {
      to: '/blog/make-pdf-under-200kb',
      label: 'How to Make a PDF Under 200 KB Without Blurring Text',
      description: 'Step-by-step scan framing and target-KB tips.',
    },
    {
      to: '/blog/scan-documents-on-phone-pdf',
      label: 'How to Scan Certificates on Your Phone to Clean PDF',
      description: 'Avoid shadows, skewed edges, and giant multi-megabyte files.',
    },
  ],
};
