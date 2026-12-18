export default {
  slug: 'ssc-chsl',
  name: 'SSC CHSL',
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
    value: 'Computer-Based Examination (CBE Tier I & II) + Typing/Skill Test',
    source: 'https://ssc.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  frequency: {
    value: 'Annual 10+2 Combined Higher Secondary cycle',
    source: 'https://ssc.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  examLevel: {
    value: 'Central Ministries Clerical (LDC, JSA & DEO) Recruitment',
    source: 'https://ssc.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  overview: [
    'SSC CHSL recruits Lower Division Clerks (LDC), Junior Secretariat Assistants (JSA), and Data Entry Operators (DEO) across central ministries after a two-tier computer examination and typing or skill module. Alongside live webcam capture in the One-Time Registration workflow, applicants must supply a readable horizontal signature scan and supporting category or scribe PDFs when requested.',
    'Because CHSL candidates frequently upload from mobile phones or neighborhood kiosks, tiny signature crops inside oversized white sheets are among the fastest ways to receive a rejection notice before Tier-I admit cards release. Formatting the rectangle right inside your browser preserves stroke legibility while protecting personal files.',
  ],
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Standard CHSL entry bands and category relaxations for LDC, JSA, and DEO posts are defined per cycle in the official SSC notice; verify exact cut-off birth dates before registering.',
      source: 'https://ssc.gov.in/',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'Typically requires Class 12 (10+2) pass from a recognized board, with Mathematics/Science stream requirements for specific DEO Grade A posts in departments like CAG. Verify the active SSC CHSL notification.',
      source: 'https://ssc.gov.in/',
      verifiedOn: null,
      status: 'unverified',
      isBaselineFact: true,
    },
  },
  applicationSteps: [
    {
      title: 'Confirm OTR Live Photo vs. Backup Portrait Rules',
      text: 'Log in to ssc.gov.in and read whether the active CHSL application captures your live portrait via webcam or asks for an uploaded JPEG.',
      tip: 'Sit facing a window or bright white wall so your shoulders and both ears stay clear without overhead shadows.',
      usesTool: 'photo',
    },
    {
      title: 'Crop the Horizontal Handwritten Signature',
      text: 'Write your normal running signature on unruled A4 paper using dark black pen, trim outer paper margins tightly, and export within the active KB cap.',
      tip: 'Avoid signing in slanted cursive near the paper corner where flash glare fades thin strokes.',
      usesTool: 'signature',
    },
    {
      title: 'Compile Post-Preference & Exemption Records',
      text: 'Prepare Class 12 pass certificates, category proof, or benchmark disability annexures in clean PDF format if required at application or verification stage.',
      tip: 'Match parent names letter-for-letter against your matriculation certificate during OTR entry.',
      usesTool: 'pdf',
    },
    {
      title: 'Inspect Application Summary & Fee Receipt',
      text: 'Download the provisional CHSL application PDF after paying fees online and confirm every uploaded preview box displays clearly without cropping.',
      tip: 'Schedule your typing practice early for Tier-II DEST and LDC key-depression accuracy.',
      usesTool: null,
    },
  ],
  officialLinks: {
    notification: {
      label: 'SSC Notice Board & Exam Calendar',
      url: 'https://ssc.gov.in/home/notice-board',
      note: 'Check annual CHSL recruitment notices, typing test instructions, and corrigenda.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'SSC Candidate Login & OTR',
      url: 'https://ssc.gov.in/',
      note: 'Official Staff Selection Commission registration and CHSL form submission portal.',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: {
      label: 'CHSL Scheme & Tier Syllabus PDFs',
      url: 'https://ssc.gov.in/home/notice-board',
      note: 'Detailed English, General Intelligence, Quantitative Aptitude, and Awareness syllabus inside the notice.',
      verifiedOn: null,
      status: 'unverified',
    },
    previousPapers: {
      label: 'SSC Answer Keys & Representation Notices',
      url: 'https://ssc.gov.in/',
      note: 'Published shift-wise answer key links and final scorecard notifications.',
      verifiedOn: null,
      status: 'unverified',
    },
  },
  importantDates: [],
  preparationTips: [
    'Balance Tier-I four-section practice with regular 15-minute English/Hindi typing drills so you clear the Tier-II 35 WPM (English) or 30 WPM (Hindi) qualifying speed comfortably.',
    'Track high-weightage Arithmetic chapters such as ratios, profit-loss, trigonometry identities, and mensuration formulas in a concise revision sheet.',
    'Solve multi-shift general awareness questions on static Indian polity, constitutional articles, and awards alongside current affairs.',
    'Practice keyboard passage typing without backspace addiction to keep error percentage well inside SSC permissible limits.',
  ],
  commonRejectionReasons: [
    {
      reason: 'Blurred or vertically squashed signature upload',
      fix: 'Keep a wide horizontal bounding box around your ink strokes instead of forcing a square mobile photo into the signature slot.',
    },
    {
      reason: 'Side-lit or dark background portrait capture',
      fix: 'Face uniform white illumination cleanly without hats, caps, spectacles glare, or tinted lenses.',
    },
    {
      reason: 'Mismatch between Class 10 board spelling and OTR data',
      fix: 'Cross-check spelling, roll number, and date of birth in the OTR dashboard before clicking final submit.',
    },
    {
      reason: 'Oversized scanned certificate or unverified file extension',
      fix: 'Re-encode images to genuine JPG bytes and compress multi-page PDF documents under portal limits.',
    },
  ],
  faqs: [
    {
      question: 'Does SSC CHSL use live photo capture or manual photo upload?',
      answer:
        'Recent SSC recruitment drives on ssc.gov.in introduced real-time webcam/app photo capture inside the portal alongside manual signature upload. Always read the active CHSL notification annexure to verify exact current procedure.',
    },
    {
      question: 'What ink color works best for the SSC CHSL signature?',
      answer:
        'Use dark black ballpoint or gel ink on crisp white unruled paper so every loop remains sharp even after shrinking to compact KB limits.',
    },
    {
      question: 'Are calculators or separate typing tests part of SSC CHSL?',
      answer:
        'Calculators are not permitted in the CBE hall, and Tier-II includes a qualifying Typing Test for LDC/JSA or Data Entry Speed Test (DEST) for DEO posts.',
    },
    {
      question: 'Can I edit a rejected SSC CHSL signature during correction window?',
      answer:
        'SSC usually opens a short Window for Application Form Correction with prescribed fee; however, checking sharpness and aspect ratio beforehand avoids correction charges.',
    },
    {
      question: 'Does Formzilo store my CHSL signature or Class 12 certificates?',
      answer:
        'No. Everything runs client-side in your browser tab so sensitive photographs and marksheets never touch remote servers.',
    },
  ],
  resourceIds: ['ssc-official-portal'],
  annualCycleSummary:
    'SSC CHSL notifications typically publish once per recruitment calendar year on ssc.gov.in with Tier-I CBT followed by Tier-II CBT and typing evaluation.',
};
