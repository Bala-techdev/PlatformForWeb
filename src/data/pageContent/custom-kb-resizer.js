export default {
  path: '/custom-kb-resizer',
  intro:
    'Resize any JPG, PNG, WebP, or HEIC photo or signature to exact pixel or centimetre dimensions and a verified minimum–maximum KB range (such as 10–20 KB, 20–50 KB, 100 KB, or 200 KB) locally in your browser without uploading files.',
  steps: [
    'Drop or choose a portrait, signature, or document image from your phone or computer (JPG, PNG, WebP, or HEIC).',
    'Enter exact width and height in pixels or centimetres, optional DPI metadata (200 or 300 DPI), and your target min/max KB range.',
    'Optionally add a bottom Name & Date strip if required by your portal, then run the browser-local encoder.',
    'Inspect the before/after dimensions and exact file size in KB, zoom in to check sharpness, and download the standard .jpg output.',
  ],
  whyRejected: [
    {
      reason: 'File size falls just below the portal’s minimum KB threshold or slightly above the maximum.',
      detail:
        'Many portals enforce both a minimum and maximum KB cap (for example, 20 KB to 50 KB). Setting both minKB and maxKB avoids under-sized rejections as well as oversized rejections.',
    },
    {
      reason: 'Image dimensions were entered in centimetres on a form, but pixels did not match DPI.',
      detail:
        'A 3.5 × 4.5 cm photograph needs roughly 276 × 354 px at 200 DPI or 413 × 531 px at 300 DPI. Switch units cleanly or match the DPI requested by the portal.',
    },
    {
      reason: 'Transparent PNG signatures turn black when converted carelessly.',
      detail:
        'Government portals expect opaque JPGs. Formzilo automatically flattens transparent backgrounds onto solid white before JPEG encoding.',
    },
    {
      reason: 'iPhone HEIC or WhatsApp WebP files are renamed to .jpg instead of re-encoded.',
      detail:
        'Renaming a file extension does not change its internal format. Formzilo decodes HEIC/WebP and exports a genuine JFIF/JPEG binary.',
    },
  ],
  beforeUpload: [
    'Confirm both pixel/cm dimensions and exact min–max KB limits in your target portal’s instructions.',
    'Check the output file size in KB shown immediately below the preview before downloading.',
    'Verify that faces, eyes, or signature strokes look crisp at 100% zoom.',
    'Keep a copy of your original unedited photo in case you need a different KB range later.',
  ],
  mistakes: [
    {
      mistake: 'Setting maxKB to 20 KB when the portal allows 20–50 KB.',
      fix: 'Aim near the upper-middle of the allowed range (for example, 35–45 KB) to preserve maximum facial and text clarity.',
    },
    {
      mistake: 'Stretching a landscape photo into a vertical passport box without cropping.',
      fix: 'Crop to the required aspect ratio first so faces are never squashed or elongated.',
    },
    {
      mistake: 'Forgetting to verify DPI metadata when a form checks JFIF/EXIF headers.',
      fix: 'Select 200 DPI or 300 DPI in the settings when your portal validates embedded DPI headers.',
    },
  ],
  deviceTips: {
    phone: [
      'Use Custom KB Resizer to check your current photo’s exact pixel width, height, and KB size right inside your mobile browser.',
      'Transfer original camera photos instead of downloading compressed copies from chat apps.',
    ],
    laptop: [
      'Share or bookmark pre-filled URLs with width, height, minKB, maxKB, and dpi query parameters for repeat applications.',
      'Open the downloaded .jpg in your system viewer at 100% scale before attaching it to an online form.',
    ],
  },
  workedExample: {
    asset: '/samples/formzilo-document-sample.svg',
    alt: 'Synthetic Formzilo sample portrait showing local pixel and KB resizing',
    caption:
      'Synthetic demonstration graphic processed locally in the browser to illustrate exact pixel dimensions and KB targeting.',
  },
  visualGuide: {
    type: 'custom-kb-comparison',
    title: 'Visual Guide: Sweet-Spot KB Targeting & White Background Flattening',
    subtitle: 'Aiming for the upper-middle of an allowed KB range keeps eyes and text sharp, while flattening PNG alpha onto solid white prevents black-box rejections.',
  },
  decisionTable: {
    title: 'Which Exam Workspace Should You Open?',
    subtitle: 'All exam workspaces operate in manual safe mode—always confirm exact dimensions, formats, and KB bounds in your active official notification.',
    columns: ['Target Portal', 'Recommended Workspace', 'Format & Verification Note'],
    rows: [
      ['TNPSC OTR / Group Exams', 'TNPSC Photo & Signature Resizer', 'Manual workspace for portrait/signature JPGs—confirm specs in active notice'],
      ['UPSC Civil Services / OTR', 'UPSC Photo & Signature Resizer', 'Manual workspace for UPSC photo & signature slots—confirm specs in active notice'],
      ['SSC CGL / CHSL / MTS', 'SSC Photo & Signature Resizer', 'Manual workspace for SSC photo & signature JPGs—confirm specs in active notice'],
      ['IBPS PO / Clerk / SBI', 'IBPS PO & Clerk Kit', 'Manual workspace for photo, signature, thumb & declaration—confirm specs in active notice'],
      ['NEET UG / JEE Main', 'NEET & JEE Photo Resizer', 'Manual workspace for passport/postcard uploads—confirm specs in active notice'],
    ],
  },
  faqs: [
    {
      question: 'How do I resize a photo to 20 KB, 50 KB, 100 KB, or 200 KB without losing clarity?',
      answer:
        'Set your required pixel dimensions first, then enter your minKB and maxKB range. Formzilo runs a binary search over JPEG quality in your browser to land inside your target KB while keeping detail as high as possible.',
    },
    {
      question: 'Why does my file size fall below the minimum?',
      answer:
        'Images with large plain white backgrounds or small pixel dimensions compress very aggressively even at high JPEG quality. Increasing quality toward 92–95% or setting a clear minKB floor prevents under-sized files; if a solid-white scan still stays tiny, slightly higher pixel dimensions within the portal’s allowed range help.',
    },
    {
      question: 'Can I use this for a PDF?',
      answer:
        'No—Custom KB Resizer outputs standard .jpg images for photo, signature, and thumb slots. If you need to shrink a PDF document to 100 KB or 200 KB, use Formzilo’s dedicated PDF Compressor or Compress PDF to 200 KB tool.',
    },
    {
      question: 'Does DPI matter if the portal only checks pixels?',
      answer:
        'Most web forms only validate pixel width × height and file size in KB, ignoring DPI headers. However, some desktop validation scripts and offline print workflows read JFIF APP0 DPI metadata, so setting 200 or 300 DPI only when your active notice asks for it helps match print-density expectations.',
    },
    {
      question: 'Can I reduce a signature to 10 KB or 20 KB here?',
      answer:
        'Yes. Load your cropped signature image, set the required width and height, and set minKB/maxKB (such as 10–20 KB) to produce a crisp, white-background JPG.',
    },
    {
      question: 'Can I resize a photo using centimetres (cm) instead of pixels?',
      answer:
        'Yes. You can switch to centimetre mode and choose 200 DPI or 300 DPI so Formzilo calculates the matching pixel dimensions automatically.',
    },
    {
      question: 'Are my photos or signatures uploaded to a server?',
      answer:
        'No. All decoding, resizing, flattening, and JPEG encoding run 100% locally in your browser.',
    },
  ],
};
