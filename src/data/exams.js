import presetsData from './presets.json';
import { TOP_LEVEL_EXAM_ROUTES } from './examRouteSlugs.js';

export { TOP_LEVEL_EXAM_ROUTES };

const EXTRA_EXAMS = [
  {
    slug: 'tnpsc-group-4',
    name: 'TNPSC Group 4',
    fullName: 'TNPSC Group IV & VAO Recruitment Portal',
    category: 'Exam',
    officialSourceUrl: 'https://www.tnpsc.gov.in/',
    notificationYear: 2026,
    lastVerified: '2026-12-08',
    verificationStatus: 'unverified',
    verificationNote:
      'Marked unverified: verify exact OTR photo, name-and-date strip, and signature KB tolerances in the current TNPSC Group IV notification PDF on tnpsc.gov.in.',
    slots: [
      {
        id: 'photo',
        label: 'Passport Photograph (Name & Date)',
        documentType: 'photo',
        widthPx: 276,
        heightPx: 354,
        minKB: 20,
        maxKB: 50,
        dpi: 200,
        requiresNameDate: true,
        outputFormat: 'JPG',
        notes:
          'Confirm exact portrait dimensions, DPI, KB range, and whether a name/date strip is required in your active TNPSC Group 4 notification.',
      },
      {
        id: 'signature',
        label: 'Running Signature',
        documentType: 'signature',
        widthPx: 230,
        heightPx: 75,
        minKB: 10,
        maxKB: 20,
        dpi: 200,
        requiresNameDate: false,
        outputFormat: 'JPG',
        notes:
          'Confirm exact signature dimensions, DPI, KB range, and ink instructions in your active TNPSC Group 4 notification.',
      },
    ],
    guideSteps: [
      'Open the Passport Photograph tab and enter the required dimensions, DPI, and KB range from your active TNPSC Group IV notification PDF.',
      'Enable the Name & Date Stamper only if your active notice asks for a name-and-date strip below the portrait.',
      'Crop to fit head and shoulders comfortably and inspect the technical file check before downloading.',
      'Switch to the Signature tab, enter the active notice signature dimensions and KB limits, clean grey shadows first if needed, and inspect legibility at full zoom.',
    ],
    FAQs: [
      {
        question: 'Is Name and Date mandatory on TNPSC Group 4 application photos?',
        answer:
          'Recent TNPSC Combined Civil Services Group IV and VAO instructions commonly ask candidates to display their name and the date the photograph was taken on a neat white strip below the portrait. Always read your active notification PDF to confirm whether OTR accepts pre-stamped uploads.',
      },
      {
        question: 'Can I sign in block capital letters for TNPSC Group 4?',
        answer:
          'No. Official instructions typically reject signatures written entirely in capital letters. Sign naturally in running handwriting using blue or black ballpoint ink on unruled white paper.',
      },
      {
        question: 'What happens if my TNPSC Group 4 signature is 8 KB instead of 10–20 KB?',
        answer:
          'Portals usually reject files below the minimum KB threshold because overly compressed scans look blurry at hall-ticket verification. Use uncompressed paper edges or slightly higher JPEG quality, which Formzilo balances automatically.',
      },
      {
        question: 'Does TNPSC Group 4 require 200 DPI metadata in JPG headers?',
        answer:
          'Yes, TNPSC OTR specification sheets typically list 200 DPI alongside 3.5x4.5 cm dimensions. Formzilo automatically writes 200 DPI into the JFIF APP0 header.',
      },
      {
        question: 'Can I upload a studio photo taken two years ago?',
        answer:
          'Most TNPSC cycles advise using a recent photograph taken within the last three to six months so exam hall invigilators can match your current appearance.',
      },
    ],
  },
  {
    slug: 'sbi',
    name: 'SBI PO / Clerk',
    fullName: 'State Bank of India (SBI PO, Clerk & SO)',
    category: 'Exam',
    officialSourceUrl: 'https://sbi.co.in/web/careers',
    notificationYear: 2026,
    lastVerified: '2026-12-08',
    verificationStatus: 'unverified',
    verificationNote:
      'Marked unverified: SBI application portals share IBPS-style Annexure norms that can change per recruitment cycle. Always verify dimensions in the active sbi.co.in careers PDF.',
    slots: [
      {
        id: 'photo',
        label: 'Passport Photograph',
        documentType: 'photo',
        widthPx: 200,
        heightPx: 230,
        minKB: 20,
        maxKB: 50,
        dpi: 200,
        requiresNameDate: false,
        outputFormat: 'JPG',
        notes: 'Typically 4.5 cm x 3.5 cm (200x230 px preferred, 20–50 KB) with plain light background.',
      },
      {
        id: 'signature',
        label: 'Signature',
        documentType: 'signature',
        widthPx: 140,
        heightPx: 60,
        minKB: 10,
        maxKB: 20,
        dpi: 200,
        requiresNameDate: false,
        outputFormat: 'JPG',
        notes: 'Typically 140x60 px (10–20 KB) in black ink on white paper; avoid all-caps signatures.',
      },
      {
        id: 'thumb',
        label: 'Left Thumb Impression',
        documentType: 'thumb',
        widthPx: 240,
        heightPx: 240,
        minKB: 20,
        maxKB: 50,
        dpi: 200,
        requiresNameDate: false,
        outputFormat: 'JPG',
        notes: 'Typically 240x240 px (3 cm x 3 cm at 200 DPI, 20–50 KB) in black or blue ink.',
      },
    ],
    guideSteps: [
      'Prepare a clean studio portrait photo and use the Passport Photograph tab to output exact 200 x 230 px JPG between 20 KB and 50 KB.',
      'Sign with black ink on clean white paper, crop tightly in the Signature tab, and export within 10–20 KB at 140 x 60 px.',
      'Roll your left thumb cleanly once without smudging on unruled white paper, then resize to 240 x 240 px within 20–50 KB.',
      'Remember SBI forms also commonly request a separate handwritten declaration image — check the current notification wording before uploading.',
    ],
    FAQs: [
      {
        question: 'What dimensions are typically listed in SBI PO and Clerk Annexures?',
        answer:
          'SBI notifications commonly follow IBPS Annexure sizes: 200x230 px (20–50 KB) for photograph, 140x60 px (10–20 KB) for signature, and 240x240 px (20–50 KB) for left thumb impression at 200 DPI.',
      },
      {
        question: 'Should SBI signature be strictly in black ink?',
        answer:
          'Yes, SBI guidelines typically insist on signing with black ink on plain white paper and reject signatures written in block capitals.',
      },
      {
        question: 'Can I use the Thumb Cleaner before resizing my SBI thumb impression?',
        answer:
          'Yes. If your paper scan has yellow or grey smartphone shadow around the ink ridges, pass it through Formzilo Signature/Thumb Cleaner first so the background becomes crisp white without erasing ridge lines.',
      },
      {
        question: 'Which thumb should I scan if my left thumb is unavailable?',
        answer:
          'Left thumb impression is standard; SBI notifications normally specify using the right thumb only if an applicant has a medical inability with the left thumb, subject to verification rules.',
      },
      {
        question: 'What about the SBI handwritten declaration image?',
        answer:
          'The handwritten declaration typically uses custom wider dimensions (such as 800x400 px, 50–100 KB). Use Formzilo Custom KB Resizer to match the exact declaration bounds given in your current SBI notice.',
      },
    ],
  },
  {
    slug: 'lic',
    name: 'LIC AAO / ADO',
    fullName: 'Life Insurance Corporation (LIC AAO, ADO & Assistant)',
    category: 'Exam',
    officialSourceUrl: 'https://licindia.in/bottom-links/careers',
    notificationYear: 2026,
    lastVerified: '2026-12-08',
    verificationStatus: 'unverified',
    verificationNote:
      'Marked unverified: LIC recruitments share IBPS portal infrastructure; always confirm current photo, signature, and declaration specifications on licindia.in.',
    slots: [
      {
        id: 'photo',
        label: 'Passport Photograph',
        documentType: 'photo',
        widthPx: 200,
        heightPx: 230,
        minKB: 20,
        maxKB: 50,
        dpi: 200,
        requiresNameDate: false,
        outputFormat: 'JPG',
        notes: 'Typically 200x230 px JPG (20–50 KB) on plain light background.',
      },
      {
        id: 'signature',
        label: 'Signature',
        documentType: 'signature',
        widthPx: 140,
        heightPx: 60,
        minKB: 10,
        maxKB: 20,
        dpi: 200,
        requiresNameDate: false,
        outputFormat: 'JPG',
        notes: 'Typically 140x60 px JPG (10–20 KB) in black ink on clean white paper.',
      },
      {
        id: 'thumb',
        label: 'Left Thumb Impression',
        documentType: 'thumb',
        widthPx: 240,
        heightPx: 240,
        minKB: 20,
        maxKB: 50,
        dpi: 200,
        requiresNameDate: false,
        outputFormat: 'JPG',
        notes: 'Typically 240x240 px JPG (20–50 KB) cleanly scanned at 200 DPI.',
      },
    ],
    guideSteps: [
      'Select a bright, well-lit passport photo without red-eye, cap, or dark glasses and resize to 200 x 230 px (20–50 KB).',
      'Upload a dark black-ink signature scan cropped closely around the strokes at 140 x 60 px (10–20 KB).',
      'Clean and resize your left thumb impression to 240 x 240 px (20–50 KB) with clear ridge visibility.',
      'Download each file individually or grab the verified ZIP kit ready for your LIC application upload.',
    ],
    FAQs: [
      {
        question: 'Does LIC AAO or Assistant require black ink for both signature and declaration?',
        answer:
          'Yes, LIC guidelines commonly stipulate black ink on white paper for both the signature and the separate handwritten declaration.',
      },
      {
        question: 'Why does the LIC portal reject a blurry 200x230 photo?',
        answer:
          'Even within 20–50 KB, photos taken from far away or heavily cropped lose facial sharpness. Start with a sharp portrait and let Formzilo compress cleanly with binary search.',
      },
      {
        question: 'Are PDF files accepted for LIC photo or signature fields?',
        answer:
          'No. Photo, signature, thumb impression, and declaration slots on LIC portals typically require JPG/JPEG files, while educational certificates use PDF.',
      },
      {
        question: 'How do I fix a photo under 20 KB?',
        answer:
          'Plain bright white backgrounds sometimes compress smaller than 20 KB at 200x230 px. Keeping natural studio detail and high JPEG quality (handled by Formzilo automatically) usually helps reach above 20 KB.',
      },
      {
        question: 'Where can I check official LIC recruitment updates?',
        answer:
          'Check the official Careers section at licindia.in for the active recruitment notification PDF.',
      },
    ],
  },
  {
    slug: 'gate',
    name: 'GATE',
    fullName: 'Graduate Aptitude Test in Engineering (GATE / GOAPS)',
    category: 'Exam',
    officialSourceUrl: 'https://gate2026.iitg.ac.in/',
    notificationYear: 2026,
    lastVerified: '2026-12-08',
    verificationStatus: 'unverified',
    verificationNote:
      'Marked unverified: GATE organizing IIT updates GOAPS minimum/maximum pixel boxes and aspect tolerances annually. Always confirm current brochure rules.',
    slots: [
      {
        id: 'photo',
        label: 'Passport Photograph',
        documentType: 'photo',
        widthPx: 480,
        heightPx: 640,
        minKB: 5,
        maxKB: 600,
        dpi: 200,
        requiresNameDate: false,
        outputFormat: 'JPG',
        notes: 'Typically white/very light background, frontal face occupying 60–70%, approx. 3:4 portrait aspect ratio (e.g. 480x640 px).',
      },
      {
        id: 'signature',
        label: 'Signature',
        documentType: 'signature',
        widthPx: 560,
        heightPx: 160,
        minKB: 3,
        maxKB: 300,
        dpi: 200,
        requiresNameDate: false,
        outputFormat: 'JPG',
        notes: 'Typically dark black or blue ink signature inside a drawn rectangular box (~2:7 aspect ratio) on white paper.',
      },
    ],
    guideSteps: [
      'Capture a crisp front-facing studio photograph against a pure white background with zero shadows behind your ears or neck.',
      'Crop cleanly so your face fills about two-thirds of the frame at 480 x 640 px and export as standard JPG.',
      'Draw a neat rectangle on unruled white paper, sign cleanly inside without touching borders, photograph in daylight, clean the white paper with Signature Cleaner if shadowed, and resize to 560 x 160 px.',
      'Keep any category or PwD certificate PDF cleanly under the GOAPS portal MB limit using Image to PDF.',
    ],
    FAQs: [
      {
        question: 'Does GATE strictly require a white background for the photograph?',
        answer:
          'Yes, GOAPS brochures consistently emphasize a pure white or very light plain background. Cluttered home walls, doors, or dark backgrounds are frequent reasons for GATE application defects.',
      },
      {
        question: 'How is the GATE signature box scanned properly?',
        answer:
          'GATE normally provides a rectangular proportion (often around 2 cm x 7 cm or similar). Sign cleanly inside white paper without ruled notebook lines and crop so the signature covers roughly 70–80% of the box width.',
      },
      {
        question: 'Are spectacles allowed in GATE photographs?',
        answer:
          'Prescription clear glasses are generally permitted only if there is zero glare reflecting off the lenses and your eyes are completely visible. Removing glasses before shooting is safest.',
      },
      {
        question: 'Can I edit a shadowed mobile signature photo for GOAPS?',
        answer:
          'Yes. Use Formzilo Signature Cleaner to lift dull phone-camera grey paper into crisp #FFFFFF white while keeping blue or black ink sharp.',
      },
      {
        question: 'What happens if GOAPS marks my uploaded photo as defective?',
        answer:
          'GATE portals open a defect rectification window with a specific reason (such as poor lighting, face too small, or non-white backdrop). Fix that exact issue and re-upload promptly.',
      },
    ],
  },
  {
    slug: 'cuet',
    name: 'CUET UG / PG',
    fullName: 'Common University Entrance Test (CUET NTA)',
    category: 'Exam',
    officialSourceUrl: 'https://cuet.nta.nic.in/',
    notificationYear: 2026,
    lastVerified: '2026-12-08',
    verificationStatus: 'unverified',
    verificationNote:
      'Marked unverified: NTA CUET Information Bulletins specify JPG photo/signature KB ranges (typically 10–200 KB photo and 4–30 KB signature) that should be checked yearly.',
    slots: [
      {
        id: 'photo',
        label: 'Passport Photograph',
        documentType: 'photo',
        widthPx: 350,
        heightPx: 450,
        minKB: 10,
        maxKB: 200,
        dpi: 200,
        requiresNameDate: false,
        outputFormat: 'JPG',
        notes: 'Typically 80% face visibility with ears clear against a white background, JPG between 10 KB and 200 KB.',
      },
      {
        id: 'signature',
        label: 'Signature',
        documentType: 'signature',
        widthPx: 350,
        heightPx: 150,
        minKB: 4,
        maxKB: 30,
        dpi: 200,
        requiresNameDate: false,
        outputFormat: 'JPG',
        notes: 'Typically running signature on white paper, JPG between 4 KB and 30 KB (some cycles allow 10–50 KB).',
      },
    ],
    guideSteps: [
      'Upload a recent color photograph taken against a white background with both ears clearly visible and no mask or cap.',
      'Adjust zoom so roughly 80% of the portrait area shows your face and upper shoulders, then export between 10 KB and 200 KB.',
      'For the signature, crop tightly around black-ink running handwriting on plain white paper and verify output size sits cleanly within 4–30 KB.',
      'If uploading category or PwBD certificates in PDF format, convert them cleanly under 50–300 KB with Formzilo PDF Tools.',
    ],
    FAQs: [
      {
        question: 'Does CUET UG/PG require name and date on the photo?',
        answer:
          'Recent NTA bulletins generally focus on 80% face coverage against a white background without masks, while name/date is sometimes optional or cycle-specific. Check the latest CUET Information Bulletin PDF.',
      },
      {
        question: 'Why does NTA specify 80% face visibility?',
        answer:
          'Automated face verification checks ensure the face is neither tiny nor cropped off. Fill the vertical crop frame nicely with your head centered and shoulders visible.',
      },
      {
        question: 'What KB range is safest for CUET signatures?',
        answer:
          'Most CUET cycles list 4–30 KB (or 10–50 KB in some notices). Targeting around 15–22 KB satisfies almost every variation while remaining crisp.',
      },
      {
        question: 'Are Aadhaar or selfie photos good for CUET?',
        answer:
          'Avoid photographing old Aadhaar printouts or casual car/outdoor selfies. Take a sharp front-facing picture near a bright plain white wall.',
      },
      {
        question: 'Can I prepare CUET documents on my phone without installing an app?',
        answer:
          'Yes. Formzilo works in mobile Chrome or Safari, supports iPhone HEIC photos locally, and never uploads documents anywhere.',
      },
    ],
  },
  {
    slug: 'tnusrb',
    name: 'TNUSRB SI / PC',
    fullName: 'Tamil Nadu Uniformed Services Recruitment Board (TNUSRB)',
    category: 'Exam',
    officialSourceUrl: 'https://www.tnusrb.tn.gov.in/',
    notificationYear: 2026,
    lastVerified: '2026-12-08',
    verificationStatus: 'unverified',
    verificationNote:
      'Marked unverified: verify exact TNUSRB SI/Constable upload pixel and KB instructions in the active notification brochure on tnusrb.tn.gov.in.',
    slots: [
      {
        id: 'photo',
        label: 'Passport Photograph',
        documentType: 'photo',
        widthPx: 300,
        heightPx: 400,
        minKB: 20,
        maxKB: 80,
        dpi: 200,
        requiresNameDate: false,
        outputFormat: 'JPG',
        notes: 'Typically recent studio color portrait (~3.5x4.5 cm) against a plain white or light background, JPG format.',
      },
      {
        id: 'signature',
        label: 'Signature',
        documentType: 'signature',
        widthPx: 250,
        heightPx: 100,
        minKB: 10,
        maxKB: 30,
        dpi: 200,
        requiresNameDate: false,
        outputFormat: 'JPG',
        notes: 'Typically clear running signature in black or blue ink on unruled white paper.',
      },
    ],
    guideSteps: [
      'Use a bright, recent frontal photograph with a neat plain background and neutral expression.',
      'Crop to fit your face and shoulders inside the 300 x 400 px preview and verify JPG output sits comfortably within 20–80 KB.',
      'Clean paper shadows off your signature using Signature Cleaner if needed, crop closely, and save within 10–30 KB.',
      'Use PDF Merger or Image to PDF to combine SSLC, Community, NCC/NSS, or PSTM certificates when requested as single PDF uploads.',
    ],
    FAQs: [
      {
        question: 'What certificates are commonly merged for TNUSRB uploads?',
        answer:
          'Candidates often upload educational mark sheets, community certificates, PSTM certificates, or sports/NCC documents in PDF format. Check your active recruitment brochure for per-document limits.',
      },
      {
        question: 'Is a white background required for TNUSRB photos?',
        answer:
          'Yes, a plain white or very light background is typically expected so your photograph stays sharp on admit cards and verification sheets.',
      },
      {
        question: 'Should I wear caps or sunglasses in TNUSRB photos?',
        answer:
          'No. Uniformed service recruitments require clear, unobstructed frontal facial visibility without sunglasses, caps, or filters.',
      },
      {
        question: 'Can I clean a phone-captured signature for TNUSRB?',
        answer:
          'Yes, Formzilo removes uneven phone flash shadows locally in Canvas so your black/blue signature sits on clean white.',
      },
      {
        question: 'Where do I verify the official TNUSRB recruitment specifications?',
        answer:
          'Visit tnusrb.tn.gov.in and download the official Instructions to Candidates / Notification PDF for the current year.',
      },
    ],
  },
  {
    slug: 'trb',
    name: 'TN TRB',
    fullName: 'Teachers Recruitment Board Tamil Nadu (TN TRB)',
    category: 'Exam',
    officialSourceUrl: 'https://www.trb.tn.gov.in/',
    notificationYear: 2026,
    lastVerified: '2026-12-08',
    verificationStatus: 'unverified',
    verificationNote:
      'Marked unverified: TN TRB Assistant Professor, PG Assistant, and SGT portals specify exact pixel/KB ranges per recruitment notification on trb.tn.gov.in.',
    slots: [
      {
        id: 'photo',
        label: 'Passport Photograph',
        documentType: 'photo',
        widthPx: 276,
        heightPx: 354,
        minKB: 20,
        maxKB: 60,
        dpi: 200,
        requiresNameDate: false,
        outputFormat: 'JPG',
        notes: 'Typically recent color passport portrait (~3.5 x 4.5 cm, 20–60 KB) against plain white/light backdrop.',
      },
      {
        id: 'signature',
        label: 'Signature',
        documentType: 'signature',
        widthPx: 240,
        heightPx: 80,
        minKB: 10,
        maxKB: 30,
        dpi: 200,
        requiresNameDate: false,
        outputFormat: 'JPG',
        notes: 'Typically running-hand signature on unruled white paper in black or dark blue ink.',
      },
    ],
    guideSteps: [
      'Upload your recent passport photograph and align it to the dimensions and KB limits stated in your active TRB notification PDF.',
      'Crop your ink signature cleanly and match the dimensions and KB limits stated in your active TRB notification PDF.',
      'For degree, B.Ed, TET, or PSTM certificates requested as multi-page PDFs, assemble them locally using Image to PDF or PDF Merger.',
      'Cross-check every dimension against the exact TRB notification annexure before clicking final submit.',
    ],
    FAQs: [
      {
        question: 'Do all TN TRB notifications share identical photo dimensions?',
        answer:
          'Dimensions can vary slightly between SGT, BT Assistant, PG Assistant, and Polytechnic Lecturer drives. If your notice lists specific pixels or KB bounds, adjust easily via Custom KB Resizer.',
      },
      {
        question: 'Can I convert multi-page degree certificates into a single PDF for TRB?',
        answer:
          'Yes. Use Formzilo Image to PDF or PDF Merger to merge semester mark sheets and provisional/degree certificates into a compact verified A4 PDF.',
      },
      {
        question: 'Why is JPEG recommended over PNG for TRB photo uploads?',
        answer:
          'Government application portals generally check `.jpg`/`.jpeg` headers and predictable file sizes. Formzilo always outputs genuine compressed JPG bytes.',
      },
      {
        question: 'Does TN TRB require Name & Date stamping?',
        answer:
          'Some state recruitment cycles leave Name & Date optional while others specify it. Formzilo lets you toggle the Name & Date strip on or off before exporting.',
      },
      {
        question: 'Are my teaching certificates uploaded to Formzilo servers?',
        answer:
          'Never. Every photo, signature, and certificate stays strictly inside your device browser memory.',
      },
    ],
  },
];

