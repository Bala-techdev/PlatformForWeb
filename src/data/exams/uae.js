export default {
  slug: 'uae',
  name: 'UAE',
  conductingBody: {
    value: 'Federal Authority for Identity, Citizenship, Customs & Port Security (ICP) / GDRFA Dubai',
    source: 'https://icp.gov.ae/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  officialWebsite: {
    value: 'https://icp.gov.ae/',
    source: 'https://icp.gov.ae/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  mode: {
    value: 'Online ICP / GDRFA Portal & Typing Center Upload',
    source: 'https://icp.gov.ae/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  frequency: {
    value: '43 × 55 mm / 508 × 650 px @ 300 DPI, pure white background, JPG 20–500 KB',
    source: 'https://icp.gov.ae/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  examLevel: {
    value: 'UAE Tourist Visa, Residence Visa & Emirates ID Applications',
    source: 'https://icp.gov.ae/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  overview: [
    'UAE Federal Authority (ICP) and GDRFA Dubai smart portals for tourist visas, employment/residence visas, and Emirates ID renewals require high-resolution color portraits on a pure white background (508 × 650 px at 300 DPI, roughly 43 × 55 mm ratio) in JPEG format.',
    'Because UAE immigration typing centers and smart channels reject tinted backgrounds, cropped shoulders, or non-JPEG uploads, Formzilo formats your photo to 508 × 650 px at 300 DPI locally in your browser so personal ID photos remain private.',
  ],
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Applies to UAE visa and Emirates ID applicants; confirm child/dependent rules on icp.gov.ae or gdrfad.gov.ae.',
      source: 'https://icp.gov.ae/',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'Visa and Emirates ID requirements (valid passport with 6+ months validity, sponsor/employment documents, or attested degree certificates for skilled categories) vary by visa type. Confirm active rules on icp.gov.ae or gdrfad.gov.ae.',
      source: 'https://icp.gov.ae/',
      verifiedOn: null,
      status: 'unverified',
      isBaselineFact: true,
    },
  },
  applicationSteps: [
    {
      title: 'Take a Front-Facing Photo Against a Pure White Backdrop',
      text: 'Capture a recent color portrait facing the camera directly with neutral expression, both eyes open, and a clean plain white background.',
      tip: 'Wear darker clothing so your shoulders contrast clearly against the white background.',
      usesTool: null,
    },
    {
      title: 'Clean Grey Wall Tints if Needed',
      text: 'If your home wall has a slight grey/cream cast, use Formzilo’s Photo Background Tool gently to brighten the backdrop to clean white without cutting into hair.',
      tip: 'Avoid harsh cutouts around curly or loose hair.',
      usesTool: 'background',
    },
    {
      title: 'Resize to 508 × 650 px at 300 DPI (20–500 KB JPG)',
      text: 'Drop your portrait into Formzilo’s UAE Photo Resizer to frame your head and upper shoulders cleanly at 508 × 650 px and export a 300 DPI JPEG.',
      tip: 'Keep head height around 70–80% of the vertical frame with clear white space above the crown.',
      usesTool: 'photo',
    },
    {
      title: 'Upload to ICP / GDRFA or Share with Typing Center',
      text: 'Submit the exported JPG on icp.gov.ae, gdrfad.gov.ae, or your authorized UAE visa typing center after confirming any portal-specific KB cap.',
      tip: 'Also compress passport bio-page PDFs locally if your portal enforces tight PDF limits.',
      usesTool: 'pdf',
    },
  ],
  officialLinks: {
    notification: {
      label: 'UAE ICP — Federal Authority Smart Services',
      url: 'https://icp.gov.ae/',
      note: 'Official UAE portal for Emirates ID, residence visas, and entry permits.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'GDRFA Dubai — Visa & Residency Portal',
      url: 'https://www.gdrfad.gov.ae/en',
      note: 'Official General Directorate of Residency and Foreigners Affairs (Dubai) portal.',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: null,
    previousPapers: null,
  },
  importantDates: [],
  preparationTips: [
    'Use a pure white background—off-white, blue, or patterned walls are commonly flagged by UAE ICP/GDRFA validators.',
    'Wear a colored shirt or collared top rather than a white shirt so your torso stands out from the white backdrop.',
    'Remove eyeglasses and avoid heavy shadows around the neck or ears.',
    'Keep the exported JPG between 80 KB and 350 KB for sharp biometric clarity.',
  ],
  commonRejectionReasons: [
    {
      reason: 'Grey, blue, or shadowed background instead of pure white',
      fix: 'Photograph against a bright white wall or clean the backdrop gently before resizing.',
    },
    {
      reason: 'White shirt blending into the white background',
      fix: 'Retake wearing dark or medium-toned clothing.',
    },
    {
      reason: 'Low resolution or blurry mobile screenshot',
      fix: 'Use the original camera photo and export at 508 × 650 px (300 DPI).',
    },
    {
      reason: 'Glare on glasses or tilted head pose',
      fix: 'Remove glasses and face the camera straight on with a neutral expression.',
    },
  ],
  faqs: [
    {
      question: 'What photo dimensions does Formzilo use for UAE visas & Emirates ID?',
      answer: 'This preset outputs 508 × 650 px at 300 DPI in JPG format (20–500 KB), matching common UAE ICP and GDRFA digital upload requirements.',
    },
    {
      question: 'Must the background be pure white for UAE ICP and GDRFA?',
      answer: 'Yes. UAE visa and Emirates ID portals expect a plain white background with zero shadows or patterns.',
    },
    {
      question: 'Can I wear a white shirt in a UAE visa photo?',
      answer: 'It is strongly recommended to wear colored or dark clothing so your shoulders do not blend into the white background.',
    },
    {
      question: 'Does Formzilo upload my passport or Emirates ID photo to a server?',
      answer: 'Never. All resizing, background cleanup, and PDF compression run 100% locally in your browser.',
    },
    {
      question: 'Where do I verify the latest UAE visa photo and document rules?',
      answer: 'Always confirm active requirements on icp.gov.ae or gdrfad.gov.ae before submitting your application.',
    },
  ],
  resourceIds: [],
  annualCycleSummary: 'UAE ICP and GDRFA visa and Emirates ID portals operate year-round.',
};
