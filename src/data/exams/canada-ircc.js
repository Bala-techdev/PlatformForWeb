export default {
  slug: 'canada-ircc',
  name: 'Canada IRCC',
  conductingBody: {
    value: 'Immigration, Refugees and Citizenship Canada (IRCC)',
    source: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/new-immigrants/pr-card/apply-renew-replace/photo.html',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  officialWebsite: {
    value: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/new-immigrants/pr-card/apply-renew-replace/photo.html',
    source: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/new-immigrants/pr-card/apply-renew-replace/photo.html',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  mode: {
    value: 'Online IRCC Portal Upload & 50 × 70 mm PR Card Print Standard',
    source: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/new-immigrants/pr-card/apply-renew-replace/photo.html',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  frequency: {
    value: '50 × 70 mm ratio (715 × 1000 px @ 300 DPI), JPG 60 KB – 4 MB',
    source: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/new-immigrants/pr-card/apply-renew-replace/photo.html',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  examLevel: {
    value: 'Canada Visitor Visa, Study/Work Permit, Express Entry & PR Card',
    source: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/new-immigrants/pr-card/apply-renew-replace/photo.html',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  overview: [
    'Immigration, Refugees and Citizenship Canada (IRCC) uses a taller 5:7 portrait standard (50 × 70 mm for PR cards, or minimum 420 × 540 / 715 × 1000 px digital uploads) with JPEG file sizes strictly at least 60 KB and under 4 MB on a plain white or light background.',
    'Because standard 35 × 45 mm or 2 × 2 inch templates fail IRCC’s 5:7 aspect ratio and 60 KB minimum floor, Formzilo formats your image to 715 × 1000 px at 300 DPI locally in your browser without uploading immigration photos.',
  ],
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Applies to IRCC temporary resident, Express Entry, and PR Card applicants; confirm newborn and medical exceptions on canada.ca.',
      source: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/new-immigrants/pr-card/apply-renew-replace/photo.html',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'Document and admissibility requirements depend on the specific IRCC stream (Study Permit, Work Permit, Visitor Visa, Express Entry, or PR Card). Always confirm active checklist requirements on canada.ca.',
      source: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/new-immigrants/pr-card/apply-renew-replace/photo.html',
      verifiedOn: null,
      status: 'unverified',
      isBaselineFact: true,
    },
  },
  applicationSteps: [
    {
      title: 'Capture a High-Resolution Neutral Portrait on White',
      text: 'Take a sharp, evenly lit color portrait within the past 6 months against a plain white or light-colored background with neutral expression and mouth closed.',
      tip: 'Use a high-resolution camera so the 715 × 1000 px export naturally exceeds the 60 KB minimum.',
      usesTool: null,
    },
    {
      title: 'Crop to 715 × 1000 px (5:7 Ratio, 60 KB–4 MB, 300 DPI)',
      text: 'Drop your image into Formzilo’s Canada IRCC Photo Resizer to frame your face cleanly in the 5:7 portrait ratio (31–36 mm head height equivalent) and export a 300 DPI JPG.',
      tip: 'Ensure full head and top of shoulders are visible inside the taller 5:7 frame.',
      usesTool: 'photo',
    },
    {
      title: 'Verify Digital Quality & No Manipulation',
      text: 'Confirm there are no shadows, flash glare, red-eye, or heavy smoothing filters—IRCC specifically prohibits digital alteration of facial features.',
      tip: 'Keep output around 150–600 KB for fast upload and crisp detail.',
      usesTool: null,
    },
    {
      title: 'Check PR Card Physical Back-Stamp Rules if Applicable',
      text: 'For paper or PR Card submissions requiring commercial photographer details on the back, confirm studio stamp requirements directly on canada.ca.',
      tip: 'Online digital uploads in the IRCC Portal / PR Portal do not require a back stamp.',
      usesTool: null,
    },
  ],
  officialLinks: {
    notification: {
      label: 'IRCC — Permanent Resident & Visa Photo Specifications',
      url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/new-immigrants/pr-card/apply-renew-replace/photo.html',
      note: 'Official IRCC 50 × 70 mm dimensions, lighting, and digital upload rules.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'IRCC — Sign In to Your Immigration Account',
      url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/application/account.html',
      note: 'Official Government of Canada portal for visa, permit, and PR applications.',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: null,
    previousPapers: null,
  },
  importantDates: [],
  preparationTips: [
    'IRCC uses 50 × 70 mm (5:7), which is taller than Schengen 35 × 45 mm—do not reuse a 35 × 45 mm crop for Canada PR.',
    'Keep the JPEG size strictly at or above 60 KB; tiny heavily compressed files are rejected by the IRCC portal.',
    'Use plain white or light neutral background with zero shadows behind ears or shoulders.',
    'Verify whether your specific IRCC form asks for 420 × 540 px minimum or 715 × 1000 px on your active checklist.',
  ],
  commonRejectionReasons: [
    {
      reason: 'File size under 60 KB or aspect ratio not matching 5:7',
      fix: 'Use Formzilo’s Canada IRCC preset to export 715 × 1000 px JPG at 60 KB–4 MB.',
    },
    {
      reason: 'Head size too small or too large inside the 70 mm tall frame',
      fix: 'Adjust crop zoom so chin-to-crown occupies roughly half of the vertical frame height.',
    },
    {
      reason: 'Glare on eyeglasses or shadows on the white background',
      fix: 'Remove glasses for the photo and use balanced front lighting.',
    },
    {
      reason: 'Missing studio stamp on physical PR Card mail-in photos',
      fix: 'For physical PR Card prints, follow canada.ca rules regarding photographer name/date on the reverse.',
    },
  ],
  faqs: [
    {
      question: 'What pixel size does Formzilo use for Canada IRCC photos?',
      answer: 'This preset outputs 715 × 1000 px at 300 DPI (matching the 50 × 70 mm / 5:7 ratio) in JPG format between 60 KB and 4 MB.',
    },
    {
      question: 'Why is 60 KB the minimum file size for Canada IRCC?',
      answer: 'IRCC requires at least 60 KB to prevent low-resolution or overly compressed portraits from failing facial verification.',
    },
    {
      question: 'Can I use a Schengen 35 × 45 mm photo for Canada PR?',
      answer: 'No. Canada IRCC uses a taller 50 × 70 mm (5:7) format rather than 35 × 45 mm.',
    },
    {
      question: 'Are my IRCC documents or photos sent to any external server?',
      answer: 'No. All resizing and JPEG optimization happen locally in your browser memory.',
    },
    {
      question: 'Where do I check official IRCC photo updates?',
      answer: 'Always confirm current photo dimensions and portal instructions on canada.ca before submitting your application.',
    },
  ],
  resourceIds: [],
  annualCycleSummary: 'Canada IRCC online visa, permit, and PR portals operate year-round.',
};