const ALL_RAW_EXAMS = [...presetsData.presets, ...EXTRA_EXAMS];

const CANONICAL_PATH_BY_SLUG = {};
Object.entries(TOP_LEVEL_EXAM_ROUTES).forEach(([routePath, examSlug]) => {
  if (!CANONICAL_PATH_BY_SLUG[examSlug]) {
    CANONICAL_PATH_BY_SLUG[examSlug] = routePath;
  }
});

function buildDefaultOverview(preset) {
  const docTypes = preset.slots.map((s) => s.label.toLowerCase()).join(', ');
  return [
    `${preset.fullName} applications typically validate uploaded ${docTypes} at registration before generating admit cards or identity records. Portals enforce strict automated checks on file format, minimum and maximum KB weight, pixel aspect ratio, and visual clarity — meaning poorly cropped mobile photos or heavy raw PDFs often fail mid-application.`,
    `Formzilo prepares every file 100% locally in your browser memory using HTML5 Canvas, ImageData filters, and adaptive binary-search JPEG compression. You can frame portraits accurately, clean scanned ink signatures, adjust JFIF DPI headers, verify exact byte sizes against ${preset.name} guidance, and download without uploading sensitive personal documents anywhere.`,
  ];
}

function buildDefaultRejectionReasons(preset) {
  const firstPhoto = preset.slots.find((s) => s.documentType === 'photo') || preset.slots[0];
  const reasons = [
    {
      reason: 'File size below minimum or above maximum KB limit',
      fix: `Portals often reject files outside ${firstPhoto.minKB}–${firstPhoto.maxKB} KB. Use Formzilo adaptive compression instead of crude screenshotting so output stays right inside bounds.`,
    },
    {
      reason: 'Cluttered background, harsh wall shadows, or uneven flash lighting',
      fix: 'Shoot near daylight facing a plain light wall, or pass portraits and ink scans through Formzilo Background Tools / Signature Cleaner first.',
    },
    {
      reason: 'Blurry upscaled selfie or heavy pixel distortion',
      fix: 'Always start from an original camera photo rather than a WhatsApp thumbnail, then downscale cleanly to exact pixel dimensions.',
    },
    {
      reason: 'Incorrect file extension (e.g., PNG renamed to .jpg or HEIC file)',
      fix: 'Simply renaming .png or .heic fails magic-byte checks. Formzilo re-encodes genuinely valid JFIF JPEG bytes locally.',
    },
  ];
  return reasons;
}

