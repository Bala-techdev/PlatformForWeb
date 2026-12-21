export default {
  slug: 'tnea',
  name: 'TNEA',
  conductingBody: {
    value: 'Directorate of Technical Education (DoTE), Tamil Nadu',
    source: 'https://www.tneaonline.org/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  officialWebsite: {
    value: 'https://www.tneaonline.org/',
    source: 'https://www.tneaonline.org/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  mode: {
    value: 'Online Counselling (Class 12 Merit Rank — No Entrance Exam)',
    source: 'https://www.tneaonline.org/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  frequency: {
    value: 'Annual Tamil Nadu Engineering Admissions counselling cycle',
    source: 'https://www.tneaonline.org/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  examLevel: {
    value: 'Tamil Nadu State B.E. / B.Tech Engineering Admissions',
    source: 'https://www.tneaonline.org/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  overview: [
    'Tamil Nadu Engineering Admissions (TNEA), conducted by the Directorate of Technical Education (DoTE), admits students to B.E. and B.Tech seats across Anna University departments, government, aided, and self-financing engineering colleges based on Class 12 marks without a separate entrance test.',
    'During online registration and certificate verification on tneaonline.org, candidates must upload a compliant passport photograph (200 × 230 px, 20–50 KB), signature (140 × 60 px, 10–20 KB), and clear PDFs of Class 10/12 mark sheets, Transfer Certificate, and Community/Nativity certificates.',
  ],
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Check the current TNEA Information Brochure on tneaonline.org for nativity, minimum qualifying aggregate by community, and special reservation rules.',
      source: 'https://www.tneaonline.org/',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'Pass in HSC (Academic / Vocational) or equivalent 10+2 examination with Mathematics, Physics, and Chemistry meeting the category-wise minimum aggregate specified in the active TNEA Information Brochure on tneaonline.org.',
      source: 'https://www.tneaonline.org/',
      verifiedOn: null,
      status: 'unverified',
      isBaselineFact: true,
    },
  },
  applicationSteps: [
    {
      title: 'Register Profile on Official TNEA Portal',
      text: 'Create your candidate login on tneaonline.org after Class 12 results are published, entering personal details, school study history, and special reservation claims accurately.',
      tip: 'Use a personal email and mobile number you will retain throughout all counselling rounds.',
      usesTool: null,
    },
    {
      title: 'Prepare Passport Photo (200 × 230 px, 20–50 KB JPG)',
      text: 'Upload a recent front-facing studio-style color photo on a light plain background. Formzilo crops it cleanly to 200 × 230 px at 200 DPI and verifies the JPG falls between 20 KB and 50 KB.',
      tip: 'Avoid tinted glasses, caps, or heavy filters so TNEA Facilitation Centres (TFC) can verify identity smoothly.',
      usesTool: 'photo',
    },
    {
      title: 'Format Signature (140 × 60 px, 10–20 KB JPG)',
      text: 'Sign cleanly in blue or black ink on unruled white paper, remove shadows with the Signature Cleaner if needed, and export at 140 × 60 px strictly between 10 KB and 20 KB.',
      tip: 'Ensure your signature is not clipped on the left or right edge inside the 140 × 60 px frame.',
      usesTool: 'signature',
    },
    {
      title: 'Compress Mark Sheets & Community Certificates',
      text: 'Scan Class 10, Class 11/12 mark sheets, TC, Nativity, First Graduate, and Community certificates cleanly and compress each PDF locally so text and QR codes remain sharp.',
      tip: 'Check every rotated scan before uploading to avoid upside-down certificate rejections during TFC verification.',
      usesTool: 'pdf',
    },
  ],
  officialLinks: {
    notification: {
      label: 'TNEA Official Information Brochure & Portal',
      url: 'https://www.tneaonline.org/',
      note: 'Official DoTE Tamil Nadu portal for registration, rank list, and choice filling.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'TNEA Candidate Login & Certificate Upload',
      url: 'https://www.tneaonline.org/',
      note: 'Verify current schedule, TFC list, and counselling rounds directly on tneaonline.org.',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: null,
    previousPapers: null,
  },
  importantDates: [],
  preparationTips: [
    'Keep digital copies of Class 10 & 12 mark sheets, Transfer Certificate, Permanent Community Certificate (for reserved categories), and First Graduate certificate ready before registration opens.',
    'Do not wait until the final day of registration to resize photos or scan certificates—TNEA Verification Centres flag blurry or cropped documents for re-upload.',
    'Keep your photo between 25 KB and 45 KB so it stays safely away from both the 20 KB floor and 50 KB ceiling.',
    'Verify cut-off marks (Mathematics out of 100 + Physics/2 + Chemistry/2 = 200) and previous-year closing ranks only from official TNEA publications.',
  ],
  commonRejectionReasons: [
    {
      reason: 'Photo under 20 KB or over 50 KB rejected by upload form',
      fix: 'Use Formzilo’s adaptive KB binary search to lock your 200 × 230 px JPG cleanly inside 20–50 KB.',
    },
    {
      reason: 'Blurry or shadowed mobile photo of signature',
      fix: 'Clean the paper background to bright white first and export a crisp 140 × 60 px JPG between 10 KB and 20 KB.',
    },
    {
      reason: 'Certificate PDFs scanned sideways or unreadable after compression',
      fix: 'Use Formzilo’s PDF Compressor at balanced quality and inspect page legibility before submitting.',
    },
    {
      reason: 'Uploading PNG/HEIC files renamed to .jpg',
      fix: 'Convert iPhone HEIC or PNG images into genuine JFIF JPEG bytes using Formzilo.',
    },
  ],
  faqs: [
    {
      question: 'What photo and signature size does TNEA require?',
      answer: 'This preset targets 200 × 230 px (20–50 KB, 200 DPI JPG) for the photograph and 140 × 60 px (10–20 KB, 200 DPI JPG) for the signature. Always confirm final bounds in the active TNEA Information Brochure on tneaonline.org.',
    },
    {
      question: 'Does TNEA require a Name & Date strip on the photograph?',
      answer: 'Standard TNEA presets do not enforce a Name & Date strip by default, unlike TNPSC. Check the active year’s TNEA brochure instructions before stamping text onto your photo.',
    },
    {
      question: 'Are my Class 12 mark sheets or photos uploaded to Formzilo servers?',
      answer: 'No. Every image resize, signature cleanup, and PDF compression runs 100% locally in your browser memory.',
    },
    {
      question: 'Can I convert an iPhone HEIC photo for TNEA upload?',
      answer: 'Yes. Drop your HEIC image directly into the TNEA Photo Resizer—Formzilo decodes HEIC locally and exports a compliant 200 × 230 px JPG.',
    },
    {
      question: 'Where do I check official TNEA counselling dates and rank lists?',
      answer: 'All official schedules, Facilitation Centre (TFC) details, rank lists, and allotment results are published only on tneaonline.org.',
    },
  ],
  resourceIds: [],
  annualCycleSummary:
    'TNEA online registration typically opens shortly after Tamil Nadu Class 12 board results on tneaonline.org.',
};
