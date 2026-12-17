export default {
  path: '/document-scanner',
  intro:
    'Scan paper certificates, handwritten notes, and ID cards directly from your phone camera or gallery into clean multi-page A4 PDFs locally in your browser, with Enhance Document, Grayscale, B&W, Shadow Removal filters, edge trimming, page reordering, and compression.',
  steps: [
    'Capture paper documents with your phone camera or select existing gallery photos on a contrasting flat desk.',
    'Apply Enhance Document or Shadow Removal filters and trim dark table borders around each page.',
    'Reorder pages, adjust JPEG quality (75%–85% recommended), and export a clean multi-page PDF locally.',
    'Inspect roll numbers and stamps at 100% zoom before uploading to your exam or KYC portal.',
  ],
  whyRejected: [
    {
      reason: 'Flash glare creates a bright white spot hiding laminated marksheet grades.',
      detail:
        'Turn flash OFF and photograph in indirect daylight near a window so laminated plastic stays glare-free.',
    },
    {
      reason: 'Dark desk edges or dim indoor lighting inflate PDF size.',
      detail:
        'Place white paper on a contrasting dark surface, trim borders, and apply Shadow Removal before exporting.',
    },
    {
      reason: 'Using Document Scanner on already-clean digital JPGs or scanning 25+ 24 MP pages at once.',
      detail:
        'If you already have clean images, use Image to PDF (/image-to-pdf). For 25+ heavy camera pages on phones, scan in smaller batches and merge.',
    },
  ],
  beforeUpload: [
    'Confirm all pages are upright, properly ordered, and free of desk clutter.',
    'Check that Shadow Removal or B&W filter did not wash out faint rubber stamps or signatures.',
    'Verify the final PDF size in KB meets your target portal limit.',
  ],
  mistakes: [
    {
      mistake: 'Using harsh B&W threshold on a coloured photo ID or faint blue registrar stamp.',
      fix: 'Use Enhance Document or Natural colour mode for ID cards and stamped certificates; reserve B&W for crisp black-on-white text notes.',
    },
    {
      mistake: 'Photographing at a steep diagonal angle instead of directly overhead.',
      fix: 'Hold your phone parallel above the sheet so rectangular margins align cleanly.',
    },
    {
      mistake: 'Scanning 30 high-megapixel photos in one mobile browser session.',
      fix: 'Scan 8–12 pages per PDF on mobile RAM and combine batches with PDF Merger (/pdf-merger).',
    },
  ],
  deviceTips: {
    phone: [
      'Use your rear camera in daylight near a window with flash OFF for crisp, shadow-free scans.',
      'Use Document Scanner when photographing paper now; use Image to PDF if you already have clean saved images.',
    ],
    laptop: [
      'Import phone-captured photos via USB or Nearby Share, apply Shadow Removal, and inspect text at 100% zoom.',
      'Keep JPEG quality between 75% and 85% for balanced file size and sharp print.',
    ],
  },
  workedExample: {
    type: 'pdf',
    asset: '/samples/formzilo-compression-sample.pdf',
    alt: 'Synthetic Formzilo sample PDF illustrating local document scanning',
    caption:
      'All camera/gallery filtering, shadow cleanup, and multi-page PDF assembly run 100% locally in your browser.',
  },
  visualGuide: {
    type: 'document-scanner-filters',
    title: 'Before & After: Enhance Document & Shadow Removal Filters',
    subtitle: 'Turn dim, shadowed phone photos into bright, clean A4 PDFs ready for portal uploads.',
    notes: [
      'Scanner vs. Image to PDF: Use Document Scanner to clean raw paper photos; use Image to PDF (/image-to-pdf) for already-clean images.',
      'Laminated Certificates: Turn flash OFF and tilt slightly away from overhead bulbs to avoid glare.',
    ],
  },
  featuredGuides: [
    {
      to: '/blog/scan-documents-on-phone-pdf',
      label: 'How to Scan Documents on Your Phone to Clean PDF',
      description: 'Lighting, angle, and filter tips for Indian exam certificates.',
    },
    {
      to: '/image-to-pdf',
      label: 'Already Have Clean Photos? Use Image to PDF',
      description: 'Fast reordering and target-KB export for clean JPG/PNG files.',
    },
  ],
  faqs: [
    {
      question: 'Can I scan a laminated certificate or marksheet without flash glare?',
      answer:
        'Yes. Turn camera flash OFF, place the laminated certificate near a bright window in indirect daylight, and hold your phone slightly angled away from ceiling reflections.',
    },
    {
      question: 'Why is my scanned PDF still too large?',
      answer:
        'High-resolution colour scans carry lots of pixels. Trim outer borders, use 75%–80% quality, or pass the exported PDF into Formzilo’s PDF Compressor.',
    },
    {
      question: 'Can I scan multiple pages in batches and merge them later?',
      answer:
        'Yes. On budget phones, scan 8–12 pages per PDF to keep RAM usage light, then combine the PDFs locally using PDF Merger (/pdf-merger).',
    },
    {
      question: 'When should I use Document Scanner vs. Image to PDF?',
      answer:
        'Use Document Scanner when photographing physical paper that needs shadow removal, contrast enhancement, or edge trimming. Use Image to PDF when your images are already clean.',
    },
    {
      question: 'Are my scanned certificates uploaded to a server?',
      answer:
        'No. Image filtering and PDF generation run 100% locally inside your browser.',
    },
  ],
};