function padFaqs(preset) {
  const base = Array.isArray(preset.FAQs) ? [...preset.FAQs] : [];
  const extras = [
    {
      question: `Are my ${preset.name} documents uploaded or stored on Formzilo servers?`,
      answer:
        'Never. All cropping, background cleanup, Name & Date stamping, DPI header updates, and JPEG compression happen strictly on your own device in browser memory.',
    },
    {
      question: `How can I convert an iPhone HEIC photo into a valid ${preset.name} JPG?`,
      answer:
        'Just upload or drop your .heic / .heif photo directly into Formzilo. Our browser-local decoder converts it cleanly into standard compressed JPEG bytes.',
    },
    {
      question: `What if the ${preset.name} portal updates its size rules this year?`,
      answer:
        'Always cross-verify dimensions and KB limits inside the official PDF on the portal link above. If numbers changed, switch to our Custom KB Resizer to enter exact custom dimensions and KB targets.',
    },
    {
      question: `Why did my ${preset.name} JPG fail for being under minimum KB?`,
      answer:
        'Clean plain white walls compress very tightly at low quality. Formzilo runs adaptive binary search up to 98% quality and alerts you transparently if pixel bounds cannot reach minimum KB.',
    },
    {
      question: `Can I fix uneven shadows behind a ${preset.name} signature photo?`,
      answer:
        'Yes. Pass dim phone scans through our browser-local Signature Background Cleaner first to lift dull grey paper to #FFFFFF pure white while protecting dark ink strokes.',
    },
    {
      question: `Does Formzilo patch DPI metadata for ${preset.name} downloads?`,
      answer:
        'Yes. Generated JPEGs include the configured JFIF APP0 DPI density header (typically 200 or 300 DPI) without distorting your target pixel dimensions.',
    },
  ];
  for (const extra of extras) {
    if (base.length >= 6) break;
    if (!base.some((q) => q.question.toLowerCase() === extra.question.toLowerCase())) {
      base.push(extra);
    }
  }
  return base;
}

