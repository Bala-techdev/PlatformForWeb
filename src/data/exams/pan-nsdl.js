export default {
  slug: 'pan-nsdl',
  name: 'PAN NSDL',
  conductingBody: {
    value: 'Protean eGov Technologies (formerly NSDL e-Gov — Income Tax Dept.)',
    source: 'https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  officialWebsite: {
    value: 'https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html',
    source: 'https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  mode: {
    value: 'Online Form 49A / CSF (Paperless Aadhaar e-KYC, e-Sign Scan Upload, or Physical)',
    source: 'https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  frequency: {
    value: 'Year-round continuous PAN Allotment, Reprint & Demographic Correction service',
    source: 'https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  examLevel: {
    value: 'Permanent Account Number (PAN) Tax & KYC Identity Document',
    source: 'https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  overview: [
    'Protean (formerly NSDL e-Gov) is an official government-authorized service provider handling Form 49A (Indian citizens), Form 49AA (foreign citizens), reprint requests, and PAN demographic updates/corrections. Applicants choose between fully paperless Aadhaar e-KYC (which pulls the Aadhaar photo directly without signature printing) OR "Submit scanned images through e-Sign" so a custom recent portrait and your own handwritten signature print cleanly on the PAN card.',
    'Because Protean NSDL rejects image uploads that fall outside its exact 3.5 × 2.5 cm portrait bounds, horizontal signature pixels, 200 DPI density, or PDF size caps under 300 KB, resizing every image and compressing Aadhaar/DOB proof locally in one session eliminates portal upload errors.',
  ],
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Any Indian resident, minor (via representative assessee), NRI, or specified entity needing tax/banking/KYC identification may apply; verify parent/guardian rules for minor PAN applications.',
      source: 'https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'Requires valid Proof of Identity (PoI), Proof of Address (PoA), and Proof of Date of Birth (PoDB) such as Aadhaar Card, Passport, Voter ID, Driving Licence, or Matriculation certificate per Income Tax PAN guidelines.',
      source: 'https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html',
      verifiedOn: null,
      status: 'unverified',
      isBaselineFact: true,
    },
  },
  applicationSteps: [
    {
      title: 'Choose e-Sign Scan Upload vs. Paperless Aadhaar e-KYC',
      text: 'On Protean NSDL Form 49A / Change Request, select "Submit scanned images through e-Sign" if you want a custom sharp studio photo AND your handwritten signature printed on your physical PAN card.',
      tip: 'Paperless Aadhaar e-KYC pulls your Aadhaar photo directly and leaves the signature box blank for manual signing later.',
      usesTool: null,
    },
    {
      title: 'Resize 3.5 × 2.5 cm Portrait to 200 DPI (<50 KB)',
      // TODO(verify): https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html (confirm NSDL 197x276 vs 213x213)
      text: 'Format your recent light-background portrait cleanly into NSDL’s passport box (197 × 276 px / 2.5 × 3.5 cm per preset) at 200 DPI within the max KB limit.',
      tip: 'Avoid cropping forehead or chin tightly inside the wider NSDL box.',
      usesTool: 'photo',
    },
    {
      title: 'Clean & Export White-Paper Signature (2×4.5 cm, <50 KB)',
      text: 'Sign cleanly in dark black ink on bright white paper, clean grey shadows with Signature Cleaner, and export valid JPG bytes at 200 DPI.',
      tip: 'Black ink prints much darker and crisper onto laminated PVC PAN cards than pale blue ballpoint.',
      usesTool: 'signature',
    },
    {
      title: 'Compress Supporting Aadhaar / PoDB Proof PDF (<300 KB)',
      text: 'Unlock e-Aadhaar locally if password-locked, then run Formzilo PDF Compressor (or Compress PAN Card PDF / Compress Aadhaar PDF) so each proof PDF lands cleanly under 300 KB.',
      tip: 'Keep all scanned text, QR codes, and birth date numbers legible at normal zoom.',
      usesTool: 'pdf',
    },
  ],
  officialLinks: {
    notification: {
      label: 'Protean (NSDL) Online PAN Application',
      url: 'https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html',
      note: 'Official Form 49A, Form 49AA, and PAN Correction / Reprint portal.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'Protean (NSDL) PAN Guidelines & AO Code Finder',
      url: 'https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html',
      note: 'Built-in Assessing Officer (AO Code) lookup by city and area name.',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: {
      label: 'Income Tax India — PAN Document Lists',
      url: 'https://www.incometax.gov.in/',
      note: 'Official list of accepted PoI, PoA, and PoDB documents and PAN-Aadhaar linking tools.',
      verifiedOn: null,
      status: 'unverified',
    },
    previousPapers: {
      label: 'Track PAN Acknowledgement Status (Protean)',
      url: 'https://tin.tin.nsdl.com/pantan/StatusTrack.html',
      note: 'Official status tracker using your 15-digit Protean PAN acknowledgement number.',
      verifiedOn: null,
      status: 'unverified',
    },
  },
  importantDates: [],
  preparationTips: [
    'Before starting Form 49A or Correction on Protean NSDL, ensure your Name and Date of Birth on Aadhaar match your intended PAN record letter-for-letter for seamless OTP e-Sign.',
    'Use the portal’s built-in "AO Code Search" wizard selecting your State and City rather than guessing Area Code, AO Type, Range Code, and AO Number.',
    'Always select "Submit scanned images through e-Sign" if you are applying for a child reaching adulthood or want your custom signature printed cleanly on the card.',
    'Download and keep your final Acknowledgement PDF and e-PAN copy backed up securely offline.',
  ],
  commonRejectionReasons: [
    {
      reason: 'Exceeding 50 KB photo/signature or 300 KB PDF limit on Protean portal',
      fix: 'Compress portraits/signatures under 50 KB JPG and proof PDFs under 300 KB locally before uploading.',
    },
    {
      reason: 'Uploading a password-protected e-Aadhaar PDF directly',
      fix: 'Unlock your owned e-Aadhaar PDF using Formzilo Unlock PDF first so NSDL servers can read the document bytes.',
    },
    {
      reason: 'Incorrect DPI or PNG format disguised with .jpg extension',
      fix: 'Export a genuine 200 DPI JFIF JPEG from Formzilo rather than renaming screenshots.',
    },
    {
      reason: 'Name spelling / Father name mismatch across PoI and Aadhaar OTP e-Sign',
      fix: 'Reconcile spelling or attach supporting gazette/class-10/marriage proof when updating existing PAN details.',
    },
  ],
  faqs: [
    {
      question: 'Why does my NSDL e-KYC PAN card not print my signature?',
      answer:
        'Choosing fully paperless "Submit digitally through e-KYC & e-Sign" pulls only your Aadhaar photograph and leaves a blank signature strip. Choose "Submit scanned images through e-Sign" on step 1 if you want your custom photo and scanned signature printed.',
    },
    {
      question: 'What PDF size limit does Protean (NSDL) allow for supporting documents?',
      answer:
        'Protean NSDL upload screens ordinarily restrict each PoI/PoA/PoDB PDF upload to 300 KB. Use Formzilo Compress Aadhaar PDF or PDF Compressor cleanly under 300 KB.',
    },
    {
      question: 'Can I unlock my password-locked e-Aadhaar before uploading to NSDL?',
      answer:
        'Yes. NSDL rejects encrypted PDFs. Use Formzilo Unlock PDF privately inside your browser memory so zero Aadhaar data ever touches an external server.',
    },
    {
      question: 'How do I check 200 DPI on my PAN NSDL photo and signature?',
      answer:
        'Formzilo automatically writes 200 DPI JFIF APP0 headers into every generated PAN NSDL JPG file.',
    },
    {
      question: 'Are my PAN card, Aadhaar, and signature saved anywhere by Formzilo?',
      answer:
        'Never. Every crop, signature background clean, PDF unlock, and compression runs strictly locally on your device.',
    },
  ],
  resourceIds: [],
  annualCycleSummary:
    'Protean (NSDL) PAN applications, e-Sign updates, and reprint services run continuously year-round.',
};
