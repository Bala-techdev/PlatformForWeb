/**
 * Per-exam Application & Exam-Day document checklists.
 * Every item must be verified against the official exam notification before submission/travel.
 */

export const CHECKLIST_EXTRAS_META = {
  source: 'General Indian exam portal checklists (illustrative). Verify with the official notification.',
  lastVerified: '2026-12-08',
};

export const EXAM_DAY_DEFAULT_ITEMS = [
  'Printed Admit Card / Hall Ticket (clear A4 printout — verify color vs B&W rule in notification)',
  'Original valid Government Photo ID (Aadhaar, PAN, Voter ID, Passport, or Driving Licence)',
  '2 recent Passport Photographs matching the uploaded application photo',
  'Black/Blue ballpoint pen (check if transparent pen is required by exam center)',
  'Self-declaration / PwBD scribe form if applicable (verify with the notification)',
];

export const EXAM_APPLICATION_DEFAULT_ITEMS = [
  'Class 10 / SSLC Certificate (for Name & Date of Birth proof — verify with the notification)',
  'Class 12 / Degree / Provisional Mark Sheets & Certificates',
  'Community / Caste / EWS / Income / Nativity Certificate (if claiming reservation)',
  'Passport Photograph, Signature & Left Thumb Impression sized to portal specs',
  'Active Mobile Number, Email ID & Net Banking / UPI for exam fee payment',
];

export const EXAM_SPECIFIC_CHECKLISTS = {
  tnpsc: {
    source: 'https://www.tnpsc.gov.in/',
    lastVerified: '2026-12-08',
    examDay: [
      'TNPSC Hall Ticket printout (verify photo/signature visibility)',
      'Original Aadhaar Card or Government Photo ID matching OTR details',
      'Black ballpoint pen (confirm OMR pen rule on your Hall Ticket)',
      'Verify with the notification: reporting time & prohibited electronic items',
    ],
    application: [
      'TNPSC OTR (One Time Registration) ID & password',
      'SSLC, HSC, Degree certificates & PSTM certificate (if applicable)',
      'Community / Destitute Widow / Ex-Serviceman certificate details',
      'Photo with Name & Date strip + Signature JPG (verify with the notification)',
    ],
  },
  upsc: {
    source: 'https://upsconline.nic.in/',
    lastVerified: '2026-12-08',
    examDay: [
      'UPSC e-Admit Card printout (all pages + instructions)',
      'Original Photo ID card whose number is printed on the e-Admit Card',
      '2 identical passport photographs (if photo on admit card is unclear — verify with the notification)',
      'Black ballpoint pen for OMR Prelims / blue or black pen for Mains',
    ],
    application: [
      'UPSC OTR profile + Matriculation certificate for DOB',
      'Graduation degree / final-year proof & EWS/OBC/SC/ST certificates',
      'Live photo + uploaded JPG photo + triple signature + Photo ID PDF (verify with the notification)',
    ],
  },
};
