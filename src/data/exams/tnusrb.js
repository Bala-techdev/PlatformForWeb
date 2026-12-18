export default {
  slug: 'tnusrb',
  name: 'TNUSRB SI / PC',
  conductingBody: {
    value: 'Tamil Nadu Uniformed Services Recruitment Board (TNUSRB)',
    source: 'https://www.tnusrb.tn.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  officialWebsite: {
    value: 'https://www.tnusrb.tn.gov.in/',
    source: 'https://www.tnusrb.tn.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  mode: {
    value: 'Written OMR Test (Tamil Eligibility + Main) + PMT / ET / PET & Viva-Voce (SI)',
    source: 'https://www.tnusrb.tn.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  frequency: {
    value: 'Notification-based recruitment drives (Police Constable Gr-II & Sub-Inspector)',
    source: 'https://www.tnusrb.tn.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  examLevel: {
    value: 'Tamil Nadu State Uniformed Services (Police, Jail Warder & Fireman)',
    source: 'https://www.tnusrb.tn.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  overview: [
    'Tamil Nadu Uniformed Services Recruitment Board (TNUSRB) conducts state-wide recruitment for Sub-Inspectors of Police (Taluk, Armed Reserve, Tamil Nadu Special Police, and Technical/Fingerprint) alongside Common Recruitment for Grade II Police Constables, Jail Warders, and Firemen. Candidates must clear both the mandatory Tamil Language Eligibility Test and Main Written Examination before advancing to Physical Measurement, Endurance, and Efficiency Tests.',
    'Because TNUSRB portals ask applicants to attach portrait, running signature, and supporting eligibility PDFs—including NCC, NSS, Sports certificates, Departmental NOCs, or PSTM declarations—verifying crisp JPG pixels and under-cap certificate scans locally ensures seamless admit-card generation.',
  ],
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Entry age windows differ between Sub-Inspector and Grade-II Constable drives, with statutory category, departmental quota, ex-servicemen, and destitute widow concessions listed in each official TNUSRB notification.',
      source: 'https://www.tnusrb.tn.gov.in/',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'Typically Class 10 (SSLC) pass for Common Recruitment (Constable / Jail Warder / Fireman) and a recognized Bachelor’s degree (or relevant technical stream) for Sub-Inspector cadres, subject to Tamil-medium / language rules in the active brochure.',
      source: 'https://www.tnusrb.tn.gov.in/',
      verifiedOn: null,
      status: 'unverified',
      isBaselineFact: true,
    },
  },
  applicationSteps: [
    {
      title: 'Verify Cadre Physical Standards (Height / Chest)',
      text: 'Before creating your TNUSRB portal profile, confirm category-wise height, chest expansion, and eyesight eligibility printed in the SI or Constable brochure.',
      tip: 'Departmental 20% quota applicants must arrange valid Head of Office NOC documents ahead of submission.',
      usesTool: null,
    },
    {
      title: 'Prepare Unfiltered Studio Portrait Photograph',
      text: 'Upload a sharp recent photograph against a bright light background with bare forehead, clear ears, and zero hats or sunglasses.',
      tip: 'Physical test ground attendance checks compare hall tickets closely with your recent facial look.',
      usesTool: 'photo',
    },
    {
      title: 'Clean & Crop White-Paper Signature',
      text: 'Sign cleanly in blue or black pen on blank A4 white paper, lift camera shadows via Signature Cleaner, and export valid JPG bytes matching portal bounds.',
      tip: 'Keep the entire signature inside the crop rectangle without clipped ends.',
      usesTool: 'signature',
    },
    {
      title: 'Compile SSLC, Degree, PSTM & Special Marks PDFs',
      text: 'Scan and compress NCC/NSS/Sports merit certificates, PSTM declarations, and Community records cleanly to claim eligible special marks or quotas.',
      tip: 'Verify date seals on NCC/Sports forms since only recognized formats qualify during CV.',
      usesTool: 'pdf',
    },
  ],
  officialLinks: {
    notification: {
      label: 'TNUSRB Recruitment Notifications',
      url: 'https://www.tnusrb.tn.gov.in/',
      note: 'Official Sub-Inspector and Common Recruitment Constable brochures and addenda.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'TNUSRB Online Application Gateway',
      url: 'https://www.tnusrb.tn.gov.in/',
      note: 'Candidate login links published under active SI or Gr-II PC recruitment sections.',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: {
      label: 'TNUSRB Written Syllabus & PET Rules',
      url: 'https://www.tnusrb.tn.gov.in/',
      note: 'Official Information Brochure details Tamil Eligibility, Psychology, and PET stars/marks.',
      verifiedOn: null,
      status: 'unverified',
    },
    previousPapers: {
      label: 'TNUSRB Model & Past Question Keys',
      url: 'https://www.tnusrb.tn.gov.in/',
      note: 'Archived question papers and final answer keys published on the official board website.',
      verifiedOn: null,
      status: 'unverified',
    },
  },
  importantDates: [],
  preparationTips: [
    'Treat Part I Tamil Eligibility Test (40% qualifying bar) with complete discipline—cover Samacheer Classes 6–10 Tamil prose and grammar even if you studied in English medium.',
    'For Main Written Psychology & General Knowledge, combine Samacheer Science/Social textbooks with daily logical coding, number series, and direction-sense drills.',
    'Build progressive stamina early for Endurance Test (1500m/400m runs) and Efficiency Events (rope climbing, long jump, 100m/400m sprint) to aim for double-star PET scores.',
    'Double-check special-marks eligibility documents (NCC B/C, NSS, recognized Inter-University/State Sports forms) before ticking bonus checkboxes.',
  ],
  commonRejectionReasons: [
    {
      reason: 'Blurred NCC/Sports or PSTM certificate uploaded without official seal visibility',
      fix: 'Scan in bright daylight and compress carefully via Formzilo PDF Compressor so signatures and stamps remain crisp.',
    },
    {
      reason: 'Casual selfie or photo wearing sunglasses/cap',
      fix: 'Take a straight-on light-background passport portrait without obstructions.',
    },
    {
      reason: 'Signature written in dark grey shadow or faded ballpoint ink',
      fix: 'Clean grey paper pixels with Signature Cleaner and export a sharp JPG inside 10–30 KB.',
    },
    {
      reason: 'Overlooking PSTM continuous-medium requirement across qualifying years',
      fix: 'Ensure every educational tier claimed under PSTM has valid Tamil-medium school/college certificates.',
    },
  ],
  faqs: [
    {
      question: 'Is the TNUSRB Tamil Eligibility Test qualifying in nature?',
      answer:
        'Yes. Current TNUSRB schemes require scoring at least 40% in the Tamil Language Eligibility Test before your Main Written Exam OMR sheet is evaluated for merit.',
    },
    {
      question: 'What certificates earn special marks in TNUSRB SI or Constable?',
      answer:
        'Eligible NCC, NSS, and approved State/National/University Sports certificates typically qualify for bonus marks—check exact points and valid issuing authorities in the active brochure.',
    },
    {
      question: 'Can Departmental candidates apply under both Open and 20% Quota?',
      answer:
        'Serving police personnel meeting service rules may apply per brochure conditions with proper departmental NOC verification. Always verify active instructions on tnusrb.tn.gov.in.',
    },
    {
      question: 'Can I merge all TNUSRB mark sheets into a single PDF locally?',
      answer:
        'Yes. Use Formzilo PDF Merger or Image to PDF to combine mark sheets and PSTM certificates cleanly without sending files online.',
    },
    {
      question: 'Are my photos or police recruitment forms stored by Formzilo?',
      answer:
        'No. Everything runs offline inside your device browser memory.',
    },
  ],
  resourceIds: ['tn-scert-textbooks'],
  annualCycleSummary:
    'TNUSRB releases separate annual notifications for Sub-Inspectors and Grade-II Police Constables/Jail Warders/Firemen on tnusrb.tn.gov.in.',
};
