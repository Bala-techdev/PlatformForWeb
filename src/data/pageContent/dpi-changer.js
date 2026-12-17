export default {
  path: '/dpi-changer',
  intro:
    'Read and losslessly patch JPEG JFIF APP0 DPI headers (200 DPI, 300 DPI, or custom) locally in your browser without re-encoding image pixels. Fix 72/96 DPI phone defaults that trigger Indian exam portal rejections while keeping exact file size and sharpness.',
  steps: [
    'Select one or multiple .jpg / .jpeg files from your device to inspect their current JFIF DPI header.',
    'Choose 200 DPI (common for TNPSC, IBPS, SSC) or 300 DPI (common for NTA NEET, passports, visas), or enter a custom DPI.',
    'Patch the JFIF APP0 binary header locally—pixel dimensions and visual quality remain 100% untouched.',
    'Download the patched JPG and verify the updated Horizontal/Vertical Resolution in file properties.',
  ],
  whyRejected: [
    {
      reason: 'Phone cameras and messaging apps save JPGs at 72 or 96 DPI.',
      detail:
        'Many Indian exam validators read the JFIF APP0 density tag and reject files below 200 DPI even when pixel dimensions look right.',
    },
    {
      reason: 'Portal still rejects after DPI patch because pixel dimensions or KB size are wrong.',
      detail:
        'Patching DPI metadata does not resize pixels or shrink KB. If a portal rejects the file, check exact pixel width/height and min/max KB in Custom KB Resizer.',
    },
    {
      reason: 'Trying to patch a PNG or WebP file that lacks a JPEG JFIF header.',
      detail:
        'JFIF APP0 DPI patching applies to JPEG files. Convert PNG/WebP to JPG first, then patch DPI.',
    },
  ],
  beforeUpload: [
    'Verify whether your active exam notification requires 200 DPI or 300 DPI.',
    'Check that pixel dimensions (e.g., 276×354 or 413×531) and KB size also match the notice.',
    'Avoid sending the patched JPG through WhatsApp before uploading—chat apps strip headers.',
  ],
  mistakes: [
    {
      mistake: 'Expecting DPI patching alone to fix a 2 MB photo down to 50 KB.',
      fix: 'Header patching changes only ~18 bytes of metadata. Use Custom KB Resizer (/custom-kb-resizer) to change pixel dimensions and KB size.',
    },
    {
      mistake: 'Forwarding the patched photo via WhatsApp before uploading from another phone.',
      fix: 'WhatsApp re-encodes images and resets DPI back to 72/96 DPI. Transfer via USB, email as document, or Nearby Share.',
    },
    {
      mistake: 'Assuming 300 DPI increases file size.',
      fix: 'Because pixels are never re-encoded, 300 DPI adds 0–18 bytes—your 45 KB photo stays 45 KB.',
    },
  ],
  deviceTips: {
    phone: [
      'Patch DPI directly on your phone right before uploading to the portal so no chat app strips the header.',
      'Use batch mode when preparing both photo and signature JPGs at 200 DPI.',
    ],
    laptop: [
      'Right-click the downloaded JPG in Windows → Properties → Details to confirm Horizontal and Vertical Resolution show 200 or 300 dpi.',
      'On macOS, open in Preview → Tools → Show Inspector to verify the updated DPI.',
    ],
  },
  workedExample: {
    asset: '/samples/formzilo-document-sample.svg',
    alt: 'Synthetic Formzilo sample illustrating lossless JFIF DPI metadata patching',
    caption:
      'Formzilo reads and patches the JFIF APP0 header bytes directly in browser memory—zero pixel re-encoding and zero server uploads.',
  },
  visualGuide: {
    type: 'dpi-changer-properties',
    title: 'Before & After: File Properties DPI Inspection',
    subtitle: 'See how patching the JFIF APP0 header updates 72 DPI to 300 DPI with zero pixel loss or file-size bloat.',
    notes: [
      'Troubleshooting: If a portal still rejects after DPI patching, verify exact pixel width×height, min/max KB, and JPG extension.',
      '200 vs. 300 DPI: Use 200 DPI when specified by TNPSC/IBPS/SSC, and 300 DPI for NTA/Passport/print sheets.',
    ],
  },
  featuredGuides: [
    {
      to: '/blog/difference-between-dpi-and-pixels',
      label: 'Difference Between DPI and Pixels for Exam Photos',
      description: 'Understand why 3.5×4.5 cm equals 276×354 px at 200 DPI and 413×531 px at 300 DPI.',
    },
    {
      to: '/custom-kb-resizer',
      label: 'Custom KB & Pixel Resizer (With 200/300 DPI)',
      description: 'Resize pixels, hit exact KB bounds, and embed 200/300 DPI in one step.',
    },
  ],
  faqs: [
    {
      question: 'Does WhatsApp strip DPI metadata from exam photos?',
      answer:
        'Yes. Sending an image as a normal WhatsApp photo re-encodes it and strips or resets JFIF DPI tags. Always transfer patched JPGs via USB, Nearby Share, AirDrop, or WhatsApp “Document” mode.',
    },
    {
      question: 'Can I patch DPI on a PNG file that has no JFIF header?',
      answer:
        'JFIF APP0 headers exist only in JPEG files. For PNGs, convert to JPG in Custom KB Resizer first, or use PNG pHYs chunks if a specific workflow requires PNG.',
    },
    {
      question: 'Will changing 72 DPI to 300 DPI make my 45 KB photo too large?',
      answer:
        'No. Formzilo patches only the JFIF APP0 metadata header (0–18 bytes difference) without re-encoding pixels, so your 45 KB photo stays ~45 KB.',
    },
    {
      question: 'What if a portal still rejects my photo after patching DPI?',
      answer:
        'Check three things: exact pixel width and height, min/max KB range, and whether your file was renamed from PNG/HEIC instead of exported as a true JPG.',
    },
    {
      question: 'Are my photos uploaded to a server?',
      answer:
        'No. Binary header inspection and patching run 100% locally in your browser.',
    },
  ],
};