const PRIORITY_EXAM_SEO_OVERRIDES = {
  tnpsc: {
    seoTitle: 'TNPSC Photo & Signature Preparation Tool | Formzilo',
    seoDescription:
      'Prepare TNPSC OTR photos, signatures, and optional name-date strips locally in your browser. Enter requirements from your active notice.',
  },
  'ibps-po': {
    seoTitle: 'SBI & IBPS Photo Signature Resizer Online | Formzilo',
    seoDescription:
      'Prepare IBPS PO, Clerk, and SBI exam photos, signatures, and thumb impressions locally in your browser with zero uploads. Confirm specs in official notice.',
  },
};

function buildSeoTitle(preset) {
  if (PRIORITY_EXAM_SEO_OVERRIDES[preset.slug]?.seoTitle) {
    return PRIORITY_EXAM_SEO_OVERRIDES[preset.slug].seoTitle;
  }
  const hasSig = Array.isArray(preset.slots) && preset.slots.some((s) => s.documentType === 'signature');
  const noun = hasSig ? 'Photo & Signature' : 'Photo';
  const full = `${preset.name} ${noun} Resizer | Formzilo`;
  if (full.length <= 60) return full;
  const medium = `${preset.name} Photo Resizer | Formzilo`;
  if (medium.length <= 60) return medium;
  return `${preset.name.slice(0, 38)} Tool | Formzilo`;
}

