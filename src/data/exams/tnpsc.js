export default {
  slug: 'tnpsc',
  name: 'TNPSC',
  conductingBody: {
    value: 'Tamil Nadu Public Service Commission (TNPSC)',
    source: 'https://www.tnpsc.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  officialWebsite: {
    value: 'https://www.tnpsc.gov.in/',
    secondaryUrl: 'https://apply.tnpscexams.in/',
    secondaryLabel: 'apply.tnpscexams.in',
    source: 'https://www.tnpsc.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  mode: {
    value: 'Offline (OMR-based) or Computer-Based Test (CBT), depending on the post',
    source: 'https://www.tnpsc.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  frequency: {
    value: 'Annual / Post-specific recruitment cycles (Group 1, Group 2/2A, Group 4, etc.)',
    source: 'https://www.tnpsc.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  examLevel: {
    value: 'State Government (Tamil Nadu)',
    source: 'https://www.tnpsc.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Age thresholds and upper-age relaxations vary across Group 1, Group 2/2A, Group 4, and technical posts. Confirm the exact cut-off date and category rules in the active TNPSC notification.',
      source: 'https://www.tnpsc.gov.in/',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'Ranges from SSLC (10th) for Group IV / VAO posts to a recognized Bachelor’s degree or technical qualification for Group 1, 2, and Combined Engineering posts. Check post-wise clauses in the official PDF.',
      source: 'https://www.tnpsc.gov.in/',
      verifiedOn: null,
      status: 'unverified',
    },
  },
  applicationSteps: [
    {
      title: 'Verify Active Notification & OTR Profile',
      text: 'Read the active TNPSC recruitment PDF on tnpsc.gov.in and log into your One-Time Registration (OTR) dashboard before preparing images.',
      tip: 'Ensure your OTR name, Aadhaar linkage, and date of birth match your SSLC certificate before uploading files.',
      usesTool: null,
    },
    {
      title: 'Prepare Your Passport Photograph',
      text: 'Capture a front-facing portrait against a plain light background without shadows, tinted glasses, or harsh flash glare, then resize it inside the TNPSC photo tab.',
      tip: 'If the active notification requires a name-and-date strip below the portrait, enable the local Name & Date stamper before downloading.',
      usesTool: 'photo',
    },
    {
      title: 'Clean & Crop Your Running Signature',
      text: 'Sign naturally on blank unruled white paper using dark ink, photograph it straight from above, remove paper greyness if needed, and crop neatly around the strokes.',
      tip: 'Never sign in all-capital block letters; portals typically expect a normal running-hand signature.',
      usesTool: 'signature',
    },
    {
      title: 'Compress Supporting Certificate PDFs',
      text: 'Combine community, educational, or PSTM certificates into clean readable PDFs sized to the upload limits listed on the TNPSC application screen.',
      tip: 'Inspect every PDF page at 100% zoom so seals and registration numbers remain legible.',
      usesTool: 'pdf',
    },
    {
      title: 'Inspect Portal Preview Before Final Lock',
      text: 'Upload your prepared files into the TNPSC OTR or post-specific form and check the live preview box carefully before fee payment and final submission.',
      tip: 'Keep an untouched backup folder of your originals and final uploads until hall ticket release.',
      usesTool: null,
    },
  ],
  officialLinks: {
    notification: {
      label: 'TNPSC Latest Notifications',
      url: 'https://www.tnpsc.gov.in/English/Notification.aspx',
      note: 'Official commission page listing active recruitment PDFs, addenda, and deadlines.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'TNPSC Online Application & OTR Portal',
      url: 'https://apply.tnpscexams.in/',
      note: 'Official OTR registration, login, and post application upload portal.',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: {
      label: 'TNPSC Official Syllabus Index',
      url: 'https://www.tnpsc.gov.in/English/syllabus.html',
      note: 'Revised General Studies, Tamil Eligibility, and subject-wise official syllabus PDFs.',
      verifiedOn: null,
      status: 'unverified',
    },
    previousPapers: {
      label: 'TNPSC Previous Question Papers',
      url: 'https://www.tnpsc.gov.in/English/previous_question_papers.html',
      note: 'Official archive of past TNPSC question papers and tentative/final answer keys.',
      verifiedOn: null,
      status: 'unverified',
    },
  },
  importantDates: [],
  preparationTips: [
    'Anchor your core study around official Tamil Nadu Samacheer Kalvi textbooks (Classes 6 to 12) for History, Polity, Geography, Economy, and General Science before adding extra reference notes.',
    'Treat the Tamil Eligibility-cum-Scoring section as a daily habit: practice grammar, vocabulary, and comprehension passages consistently so qualifying marks never become a bottleneck.',
    'Download past TNPSC question papers from the official archive and solve them under timed OMR conditions to spot recurring question framing across Unit VIII and Unit IX topics.',
    'Maintain a single revision notebook for Tamil Nadu current schemes, budget highlights, and aptitude formulas so the final three weeks focus purely on recall and mock analysis.',
  ],
  commonRejectionReasons: [
    {
      reason: 'Missing or illegible Name & Date strip on the photograph',
      fix: 'Check whether your active TNPSC notice asks for a printed name and photo-capture date strip, and keep text crisp inside a white footer band.',
    },
    {
      reason: 'Grey mobile-camera shadows behind the signature',
      fix: 'Use the local Signature Background Cleaner to lift dull paper tones to clean white while keeping dark ink strokes sharp.',
    },
    {
      reason: 'Portrait cropped too tightly or tilted sideways',
      fix: 'Keep head and shoulders centered with comfortable margin above the hair and avoid rotated phone captures.',
    },
    {
      reason: 'Submitting an old OTR photo that no longer matches current appearance',
      fix: 'Upload a fresh recent photograph if your OTR image is outdated or flagged during verification.',
    },
  ],
  faqs: [
    {
      question: 'Should I update my TNPSC OTR photo before applying for a new notification?',
      answer:
        'If your OTR photograph is old or the current notification specifies an updated format or name-and-date strip, refresh it inside OTR before submitting the post form. Always verify the exact OTR upload instructions in the active notice.',
    },
    {
      question: 'Why does my TNPSC signature look faint after shrinking the file size?',
      answer:
        'Thin blue ballpoint strokes fade when compressed heavily. Sign with a darker gel or bold ballpoint pen on plain white paper, clean the background first, and inspect the exported preview at full zoom.',
    },
    {
      question: 'Can I prepare TNPSC documents on an Android phone without uploading them?',
      answer:
        'Yes. Formzilo processes every crop, KB binary search, signature clean, and PDF merge locally inside your phone browser memory so your photographs and certificates never leave your device.',
    },
    {
      question: 'Do Group 1, Group 2, and Group 4 share identical photo rules?',
      answer:
        'Many TNPSC notifications share similar OTR image conventions, but individual notifications or departmental exams can revise KB tolerances or date-strip rules. Confirm the active PDF every cycle.',
    },
    {
      question: 'What image format should I export for TNPSC OTR uploads?',
      answer:
        'Most TNPSC portals request standard JPG/JPEG files rather than PNG or WebP. Export a genuine JPEG directly from the tool instead of renaming a PNG extension.',
    },
  ],
  // TODO(verify): https://www.tnpsc.gov.in/ (confirm OTR name/date strip and signature dimensions per active notice)
  portalQuirks: [
    'TNPSC OTR stores one master photo and signature across Group 1, Group 2, and Group 4 applications; updating OTR refreshes future post forms.',
    'The Name & Date strip (uppercase candidate name + DD-MM-YYYY) is commonly checked during OTR upload—leave clear chin/shoulder space above the bottom band.',
    'TNPSC OTR enforces both a minimum KB floor and ceiling (confirm exact limits in your active official notice); files below the floor are rejected just like oversized files.',
  ],
  resourceIds: ['tnpsc-official-portal', 'tn-scert-textbooks', 'ncert-epathshala'],
};
