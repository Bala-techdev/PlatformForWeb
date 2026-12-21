export default {
  slug: 'uk-passport',
  name: 'UK Passport',
  conductingBody: {
    value: 'HM Passport Office (GOV.UK)',
    source: 'https://www.gov.uk/photos-for-passports',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  officialWebsite: {
    value: 'https://www.gov.uk/photos-for-passports',
    source: 'https://www.gov.uk/photos-for-passports',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  mode: {
    value: 'Online Digital Passport Application Upload',
    source: 'https://www.gov.uk/photos-for-passports',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  frequency: {
    value: '600 × 750 px minimum (4:5 ratio), JPG 50 KB – 10 MB',
    source: 'https://www.gov.uk/photos-for-passports',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  examLevel: {
    value: 'United Kingdom Digital Passport Renewal & First-Time Applications',
    source: 'https://www.gov.uk/photos-for-passports',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  overview: [
    'HM Passport Office on GOV.UK requires digital passport photographs to be at least 600 pixels wide by 750 pixels tall (4:5 portrait aspect ratio) and between 50 KB and 10 MB in JPEG format, taken against a plain light-grey or cream background.',
    'Unlike standard 35 × 45 mm printed visa photos, GOV.UK’s automated checker rejects portraits that are cropped too tightly around the head and shoulders or fall below 50 KB. Formzilo outputs crisp 600 × 750 px JPGs locally in your browser without uploading personal images.',
  ],
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Applies to adult and child UK passport applications; GOV.UK provides separate relaxed expression rules for babies under 1 and children under 6.',
      source: 'https://www.gov.uk/photos-for-passports',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'Applicants must meet British nationality/passport eligibility and countersignature/identity verification rules as published on gov.uk/apply-renew-passport.',
      source: 'https://www.gov.uk/photos-for-passports',
      verifiedOn: null,
      status: 'unverified',
      isBaselineFact: true,
    },
  },
  applicationSteps: [
    {
      title: 'Take a Uncropped Photo Against Light Grey or Cream',
      text: 'Stand roughly 0.5 meters in front of a plain light-grey or cream wall so shadows fall away, keeping a neutral expression with mouth closed and eyes clearly visible.',
      tip: 'Do not crop tightly before uploading—GOV.UK expects space around your head and shoulders.',
      usesTool: null,
    },
    {
      title: 'Resize to 600 × 750 px (4:5 Ratio, 50 KB–2000 KB)',
      text: 'Use Formzilo’s UK Passport Photo Resizer to frame head and upper shoulders in 4:5 portrait proportion at 600 × 750 px (300 DPI) cleanly above the 50 KB minimum.',
      tip: 'Never over-compress a UK passport photo below 50 KB or GOV.UK will reject it as low quality.',
      usesTool: 'photo',
    },
    {
      title: 'Verify No Glare, Hair Over Eyes, or Red-Eye',
      text: 'Inspect the preview at 100% zoom to confirm there is no flash glare on skin or glasses, no headphones/hats, and clear contrast between hair and wall.',
      tip: 'GOV.UK strongly recommends removing glasses unless medically required.',
      usesTool: null,
    },
    {
      title: 'Upload Directly to GOV.UK Passport Service',
      text: 'Upload the exported 600 × 750 px JPG on gov.uk and review GOV.UK’s automated photo quality indicator before paying.',
      tip: 'Always confirm current digital photo rules at gov.uk/photos-for-passports.',
      usesTool: null,
    },
  ],
  officialLinks: {
    notification: {
      label: 'GOV.UK — Rules for Digital Passport Photos',
      url: 'https://www.gov.uk/photos-for-passports',
      note: 'Official HM Passport Office digital photo dimensions, background, and pose rules.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'GOV.UK — Apply Online for a UK Passport',
      url: 'https://www.gov.uk/apply-renew-passport',
      note: 'Official HM Passport Office online application portal.',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: null,
    previousPapers: null,
  },
  importantDates: [],
  preparationTips: [
    'Use a plain light-grey or cream background rather than bright pure white if possible, as GOV.UK explicitly recommends light grey or cream.',
    'Do not use beauty filters, red-eye removal overlays, or AI background cutouts—HM Passport Office rejects digitally altered images.',
    'Ensure the exported file is well above 50 KB (for example 150–600 KB) so fine facial detail passes GOV.UK’s automated sharpness check.',
    'Check GOV.UK’s child photo guidance if applying for a child under 6 years old.',
  ],
  commonRejectionReasons: [
    {
      reason: 'File size below 50 KB or pixel width/height under 600 × 750 px',
      fix: 'Use Formzilo’s UK Passport preset to guarantee 600 × 750 px and >=50 KB JPG output.',
    },
    {
      reason: 'Head cropped too close to the top or side edges',
      fix: 'Zoom out slightly during cropping so clear background margin surrounds your head and shoulders.',
    },
    {
      reason: 'Shadows on the wall behind the head or glasses glare',
      fix: 'Step slightly forward from the wall and remove glasses if possible.',
    },
    {
      reason: 'AI background replacement halos around hair',
      fix: 'Photograph against a naturally plain light wall instead of cutting out a busy background.',
    },
  ],
  faqs: [
    {
      question: 'What are the minimum dimensions for a UK digital passport photo?',
      answer: 'HM Passport Office requires at least 600 pixels wide by 750 pixels tall (4:5 aspect ratio) and a JPEG file size between 50 KB and 10 MB.',
    },
    {
      question: 'Why does Formzilo set a 50 KB minimum for UK Passport photos?',
      answer: 'GOV.UK rejects digital passport images smaller than 50 KB because heavy compression degrades biometric facial detail.',
    },
    {
      question: 'Can I use a white background instead of light grey or cream?',
      answer: 'HM Passport Office specifies a plain light-grey or cream background for best contrast; avoid patterned walls or harsh shadows.',
    },
    {
      question: 'Does Formzilo upload my UK passport photo anywhere?',
      answer: 'No. Everything is processed locally in your browser with zero server uploads.',
    },
    {
      question: 'Where can I check official exceptions for babies and medical conditions?',
      answer: 'Review the official HM Passport Office guidance on gov.uk/photos-for-passports before submitting your application.',
    },
  ],
  resourceIds: [],
  annualCycleSummary: 'GOV.UK digital passport photo uploads are accepted year-round.',
};
