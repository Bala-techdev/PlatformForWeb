export default {
  slug: 'jee-main',
  name: 'JEE Main',
  conductingBody: {
    value: 'National Testing Agency (NTA)',
    source: 'https://jeemain.nta.nic.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  officialWebsite: {
    value: 'https://jeemain.nta.nic.in/',
    source: 'https://jeemain.nta.nic.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  mode: {
    value: 'Computer-Based Test (B.E./B.Tech Paper 1) & Drawing Sheet (B.Arch Paper 2A)',
    source: 'https://jeemain.nta.nic.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  frequency: {
    value: 'Two sessions per academic year (January Session 1 & April Session 2)',
    source: 'https://jeemain.nta.nic.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  examLevel: {
    value: 'National Engineering & Architecture Entrance (NIT / IIIT / CFTI / JEE Advanced Qualifier)',
    source: 'https://jeemain.nta.nic.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  overview: [
    'JEE (Main) conducted by the National Testing Agency serves as the unified entrance gateway for B.E./B.Tech, B.Arch, and B.Planning seats across NITs, IIITs, and Centrally Funded Technical Institutions—as well as the qualifying filter for IIT JEE (Advanced). Candidates can appear in either or both annual sessions using the same application number.',
    'NTA bulletins pay particular attention to 80% clear face framing against an uncluttered white backdrop, unmasked ears, crisp running signatures without box borders, and valid category or Class 10/UDID certificates. Preparing clean digital files locally prevents Session 1/Session 2 portal delays during peak last-week traffic.',
  ],
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Historically NTA specifies no upper age ceiling for JEE Main itself, though JoSAA/CSAB participating institutes apply year-of-passing attempt limits (typically Class 12 passing year plus two consecutive years); confirm active bulletin clauses.',
      source: 'https://jeemain.nta.nic.in/',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'Candidates who passed Class 12 / equivalent qualifying examination in eligible consecutive years or are appearing in the current cycle with Physics, Mathematics, and specified third subjects. Check NTA Information Bulletin and JoSAA 75% criteria.',
      source: 'https://jeemain.nta.nic.in/',
      verifiedOn: null,
      status: 'unverified',
      isBaselineFact: true,
    },
  },
  applicationSteps: [
    {
      title: 'Check Paper Choice (B.E./B.Tech, B.Arch, B.Plan) & Session Window',
      text: 'Read the active NTA Information Bulletin on jeemain.nta.nic.in to verify DigiLocker/Aadhaar identity options, exam city choice limits, and paper combinations.',
      tip: 'Existing Session 1 applicants normally log into their same registration for Session 2 without creating duplicate profiles.',
      usesTool: null,
    },
    {
      title: 'Frame 80%-Face Portrait Against Pure White Backdrop',
      text: 'Center your head and top of shoulders so facial features fill roughly 80% of the vertical passport frame against a bright white background with clear ears.',
      tip: 'NTA warns against polaroid frames, phone beauty filters, caps, and shadowed eyeglasses.',
      usesTool: 'photo',
    },
    {
      title: 'Crop Black-Ink Running Signature Cleanly',
      text: 'Sign naturally across unruled white paper, strip dull flash shadows via Signature Cleaner if shot indoors, and export cleanly within KB bounds.',
      tip: 'Avoid drawing rectangular boundary ink boxes around your signature unless instructed.',
      usesTool: 'signature',
    },
    {
      title: 'Organize Class 10 Certificate & Category / PwD PDFs',
      text: 'Keep readable PDF copies of Class 10 mark sheet, UDID/PwD medical certificate, or latest GEN-EWS/OBC-NCL records formatted under NTA portal KB caps.',
      tip: 'Check active dates on OBC-NCL/EWS certificates per JoSAA counseling cycle rules.',
      usesTool: 'pdf',
    },
  ],
  officialLinks: {
    notification: {
      label: 'NTA JEE (Main) Official Portal & Bulletins',
      url: 'https://jeemain.nta.nic.in/',
      note: 'Session 1 & 2 Information Bulletins, public notices, and city intimation slips.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'JEE (Main) Online Registration & Login',
      url: 'https://jeemain.nta.nic.in/',
      note: 'Official portal for form submission, image upload, and scorecard downloads.',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: {
      label: 'NTA JEE (Main) Revised Syllabus PDFs',
      url: 'https://jeemain.nta.nic.in/',
      note: 'Check official reduced/updated Physics, Chemistry, and Mathematics unit list.',
      verifiedOn: null,
      status: 'unverified',
    },
    previousPapers: {
      label: 'NTA Official Mock Test & Quiz Center',
      url: 'https://nta.ac.in/Quiz',
      note: 'Official computer-based test practice interface matching exam-day navigation.',
      verifiedOn: null,
      status: 'unverified',
    },
  },
  importantDates: [],
  preparationTips: [
    'Anchor Inorganic and Organic Chemistry squarely in NCERT line-by-line reactions, exceptions, and color tables before picking extra problem books.',
    'Train for 75-question CBT stamina by practicing integer/numerical-value rounding rules carefully—especially now that optional numerical questions may vary by cycle.',
    'Build balanced Physics mastery across Mechanics, Electrostatics, Current Electricity, Modern Physics, and Optics using multi-concept mock drills.',
    'Analyze Session 1 shift-wise errors immediately through timed formula notebooks so Session 2 percentile climbs systematically.',
  ],
  commonRejectionReasons: [
    {
      reason: 'Face too small (<50% frame) or cluttered home wall background',
      fix: 'Zoom crop smoothly so head and upper shoulders dominate ~80% of the white-background frame cleanly.',
    },
    {
      reason: 'Signature uploaded as faint pencil or pale grey phone screenshot',
      fix: 'Sign with dark pen on blank white paper and apply brightness/contrast cleaning locally before exporting JPG.',
    },
    {
      reason: 'Mismatch between Aadhaar/DigiLocker name spelling and Class 10 board record',
      fix: 'Reconcile parent and candidate name spelling against your Class 10 mark sheet prior to locking form fields.',
    },
    {
      reason: 'Corrupted or over-compressed certificate PDF',
      fix: 'Inspect every compressed Class 10 or category PDF page visually before attaching it to the portal.',
    },
  ],
  faqs: [
    {
      question: 'Does NTA require name and date printed on JEE Main passport photos?',
      answer:
        'Recent NTA JEE Main Information Bulletins primarily emphasize an unedited recent color photograph with 80% face visibility against white background rather than mandatory name/date text—though always check the active session bulletin.',
    },
    {
      question: 'Should I take extra printed copies of my uploaded JEE Main photo?',
      answer:
        'Yes. NTA instructs candidates to carry identical printed passport photographs to the test center for pasting onto the attendance sheet.',
    },
    {
      question: 'What happens if I appear in both January and April JEE Main sessions?',
      answer:
        'NTA ordinarily considers the better of your two valid NTA scores when preparing the final All-India Rank list.',
    },
    {
      question: 'Can I resize an iPhone HEIC photo directly for JEE Main?',
      answer:
        'Yes. Drop any .heic image straight into Formzilo—it decodes locally into compliant JFIF JPG bytes inside your browser.',
    },
    {
      question: 'Are my photos or JEE documents uploaded to any cloud server?',
      answer:
        'Never. All cropping, KB binary search, and PDF assembly run strictly offline inside your own browser tab.',
    },
  ],
  resourceIds: ['nta-jee-portal', 'nta-abhyas-practice', 'ncert-epathshala'],
  annualCycleSummary:
    'NTA conducts JEE (Main) in two annual cycles (typically January and April) via jeemain.nta.nic.in.',
};
