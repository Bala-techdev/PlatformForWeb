export default {
  slug: 'australia',
  name: 'Australia',
  conductingBody: {
    value: 'Department of Foreign Affairs and Trade (DFAT) / Department of Home Affairs',
    source: 'https://www.passports.gov.au/getting-passport-how-it-works/photo-guidelines',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  officialWebsite: {
    value: 'https://www.passports.gov.au/getting-passport-how-it-works/photo-guidelines',
    source: 'https://www.passports.gov.au/getting-passport-how-it-works/photo-guidelines',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  mode: {
    value: 'ImmiAccount Online Upload & Australian Passport Photo Standard',
    source: 'https://www.passports.gov.au/getting-passport-how-it-works/photo-guidelines',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  frequency: {
    value: '35–40 mm × 45–50 mm (413 × 531 px @ 300 DPI), JPG 20–500 KB',
    source: 'https://www.passports.gov.au/getting-passport-how-it-works/photo-guidelines',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  examLevel: {
    value: 'Australian Passport & ImmiAccount Visa Applications',
    source: 'https://www.passports.gov.au/getting-passport-how-it-works/photo-guidelines',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  overview: [
    'Australian passport (passports.gov.au) and Department of Home Affairs ImmiAccount visa applications require a high-contrast color portrait (35–40 mm wide by 45–50 mm tall, or 413 × 531 px at 300 DPI) taken against a plain white or light-grey background within the past six months.',
    'Australian guidelines are especially strict about neutral mouth-closed expression, no eyeglasses, and zero shadows or flash reflections. Formzilo crops and exports compliant 413 × 531 px JPG files locally inside your browser.',
  ],
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Applies to Australian passport and visa applicants; check passports.gov.au for child/infant photo exemptions.',
      source: 'https://www.passports.gov.au/getting-passport-how-it-works/photo-guidelines',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'Eligibility and supporting evidence depend on whether you are applying for an Australian passport (DFAT) or an Australian visa via ImmiAccount (Home Affairs). Confirm active requirements on passports.gov.au or immi.homeaffairs.gov.au.',
      source: 'https://www.passports.gov.au/getting-passport-how-it-works/photo-guidelines',
      verifiedOn: null,
      status: 'unverified',
      isBaselineFact: true,
    },
  },
  applicationSteps: [
    {
      title: 'Capture an Evenly Lit Portrait Without Glasses',
      text: 'Take a recent color photo facing directly forward against a plain light-grey or white wall with neutral expression, eyes open, and mouth closed.',
      tip: 'Australian passport guidelines do not allow glasses, even for medical reasons in standard digital submissions without specific documentation.',
      usesTool: null,
    },
    {
      title: 'Crop to 413 × 531 px at 300 DPI (20–500 KB JPG)',
      text: 'Upload your portrait into Formzilo’s Australia Photo Resizer to align head height cleanly within the 35 × 45 mm (413 × 531 px) frame and export a 300 DPI JPG.',
      tip: 'Keep chin-to-crown roughly 32–36 mm equivalent (about 70–75% of the vertical frame).',
      usesTool: 'photo',
    },
    {
      title: 'Verify Natural Skin Tone & Zero Shadows',
      text: 'Inspect the exported JPG to verify there are no shadows behind the ears, no flash hotspots on the forehead, and no heavy smoothing filters.',
      tip: 'Australian border checks reject photos with harsh contrast or washed-out facial details.',
      usesTool: null,
    },
    {
      title: 'Upload to ImmiAccount or Print Matte Sheet',
      text: 'Upload directly to your ImmiAccount visa form, or use Formzilo’s Passport Photo Sheet Maker if submitting physical passport prints.',
      tip: 'Verify active file size and print finish rules on passports.gov.au before submission.',
      usesTool: 'sheet',
    },
  ],
  officialLinks: {
    notification: {
      label: 'Australian Passport Office — Photo Guidelines',
      url: 'https://www.passports.gov.au/getting-passport-how-it-works/photo-guidelines',
      note: 'Official DFAT Australian passport photo dimensions, lighting, and expression rules.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'Department of Home Affairs — ImmiAccount',
      url: 'https://online.immi.gov.au/lusc/login',
      note: 'Official Australian visa application and document upload portal.',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: null,
    previousPapers: null,
  },
  importantDates: [],
  preparationTips: [
    'Use diffused lighting from the front so there are zero shadows on the background or under your chin.',
    'Remove eyeglasses and ensure hair does not cover your eyebrows or eyes.',
    'Aim for 100–350 KB JPG output so details stay crisp well within the 20–500 KB target.',
    'Never apply beauty filters or AI background replacements that alter hair edges.',
  ],
  commonRejectionReasons: [
    {
      reason: 'Shadows across the background or uneven side lighting',
      fix: 'Move slightly away from the wall and use even front-facing light.',
    },
    {
      reason: 'Smiling or tilted head angle',
      fix: 'Retake with head level, eyes straight at lens, and mouth closed.',
    },
    {
      reason: 'Face too small or crown clipped at top edge',
      fix: 'Reframe inside Formzilo’s 413 × 531 px crop box leaving small margin above hair.',
    },
    {
      reason: 'Wearing glasses or head coverings without religious exemption',
      fix: 'Remove glasses before capturing the photo.',
    },
  ],
  faqs: [
    {
      question: 'What dimensions does the Australia Photo Resizer output?',
      answer: 'It exports 413 × 531 px (equivalent to 35 × 45 mm at 300 DPI) in JPG format between 20 KB and 500 KB.',
    },
    {
      question: 'Are eyeglasses allowed in Australian passport or visa photos?',
      answer: 'No. Australian Passport Office guidelines prohibit glasses in standard passport photos.',
    },
    {
      question: 'Can I use this photo for Australian ImmiAccount visa uploads?',
      answer: 'Yes, 413 × 531 px (35 × 45 mm) JPGs under 500 KB meet standard ImmiAccount portrait expectations; always confirm your specific visa subclass checklist.',
    },
    {
      question: 'Does Formzilo store my Australian visa photo?',
      answer: 'No. All image cropping, DPI tagging, and compression run 100% locally in your browser.',
    },
    {
      question: 'Where can I check official infant or medical photo rules for Australia?',
      answer: 'Check the official DFAT photo guidelines on passports.gov.au before submitting.',
    },
  ],
  resourceIds: [],
  annualCycleSummary: 'Australian passport and ImmiAccount visa submissions run continuously year-round.',
};
