export default {
  slug: 'india-post-gds',
  name: 'India Post GDS',
  conductingBody: {
    value: 'Department of Posts, Ministry of Communications (Government of India)',
    source: 'https://indiapostgdsonline.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  officialWebsite: {
    value: 'https://indiapostgdsonline.gov.in/',
    source: 'https://indiapostgdsonline.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  mode: {
    value: 'System-Generated Merit Selection (No Written Exam — Class 10 Marks) + Division Document Verification',
    source: 'https://indiapostgdsonline.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  frequency: {
    value: 'Annual / Circle-wise Gramin Dak Sevak engagement schedules',
    source: 'https://indiapostgdsonline.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  examLevel: {
    value: 'Central Postal Gramin Dak Sevak (BPM, ABPM & Dak Sevak)',
    source: 'https://indiapostgdsonline.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  overview: [
    'India Post Gramin Dak Sevak (GDS) engages Branch Postmasters (BPM), Assistant Branch Postmasters (ABPM), and Dak Sevaks across 23 postal circles without a competitive written examination. Instead, an automated merit engine ranks candidates strictly by Class 10 (Secondary School) aggregate marks converted uniformly across boards, followed by physical Document Verification at the Division Head office.',
    // TODO(verify): https://indiapostgdsonline.gov.in/ (confirm GDS 320x400 / 300x120 vs 200x230 / 140x60 in latest notice)
    'Because GDS applicants choose post-office preferences down to individual village branches and confirm local language proficiency at Class 10 level, accurate registration uploads—matching exact 320 × 400 px portrait limits and crisp 300 × 120 px white-paper signatures—alongside exact board grading entry prevent merit-list disqualification.',
  ],
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Standard GDS engagement age window and statutory SC/ST/OBC/EWS/PwD relaxations apply per the cut-off closing date published on indiapostgdsonline.gov.in.',
      source: 'https://indiapostgdsonline.gov.in/',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'Requires Secondary School Examination (Class 10 pass) having studied Mathematics and English, plus compulsory study of the notified local language up to Class 10 and working knowledge of computer operation and cycling/two-wheeler riding.',
      source: 'https://indiapostgdsonline.gov.in/',
      verifiedOn: null,
      status: 'unverified',
      isBaselineFact: true,
    },
  },
  applicationSteps: [
    {
      title: 'Verify Postal Circle, Local Language & Board Conversion Rule',
      text: 'Check Annexures on indiapostgdsonline.gov.in to confirm the required local language for your target Postal Circle and exact subject/grade-point entry rules for your State/CBSE/ICSE board.',
      tip: 'Do not misread CGPA multipliers; follow the exact formula printed in the GDS official notification.',
      usesTool: null,
    },
    {
      title: 'Resize Recent Portrait Photograph (under 50 KB)',
      text: 'Format a clear studio-style front photograph to 320 × 400 px JPG with plain light wall lighting and zero masks or dark glasses.',
      tip: 'Keep output comfortably around 30–40 KB so portal validation passes instantly on mobile data.',
      usesTool: 'photo',
    },
    {
      title: 'Crop Crisp Horizontal Signature (under 20 KB)',
      text: 'Sign naturally in black or dark blue pen on unruled blank paper, lift dull paper shadows via Signature Cleaner, and export cleanly at 300 × 120 px.',
      tip: 'Write your full everyday signature—shortlist slips match signatures directly against original ID proofs.',
      usesTool: 'signature',
    },
    {
      title: 'Prioritize Division Branch Preferences Carefully',
      text: 'Pick your Postal Division and rank branch post offices (BPM / ABPM / Dak Sevak) thoughtfully after checking branch accommodation and local reachability.',
      tip: 'Store Class 10 original marksheet, Aadhaar, Caste/EWS/PwD, and cycling/computer documents ready for multi-round merit SMS alerts.',
      usesTool: 'pdf',
    },
  ],
  officialLinks: {
    notification: {
      label: 'India Post GDS Official Portal',
      url: 'https://indiapostgdsonline.gov.in/',
      note: 'Download circle-wise vacancy PDFs, engagement rules, and Division shortlisted lists.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'GDS Registration, Fee & Preference Form',
      url: 'https://indiapostgdsonline.gov.in/',
      note: 'Three-stage online form (Registration, Fee Payment, Apply & Document Upload).',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: {
      label: 'India Post Department Website',
      url: 'https://www.indiapost.gov.in/',
      note: 'Official Department of Posts portal covering BPM/ABPM roles and service rules.',
      verifiedOn: null,
      status: 'unverified',
    },
    previousPapers: {
      label: 'GDS Shortlisted Candidate Merit Lists',
      url: 'https://indiapostgdsonline.gov.in/',
      note: 'Published Schedule lists (List I, II, III, etc.) per Postal Circle.',
      verifiedOn: null,
      status: 'unverified',
    },
  },
  importantDates: [],
  preparationTips: [
    'Review every subject row on your Class 10 marksheet carefully before typing numbers—any discrepancy discovered during physical Verification leads to immediate cancellation.',
    'Keep a valid Community (OBC-NCL / EWS / SC / ST) certificate in Central Government format ready ahead of List I/II verification dates.',
    'Practice basic digital ledger / DARPAN handheld operations mindset and confirm cycling proficiency (two-wheeler/scooter riding ordinarily satisfies cycling norms per schedule declarations).',
    'Monitor official SMS/email and indiapostgdsonline.gov.in regularly because Supplementary Merit Lists release sequentially across months.',
  ],
  commonRejectionReasons: [
    {
      reason: 'Inflated or misentered Class 10 marks / CGPA grade points',
      fix: 'Double-check individual subject marks, pass status, and conversion rules before locking submission.',
    },
    {
      reason: 'Oversized photo (>50 KB) or signature (>20 KB) failing upload',
      fix: 'Use Formzilo binary-search JPG exporter targeting exact India Post pixel & KB limits cleanly.',
    },
    {
      reason: 'Applying to a Postal Circle without Class 10 study in that regional language',
      fix: 'Only pick circles whose notified local language appears on your Class 10 certificate.',
    },
    {
      reason: 'Missing Document Verification window after supplementary list announcement',
      fix: 'Enable reminders on our Exam Tracker and save local backups of all original certificates.',
    },
  ],
  faqs: [
    {
      question: 'Is there any written test or interview for India Post GDS?',
      answer:
        'No. Engagement to BPM, ABPM, and Dak Sevak posts is strictly via an automated system-generated merit list built on Class 10 board marks, followed by original document verification.',
    },
    {
      question: 'What is the difference between BPM and ABPM / Dak Sevak in GDS?',
      answer:
        'Branch Postmaster (BPM) manages village branch post office records, India Post Payments Bank transactions, and daily cash accounts, whereas ABPM/Dak Sevak handles mail conveyance, delivery, and field duties.',
    },
    {
      question: 'Do I need a private coaching computer certificate for GDS?',
      answer:
        'Check active notice clauses: India Post normally expects working computer knowledge (such as school-level computer subject or basic certificate verified per current schedule).',
    },
    {
      question: 'Can I edit wrong marks after submitting the India Post GDS application?',
      answer:
        'India Post usually provides a brief 2-to-3 day Edit/Correction window right after closing date—never count on edits afterward because false mark entries trigger rejection at DV.',
    },
    {
      question: 'Does Formzilo store my Class 10 details or GDS photos?',
      answer:
        'No. Photo and signature formatting happen offline inside your browser without server uploads.',
    },
  ],
  resourceIds: [],
  annualCycleSummary:
    'India Post releases national GDS engagement schedules (often mid-year or special drives) on indiapostgdsonline.gov.in followed by sequential verification merit lists.',
};
