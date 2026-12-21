export default {
  slug: 'us-ds-160',
  name: 'US DS-160',
  conductingBody: {
    value: 'U.S. Department of State (Consular Electronic Application Center)',
    source: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  officialWebsite: {
    value: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html',
    source: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  mode: {
    value: 'Online Digital Upload (CEAC DS-160 Form)',
    source: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  frequency: {
    value: '2 × 2 inches (600 × 600 px to 1200 × 1200 px), JPG ≤ 240 KB',
    source: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  examLevel: {
    value: 'United States Nonimmigrant Visa Applications',
    source: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html',
    verifiedOn: null,
    status: 'unverified',
    isBaselineFact: true,
  },
  overview: [
    'The U.S. Department of State DS-160 Nonimmigrant Visa Electronic Application on CEAC enforces strict square digital photo dimensions: minimum 600 × 600 pixels (2 × 2 inches at 300 DPI) in 24-bit color sRGB JPEG format under 240 KB, taken within the last six months without eyeglasses.',
    'Because CEAC’s automated photo validator immediately rejects rectangular portraits, files above 240 KB, or photos with shadows/eyeglasses, Formzilo crops your image to an exact 600 × 600 px square at 300 DPI and verifies the byte size locally in your browser.',
  ],
  eligibility: {
    age: {
      min: null,
      max: null,
      relaxationsSummary:
        'Applies to all nonimmigrant U.S. visa applicants (B1/B2, F1, H1B, J1, etc.); confirm age-based interview/VAC exemptions on travel.state.gov.',
      source: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html',
      verifiedOn: null,
      status: 'unverified',
    },
    education: {
      value:
        'Visa eligibility and supporting documents depend on the specific nonimmigrant category (e.g., I-20 for F-1 students, DS-2019 for J-1, I-797 for H-1B). Confirm exact photo and interview rules on travel.state.gov.',
      source: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html',
      verifiedOn: null,
      status: 'unverified',
      isBaselineFact: true,
    },
  },
  applicationSteps: [
    {
      title: 'Capture a Plain White / Off-White Studio Portrait',
      text: 'Take a recent color photograph facing the camera directly with a neutral expression, both eyes open, and zero eyeglasses (even clear prescription frames are prohibited).',
      tip: 'Use even front lighting so there are no shadows behind your ears or neck.',
      usesTool: null,
    },
    {
      title: 'Crop to 600 × 600 px Square (20–240 KB, 300 DPI JPG)',
      text: 'Drop your portrait into Formzilo’s US DS-160 Photo Resizer to center your head cleanly within the square 1:1 frame and export a valid 24-bit JPG under 240 KB.',
      tip: 'Keep head height between roughly 50% and 69% of the total image height, with eyes centered above the midline.',
      usesTool: 'photo',
    },
    {
      title: 'Clean Backdrop Shadows if Needed',
      text: 'If your home wall looks slightly grey or uneven, use Formzilo’s Photo Background Tool carefully without creating artificial halo edges around hair.',
      tip: 'Consular officers reject heavily airbrushed or digitally altered faces—preserve natural skin texture.',
      usesTool: 'background',
    },
    {
      title: 'Upload & Validate on CEAC DS-160',
      text: 'Upload the exported 600 × 600 px JPG on ceac.state.gov and keep a printed 2 × 2 inch physical backup if required by your Visa Application Center (VAC).',
      tip: 'Always confirm current embassy/VAC photo instructions on travel.state.gov before your appointment.',
      usesTool: null,
    },
  ],
  officialLinks: {
    notification: {
      label: 'U.S. Department of State — Photo Requirements',
      url: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html',
      note: 'Official US visa photo composition, eyeglasses ban, and digital size specifications.',
      verifiedOn: null,
      status: 'unverified',
    },
    applyPortal: {
      label: 'CEAC DS-160 Online Nonimmigrant Visa Application',
      url: 'https://ceac.state.gov/genniv/',
      note: 'Official portal to fill DS-160 and upload your digital visa photograph.',
      verifiedOn: null,
      status: 'unverified',
    },
    syllabus: null,
    previousPapers: null,
  },
  importantDates: [],
  preparationTips: [
    'Remove all eyeglasses—the U.S. State Department prohibits glasses in visa photos except in rare documented medical cases.',
    'Do not upload a scan of a printed 2 × 2 photo if you have the original digital camera file; scans often introduce moire patterns that fail CEAC checks.',
    'Target 80–200 KB so the 600 × 600 px image remains crisp well below the 240 KB ceiling.',
    'Never retouch moles, scars, or facial features—only adjust crop, framing, and file compression.',
  ],
  commonRejectionReasons: [
    {
      reason: 'File size exceeds 240 KB or dimensions are not square (1:1)',
      fix: 'Export an exact 600 × 600 px JPEG strictly under 240 KB using Formzilo.',
    },
    {
      reason: 'Applicant wearing eyeglasses or tinted lenses',
      fix: 'Retake the photograph without glasses before cropping.',
    },
    {
      reason: 'Photo older than 6 months or matching an old passport/visa',
      fix: 'Use a newly captured photo showing your current appearance.',
    },
    {
      reason: 'Heavy background shadows or low-contrast grey wall',
      fix: 'Photograph against a well-lit plain white or off-white wall with even frontal light.',
    },
  ],
  faqs: [
    {
      question: 'What exact pixel dimensions does the DS-160 form accept?',
      answer: 'CEAC accepts square JPEG images from 600 × 600 px up to 1200 × 1200 px with file size at or below 240 KB. This preset outputs 600 × 600 px at 300 DPI between 20 KB and 240 KB.',
    },
    {
      question: 'Can I wear clear prescription glasses in my US DS-160 photo?',
      answer: 'No. Since November 2016, the U.S. Department of State has prohibited eyeglasses in visa photos unless a signed medical statement is accepted.',
    },
    {
      question: 'Are my visa photos uploaded to Formzilo servers?',
      answer: 'No. Cropping, DPI tagging, and JPEG compression happen 100% locally inside your browser.',
    },
    {
      question: 'Can I use a selfie taken on my phone?',
      answer: 'Selfies often distort facial proportions due to wide-angle lenses. Have someone take the photo from 1.2–1.5 meters away against a plain white wall.',
    },
    {
      question: 'Where should I verify the latest DS-160 photo rules?',
      answer: 'Always check the official U.S. Department of State photo guidelines at travel.state.gov before submitting your DS-160.',
    },
  ],
  resourceIds: [],
  annualCycleSummary: 'US DS-160 digital photo upload is required year-round for nonimmigrant visa filings.',
};
