export default {
  slug: 'schengen-visa',
  name: 'Schengen Visa',
  conductingBody: {
    value: 'European Union / Schengen Member State Consulates (VFS / TLScontact / BLS)',
    source: 'https://home-affairs.ec.europa.eu/policies/schengen/visa-policy_en',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  officialWebsite: {
    value: 'https://home-affairs.ec.europa.eu/policies/schengen/visa-policy_en',
    source: 'https://home-affairs.ec.europa.eu/policies/schengen/visa-policy_en',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  mode: {
    value: 'ICAO 35 × 45 mm Biometric Photo (Print Sheet or Online Visa Portal)',
    source: 'https://home-affairs.ec.europa.eu/policies/schengen/visa-policy_en',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  frequency: {
    value: '35 × 45 mm (413 × 531 px @ 300 DPI), light grey/off-white background',
    source: 'https://home-affairs.ec.europa.eu/policies/schengen/visa-policy_en',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  examLevel: {
    value: 'Schengen Short-Stay (Type C) & National Visa Applications',
    source: 'https://home-affairs.ec.europa.eu/policies/schengen/visa-policy_en',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  overview: [
    'Schengen Area embassies and visa centers (VFS Global, TLScontact, BLS International) follow ICAO 9303 biometric standards: a 35 × 45 mm portrait (413 × 531 px at 300 DPI) where the face occupies 70–80% of the frame height against a plain light-grey or white background.',
    'Whether you need a 413 × 531 px digital JPG for an online Schengen form or an A4/4×6 printable sheet to carry to your biometric appointment, Formzilo formats your photograph locally in your browser.',
  ],
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Applies to all Schengen short-stay visa applicants; confirm child biometric and fingerprint exemptions with the destination Member State consulate.',
      source: 'https://home-affairs.ec.europa.eu/policies/schengen/visa-policy_en',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'Supporting documents (travel itinerary, accommodation, travel medical insurance, financial proof, and employment/student status) depend on visa purpose and destination country. Confirm exact requirements with the relevant Member State embassy or authorized VAC.',
      source: 'https://home-affairs.ec.europa.eu/policies/schengen/visa-policy_en',
      verifiedOn: null,
      status: 'unverified',
      isBaselineFact: true,
    },
  },
  applicationSteps: [
    {
      title: 'Capture a Neutral ICAO Biometric Portrait',
      text: 'Take a recent (under 6 months) color photograph looking straight at the camera with mouth closed, neutral expression, and both ears/face edges unobstructed.',
      tip: 'Avoid smiling with teeth showing—ICAO biometric scanners at VFS/consulates frequently reject open-mouth expressions.',
      usesTool: null,
    },
    {
      title: 'Crop to 35 × 45 mm (413 × 531 px @ 300 DPI, 20–500 KB)',
      text: 'Use Formzilo’s Schengen Visa preset to size the photo to 413 × 531 px (7:9 / 35:45 ratio) with 70–80% face coverage and export a 300 DPI JPEG.',
      tip: 'Ensure the crown of your head and chin stay clearly inside the frame with slight top margin.',
      usesTool: 'photo',
    },
    {
      title: 'Generate Printable Passport Sheet if Attending VFS/BLS',
      text: 'If your consulate requires physical 35 × 45 mm prints, open Formzilo’s Passport Photo Sheet Maker to arrange multiple copies onto an A4 or 4 × 6 inch sheet for matte photo printing.',
      tip: 'Print on high-quality matte photo paper without ink smudges or borderless scaling distortion.',
      usesTool: 'sheet',
    },
    {
      title: 'Confirm Country-Specific Embassy Rules',
      text: 'Verify whether your target Schengen state (France, Germany, Italy, Spain, Netherlands, Switzerland, etc.) asks for a specific background tint or matte finish before your appointment.',
      tip: 'Some consulates prefer light grey over stark white for light-haired applicants.',
      usesTool: null,
    },
  ],
  officialLinks: {
    notification: {
      label: 'European Commission — Schengen Visa Policy',
      url: 'https://home-affairs.ec.europa.eu/policies/schengen/visa-policy_en',
      note: 'Official EU Schengen visa policy overview and Member State portal directory.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'EU Home Affairs — Applying for a Schengen Visa',
      url: 'https://home-affairs.ec.europa.eu/policies/schengen-visa-policy/applying-schengen-visa_en',
      note: 'Guidance on Member State consulate jurisdiction and required documents.',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: null,
    previousPapers: null,
  },
  importantDates: [],
  preparationTips: [
    'Frame the face slightly closer than a US 2 × 2 photo: Schengen ICAO rules expect 70–80% head height (roughly 32–36 mm inside a 45 mm tall frame).',
    'Never print on glossy paper if the VAC specifies matte finish, and check that cut edges are clean 35 × 45 mm.',
    'Do not wear colored contact lenses, headphones, or tinted glasses.',
    'Keep a 300 DPI digital copy ready in case your destination country uses an online pre-application portal.',
  ],
  commonRejectionReasons: [
    {
      reason: 'Face occupies less than 70% of the 35 × 45 mm frame',
      fix: 'Zoom in slightly during cropping so head height fills roughly 70–80% of the 413 × 531 px canvas.',
    },
    {
      reason: 'Smiling, tilted head, or hair covering eyebrows',
      fix: 'Retake the photo with a neutral closed-mouth expression and hair tucked behind ears.',
    },
    {
      reason: 'Shadows across the face or background wall',
      fix: 'Use diffused frontal lighting in front of a uniform light-grey or off-white surface.',
    },
    {
      reason: 'Wrong aspect ratio (e.g., 2 × 2 inch US square instead of 35 × 45 mm)',
      fix: 'Use this Schengen 413 × 531 px preset rather than a square visa template.',
    },
  ],
  faqs: [
    {
      question: 'What pixel size equals 35 × 45 mm for Schengen visas?',
      answer: 'At 300 DPI, 35 × 45 mm equals 413 × 531 pixels. Formzilo outputs 413 × 531 px with 300 DPI metadata and 20–500 KB JPG size.',
    },
    {
      question: 'Can I also make printable 35 × 45 mm Schengen prints from Formzilo?',
      answer: 'Yes. After exporting your 413 × 531 px photo, use Formzilo’s Passport Photo Sheet Maker to place exact-size copies on a printable 4 × 6 or A4 sheet.',
    },
    {
      question: 'Is a white or light-grey background better for Schengen visas?',
      answer: 'Most Schengen consulates accept plain white, off-white, or light grey with zero shadows. Check your specific embassy or VFS checklist if unsure.',
    },
    {
      question: 'Are my visa photos stored on Formzilo?',
      answer: 'No. All cropping, DPI metadata updates, and sheet layouts execute 100% locally in your browser.',
    },
    {
      question: 'Do all 29 Schengen countries use the exact same photo rule?',
      answer: 'All Schengen states follow ICAO 35 × 45 mm standards, though individual consulates may specify minor preferences (e.g., matte prints or background tone). Confirm on your target embassy page.',
    },
  ],
  resourceIds: [],
  annualCycleSummary: 'Schengen visa applications are accepted year-round based on embassy/VAC appointment availability.',
};
