export default {
  path: '/photo-name-date-strip',
  intro:
    'Add a crisp white bottom band displaying your uppercase candidate name and photograph date (DD-MM-YYYY) below any passport photograph locally in your browser. Confirm exact strip wording, dimensions, and KB limits in your exam notification before uploading.',
  steps: [
    'Select a clear front-facing portrait from your device (JPG, PNG, WebP, or HEIC).',
    'Enter your full name in uppercase letters and choose the photograph date in DD-MM-YYYY format.',
    'Set the target pixel dimensions and minimum/maximum KB range specified by your exam portal.',
    'Preview the stamped passport photo at full size and download the standard .jpg file directly to your device.',
  ],
  whyRejected: [
    {
      reason: 'Name or date text is too small, blurry, or cut off at the bottom edge.',
      detail:
        'Use bold black sans-serif text on a solid white band and verify legibility at 100% zoom after KB compression.',
    },
    {
      reason: 'Date on the photograph is older than the portal’s allowed window.',
      detail:
        'Many Indian exam portals require the photo date to be within a recent 3-month window prior to the notification. Check the active notice.',
    },
    {
      reason: 'Text overlaps the candidate’s chin or shirt collar.',
      detail:
        'Always place the white name-and-date strip neatly below the portrait frame rather than floating text over the photo.',
    },
    {
      reason: 'Excessive compression makes letters look fuzzy or smudged.',
      detail:
        'Keep the target KB near the upper half of the allowed range (for example, 35–45 KB when the limit is 20–50 KB) so typography stays sharp.',
    },
  ],
  beforeUpload: [
    'Verify whether your specific exam (such as TNPSC, SSC, UPSC, or NTA) requires a name-and-date strip this cycle.',
    'Double-check spelling of your name against your Aadhaar or matriculation certificate.',
    'Confirm the date format (DD-MM-YYYY) and ensure the photograph was taken recently.',
    'Inspect the downloaded JPG to confirm both face and bottom strip text are sharp.',
  ],
  mistakes: [
    {
      mistake: 'Adding a name-and-date strip when an exam notice explicitly forbids text on the photo.',
      fix: 'Read the active notification carefully; some portals prohibit any text overlay. Use Custom KB Resizer without a strip when prohibited.',
    },
    {
      mistake: 'Typing the date of birth instead of the date the photograph was taken.',
      fix: 'Print the recent date on which the photo was captured, unless the official notice specifically asks for another date.',
    },
    {
      mistake: 'Using lowercase or stylized fonts that blur at small passport-photo pixel dimensions.',
      fix: 'Stick to clean uppercase black text on a solid white strip so every character remains readable.',
    },
  ],
  deviceTips: {
    phone: [
      'Zoom in on the generated preview on your phone screen to make sure every digit of the date is crisp.',
      'Start from a bright, high-resolution camera photo rather than a cropped social media image.',
    ],
    laptop: [
      'Check the exact pixel dimensions and file size shown in the output summary before uploading.',
      'Keep an unstamped copy of your passport photo so you can reuse it for portals that do not want a strip.',
    ],
  },
  workedExample: {
    asset: '/samples/formzilo-document-sample.svg',
    alt: 'Synthetic Formzilo portrait demonstrating a white bottom name and date strip',
    caption:
      'Synthetic sample portrait showing how a clean white bottom band keeps uppercase name and DD-MM-YYYY date legible without covering the face.',
  },
  faqs: [
    {
      question: 'Does Formzilo upload my passport photo when adding the name and date?',
      answer:
        'No. The white strip, text rendering, resizing, and JPEG encoding happen 100% locally in your browser with zero server uploads.',
    },
    {
      question: 'Which Indian exams ask for a passport photo with name and date?',
      answer:
        'Exams such as TNPSC OTR and certain cycles of SSC, UPSC, or NTA have required a name and date strip. Always verify in your current official notification.',
    },
    {
      question: 'What date should I print on the photo?',
      answer:
        'Print the recent date on which the photograph was taken (typically DD-MM-YYYY), not your date of birth, unless the official notice states otherwise.',
    },
    {
      question: 'Can I control the output KB size after adding the strip?',
      answer:
        'Yes. You can set exact pixel width, height, and min/max KB bounds so the final stamped JPG fits your portal’s limits.',
    },
    {
      question: 'Does TNPSC require a name and date strip in 2026?',
      answer:
        'Standard TNPSC One-Time Registration (OTR) instructions commonly require the candidate’s name and photo date printed at the bottom of the photograph. Always confirm the exact wording in your active tnpsc.gov.in notification.',
    },
    {
      question: 'Can I add a name and date strip to an SSC photo?',
      answer:
        'Many recent SSC notifications (CGL, CHSL, GD) use live webcam/app photo capture or prohibit extra text on uploaded photos unless explicitly requested. Check the active ssc.gov.in notice before adding a strip.',
    },
  ],
  visualGuide: {
    type: 'name-date-strip-examples',
    title: 'Visual Examples: Accepted vs. Rejected Name & Date Strips',
    subtitle: 'Ensure your bottom white strip stays crisp, uppercase, and cleanly below your chin and collar.',
    notes: [
      'Accepted: Solid white band at bottom edge with bold black uppercase name and DD-MM-YYYY date.',
      'Rejected: Floating text over chin/shirt, or over-compressed blurry digits.',
    ],
  },
  decisionTable: {
    title: 'Which Indian Exams Require vs. Prohibit a Name & Date Strip?',
    subtitle: 'Always confirm final rules in the active official notification before exporting.',
    columns: ['Exam / Portal', 'Typical Strip Rule', 'Official Portal to Confirm'],
    rows: [
      ['TNPSC OTR / Group 1–4', 'Commonly required at bottom of passport photo', 'tnpsc.gov.in'],
      ['UPSC CSE / CDS / NDA', 'Check active cycle notice (recent cycles specify name/date)', 'upsconline.nic.in'],
      ['SSC CGL / CHSL / GD', 'Usually live capture or plain photo (avoid unrequested text)', 'ssc.gov.in'],
      ['IBPS PO / Clerk & SBI', 'Usually plain passport photo without text strip', 'ibps.in / sbi.co.in'],
    ],
  },
  featuredGuides: [
    {
      to: '/tnpsc-photo-resizer',
      label: 'TNPSC Photo & Signature Preparation Tool',
      description: 'Manual safe-mode workspace — confirm dimensions and KB rules in your active TNPSC notice.',
    },
    {
      to: '/ssc-photo-signature',
      label: 'SSC Photo & Signature Resizer',
      description: 'Live capture notice and manual signature prep — confirm rules in your active SSC notification.',
    },
  ],
};