function buildSeoDescription(preset) {
  if (PRIORITY_EXAM_SEO_OVERRIDES[preset.slug]?.seoDescription) {
    return PRIORITY_EXAM_SEO_OVERRIDES[preset.slug].seoDescription;
  }
  const hasSig = Array.isArray(preset.slots) && preset.slots.some((s) => s.documentType === 'signature');
  return hasSig
    ? `Prepare ${preset.name} photos, signatures, and upload files 100% locally in your browser without server uploads. Confirm exact specs in the official notice.`
    : `Prepare ${preset.name} photos and portal uploads 100% locally in your browser with zero server uploads. Confirm exact requirements on the official linked notice.`;
}

const DEFAULT_RELATED_EXAMS = {
  Exam: ['tnpsc', 'upsc', 'ssc-cgl', 'ibps-po', 'sbi', 'gate', 'neet-ug'],
  'Government ID': ['pan-nsdl', 'pan-utiitsl', 'passport-seva', 'india-post-gds'],
  International: ['us-ds-160', 'uk-passport', 'schengen-visa', 'canada-ircc', 'australia', 'uae'],
};

const DEFAULT_RELATED_TOOLS = [
  {
    to: '/signature-cleaner',
    label: 'Signature Background Cleaner',
    description: 'Whiten grey paper & preserve thin black/blue strokes.',
  },
  {
    to: '/photo-background',
    label: 'Photo Background Tools',
    description: 'Clean plain backgrounds or replace backdrop to white/blue.',
  },
  {
    to: '/dpi-changer',
    label: 'JPEG DPI Changer (200 / 300)',
    description: 'Patch JFIF DPI headers accurately without losing pixels.',
  },
  {
    to: '/exam-checklist',
    label: 'Exam Document Checklist',
    description: 'Track required files & download printable PDF checklist.',
  },
];

