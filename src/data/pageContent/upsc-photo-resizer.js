export default {
  path: '/upsc-photo-resizer',
  intro:
    'Prepare your UPSC One-Time Registration (OTR) photograph and signature locally in your browser without uploading personal files. Always verify exact pixel dimensions, KB limits, and name-and-date rules inside your active UPSC examination notification on upsconline.nic.in before submitting.',
  steps: [
    'Open the active UPSC notification (CSE, CDS, NDA, CAPF, or IES) on upsc.gov.in and note the current photo, signature, and ID PDF limits.',
    'Select the UPSC photograph or signature slot and load a sharp, evenly lit original image from your phone or computer.',
    'Crop the subject cleanly, apply any notification-mandated name or date strip if required, and export within the confirmed KB range.',
    'Inspect the downloaded JPG at normal zoom, verify file size and pixel dimensions, and check the UPSC OTR portal preview before final lock.',
  ],
  whyRejected: [
    {
      reason: 'Signature is too faint or written with a thin ballpoint pen.',
      detail:
        'UPSC OTR portals often reject pale or broken strokes after resizing. Sign with dark black ink on unruled white paper in bright, shadow-free light.',
    },
    {
      reason: 'Photograph uses an older notice rule without checking current OTR updates.',
      detail:
        'Recent UPSC cycles introduced updated live-photo or name-and-date strip instructions. Always compare your exported JPG against the active notification PDF.',
    },
    {
      reason: 'Cropped face is too small or off-centre inside the frame.',
      detail:
        'Keep head and shoulders centred with a neutral plain background so facial features remain clear after browser resizing.',
    },
    {
      reason: 'Repeatedly re-saving a WhatsApp-forwarded copy.',
      detail:
        'Messaging apps strip detail and add JPEG compression blocks. Always start from the original camera or scanner capture.',
    },
    {
      reason: 'Uploading the wrong slot file (photo in signature box or vice versa).',
      detail:
        'Name your exports clearly such as upsc-photo.jpg and upsc-sign.jpg before attaching them on upsconline.nic.in.',
    },
  ],
  beforeUpload: [
    'Confirm the exact notification year and exam cycle on upsc.gov.in before choosing settings.',
    'Check whether the active notice requires candidate name and photograph date printed below the portrait.',
    'Verify that both photograph and signature are crisp at 100% zoom with zero glare or cropped edges.',
    'Keep the matching photo ID PDF ready if the UPSC form asks for Aadhaar, Passport, PAN, or Voter ID.',
    'Review the portal upload preview carefully before locking your OTR submission.',
  ],
  mistakes: [
    {
      mistake: 'Relying on last year’s UPSC photo specs without reading the new notice.',
      fix: 'Open the official notification PDF on upsc.gov.in and confirm every dimension and KB limit before exporting.',
    },
    {
      mistake: 'Capturing a signature on lined notebook paper or under yellow tube lighting.',
      fix: 'Sign on clean white A4 paper near a window, then crop tightly around the signature with even white margins.',
    },
    {
      mistake: 'Over-compressing a portrait below the minimum legible threshold.',
      fix: 'Set the target KB within the confirmed min–max range and inspect eyes, ears, and name text before saving.',
    },
    {
      mistake: 'Submitting a screenshot of a photo instead of the exported JPG.',
      fix: 'Download the generated JPG directly from Formzilo so pixel dimensions and file format stay exact.',
    },
  ],
  deviceTips: {
    phone: [
      'Hold your phone parallel above the white signature sheet so strokes do not slant or taper.',
      'Disable beauty filters and flash when taking a portrait against a plain light wall.',
      'Check your phone Downloads folder to confirm upsc-photo.jpg and upsc-sign.jpg are distinct files.',
    ],
    laptop: [
      'Keep the official UPSC OTR instruction PDF open beside the Formzilo workspace to cross-check each field.',
      'Inspect the exported JPG at 100% zoom on a full screen to verify sharp facial edges and ink contrast.',
      'Store a backup of the unedited source photo separately from the final compressed upload.',
    ],
  },
  workedExample: {
    asset: '/samples/formzilo-document-sample.svg',
    alt: 'Synthetic Formzilo portrait sample demonstrating local UPSC image preparation',
    caption:
      'Synthetic demonstration graphic only. Formzilo computes pixel dimensions and file size locally in your browser; confirm actual UPSC OTR requirements in the active official notice.',
  },
  faqs: [
    {
      question: 'Does Formzilo upload my UPSC photo or signature to a server?',
      answer:
        'No. All cropping, resizing, and KB adjustments run locally inside your browser using HTML5 Canvas. Your personal photo and signature never leave your device.',
    },
    {
      question: 'How do I confirm the exact UPSC photo and signature KB limits?',
      answer:
        'Always check the active examination notification PDF on upsc.gov.in or the instructions on upsconline.nic.in, because UPSC occasionally updates OTR photo rules between cycles.',
    },
    {
      question: 'Can I add a candidate name and date strip for UPSC forms?',
      answer:
        'Yes. You can enable the Name & Date strip option when required by the active UPSC notice, or use the dedicated Photo with Name & Date Strip tool.',
    },
    {
      question: 'Why did the UPSC portal reject my JPG even when the KB size looked right?',
      answer:
        'Portals often check pixel width, height, aspect ratio, or file extension (.jpg vs .jpeg/.png) in addition to KB size. Re-export directly as JPG with the exact pixel values from the notice.',
    },
    {
      question: 'Does UPSC accept a live webcam photo or uploaded JPG?',
      answer:
        'Depending on the active UPSC OTR/CSE cycle, the portal may require uploading a prepared JPG or capturing a live photo alongside a JPG upload. Always follow the active notice instructions on upsconline.nic.in.',
    },
    {
      question: 'What ID PDF size is required for UPSC applications?',
      answer:
        'UPSC typically enforces a specific PDF size ceiling (commonly 20 KB–300 KB depending on the form) for your Aadhaar, Passport, PAN, or Voter ID scan. Check the active notification and use our local PDF Compressor if needed.',
    },
    {
      question: 'Can I use the same photo for UPSC Prelims and Mains (DAF)?',
      answer:
        'You should follow the exact photo-date and appearance rules in each stage’s notice. Keep your original unedited photo and freshly export any updated date strip if required for DAF.',
    },
  ],
  visualGuide: {
    type: 'upsc-triple-signature',
    title: 'UPSC Triple-Signature Layout: Accepted vs. Rejected',
    subtitle: 'When a UPSC form specifies signing three times vertically, even spacing and unruled white paper prevent clipping.',
    notes: [
      'Accepted: Three consistent black-ink signatures stacked vertically with clean white gaps between each line.',
      'Rejected: Ruled notebook lines, overlapping strokes, or grey camera shadows across the sheet.',
    ],
  },
  deepDiveSections: [
    {
      title: 'Mini-Guide: How to Photograph a Triple Signature Without Shadows',
      intro:
        'Phone shadows across white paper are the #1 reason UPSC triple-signature uploads turn grey or fail legibility checks.',
      bullets: [
        'Draw three evenly spaced signatures vertically on plain unruled white A4 paper using dark black ink.',
        'Place the sheet near a bright window during daytime and hold your phone slightly off-angle or use diffuse light so your hand/phone casts zero shadow.',
        'Crop cleanly around all three signatures with a small white border, or run the image through Formzilo’s Signature Background Cleaner before resizing.',
        'Prepare your full document set using our printable Exam Document Checklist (/exam-checklist) before opening upsconline.nic.in.',
      ],
    },
  ],
  featuredGuides: [
    {
      to: '/blog/scan-signature-on-phone',
      label: 'How to Scan a Signature on Your Phone Without Shadows',
      description: 'Lighting and cropping tips for sharp black-ink strokes.',
    },
    {
      to: '/blog/exam-application-document-checklist',
      label: 'Government Exam Application Document Checklist',
      description: 'Verify photo, triple signature, and ID PDF before locking OTR.',
    },
  ],
};
