export default {
  slug: 'trb',
  name: 'TN TRB',
  conductingBody: {
    value: 'Teachers Recruitment Board (TRB), Tamil Nadu',
    source: 'https://www.trb.tn.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  officialWebsite: {
    value: 'https://www.trb.tn.gov.in/',
    source: 'https://www.trb.tn.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  mode: {
    value: 'OMR / CBT Written Examination (with Compulsory Tamil Eligibility Paper) & Certificate Verification',
    source: 'https://www.trb.tn.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  frequency: {
    value: 'Cadre-specific recruitment notifications (SGT, BT Assistant, PG Assistant, Lecturers)',
    source: 'https://www.trb.tn.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  examLevel: {
    value: 'Tamil Nadu State School, Polytechnic & Arts/Science College Teaching Posts',
    source: 'https://www.trb.tn.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  overview: [
    'Teachers Recruitment Board (TRB), Tamil Nadu recruits Secondary Grade Teachers (SGT), Graduate Teachers / Block Resource Teacher Educators (BT Assistant), Post Graduate Assistants, Computer Instructors, and Polytechnic or Government Arts & Science Assistant Professors. Recruitment workflows involve a compulsory Part-A Tamil Language Eligibility Test alongside subject mastery scoring and multi-semester academic certificate verification.',
    'Because TRB online applications require uploading numerous academic credentials—ranging from SSLC, HSC, Undergraduate, Postgraduate, and B.Ed/D.El.Ed mark sheets to TNTET pass certificates and Equivalence G.O. orders—formatting portraits, signatures, and semester-combined PDFs cleanly locally prevents upload timeout issues.',
  ],
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Upper age ceilings differ by General vs. Reserved categories and SGT/BT/PG/College cadres per Tamil Nadu Government recruitment rules; check the current TRB notification PDF.',
      source: 'https://www.trb.tn.gov.in/',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'Cadre-dependent: D.El.Ed/D.T.Ed + TNTET Paper I for SGT; Graduation + B.Ed + TNTET Paper II for BT Assistant; Master’s Degree + B.Ed in relevant subject for PG Assistant; UGC NET/SET/Ph.D norms for Assistant Professor. Confirm exact Equivalency Government Orders on trb.tn.gov.in.',
      source: 'https://www.trb.tn.gov.in/',
      verifiedOn: null,
      status: 'unverified',
      isBaselineFact: true,
    },
  },
  applicationSteps: [
    {
      title: 'Confirm Equivalency G.O. & TNTET Validity',
      text: 'Before filing a TRB application, verify whether your cross-major degree holds a valid Tamil Nadu Equivalence Government Order and check TNTET weightage or eligibility.',
      tip: 'Keep scanned copies of Equivalence G.O. PDFs ready if your degree title differs slightly from the notified subject.',
      usesTool: null,
    },
    {
      title: 'Resize Passport Photograph (3.5×4.5 cm JPG)',
      text: 'Crop a clear plain-background color portrait to 276 × 354 px at 200 DPI within 20–60 KB, enabling Name & Date strip only if specified in the notice.',
      tip: 'Shoot in clear indoor lighting without colorful clothing shadows or temple/poster backgrounds.',
      usesTool: 'photo',
    },
    {
      title: 'Format Ink Signature & Check Stroke Contrast',
      text: 'Sign naturally in black or dark blue pen on unruled paper, clean shadows locally, and save at 240 × 80 px within 10–30 KB JPG.',
      tip: 'Signatures cut off by tiny preview windows trigger verification memos during CV.',
      usesTool: 'signature',
    },
    {
      title: 'Merge Semester Mark Sheets, B.Ed, TET & PSTM PDFs',
      text: 'Combine multi-semester UG/PG/B.Ed consolidated mark sheets and degree certificates cleanly into single ordered PDF files under TRB portal KB limits.',
      tip: 'Sort pages chronologically (SSLC → HSC → UG → PG → B.Ed/TET → Community/PSTM) for faster CV scrutiny.',
      usesTool: 'pdf',
    },
  ],
  officialLinks: {
    notification: {
      label: 'TN TRB Active Press Releases & Notifications',
      url: 'https://www.trb.tn.gov.in/',
      note: 'Check official notifications for SGT, Graduate Teachers, PG Assistants, and TNTET.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'TRB Candidate Application Portal',
      url: 'https://www.trb.tn.gov.in/',
      note: 'Follow active recruitment links from trb.tn.gov.in to registration and admit cards.',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: {
      label: 'TRB Official Cadre Syllabi & Test Schemes',
      url: 'https://www.trb.tn.gov.in/',
      note: 'Subject syllabi covering Tamil Eligibility, Child Psychology/Education Methodology, and Major Units.',
      verifiedOn: null,
      status: 'unverified',
    },
    previousPapers: {
      label: 'TRB Tentative & Final Answer Keys',
      url: 'https://www.trb.tn.gov.in/',
      note: 'Published answer key challenges and CV selection lists on trb.tn.gov.in.',
      verifiedOn: null,
      status: 'unverified',
    },
  },
  importantDates: [],
  preparationTips: [
    'Prepare methodically for the compulsory Tamil Eligibility Test (30/50 or 40% qualifying criteria) alongside main subject mastery so a single slip never invalidates your subject OMR/CBT score.',
    'Align PG Assistant and BT Assistant preparation directly to Tamil Nadu SCERT Classes 6–12 textbooks plus prescribed university syllabus units.',
    'Practice Educational Methodology, Child Development, and Teaching Psychology concepts via concept comparisons (Piaget, Vygotsky, Kohlberg, Bloom’s Taxonomy).',
    'Organize every original provisional certificate, transfer certificate, and Employment Exchange seniority slip neatly before CV call-list dates arrive.',
  ],
  commonRejectionReasons: [
    {
      reason: 'Missing consolidated/semester B.Ed or degree proof in merged PDF',
      fix: 'Use Formzilo PDF Merger to pack all relevant semester sheets clearly in chronological order.',
    },
    {
      reason: 'Unreadable photo/signature cropped from laminated certificates',
      fix: 'Re-photograph a crisp passport photo and fresh white-paper signature locally.',
    },
    {
      reason: 'Uploading unverified cross-major degree without Tamil Nadu Equivalence G.O.',
      fix: 'Attach the specific Higher Education Department G.O. confirming degree equivalence where applicable.',
    },
    {
      reason: 'Signature file in PNG or above 30 KB limit',
      fix: 'Export genuine compressed JPG files matching exact 10–30 KB portal parameters.',
    },
  ],
  faqs: [
    {
      question: 'Does TN TRB require merging all UG/PG semester mark sheets into one PDF?',
      answer:
        'TRB application uploads commonly ask for combined mark sheet + degree PDFs per academic level. Formzilo PDF Merger and Image to PDF join pages smoothly without uploading documents anywhere.',
    },
    {
      question: 'Is TNTET pass mandatory for SGT and Graduate Teacher (BT Assistant) posts?',
      answer:
        'Traditionally TNTET Paper I is required for SGT and Paper II for Graduate Teachers/BT Assistants, subject to weightage/exemption orders in the active notification.',
    },
    {
      question: 'Can I prepare TRB documents without paying cyber-cafe PDF fees?',
      answer:
        'Yes. Resize portraits, clean signature paper shadows, merge mark sheets, and compress PDFs free in your browser with Formzilo.',
    },
    {
      question: 'Is Compulsory Tamil Eligibility Test applicable to all TRB notifications?',
      answer:
        'Per Tamil Nadu Government orders, direct TRB recruitment drives incorporate a qualifying Tamil Eligibility Test—always check exact marking schemes inside your specific advertisement.',
    },
    {
      question: 'Are my teaching certificates uploaded to Formzilo?',
      answer:
        'Never. Every file operation stays strictly inside local browser memory on your computer or phone.',
    },
  ],
  resourceIds: ['tn-scert-textbooks'],
  annualCycleSummary:
    'TRB Tamil Nadu notifies annual planner drives for SGT, BT Assistant, PG Assistant, and Polytechnic/College Lecturers via trb.tn.gov.in.',
};
