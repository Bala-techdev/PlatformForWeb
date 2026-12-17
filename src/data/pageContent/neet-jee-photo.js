export default {
  path: '/neet-jee-photo',
  intro:
    'Prepare NTA NEET UG and JEE Main application photographs, signatures, and postcard-size portraits locally in your browser. Confirm exact pixel dimensions, KB limits, and white-background rules in the active NTA information bulletin on exams.nta.ac.in before uploading.',
  steps: [
    'Open the current NTA Information Bulletin for NEET UG or JEE Main on exams.nta.ac.in and note the passport photo, postcard photo, and signature rules.',
    'Load a clear front-facing portrait taken against a plain white background, or a dark-ink signature on unruled white paper.',
    'Adjust crop framing, add a name and photo date label if instructed by the bulletin, and export within the confirmed KB bounds.',
    'Review the downloaded JPG at full zoom and test the preview on the NTA registration portal before final submission.',
  ],
  whyRejected: [
    {
      reason: 'Passport and postcard photos mixed up or wrong aspect ratio.',
      detail:
        'NTA NEET UG forms often ask for both a standard passport photograph and a larger postcard-size photograph. Export each slot separately according to the active bulletin.',
    },
    {
      reason: 'Coloured or shadowed wall behind the candidate.',
      detail:
        'NTA bulletins typically prefer a plain white background with 80% face coverage and both ears visible. Clean uneven walls before compressing.',
    },
    {
      reason: 'Signature written in capital letters or on ruled paper.',
      detail:
        'Running-hand signatures in black ink on plain white paper scan cleanly. Avoid block-letter signatures unless the bulletin explicitly permits them.',
    },
    {
      reason: 'Blurred spectacles reflection or cropped forehead/chin.',
      detail:
        'Ensure uniform lighting without flash glare on glasses and leave breathing room above the hair and below the chin.',
    },
    {
      reason: 'Left and right hand fingers/thumb impression PDF or JPG not legible.',
      detail:
        'When NTA requires thumb or finger impressions, capture evenly inked prints on white paper and inspect ridge clarity before export.',
    },
  ],
  beforeUpload: [
    'Check the active NTA Information Bulletin on nta.ac.in or exams.nta.ac.in for current photo and signature limits.',
    'Verify whether candidate name and date of photograph are required below the portrait this year.',
    'Confirm 80% face visibility with plain white backdrop and zero heavy shadows.',
    'Keep passport photo, postcard photo, and signature saved with distinct filenames.',
    'Check the NTA portal’s live preview after uploading before locking the application.',
  ],
  mistakes: [
    {
      mistake: 'Using the same compressed file for both passport and postcard photo slots.',
      fix: 'Export each required size separately from the high-resolution original so neither slot looks stretched or pixelated.',
    },
    {
      mistake: 'Taking a photo indoors under warm ceiling lights that tint the background yellow.',
      fix: 'Stand facing a bright window in daylight against a white wall, or clean the backdrop locally before resizing.',
    },
    {
      mistake: 'Cropping too close to the signature ink edges.',
      fix: 'Leave a small white margin around all strokes so portal thumbnails never clip the first or last letter.',
    },
    {
      mistake: 'Editing a low-resolution WhatsApp image multiple times.',
      fix: 'Transfer the original camera file via USB, Nearby Share, or AirDrop before resizing in Formzilo.',
    },
  ],
  deviceTips: {
    phone: [
      'Use the rear camera rather than the front selfie camera for sharper focus and accurate face proportions.',
      'Hold the phone steady at eye level about 1.5 metres away so facial features are not distorted.',
      'Verify both passport and signature files in your phone’s Files app before opening the NTA portal.',
    ],
    laptop: [
      'View the exported JPG at 100% zoom to confirm text on any name/date strip is crisp.',
      'Keep the active NTA Information Bulletin open in another tab to double-check every KB range.',
      'Use a mouse or trackpad to fine-tune the crop box around shoulders and head.',
    ],
  },
  workedExample: {
    asset: '/samples/formzilo-document-sample.svg',
    alt: 'Synthetic Formzilo portrait sample illustrating NTA NEET UG and JEE Main local resizing',
    caption:
      'Synthetic demonstration sample only. Dimensions and KB values are calculated locally in your browser and do not replace official NTA bulletin specifications.',
  },
  faqs: [
    {
      question: 'Are my NEET UG or JEE Main photos uploaded to any Formzilo server?',
      answer:
        'No. Everything runs 100% locally in your browser. Your photograph, signature, and documents stay on your phone or computer.',
    },
    {
      question: 'Can I prepare both NEET passport and postcard photos here?',
      answer:
        'Yes. You can use the Exam Kit or Custom KB Resizer to export separate JPGs for passport, postcard, and signature slots based on the active NTA bulletin.',
    },
    {
      question: 'Does NTA require name and date on the NEET photograph?',
      answer:
        'Requirements can vary by exam cycle. Check the current NEET UG or JEE Main Information Bulletin on exams.nta.ac.in, and use our Name & Date strip option if required.',
    },
    {
      question: 'How do I make a dark bedroom wall background white for NTA?',
      answer:
        'Use Formzilo’s local Photo Background Tools before resizing, or retake the photo in daylight against a plain white wall for the cleanest result.',
    },
    {
      question: 'Does NTA accept a NEET UG photo with a name and date strip?',
      answer:
        'NTA bulletins have historically varied between requiring a name-and-date strip or allowing plain portraits. Check the active NEET UG / JEE Main Information Bulletin on exams.nta.ac.in before adding a strip.',
    },
    {
      question: 'How do I photograph left and right thumb/finger impressions without smudging?',
      answer:
        'Use a clean blue or black stamp pad, tap lightly once on scrap paper to remove excess ink, then press gently onto unruled white A4 paper and photograph in bright daylight.',
    },
  ],
  visualGuide: {
    type: 'neet-face-coverage',
    title: 'NEET UG 80% Face Coverage & Framing Guide',
    subtitle: 'See how proper 80% face framing compares against excessive headroom or clipped edges.',
    notes: [
      'Accepted: Face and ears fill ~80% of the frame against a pure white background with natural expression.',
      'Rejected: Distant full-body crops, dark walls, spectacles flash glare, or cropped forehead/chin.',
    ],
  },
  deepDiveSections: [
    {
      title: 'NEET Postcard Photo & Finger/Thumb Impression Mini-Guide',
      intro:
        'In addition to a passport photograph, NTA NEET UG applications commonly require a larger 4×6 inch postcard photograph and a left/right fingers and thumb impression sheet.',
      bullets: [
        'Postcard Photo Posture: Stand straight facing the camera against a plain white background, keeping both ears visible and avoiding hats or tinted glasses.',
        'Passport vs. Postcard Export: Never stretch a tiny 20 KB passport JPG up to postcard size—always export both sizes separately from your high-resolution camera original.',
        'Finger & Thumb Impressions: Spread all five fingers of each hand cleanly without overlapping prints, then compress to the bulletin’s KB range using Custom KB Resizer.',
      ],
    },
  ],
  featuredGuides: [
    {
      to: '/blog/passport-photo-size-pixels-and-cm',
      label: 'Passport & Postcard Photo Size Guide (Pixels, CM & DPI)',
      description: 'Understand 300 DPI pixel math for NTA forms.',
    },
    {
      to: '/blog/change-photo-background-to-white',
      label: 'How to Make a Photo Background Pure White Locally',
      description: 'Clean uneven indoor walls before uploading to NTA.',
    },
  ],
};
