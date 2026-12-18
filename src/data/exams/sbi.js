export default {
  slug: 'sbi',
  name: 'SBI PO / Clerk',
  conductingBody: {
    value: 'State Bank of India (Central Recruitment & Promotion Department)',
    source: 'https://sbi.co.in/web/careers',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  officialWebsite: {
    value: 'https://sbi.co.in/web/careers',
    source: 'https://sbi.co.in/web/careers',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  mode: {
    value: 'Online CBT (Prelims & Mains) + Group Exercise/Interview (PO) or LPT (Clerk)',
    source: 'https://sbi.co.in/web/careers',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  frequency: {
    value: 'Annual cadre-specific drives (PO, Junior Associate, Specialist Officers)',
    source: 'https://sbi.co.in/web/careers',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  examLevel: {
    value: 'National Public-Sector Banking Officer & Associate Recruitment',
    source: 'https://sbi.co.in/web/careers',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  overview: [
    'State Bank of India conducts dedicated annual recruitments for Probationary Officers (PO), Junior Associates (Clerk), and Specialist Cadre Officers separate from common IBPS processes. Selection combines Prelims, Mains (with descriptive essay/letter writing for PO), Psychometric/Group Exercise and Interview for officers, or Local Language Proficiency Test (LPT) for Junior Associates.',
    'Because SBI applications require matching photograph clarity across Prelims, Mains, biometric thumb verification, and call-letter stamping, applicants must prepare clean black-ink signatures, smudge-free left thumb impressions, and exact handwritten declarations before logging into sbi.co.in/web/careers.',
  ],
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Cadre-wise age limits and statutory relaxations differ between Probationary Officer, Junior Associate, and Specialist roles; inspect the current SBI advertisement PDF.',
      source: 'https://sbi.co.in/web/careers',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'Typically requires a Graduation degree in any discipline (final-year candidates often eligible provisionally subject to mark sheet cut-off proof) and specified local language ability for Junior Associates.',
      source: 'https://sbi.co.in/web/careers',
      verifiedOn: null,
      status: 'unverified',
      isBaselineFact: true,
    },
  },
  applicationSteps: [
    {
      title: 'Check Cadre Advertisement & Circle Selection Rules',
      text: 'Verify PO vs. Junior Associate vacancy tables, circle transfer guidelines, and credit history clauses (where applicable) on sbi.co.in/web/careers.',
      tip: 'SBI Junior Associates apply for a specific State/Circle; verify language exemptions on your Class 10/12 mark sheet first.',
      usesTool: null,
    },
    {
      title: 'Format Formal Studio Passport Photograph',
      text: 'Crop a sharp color portrait against a light uncluttered wall and export cleanly at 200 × 230 px within SBI KB tolerances.',
      tip: 'Keep extra hard copies from the same studio shoot for exam hall call-letter pasting.',
      usesTool: 'photo',
    },
    {
      title: 'Prepare Black-Ink Signature & Left Thumb Scan',
      text: 'Sign naturally in black ink on plain white paper, scan your left thumb impression without excessive ink smudging, and size both files accurately.',
      tip: 'Use our Thumb Cleaner or Signature Cleaner first if indoor ceiling lights tint white paper yellow.',
      usesTool: 'signature',
    },
    {
      title: 'Draft the SBI-Specific Handwritten Declaration',
      text: 'Copy the exact SBI advertisement declaration text (note: SBI wording differs slightly from IBPS) and use Custom KB Resizer if custom bounds apply.',
      tip: 'Upload and inspect all thumbnails on desktop or landscape mobile view before submitting fee payment.',
      usesTool: 'pdf',
    },
  ],
  officialLinks: {
    notification: {
      label: 'SBI Current Openings & Career Notices',
      url: 'https://sbi.co.in/web/careers/current-openings',
      note: 'Official SBI portal listing PO, Junior Associate, and SO advertisements.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'SBI Careers Main Portal',
      url: 'https://sbi.co.in/web/careers',
      note: 'Direct gateway to registration portals, call letters, and merit announcements.',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: {
      label: 'SBI Exam Structure & Mains Descriptive Info',
      url: 'https://sbi.co.in/web/careers',
      note: 'Check Prelims, Mains Data Analysis & Interpretation, and PO descriptive paper patterns.',
      verifiedOn: null,
      status: 'unverified',
    },
    previousPapers: {
      label: 'SBI Acquaint Yourself Booklets',
      url: 'https://sbi.co.in/web/careers',
      note: 'Official pre-exam information handouts published alongside call letters.',
      verifiedOn: null,
      status: 'unverified',
    },
  },
  importantDates: [],
  preparationTips: [
    'For SBI PO Mains, prioritize Data Analysis & Interpretation sets built around variable-based DI, caselets, and time-distance logic rather than standalone arithmetic drills.',
    'Practice keyboard descriptive writing—one formal letter and one economic/social essay within 30 minutes—for SBI PO Mains.',
    'Track SBI annual reports, RBI monetary policy stances, and national financial inclusion updates for general economy awareness.',
    'For Junior Associate Prelims, train without sectional cut-off complacency by pushing overall mock scores consistently above circle benchmarks.',
  ],
  commonRejectionReasons: [
    {
      reason: 'Reusing IBPS declaration wording on an SBI form',
      fix: 'Copy the verbatim declaration text printed inside the active SBI PO or Clerk advertisement PDF.',
    },
    {
      reason: 'Block-capital or faint blue-ink signature scan',
      fix: 'Sign in normal running handwriting using dark black ink on clean white paper.',
    },
    {
      reason: 'Unclear thumb impression with blotched black center',
      fix: 'Use moderate ink and wipe excess pad ink on scrap paper once before pressing cleanly.',
    },
    {
      reason: 'Selfie portrait with background objects or dim lighting',
      fix: 'Re-shoot facing natural window light in front of a bright solid wall before resizing.',
    },
  ],
  faqs: [
    {
      question: 'Does SBI accept the same photo and signature dimensions as IBPS?',
      answer:
        'Historically SBI recruitments use standard Annexure bounds (200×230 px portrait, 140×60 px signature, 240×240 px left thumb), though individual ads should always be verified before submission.',
    },
    {
      question: 'Can I swap left thumb with right thumb if my left thumb is injured?',
      answer:
        'SBI instructions generally allow right-thumb usage only when the left thumb is medically unavailable, subject to exam-hall verification notes.',
    },
    {
      question: 'How should I resize the SBI handwritten declaration image?',
      answer:
        'Use Formzilo Custom KB Resizer with the width, height, and KB window specified in the active SBI career advertisement (commonly wider landscape bounds).',
    },
    {
      question: 'Does SBI PO require physical copies of the exact uploaded photograph?',
      answer:
        'Yes. Exam-day instructions routinely ask candidates to affix a spare photograph identical to the one uploaded online onto their Prelims/Mains call letter.',
    },
    {
      question: 'Are SBI files uploaded or saved on Formzilo?',
      answer:
        'No. Everything processes privately in browser memory without sending photographs, signatures, or declarations over the network.',
    },
  ],
  resourceIds: ['sbi-careers-portal'],
  annualCycleSummary:
    'SBI announces PO, Clerk (Junior Associate), and SO notifications independently throughout the year on sbi.co.in/web/careers.',
};
