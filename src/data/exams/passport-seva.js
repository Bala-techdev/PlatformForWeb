export default {
  slug: 'passport-seva',
  name: 'Passport Seva',
  conductingBody: {
    value: 'Ministry of External Affairs — Consular, Passport & Visa Division (PSP)',
    source: 'https://www.passportindia.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  officialWebsite: {
    value: 'https://www.passportindia.gov.in/',
    source: 'https://www.passportindia.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  mode: {
    value: 'Online Application + In-Person PSK / POPSK Biometric & Document Verification',
    source: 'https://www.passportindia.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  frequency: {
    value: 'Year-round continuous Fresh, Re-issue & Tatkaal appointments',
    source: 'https://www.passportindia.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  examLevel: {
    value: 'National Travel & Identity Document (Ministry of External Affairs, India)',
    source: 'https://www.passportindia.gov.in/',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  overview: [
    'Passport Seva (passportindia.gov.in) processes Fresh Indian Passport issuances, 10-year validity Re-issues, Damaged/Lost renewals, Police Clearance Certificates (PCC), and urgent Tatkaal requests across Passport Seva Kendras (PSK) and Post Office PSKs (POPSK). While domestic PSKs capture live applicant photos at biometric counters, clean digital portraits and supporting PDF uploads remain important for minor applications, mPassport Seva / DigiLocker checks, and Embassy/VFS overseas renewals.',
    'Because minor typos in parent spelling, residential history, or blurry supporting identity scans can place a file on hold or trigger adverse Police Verification delays, checking official Document Advisor requirements and preparing crisp DigiLocker/PDF backups beforehand ensures a single-visit counter clearance.',
  ],
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Available for all Indian citizens across Infant/Minor (5-year validity) and Adult (10-year validity) categories, alongside Senior Citizen walk-in assistance where notified.',
      source: 'https://www.passportindia.gov.in/',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'No academic minimum to hold an Indian Passport; however, Matriculation (Class 10) pass or higher certificate / qualifying criteria determines Non-ECR (Emigration Check Not Required) category endorsement.',
      source: 'https://www.passportindia.gov.in/',
      verifiedOn: null,
      status: 'unverified',
      isBaselineFact: true,
    },
  },
  applicationSteps: [
    {
      title: 'Run Official Document Advisor Before Booking',
      text: 'Use the Document Advisor tool on passportindia.gov.in matching your exact case (Fresh vs. Re-issue, ECR vs. Non-ECR, Minor vs. Adult, Normal vs. Tatkaal) to list mandatory originals.',
      tip: 'Linking DigiLocker documents inside the portal often speeds up proof verification at PSK desks.',
      usesTool: null,
    },
    {
      title: 'Format Clear White-Backdrop Photo (For Infants / Overseas / Records)',
      text: 'Although adult domestic PSKs take your biometric portrait live on site, infants (<4 years) and overseas Indian mission renewals frequently require printed/digital 35 × 45 mm or 2 × 2 inch plain white portraits.',
      tip: 'Ensure neutral closed-mouth expression, uncovered hairline, and zero shadows on white backdrop.',
      usesTool: 'photo',
    },
    {
      title: 'Clean & Prepare Signature / Guardian Consent',
      text: 'If scanning signatures for overseas Indian Consulate/VFS PDFs or Annexure D/H minor declarations, clean background paper greyness and keep strokes dark and crisp.',
      tip: 'Sign consistently across your Passport form, PAN/Aadhaar, and bank passbook.',
      usesTool: 'signature',
    },
    {
      title: 'Back Up Merged Aadhaar, PAN, Birth & Class 10 PDFs',
      text: 'Keep unlocked, readable PDF copies of Aadhaar card, Class 10 certificate (for Non-ECR proof), old passport bio pages (for Re-issue), and Annexure forms ready.',
      tip: 'Carry all original hard copies neatly inside a folder to your scheduled PSK/POPSK appointment.',
      usesTool: 'pdf',
    },
  ],
  officialLinks: {
    notification: {
      label: 'Passport Seva Official Portal (MEA)',
      url: 'https://www.passportindia.gov.in/',
      note: 'Official Ministry of External Affairs passport portal, advisories, and fee calculator.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'Passport Seva Document Advisor & Registration',
      url: 'https://www.passportindia.gov.in/',
      note: 'Register account, verify Document Advisor checklist, and schedule PSK appointments.',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: {
      label: 'Annexures & Affidavits Directory (PSP)',
      url: 'https://www.passportindia.gov.in/',
      note: 'Official templates for Annexure D (Minors), Annexure E, Annexure F (Damaged/Lost), and more.',
      verifiedOn: null,
      status: 'unverified',
    },
    previousPapers: {
      label: 'Passport Seva Fee Calculator & Status Track',
      url: 'https://www.passportindia.gov.in/',
      note: 'Track ARN application status, Police Verification progress, and dispatch tracking.',
      verifiedOn: null,
      status: 'unverified',
    },
  },
  importantDates: [],
  preparationTips: [
    'Match spelling of your full name, spouse name, and father/mother names cleanly across Aadhaar, Class 10 certificate, and PAN before clicking final submit to avoid counter corrections.',
    'Check your present residential address tenure—if you have lived at your current address for less than one year, list all prior addresses sequentially for Police Verification.',
    'For ECR vs. Non-ECR endorsement, carry original Class 10 pass marksheet (or Degree certificate) along with Aadhaar so you avoid ECR travel clearance restrictions.',
    'Make sure your e-Aadhaar address matches your physical residence cleanly if opting for single-address-proof convenience.',
  ],
  commonRejectionReasons: [
    {
      reason: 'Name or Date-of-Birth discrepancy between Aadhaar and Birth/Class 10 proof',
      fix: 'Align ID records before booking your PSK appointment, or bring valid Gazette/affidavit corrections per Document Advisor.',
    },
    {
      reason: 'Password-protected e-Aadhaar / PAN PDF uploaded or unreadable copy',
      fix: 'Use Formzilo PDF Unlock (with your own PIN) and PDF Compressor to verify legible pages under portal caps.',
    },
    {
      reason: 'Missing Annexure D signed by both parents for Minor passports',
      fix: 'Print and verify both parents’ original IDs and signatures cleanly ahead of appointment day.',
    },
    {
      reason: 'White-background infant/overseas photo failing eye-level or shadow checks',
      fix: 'Lay babies gently on an unwrinkled white sheet in soft daylight and resize cleanly locally.',
    },
  ],
  faqs: [
    {
      question: 'Do adult applicants still need to bring passport photos to an Indian PSK?',
      answer:
        'Standard adult appointments inside India capture live digital photos at the PSK/POPSK biometric counter. However, infants under 4 years, some postal/diplomatic missions abroad (VFS/Embassy), and minor/special cases still require printed or digital white-background portraits.',
    },
    {
      question: 'Which document is needed for Non-ECR (ECNR) status on an Indian Passport?',
      answer:
        'Commonly a Matriculation (Class 10) or higher pass certificate proves Non-ECR status, along with other eligible categories (such as minors or specified taxpayers). Confirm full criteria in the official Document Advisor.',
    },
    {
      question: 'Can I unlock and compress my e-Aadhaar PDF safely before Passport verification?',
      answer:
        'Yes. Use Formzilo PDF Unlock with your Aadhaar PDF password (usually 4 uppercase name letters + birth year) offline in browser RAM without uploading Aadhaar data online.',
    },
    {
      question: 'What photo size does Passport Seva / overseas renewal typically use?',
      answer:
        'Depending on domestic Annexures vs. Embassy/Global VFS portals, 3.5 × 4.5 cm (35 × 45 mm) or 2 × 2 inch (51 × 51 mm) plain white portraits are used—check the active mission checklist before resizing.',
    },
    {
      question: 'Does Formzilo store my Aadhaar, Passport ARN, or family photos?',
      answer:
        'Never. Every file operation stays strictly inside local browser memory on your own device.',
    },
  ],
  resourceIds: ['passport-seva-portal'],
  annualCycleSummary:
    'Passport Seva services operate continuously year-round across regional Passport Offices, PSKs, and Post Office PSKs.',
};
