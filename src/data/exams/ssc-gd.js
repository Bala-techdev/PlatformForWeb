export default {
  slug: 'ssc-gd',
  name: 'SSC GD',
  conductingBody: {
    value: 'Staff Selection Commission (SSC)',
    source: 'https://ssc.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  officialWebsite: {
    value: 'https://ssc.gov.in/',
    source: 'https://ssc.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  mode: {
    value: 'Computer-Based Examination (CBE) + PET/PST & Medical Examination',
    source: 'https://ssc.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  frequency: {
    value: 'Annual / Constable CAPF cycle',
    source: 'https://ssc.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  examLevel: {
    value: 'Constable (GD) in CAPFs, SSF & Rifleman (GD) in Assam Rifles',
    source: 'https://ssc.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  overview: [
    'SSC Constable (GD) recruits General Duty personnel across BSF, CISF, CRPF, SSB, ITBP, AR, and SSF through a multilingual Computer-Based Test followed by Physical Standard Test (PST), Physical Efficiency Test (PET), and medical screening. Clean digital uploads during registration prevent hall-ticket holds when physical verification begins.',
    'Candidates frequently apply from regional centers using smartphone cameras. Preparing unblurred ink signatures, verifying domicile or NCC bonus certificates in legible PDFs, and double-checking live-photo lighting locally ensures smooth entry through biometric checkpoints.',
  ],
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Constable (GD) entry age limits, cut-off reckoning dates, and category or ex-servicemen relaxations vary per annual notice on ssc.gov.in.',
      source: 'https://ssc.gov.in/',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'Typically requires Class 10 (Matriculation) pass from a recognized board as on the notification cut-off date; verify active notice clauses and NCC bonus certificate eligibility.',
      source: 'https://ssc.gov.in/',
      verifiedOn: null,
      status: 'unverified',
      isBaselineFact: true,
    },
  },
  applicationSteps: [
    {
      title: 'Check Domicile, Force Preference & Physical Norms',
      text: 'Read state/border/naxal area domicile rules, NCC certificate weightage, and height/chest standards in the active GD Constable PDF before filling preferences.',
      tip: 'Order your CAPF force preferences carefully because changes are rarely allowed post-submission.',
      usesTool: null,
    },
    {
      title: 'Capture Straight Frontal Portrait Under Good Light',
      text: 'Keep a plain backdrop with clear eyes and ears whether completing live SSC webcam capture or sizing a portrait image.',
      tip: 'Uniformed service applications reject filtered selfies, side profiles, or shadowed necks.',
      usesTool: 'photo',
    },
    {
      title: 'Prepare Dark-Ink Signature Image',
      text: 'Sign on blank paper without notebook lines, whiten grey phone lighting if needed, and save a crisp horizontal JPEG matching portal size.',
      tip: 'Write your normal running signature rather than printing block capitals.',
      usesTool: 'signature',
    },
    {
      title: 'Organize Matriculation & NCC/Caste Certificates',
      text: 'Keep clear PDF scans of Class 10 certificate, domicile proof, and NCC A/B/C certificates ready for PST/DV verification.',
      tip: 'Check spelling consistency across Aadhaar and Class 10 mark sheets beforehand.',
      usesTool: 'pdf',
    },
  ],
  officialLinks: {
    notification: {
      label: 'SSC GD Constable Notice Archive',
      url: 'https://ssc.gov.in/home/notice-board',
      note: 'Official PDF notifications, state vacancy tables, and PET/PST instructions.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'SSC OTR & Constable Form Portal',
      url: 'https://ssc.gov.in/',
      note: 'Register OTR profile and submit Constable (GD) online applications.',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: {
      label: 'CRPF / SSC PET-PST & Exam Pattern',
      url: 'https://ssc.gov.in/home/notice-board',
      note: 'Covers General Intelligence, GK/Awareness, Elementary Mathematics, and English/Hindi.',
      verifiedOn: null,
      status: 'unverified',
    },
    previousPapers: {
      label: 'SSC Regional Language Question Keys',
      url: 'https://ssc.gov.in/',
      note: 'Candidate response sheets and answer keys across 13 regional languages.',
      verifiedOn: null,
      status: 'unverified',
    },
  },
  importantDates: [],
  preparationTips: [
    'Pair morning 5 km endurance running and breathing stamina training with daily 60-minute CBE mock tests so physical fitness never falls behind written scores.',
    'Focus on Elementary Mathematics topics at Class 10 depth—percentages, time-work, averages, and profit-loss—for rapid accuracy under negative marking.',
    'Attempt CBT practice in your strongest regional or Hindi/English language medium to avoid misreading comprehension passages.',
    'Verify PST physical measurements (height, chest expansion, eyesight) well before applying to confirm eligibility for target forces.',
  ],
  commonRejectionReasons: [
    {
      reason: 'Tiny unreadable signature inside a huge scanned white frame',
      fix: 'Trim excessive blank paper margins so the signature fills most of the horizontal rectangle cleanly.',
    },
    {
      reason: 'Portrait wearing spectacles glare, cap, or heavy shadow',
      fix: 'Remove glasses and shoot facing daylight against an uncluttered white or cream wall.',
    },
    {
      reason: 'Incomplete or mismatched domicile/category certificate dates',
      fix: 'Confirm issuing authority format and crucial cut-off date inside the GD Constable notification.',
    },
    {
      reason: 'All-capital letter signature or sideways rotation',
      fix: 'Rotate upright and re-sign in smooth natural handwriting before exporting JPG.',
    },
  ],
  faqs: [
    {
      question: 'Can I attempt the SSC GD computer exam in Tamil, Hindi, or regional languages?',
      answer:
        'Recent SSC GD cycles support English, Hindi, and 13 regional languages including Tamil, Telugu, Malayalam, Bengali, and Marathi. Confirm available mediums in the active notice.',
    },
    {
      question: 'Is a signature in capital letters accepted for SSC GD?',
      answer:
        'No. SSC guidelines typically treat signatures written entirely in capital letters as invalid. Use your natural running-hand signature on unruled white paper.',
    },
    {
      question: 'Do I need to upload my NCC certificate during the online form?',
      answer:
        'You claim NCC A, B, or C certificate status inside the online form and present original certificates during document verification. Keep clean PDF copies archived locally.',
    },
    {
      question: 'Why does SSC reject blurry signatures captured from Aadhaar printouts?',
      answer:
        'Cropping signatures from laminated ID cards introduces severe pixel noise. Sign fresh on plain white paper and clean shadows locally.',
    },
    {
      question: 'Are my photos uploaded to Formzilo servers?',
      answer:
        'Never. Every crop, signature shadow removal, and PDF merge happens solely in your browser memory.',
    },
  ],
  resourceIds: ['ssc-official-portal'],
  annualCycleSummary:
    'SSC GD Constable cycles are announced per the annual SSC calendar on ssc.gov.in followed by PET/PST conduct coordinated with CRPF.',
};