export const EXAMS = ALL_RAW_EXAMS.map((preset) => {
  const canonicalPath = CANONICAL_PATH_BY_SLUG[preset.slug] || `/exam-kits/${preset.slug}`;
  const siblingPool = DEFAULT_RELATED_EXAMS[preset.category] || DEFAULT_RELATED_EXAMS.Exam;
  const relatedExamSlugs = siblingPool.filter((s) => s !== preset.slug).slice(0, 4);

  return {
    ...preset,
    canonicalPath,
    seoTitle: buildSeoTitle(preset),
    seoDescription: buildSeoDescription(preset),
    overview: preset.overview || buildDefaultOverview(preset),
    rejectionReasons: preset.rejectionReasons || buildDefaultRejectionReasons(preset),
    FAQs: padFaqs(preset),
    relatedExamSlugs,
    relatedTools: DEFAULT_RELATED_TOOLS,
  };
});

export const POPULAR_EXAM_SLUGS = [
  'tnpsc',
  'upsc',
  'ssc-cgl',
  'ibps-po',
  'sbi',
  'neet-ug',
  'gate',
  'passport-seva',
];

export function findExamBySlug(slug) {
  return EXAMS.find((item) => item.slug === slug) || null;
}

export function findExamByPath(pathname) {
  const clean = pathname.replace(/^\/(ta|hi)(?=\/|$)/, '') || '/';
  const mappedSlug = TOP_LEVEL_EXAM_ROUTES[clean];
  if (mappedSlug) {
    return findExamBySlug(mappedSlug);
  }
  if (clean.startsWith('/exam-kits/')) {
    return findExamBySlug(clean.slice('/exam-kits/'.length));
  }
  return null;
}
