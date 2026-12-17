export default {
  path: '/batch-resizer',
  intro:
    'Resize multiple exam photos, coaching-center student batches, or certificate scans sequentially in your browser to uniform pixel dimensions and KB bounds, with per-file quality overrides, error isolation, and one-click ZIP export without uploading any file.',
  steps: [
    'Drop or select up to 25+ JPG, PNG, WebP, or HEIC images from your device into the batch queue.',
    'Set shared target pixel width, height, DPI metadata, and min/max KB limits—or apply per-file overrides for darker scans.',
    'Run the sequential browser-local processor and watch per-file status cards update with before/after sizes.',
    'Download individual verified JPGs or export the entire completed batch together in a single ZIP archive.',
  ],
  whyRejected: [
    {
      reason: 'One corrupted or unsupported file stops an entire batch on fragile online tools.',
      detail:
        'Formzilo isolates errors per file so a single unreadable image is flagged clearly while every valid photo finishes normally.',
    },
    {
      reason: 'Dark or overly bright photos miss a uniform min/max KB target.',
      detail:
        'Use per-file overrides on specific queue items to adjust quality or bounds without re-running the whole batch.',
    },
    {
      reason: 'Processing 30+ 24 MP camera photos simultaneously crashes mobile browser tabs.',
      detail:
        'Formzilo processes images sequentially and releases temporary canvas buffers immediately after each file.',
    },
  ],
  beforeUpload: [
    'Inspect per-file status cards and preview any item flagged with a size or readability warning.',
    'Verify uniform pixel dimensions and KB bounds against your target exam or institutional portal.',
    'Keep original source files separate from the exported ZIP archive.',
  ],
  mistakes: [
    {
      mistake: 'Using Batch Resizer when a single photo needs tight manual face cropping.',
      fix: 'Use single-file Custom KB Resizer (/custom-kb-resizer) for manual portrait framing; use Batch Resizer for already-cropped folders.',
    },
    {
      mistake: 'Mixing portrait photos and wide landscape signatures in one shared pixel dimension.',
      fix: 'Run photos in one batch and signatures in a separate batch—or apply per-file overrides.',
    },
    {
      mistake: 'Exporting without opening the ZIP to spot-check 2–3 images at 100% zoom.',
      fix: 'Always spot-check the first and last exported images before bulk uploading.',
    },
  ],
  deviceTips: {
    phone: [
      'Process 5–10 images per batch on budget Android phones and pause or cancel safely anytime.',
      'Download individual files directly if you only need 2–3 photos without unzipping.',
    ],
    laptop: [
      'Ideal for coaching centers or cyber cafés preparing 20+ TNPSC or SSC candidate photos into one ZIP.',
      'Use per-file overrides to fine-tune any dim or overly compressed scan inside the same queue.',
    ],
  },
  workedExample: {
    asset: '/samples/formzilo-document-sample.svg',
    alt: 'Synthetic Formzilo sample illustrating local batch image resizing',
    caption:
      'All batch resizing, per-file overrides, and ZIP packaging run 100% in browser RAM—zero image bytes are uploaded.',
  },
  visualGuide: {
    type: 'batch-resizer-workflow',
    title: 'Worked Example: Coaching Center Preparing 20 TNPSC Photos',
    subtitle: 'Uniform 276×354 px queue with a per-file override on one dark scan, error isolation, and single ZIP output.',
    notes: [
      'Worked Scenario: Set 276×354 px, 20–50 KB, 200 DPI once; override photo_02.jpg to 42 KB target; corrupt files never halt the queue.',
      'Batch vs. Single: Use Batch Resizer for 2+ pre-cropped files; use Custom KB Resizer for manual face cropping or Name & Date strips.',
    ],
  },
  featuredGuides: [
    {
      to: '/tnpsc-photo-resizer',
      label: 'TNPSC Photo & Signature Resizer',
      description: 'Dedicated single-photo TNPSC OTR workspace with Name & Date strip.',
    },
    {
      to: '/custom-kb-resizer',
      label: 'Single-File Custom KB Resizer',
      description: 'Manual crop, zoom, and exact min/max KB targeting for one photo.',
    },
  ],
  faqs: [
    {
      question: 'What happens if one file in the batch is corrupted or unreadable?',
      answer:
        'Formzilo isolates errors per file: the corrupted item shows a clear error status while all valid images in the queue continue processing and remain downloadable in the ZIP.',
    },
    {
      question: 'Does the exported ZIP preserve original filenames?',
      answer:
        'Yes. Converted files keep clean sanitized versions of their original filenames (with .jpg extension) so you can match every candidate or certificate easily.',
    },
    {
      question: 'Can I set different DPI or KB targets per file?',
      answer:
        'Yes. You can apply per-file overrides directly inside the batch queue whenever one scan needs a slightly different KB cap or setting.',
    },
    {
      question: 'When should I use Batch Resizer vs. Custom KB Resizer?',
      answer:
        'Use Custom KB Resizer when you need interactive face cropping or a Name & Date strip on one photo. Use Batch Resizer when resizing 2 to 25+ already-framed images to shared specs.',
    },
    {
      question: 'Are my batch photos uploaded to a server?',
      answer:
        'No. Resizing and ZIP creation via JSZip run 100% locally in your browser.',
    },
  ],
};
