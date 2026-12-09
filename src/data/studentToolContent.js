/**
 * Original 500-700 word editorial content, common mistakes, limitations, tips,
 * privacy notes, and 5+ FAQs for every Student & Everyday Tool route.
 */

const LOCAL_PRIVACY =
  'Everything in this tool executes inside your browser RAM and localStorage (when you save drafts or history). Zero resumes, photos, typing logs, QR payloads, or study timetables are ever uploaded to a server.';

function buildToolEditorial({
  whatItDoes,
  howToTitle,
  steps,
  guidanceTitle,
  guidancePoints,
  commonMistakes,
  limitationsTitle,
  limitations,
  faqs,
}) {
  return {
    whatItDoes,
    howToTitle,
    steps,
    guidanceTitle,
    guidancePoints,
    commonMistakes,
    limitationsTitle,
    limitations,
    privacyExplanation: LOCAL_PRIVACY,
    faqs,
  };
}

export const STUDENT_TOOL_CONTENT = {
  'resume-maker': buildToolEditorial({
    whatItDoes:
      'The Formzilo Resume Maker builds clean, single-column, Applicant Tracking System (ATS) friendly resumes and cover letters completely inside your browser. Choose from 5 clean templates, toggle an optional photo (with a clear reminder that many private-sector recruiters prefer no photo), reorder or toggle sections (Objective, Education, Projects, Skills, Experience, Certifications, Achievements, Languages, Links), monitor your one-page fit helper and completeness score, and export selectable-text PDF or editable .docx.',
    howToTitle: 'How to Build & Export an ATS-Friendly Resume',
    steps: [
      'Pick a fresher preset (Campus Placement, Government Application, or Internship) or start from scratch.',
      'Fill in your contact details, objective/summary, education, projects, skills, and achievements, and reorder sections with the up/down buttons.',
      'Select one of the 5 single-column templates, accent color, and font, and check the One-Page Fit helper.',
      'Export selectable-text PDF or .docx, or save a JSON backup locally in your browser.',
    ],
    guidanceTitle: 'Resume Writing Tips',
    guidancePoints: [
      'Keep action verbs at the start of project and internship bullets (Built, Automated, Reduced, Analyzed) with measurable outcomes.',
      'Use the Photo Optional toggle thoughtfully: Indian government/PSU forms sometimes ask for a photo on a bio-data, whereas software and corporate recruiters generally prefer no photo.',
      'Save multiple tailored drafts locally (e.g. Data Analyst CV vs Campus Core CV) or export a JSON backup before switching devices.',
    ],
    commonMistakes: [
      'Using two-column Canva tables or skill-rating progress bars that scramble text order inside ATS parsers.',
      'Stuffing 2 pages of generic hobbies when a crisp 1-page fresher resume highlights projects and internships clearly.',
    ],
    limitationsTitle: 'Format & Browser Limits',
    limitations: [
      'PDF export uses crisp selectable vector text via jsPDF; non-Latin scripts in custom fonts may require .docx export + desktop Word.',
      'Drafts are saved in browser localStorage—clearing browser site data deletes unsaved local drafts unless you export a JSON backup.',
    ],
    faqs: [
      {
        question: 'Is the exported PDF selectable and ATS-readable?',
        answer:
          'Yes. Formzilo draws single-column vector text via jsPDF without layout tables or flattened screenshots, so ATS parsers read every line in order.',
      },
      {
        question: 'Can I also generate a matching Cover Letter?',
        answer:
          'Yes, switch to the Cover Letter tab to fill in 5 structured templates and download as PDF or .docx.',
      },
      {
        question: 'Should I include a photograph on my resume?',
        answer:
          'Formzilo includes a Photo Optional toggle: keep it OFF for corporate/tech ATS applications where recruiters prefer no photo, and ON only when an employer or bio-data form explicitly requests one.',
      },
      {
        question: 'Can I save multiple resumes?',
        answer:
          'Yes, you can save and switch between multiple local resume profiles and export/import JSON backups anytime.',
      },
      {
        question: 'Is my phone number or resume uploaded anywhere?',
        answer:
          'Never. Everything stays strictly inside your browser.',
      },
    ],
  }),

  'resume-maker-for-freshers': buildToolEditorial({
    whatItDoes:
      'Designed specifically for college students, recent graduates, and first-time job seekers, Resume Maker for Freshers pre-loads Campus Placement, Internship, and Government Job bio-data presets. It pairs a structured section editor with a live side-by-side preview (tabbed on 360px mobile), a completeness score, a fresher tips checklist, a one-page fit warning, and selectable-text PDF + .docx export.',
    howToTitle: 'How to Create a Fresher Resume in 5 Minutes',
    steps: [
      'Load the Campus Placement, Internship, or Government Job fresher preset.',
      'Update your degree, CGPA/percentage, academic projects, technical skills, and certifications.',
      'Check the Fresher Tips Checklist and Completeness Score to ensure no key section is missing.',
      'Download a clean 1-page PDF or .docx and save a JSON backup locally.',
    ],
    guidanceTitle: 'Fresher Resume Best Practices',
    guidancePoints: [
      'Place Education and 2–3 strong Projects above Experience when you are a student or recent graduate.',
      'Include GitHub, portfolio, or LinkedIn URLs only if they are active and up to date.',
      'Keep your resume strictly to 1 page for campus placements using the live overflow warning.',
    ],
    commonMistakes: [
      'Writing a long generic Career Objective copied from a template instead of a 2-line role-focused summary.',
      'Listing school marks without college project outcomes or technical tools used.',
    ],
    limitationsTitle: 'Honest Scope & Limits',
    limitations: [
      'Templates are intentionally single-column and clean for ATS parsing rather than graphic-heavy magazine layouts.',
      'Exported .docx opens cleanly in Word, Google Docs, and LibreOffice for further custom styling.',
    ],
    faqs: [
      {
        question: 'Which fresher preset should I choose for campus placements?',
        answer:
          'Start with Campus Placement—it prioritizes Education, Projects, Technical Skills, and Certifications cleanly on one A4 page.',
      },
      {
        question: 'What does the One-Page Fit Helper do?',
        answer:
          'It estimates total line height for A4 paper and warns you early when your content is likely to spill onto a second page.',
      },
      {
        question: 'Can I hide sections like Experience if I have none?',
        answer:
          'Yes, every section can be toggled off, removed, or reordered without leaving empty headings.',
      },
      {
        question: 'Can I export to Word (.docx) as well as PDF?',
        answer:
          'Yes, both selectable-text PDF and .docx downloads are built in.',
      },
      {
        question: 'Are my personal details stored on any server?',
        answer:
          'No, drafts are saved only in your browser localStorage.',
      },
    ],
  }),

  'ats-friendly-resume-builder': buildToolEditorial({
    whatItDoes:
      'The ATS-Friendly Resume Builder enforces clean single-column hierarchy, standard section headings (Summary, Education, Experience, Projects, Skills), zero nested layout tables, and selectable vector text in PDF and .docx formats. Automated hiring scanners parse linear text cleanly without dropping columns or misreading graphics.',
    howToTitle: 'How to Build an ATS-Safe Resume',
    steps: [
      'Enter your contact details and standard section content (avoid special symbol bullets).',
      'Pick one of the 5 single-column ATS templates and adjust accent color or font.',
      'Review the Completeness Score and One-Page Fit status.',
      'Export selectable-text PDF or .docx.',
    ],
    guidanceTitle: 'ATS Parsing Tips',
    guidancePoints: [
      'Keep Photo toggled OFF for corporate ATS portals to avoid image-parsing quirks and bias filters.',
      'Use exact skill keywords from the job description inside your Skills and Projects sections.',
      'Test your exported PDF by selecting and copying text—every word should copy in natural reading order.',
    ],
    commonMistakes: [
      'Using multi-column sidebars or tables that cause ATS software to merge left and right lines together.',
      'Exporting resumes as flattened PNG/JPG screenshots inside a PDF wrapper.',
    ],
    limitationsTitle: 'ATS Disclaimer',
    limitations: [
      'No resume builder can guarantee interview shortlists; ATS compatibility ensures your text is cleanly machine-readable.',
      'Different employers configure their own keyword filters.',
    ],
    faqs: [
      {
        question: 'Why does Formzilo avoid tables in ATS templates?',
        answer:
          'Many legacy ATS parsers read table cells out of order or skip text inside complex columns. Linear single-column paragraphs parse reliably.',
      },
      {
        question: 'Does the builder use AI to rewrite my resume?',
        answer:
          'No. It is a deterministic, private form builder and template engine running locally without sending your CV to external AI APIs.',
      },
      {
        question: 'Can I export a JSON backup of my resume?',
        answer:
          'Yes, export your resume JSON anytime and import it later on another browser.',
      },
      {
        question: 'Are all 5 templates A4 sized?',
        answer:
          'Yes, every PDF and DOCX export targets standard A4 paper.',
      },
      {
        question: 'Is there a watermark on the downloaded resume?',
        answer:
          'Never.',
      },
    ],
  }),

  // Tool 2: Image Converters
  'heic-to-jpg': buildToolEditorial({
    whatItDoes:
      'HEIC to JPG Converter decodes Apple iPhone `.heic` and `.heif` photographs locally inside your browser using lazy-loaded `heic2any` and exports standard JFIF `.jpg` files. Convert single portraits or batch-convert dozens of iPhone photos into a single ZIP archive with adjustable JPEG quality, optional pixel resizing, and EXIF metadata stripping.',
    howToTitle: 'How to Convert iPhone HEIC Photos to JPG Locally',
    steps: [
      'Drop one or more `.heic` / `.heif` photos from your iPhone, Mac, or cloud folder.',
      'Set JPEG quality (default 88%), optional max width resize, and EXIF metadata strip toggle.',
      'Click Convert Files and review the before/after size comparison.',
      'Download individual `.jpg` files or click Download All (ZIP).',
    ],
    guidanceTitle: 'Tips for iPhone Exam & Portal Photos',
    guidancePoints: [
      'Strip EXIF metadata before uploading to public portals to remove GPS location and camera serial tags automatically.',
      'After converting HEIC to JPG, open our Resize Photo to 50 KB or Custom KB Resizer if you also need strict portal pixel dimensions.',
    ],
    commonMistakes: [
      'Simply renaming `.heic` to `.jpg` in File Explorer—portals reject renamed files because the internal binary header is still HEIF.',
      'Converting 30 full-resolution 12 MP HEIC photos simultaneously on low-RAM phones without patience; sequential local decoding handles them safely.',
    ],
    limitationsTitle: 'Browser HEIC Limits',
    limitations: [
      'HEIC decoding in JavaScript (`heic2any`) is CPU-intensive for 48 MP ProRAW/HEIF files and may take 2–4 seconds per photo on budget phones.',
      'Live Photo video clips inside `.mov` pairs are ignored; only the still image is converted.',
    ],
    faqs: [
      {
        question: 'Why do Indian exam portals reject iPhone HEIC photos?',
        answer:
          'Most government and university forms only accept JFIF `.jpg` or `.jpeg` images and reject Apple HEIC containers.',
      },
      {
        question: 'Does converting HEIC to JPG strip GPS location?',
        answer:
          'Yes—re-encoding through HTML5 Canvas strips EXIF GPS and device metadata cleanly.',
      },
      {
        question: 'Can I batch convert multiple HEIC files to a ZIP?',
        answer:
          'Yes, drop multiple `.heic` files and download all converted JPGs in one ZIP.',
      },
      {
        question: 'Does this work on Android Chrome?',
        answer:
          'Yes, `heic2any` runs purely in WebAssembly/JS inside Android Chrome without needing iOS.',
      },
      {
        question: 'Are my photos uploaded to convert HEIC?',
        answer:
          'Never.',
      },
    ],
  }),

  'webp-to-jpg': buildToolEditorial({
    whatItDoes:
      'WebP to JPG Converter turns modern `.webp` images saved from websites or WhatsApp Web into universally accepted `.jpg` files inside your browser. Choose JPEG quality, optional background color for transparent WebP graphics, optional resize, and download single JPGs or a batch ZIP.',
    howToTitle: 'How to Convert WebP to JPG',
    steps: [
      'Drop one or more `.webp` images into the drop zone.',
      'Pick JPEG quality, background color (white default for transparent WebP), and optional max width.',
      'Click Convert and compare original vs output file sizes.',
      'Download your `.jpg` or batch ZIP.',
    ],
    guidanceTitle: 'WebP Conversion Tips',
    guidancePoints: [
      'Use a pure white `#ffffff` background fill when converting transparent WebP logos or signatures to JPG.',
      'Canvas re-encoding automatically strips embedded EXIF/XMP chunks.',
    ],
    commonMistakes: [
      'Uploading `.webp` files directly to legacy exam forms that validate strict JPEG `FF D8` headers.',
    ],
    limitationsTitle: 'WebP Notes',
    limitations: [
      'Animated WebP files export their first static frame when converted to JPG.',
    ],
    faqs: [
      { question: 'Why does Chrome save images as .webp instead of .jpg?', answer: 'Websites serve WebP to save bandwidth, but many portals and desktop apps still require `.jpg`.' },
      { question: 'What happens to transparent areas in a WebP?', answer: 'JPG does not support transparency, so Formzilo fills transparent pixels with your chosen background color (white by default).' },
      { question: 'Can I convert multiple WebP files together?', answer: 'Yes, batch conversion exports a single ZIP.' },
      { question: 'Does it work offline?', answer: 'Yes, Canvas conversion works completely offline.' },
      { question: 'Are images uploaded?', answer: 'No, everything runs locally.' },
    ],
  }),

  'png-to-jpg': buildToolEditorial({
    whatItDoes:
      'PNG to JPG Converter converts heavy or transparent `.png` screenshots, scans, and graphics into compact `.jpg` files locally in your browser. Pick a background fill color (white by default) to flatten alpha transparency cleanly, adjust quality, resize if needed, and batch-export to ZIP.',
    howToTitle: 'How to Convert PNG to JPG Without Black Backgrounds',
    steps: [
      'Drop your `.png` file(s) into the upload box.',
      'Choose a background fill color (White `#ffffff` is best for forms and signatures) and JPEG quality.',
      'Click Convert and verify the smaller JPG byte size.',
      'Save individual JPGs or Download All (ZIP).',
    ],
    guidanceTitle: 'Tips for PNG to JPG',
    guidancePoints: [
      'Screenshots of certificates saved as PNG are often 4x–8x larger than JPG; converting to JPG shrinks file size dramatically before PDF assembly.',
      'Keep background white when flattening transparent signatures.',
    ],
    commonMistakes: [
      'Converting transparent PNGs with encoders that default alpha channels to solid black.',
    ],
    limitationsTitle: 'Format Limits',
    limitations: [
      'JPG does not support transparent backgrounds; use JPG to PNG or Image to WebP if transparency is required.',
    ],
    faqs: [
      { question: 'Why is JPG much smaller than PNG for photos?', answer: 'PNG uses lossless compression suited for flat graphics, whereas JPG uses perceptual compression ideal for photographs.' },
      { question: 'Can I pick a blue or grey background instead of white?', answer: 'Yes, use the background color picker before converting.' },
      { question: 'Does it remove EXIF metadata?', answer: 'Yes, Canvas export strips metadata cleanly.' },
      { question: 'Can I batch convert PNG screenshots?', answer: 'Yes, drop multiple PNGs and download a ZIP.' },
      { question: 'Are files uploaded?', answer: 'Never.' },
    ],
  }),

  'jpg-to-png': buildToolEditorial({
    whatItDoes:
      'JPG to PNG Converter transforms `.jpg` and `.jpeg` images into lossless `.png` files inside your browser. Ideal when a design tool, printing workflow, or graphic editor requires uncompressed PNG frames without further JPEG generation loss.',
    howToTitle: 'How to Convert JPG to PNG',
    steps: [
      'Drop one or more `.jpg` / `.jpeg` images.',
      'Optionally set a max pixel width to downscale huge camera photos.',
      'Click Convert to PNG and review the output preview.',
      'Download individual `.png` files or a batch ZIP.',
    ],
    guidanceTitle: 'When to Use PNG',
    guidancePoints: [
      'Use PNG when you plan to edit graphics multiple times without introducing repeated JPEG compression artifacts.',
      'Need to remove a photo background completely for transparent PNG? Use our Photo Background Tools.',
    ],
    commonMistakes: [
      'Expecting JPG-to-PNG conversion to make a blurry low-KB JPG sharper—PNG preserves current pixels losslessly without inventing missing detail.',
    ],
    limitationsTitle: 'Size Expectation',
    limitations: [
      'Converting a compressed JPG to lossless PNG typically increases file size because PNG does not use lossy JPEG quantization.',
    ],
    faqs: [
      { question: 'Does converting JPG to PNG improve photo sharpness?', answer: 'No, it stops further compression loss during editing, but cannot restore detail already lost in the original JPG.' },
      { question: 'Does it make the background transparent automatically?', answer: 'No—to remove a solid background into transparent PNG, use our Photo Background Tools.' },
      { question: 'Can I batch convert JPGs to PNG?', answer: 'Yes, with ZIP download.' },
      { question: 'Does it strip camera EXIF data?', answer: 'Yes, Canvas export strips EXIF tags.' },
      { question: 'Is it 100% browser-local?', answer: 'Yes.' },
    ],
  }),

  'image-to-webp': buildToolEditorial({
    whatItDoes:
      'Image to WebP Converter compresses JPG, PNG, and BMP images into lightweight `.webp` files locally in your browser—preserving PNG alpha transparency while often cutting file size by 25%–50% for faster websites and blogs.',
    howToTitle: 'How to Convert Images to WebP',
    steps: [
      'Drop JPG, PNG, or BMP files into the converter.',
      'Adjust WebP quality (80%–88% is ideal for web) and optional max width.',
      'Click Convert to WebP and compare before/after byte savings.',
      'Download individual `.webp` files or a batch ZIP.',
    ],
    guidanceTitle: 'Web Performance Tips',
    guidancePoints: [
      'Keep transparent PNG logos as transparent WebP (`alpha` preserved) for fast-loading site headers.',
      'Resize 4000px camera photos down to 1200px–1600px max width alongside WebP conversion for dramatic savings.',
    ],
    commonMistakes: [
      'Using WebP for Indian government exam portals—almost all exam portals still require strict `.jpg`!',
    ],
    limitationsTitle: 'Compatibility Note',
    limitations: [
      'Modern browsers support WebP encoding, though some older portals and legacy desktop viewers still expect JPG/PNG.',
    ],
    faqs: [
      { question: 'Does Image to WebP keep PNG transparency?', answer: 'Yes, transparent PNG pixels remain transparent in WebP.' },
      { question: 'Can I upload WebP to TNPSC or UPSC?', answer: 'No—use Custom KB Resizer or WebP to JPG for exam portals.' },
      { question: 'What quality setting is best for WebP?', answer: '82%–85% usually looks visually indistinguishable from PNG at a fraction of the size.' },
      { question: 'Can I batch convert a folder of images?', answer: 'Yes, drop multiple files and export a ZIP.' },
      { question: 'Are images uploaded?', answer: 'No.' },
    ],
  }),

  'bmp-to-jpg': buildToolEditorial({
    whatItDoes:
      'BMP to JPG Converter shrinks bulky uncompressed `.bmp` bitmap scans from Windows Paint, legacy flatbed scanners, or government kiosk desktops into compact, portal-ready `.jpg` files directly in your browser. Because raw BMP files store uncompressed pixel arrays without entropy encoding, a single certificate scan can weigh 8–20 MB and fail upload forms. Formzilo decodes the bitmap locally in browser RAM, applies clean white-background flattening, optionally resizes dimensions, and encodes a standard `.jpg` file with zero server uploads.',
    howToTitle: 'How to Convert BMP to JPG',
    steps: [
      'Drop one or more `.bmp` files into the upload zone or tap to browse from your computer.',
      'Choose JPEG quality (85–90% is ideal for crisp text and low file size) and optional pixel resize.',
      'Click Convert to JPG and inspect the huge byte size reduction in the live comparison card.',
      'Download your `.jpg` or batch ZIP archive.',
    ],
    guidanceTitle: 'Tips for Scanner BMP Files',
    guidancePoints: [
      'Windows BMP scans have zero compression and often weigh 5–20 MB; converting to 88% JPG shrinks them by 90%+ with minimal visible change.',
      'If an exam portal also caps file size at 50 KB or 100 KB, follow up with our Custom KB Resizer after converting.',
    ],
    commonMistakes: [
      'Uploading raw `.bmp` files to web forms that reject anything other than `.jpg` or `.png`.',
      'Saving at 100% JPEG quality when 85–90% produces identical visual sharpness at a fraction of the KB size.',
    ],
    limitationsTitle: 'BMP Notes',
    limitations: [
      'Standard 24-bit and 32-bit browser-decodable BMP files are supported. Rare OS/2 or RLE-compressed BMP variants should be re-saved in Paint or Preview first.',
    ],
    faqs: [
      { question: 'Why are BMP files so huge?', answer: 'BMP stores uncompressed raw pixel arrays without JPEG or PNG compression.' },
      { question: 'How much smaller is JPG than BMP?', answer: 'Often 10x to 25x smaller at 85–90% quality while keeping text and signatures sharp.' },
      { question: 'Can I batch convert multiple BMP scans?', answer: 'Yes, select multiple files and download them together in a single ZIP.' },
      { question: 'Does it work offline?', answer: 'Yes, once loaded, conversion runs offline using the browser Canvas API.' },
      { question: 'Are files uploaded?', answer: 'Never. All decoding and JPEG encoding run locally on your device.' },
    ],
  }),

  'tnpsc-photo-resizer-20kb': buildToolEditorial({
    whatItDoes:
      'TNPSC Photo Resizer (20 KB–50 KB) formats your passport photograph to match TNPSC One Time Registration (OTR) and Group I, Group II/IIA, and Group IV upload specifications directly in your browser. It pre-loads 276 × 354 px (3.5 cm × 4.5 cm at 200 DPI) and targets the 20 KB to 50 KB JPEG window with zero server uploads. Always confirm the exact KB range and whether a printed name-and-date strip is required in your active TNPSC notification PDF.',
    howToTitle: 'How to Resize a TNPSC Photo to 20–50 KB',
    steps: [
      'Upload or capture a recent front-facing passport photo against a plain light or white background.',
      'Align your head and shoulders inside the 3.5 cm × 4.5 cm crop guide using zoom, rotation, or straighten controls.',
      'Optionally add the uppercase candidate name and date-of-photo strip if your notification requires it, or keep it off if uploading a plain OTR photo.',
      'Verify the live dimension, KB range, and EXIF-stripped JPG checklist badges before downloading.',
    ],
    guidanceTitle: 'TNPSC Photograph Checklist Tips',
    guidancePoints: [
      'Ensure both ears, eyes, and full face are clearly visible with neutral lighting and no heavy shadows behind your head.',
      'Double-check whether the current TNPSC notification mandates a recent photo taken within the last 3 months with date printed at the bottom.',
    ],
    commonMistakes: [
      'Using a blurred screenshot or heavily filtered selfie that distorts facial proportions after 276 × 354 px cropping.',
      'Forgetting to check the exact KB ceiling (20–50 KB vs 50 KB max) in the current recruitment PDF.',
    ],
    limitationsTitle: 'Official Rule Verification',
    limitations: [
      'TNPSC occasionally updates OTR and recruitment-specific photo rules. Confirm exact pixel, DPI, and name/date rules on tnpsc.gov.in before final submission.',
    ],
    faqs: [
      { question: 'What is the standard TNPSC photo pixel size?', answer: 'Typically 3.5 cm × 4.5 cm, which equals 276 × 354 pixels at 200 DPI.' },
      { question: 'What KB range does TNPSC accept for photos?', answer: 'Commonly 20 KB to 50 KB in JPG/JPEG format, though you should always confirm in the active notification.' },
      { question: 'Does Formzilo strip phone EXIF and GPS metadata?', answer: 'Yes, re-encoding through HTML5 Canvas removes camera EXIF, GPS, and device tags.' },
      { question: 'Can I also prepare my TNPSC signature here?', answer: 'Yes, switch to our TNPSC Signature Resizer (230 × 75 px, 10–20 KB) or full TNPSC Photo Kit.' },
      { question: 'Are my photos uploaded to any server?', answer: 'No. Everything runs 100% locally in browser memory.' },
    ],
  }),

  'tnpsc-signature-resizer': buildToolEditorial({
    whatItDoes:
      'TNPSC Signature Resizer formats your scanned handwritten signature to match TNPSC One Time Registration (OTR) and Group exam guidelines directly in your browser. Pre-configured to 230 × 75 pixels (6.0 cm × 2.0 cm at 200 DPI) and 10 KB to 20 KB JPG output, it helps you crop tightly around your signature without server uploads. Always confirm the exact signature dimensions and ink rules in your active TNPSC notification.',
    howToTitle: 'How to Resize a TNPSC Signature to 10–20 KB',
    steps: [
      'Sign clearly on unruled white paper using black or dark blue ink and take a well-lit photo or scan.',
      'Upload the image here; if the paper looks grey or shadowed, clean it first with Signature Background Cleaner.',
      'Crop tightly around your signature inside the 230 × 75 px (6 cm × 2 cm) frame.',
      'Confirm the output file lands cleanly between 10 KB and 20 KB in JPG format and download.',
    ],
    guidanceTitle: 'TNPSC Signature Quality Tips',
    guidancePoints: [
      'Sign naturally across a wide rectangular box rather than writing tall vertical letters so nothing gets clipped at 230 × 75 px.',
      'Avoid ruled notebook lines, shadows across the strokes, or faint pencil/light-blue gel ink.',
    ],
    commonMistakes: [
      'Uploading a full A4 scan of a signature instead of cropping tightly to the 6 cm × 2 cm box.',
      'Using signature files smaller than 10 KB or larger than 20 KB that trigger portal validation errors.',
    ],
    limitationsTitle: 'Official Rule Verification',
    limitations: [
      'Verify exact signature pixel, DPI, and KB tolerances in your active TNPSC notification PDF on tnpsc.gov.in before uploading.',
    ],
    faqs: [
      { question: 'What is the TNPSC signature size in pixels?', answer: 'Typically 230 × 75 pixels (corresponding to 6.0 cm × 2.0 cm at 200 DPI).' },
      { question: 'What is the allowed file size for TNPSC signature?', answer: 'Commonly 10 KB to 20 KB in JPG format; confirm in the active notification.' },
      { question: 'What ink color should I use?', answer: 'Most TNPSC notices ask for black or blue ink on plain white unruled paper.' },
      { question: 'How do I remove dark grey paper background?', answer: 'Use our Signature Background Cleaner first to make the paper crisp pure white.' },
      { question: 'Does it work offline without uploads?', answer: 'Yes, all cropping and JPEG compression run locally in your browser.' },
    ],
  }),

  // Tool 3: Document Photo Size Pages
  'compress-aadhaar-pdf': buildToolEditorial({
    whatItDoes:
      'Compress Aadhaar PDF helps you shrink an e-Aadhaar or scanned Aadhaar card PDF under 200 KB (or any custom KB limit) strictly inside your browser. Because Aadhaar contains sensitive personal identity data, running compression locally in browser RAM guarantees zero server uploads. Always verify the exact KB limit required in your official portal notification.',
    howToTitle: 'How to Compress an Aadhaar PDF Safely',
    steps: [
      'If your e-Aadhaar PDF still has a password lock, unlock it locally first using our Unlock PDF tool.',
      'Drop your Aadhaar PDF here and verify the 200 KB preset (or pick 100 KB / 500 KB).',
      'Choose Strong mode for scanned Aadhaar PDFs or Light mode to keep text selectable, then click Compress PDF.',
      'Verify that your Aadhaar number and QR code remain sharp before downloading.',
    ],
    guidanceTitle: 'Privacy & Safety Tips for Aadhaar',
    guidancePoints: [
      'Consider downloading a Masked Aadhaar from UIDAI or adding a purpose watermark ("FOR BANK KYC ONLY") using Watermark PDF.',
      'Never upload Aadhaar PDFs and passwords to remote cloud servers.',
    ],
    commonMistakes: [
      'Trying to compress a password-locked e-Aadhaar PDF without unlocking it first.',
      'Over-compressing below 50 KB until the Aadhaar QR code becomes unscannable.',
    ],
    limitationsTitle: 'Portal & Quality Limits',
    limitations: [
      'Verify the exact KB cap in the official notification of the portal you are applying to.',
      'Strong compression rasterizes text so the output PDF is image-based.',
    ],
    faqs: [
      { question: 'Why does e-Aadhaar fail to compress directly?', answer: 'Downloaded e-Aadhaar PDFs are encrypted with a password (first 4 letters of your name in CAPS + birth year). Unlock it locally in Unlock PDF first.' },
      { question: 'Is 200 KB enough for an Aadhaar PDF?', answer: 'Yes, a 1-page Aadhaar PDF stays very crisp and QR-scannable under 200 KB.' },
      { question: 'Does Formzilo store my Aadhaar?', answer: 'Never—all processing runs locally in browser RAM.' },
      { question: 'Is 200 KB an official UIDAI rule?', answer: 'No—individual portals set their own upload caps. Always verify in the official notification.' },
      { question: 'Can I keep text selectable?', answer: 'Use Light mode if your Aadhaar PDF is already close to the limit and needs selectable text.' },
    ],
  }),

  'compress-pan-card-pdf': buildToolEditorial({
    whatItDoes:
      'Compress PAN Card PDF reduces oversized e-PAN or scanned PAN PDFs under 200 KB locally in your browser. Inspect page thumbnails, remove unnecessary blank sheets, compress with adaptive binary search, and verify legibility before submitting to banking, tax, or exam KYC portals.',
    howToTitle: 'How to Compress a PAN Card PDF',
    steps: [
      'Drop your PAN PDF into the workspace.',
      'Verify the 200 KB target (or select 100 KB if your portal requires a tighter cap).',
      'Click Compress PDF and review the before/after byte count.',
      'Download and check that the 10-character PAN and QR code are sharp.',
    ],
    guidanceTitle: 'PAN Upload Tips',
    guidancePoints: [
      'Crop excess blank margins before scanning physical PAN cards so all kilobytes preserve card text and photo clarity.',
      'Verify exact size and format rules in the official portal notification.',
    ],
    commonMistakes: [
      'Compressing a dark shadowy mobile photo of a PAN card—bright daylight scans compress cleanly.',
    ],
    limitationsTitle: 'Quality & Verification Limits',
    limitations: [
      'Always verify portal KB rules in the official notification.',
      'Strong mode makes text unselectable; Light mode preserves selectable text.',
    ],
    faqs: [
      { question: 'Can I compress e-PAN PDFs downloaded from Protean/UTIITSL?', answer: 'Yes. If password-protected, unlock locally in Unlock PDF first.' },
      { question: 'Is 100 KB or 200 KB better for PAN?', answer: 'Use 200 KB unless your portal specifically enforces 100 KB—verify in the official notification.' },
      { question: 'Does Formzilo upload my PAN card?', answer: 'No, zero server upload.' },
      { question: 'Can I add a self-attested watermark?', answer: 'Yes, use our Watermark PDF tool locally.' },
      { question: 'Does it work on mobile?', answer: 'Yes.' },
    ],
  }),

  'compress-marksheet-pdf': buildToolEditorial({
    whatItDoes:
      'Compress Marksheet PDF shrinks SSLC (10th), HSC (12th), and university semester mark sheet PDFs to 200 KB or custom portal limits directly inside your browser. Delete trailing blank pages, rotate sideways scans upright, and verify subject marks remain crystal clear.',
    howToTitle: 'How to Compress a Marksheet PDF Without Blur',
    steps: [
      'Upload your mark sheet PDF (or multiple semester PDFs for batch ZIP).',
      'Rotate sideways scans and delete unnecessary pages in the thumbnail strip.',
      'Select your portal KB limit (200 KB pre-selected, or 500 KB for 6+ pages) and click Compress PDF.',
      'Zoom into small subject grades in the downloaded PDF to confirm clarity.',
    ],
    guidanceTitle: 'Tips for Crisp Academic Marks',
    guidancePoints: [
      'Scan mark sheets flat under bright lighting so dark table shadows do not waste kilobytes.',
      'Always verify exact KB ceilings in your college admission or recruitment notification.',
    ],
    commonMistakes: [
      'Cramming 8 semester mark sheets into a 100 KB PDF—prefer 500 KB or split semesters if allowed.',
    ],
    limitationsTitle: 'Legibility Limits',
    limitations: [
      'Very dense small-print tables require at least ~40–60 KB per page to stay sharp.',
    ],
    faqs: [
      { question: 'How many mark sheets fit in 200 KB?', answer: 'Typically 1 to 4 cleanly cropped pages remain sharp under 200 KB.' },
      { question: 'Can I merge 10th and 12th mark sheets first?', answer: 'Yes, merge them in PDF Merger, then compress here.' },
      { question: 'Are my academic marks uploaded?', answer: 'Never.' },
      { question: 'Can I rotate a sideways scan?', answer: 'Yes, click the rotate icon on the page thumbnail.' },
      { question: 'Should I verify portal limits?', answer: 'Yes, always confirm in the official notification.' },
    ],
  }),

  'compress-pdf-under-200kb': buildToolEditorial({
    whatItDoes:
      'Compress PDF Under 200 KB is pre-configured for portals that strictly reject PDF files above 200 KB. Using local pdf.js rendering and adaptive JPEG binary search (or lossless Light rewrite), Formzilo shrinks documents cleanly without uploading sensitive files.',
    howToTitle: 'How to Compress Any PDF Under 200 KB',
    steps: [
      'Drop your PDF file(s) into the uploader.',
      'Remove unneeded pages or rotate sideways scans in the preview strip.',
      'Keep 200 KB selected in Strong mode and click Compress PDF.',
      'Download your verified <= 200 KB PDF.',
    ],
    guidanceTitle: 'Compression Tips',
    guidancePoints: [
      'Use Light mode if your PDF is already ~220–260 KB and needs selectable text.',
      'Verify exact KB requirements in the official portal notification.',
    ],
    commonMistakes: [
      'Repeatedly re-compressing an already compressed PDF instead of starting from the original scan.',
    ],
    limitationsTitle: 'Quality Limits',
    limitations: [
      'Strong mode rasterizes pages to JPEG; multi-page PDFs beyond 6–8 pages may soften noticeably under 200 KB.',
    ],
    faqs: [
      { question: 'Does it guarantee <= 200 KB?', answer: 'For 1–5 pages, yes; if a huge PDF cannot fit legibly under 200 KB, Formzilo reports honestly.' },
      { question: 'Is 200 KB exact?', answer: 'Binary search targets <= 204,800 bytes so portals never reject for a few extra bytes.' },
      { question: 'Does it work offline?', answer: 'Yes.' },
      { question: 'Can I batch compress?', answer: 'Yes, drop multiple PDFs for ZIP output.' },
      { question: 'Are files uploaded?', answer: 'No.' },
    ],
  }),

  'resize-photo-20kb': buildToolEditorial({
    whatItDoes:
      'Resize Photo to 20 KB pre-configures Formzilo’s local Canvas binary search resizer for tight 15–25 KB passport photo slots. Crop cleanly around head and shoulders, optionally add an uppercase Name & Date strip, and verify exact pixel and KB output before downloading. Always verify dimensions in the official exam notification.',
    howToTitle: 'How to Resize a Photo to ~20 KB',
    steps: [
      'Drop your JPG, PNG, WebP, or iPhone HEIC portrait.',
      'Adjust the aspect crop frame around your head and shoulders.',
      'Review the pre-set 15–25 KB target (or adjust pixels/KB to match your official notice) and click Process.',
      'Check the pass/fail rule badge and download your verified JPG.',
    ],
    guidanceTitle: 'Photo Resizing Tips',
    guidancePoints: [
      'Always verify exact pixel dimensions (e.g. 200x230 or 276x354) and KB bounds in the official notification.',
      'If a plain white wall compresses below 15 KB, modestly raise pixel dimensions within portal rules.',
    ],
    commonMistakes: [
      'Taking a wide full-body photo instead of a tight head-and-shoulders crop before resizing to 20 KB.',
    ],
    limitationsTitle: 'Target KB Limits',
    limitations: [
      'Very large pixel dimensions (e.g. 1000x1200 px) cannot fit cleanly inside 20 KB without aggressive JPEG blur—match pixel size to your portal first.',
    ],
    faqs: [
      { question: 'Why did my photo come out at 18 KB instead of 20 KB?', answer: 'Portals accept a range (such as 15–25 KB or 20–50 KB); adaptive search lands cleanly inside the valid range.' },
      { question: 'Is 276x354 px required for all portals?', answer: 'No—every exam sets its own dimensions. Always verify in the official notification.' },
      { question: 'Can I convert iPhone HEIC photos here?', answer: 'Yes, HEIC is decoded locally.' },
      { question: 'Does it add DPI metadata?', answer: 'Yes, select 200 or 300 DPI if your portal checks JFIF headers.' },
      { question: 'Is my photo uploaded?', answer: 'Never.' },
    ],
  }),

  'resize-photo-50kb': buildToolEditorial({
    whatItDoes:
      'Resize Photo to 50 KB pre-selects the popular 20–50 KB Indian exam passport photograph range. Crop, optionally stamp candidate Name & Photo Date, set 200/300 DPI metadata, and verify exact output bytes locally inside your browser. Always verify exact dimensions in your official notification.',
    howToTitle: 'How to Resize a Passport Photo to 20–50 KB',
    steps: [
      'Upload your portrait photo (JPG, PNG, WebP, or HEIC).',
      'Crop to the head-and-shoulders frame and toggle Name & Date strip if required.',
      'Verify the 20–50 KB range and pixel dimensions against your official exam notice.',
      'Download the verified `.jpg` file.',
    ],
    guidanceTitle: 'Passport Photo Tips',
    guidancePoints: [
      'Keep both ears visible against a plain light background.',
      'Check whether your exam requires a live webcam photo in addition to the 20–50 KB upload.',
    ],
    commonMistakes: [
      'Forgetting to verify whether the Name & Date strip is mandatory in the current year’s notification.',
    ],
    limitationsTitle: 'Official Rules Notice',
    limitations: [
      'Preset dimensions are common defaults—always verify pixel and KB rules in the official exam notification.',
    ],
    faqs: [
      { question: 'Which exams commonly use 20–50 KB?', answer: 'Many state PSC, banking, and SSC forms use 20–50 KB ranges, though exact rules vary by cycle—verify in the official notice.' },
      { question: 'Does Formzilo pad files with junk bytes to hit 20 KB?', answer: 'No. It uses real JPEG quality binary search and reports honestly if a blank image cannot reach 20 KB.' },
      { question: 'Can I add Name & Date?', answer: 'Yes, enable the Name & Date Strip option.' },
      { question: 'Does it work on Android phones?', answer: 'Yes.' },
      { question: 'Are photos uploaded?', answer: 'No.' },
    ],
  }),

  'resize-signature-10kb': buildToolEditorial({
    whatItDoes:
      'Resize Signature to 10 KB pre-configures Formzilo’s resizer for tight 8–15 KB (or 10–20 KB) signature upload slots. Crop tightly around your ink strokes on plain white paper and verify exact byte size locally. Use Signature Cleaner first if your paper scan looks grey.',
    howToTitle: 'How to Resize a Signature to ~10 KB',
    steps: [
      'Upload a photo or scan of your running-hand signature on unruled white paper.',
      'Crop tightly around the signature with a small white border.',
      'Verify the KB range against your official notification and export JPG.',
    ],
    guidanceTitle: 'Signature Preparation Tips',
    guidancePoints: [
      'Sign in black or blue ink on unruled white paper—never in ALL CAPITAL LETTERS unless explicitly instructed.',
      'If paper looks grey or shadowed, run Signature Background Cleaner first.',
    ],
    commonMistakes: [
      'Including half a sheet of blank desk around a tiny signature before resizing.',
    ],
    limitationsTitle: 'Official Verification Note',
    limitations: [
      'Always verify signature dimensions and KB range in the official notification.',
    ],
    faqs: [
      { question: 'Why is my signature below 10 KB?', answer: 'Plain white paper with thin pen strokes compresses very small. Crop closer or adjust dimensions slightly within portal limits.' },
      { question: 'Can I clean a grey phone photo of my signature?', answer: 'Yes, open Signature Background Cleaner first.' },
      { question: 'Are capital-letter signatures allowed?', answer: 'Most portals reject all-caps signatures; verify your official notice.' },
      { question: 'Does it work offline?', answer: 'Yes.' },
      { question: 'Is my signature uploaded?', answer: 'Never.' },
    ],
  }),

  'resize-signature-20kb': buildToolEditorial({
    whatItDoes:
      'Resize Signature Under 20 KB pre-selects the 10–20 KB signature ceiling common across recruitment portals. Crop horizontally, verify DPI and pixel size, and export a clean JFIF `.jpg` locally in your browser.',
    howToTitle: 'How to Resize a Signature Under 20 KB',
    steps: [
      'Upload your signature image.',
      'Crop horizontally around your ink signature.',
      'Confirm the 10–20 KB range and download your verified JPG.',
    ],
    guidanceTitle: 'Tips for Sharp Signatures',
    guidancePoints: [
      'Use a dark ballpoint or gel pen on bright unruled paper for crisp contrast at 10–20 KB.',
      'Verify exact pixel dimensions in the official exam notification.',
    ],
    commonMistakes: [
      'Rotating a vertical signature sideways instead of keeping it horizontal.',
    ],
    limitationsTitle: 'Verification Note',
    limitations: [
      'Confirm exact pixel dimensions and KB range on the official portal notice.',
    ],
    faqs: [
      { question: 'How do I keep ink dark under 20 KB?', answer: 'Crop tightly and whiten paper background in Signature Cleaner if needed.' },
      { question: 'Does it support PNG input?', answer: 'Yes, PNG, JPG, WebP, and HEIC inputs export cleanly to JPG.' },
      { question: 'Can I set 200 DPI?', answer: 'Yes.' },
      { question: 'Is my signature stored anywhere?', answer: 'No.' },
      { question: 'Does it work on iPhone Safari?', answer: 'Yes.' },
    ],
  }),

  'jpg-to-pdf-under-100kb': buildToolEditorial({
    whatItDoes:
      'JPG to PDF Under 100 KB converts certificate JPG and PNG scans directly into an A4 PDF capped strictly at 100 KB using Formzilo’s adaptive Image-to-PDF binary search engine inside your browser.',
    howToTitle: 'How to Convert JPG to a 100 KB PDF',
    steps: [
      'Drop 1 or 2 cleanly cropped JPG/PNG certificate scans.',
      'Choose A4 or Fit-to-Image and keep the 100 KB target selected.',
      'Click Generate PDF and inspect the verified final KB size.',
    ],
    guidanceTitle: 'Tips for 100 KB Certificate PDFs',
    guidancePoints: [
      '100 KB is best for 1–2 pages; for 4+ dense mark sheets, prefer 200 KB or 500 KB if your portal permits.',
      'Verify exact PDF limits in your official portal notification.',
    ],
    commonMistakes: [
      'Adding 6 high-res photos into a 100 KB PDF and expecting fine print to stay readable.',
    ],
    limitationsTitle: 'Physical Size Limits',
    limitations: [
      'If too many dense pages exceed 100 KB even at minimum calibrated clarity, Formzilo reports honestly.',
    ],
    faqs: [
      { question: 'Can I reorder pages before generating the PDF?', answer: 'Yes, drag or tap arrows to reorder scans.' },
      { question: 'Are watermarks added?', answer: 'Never.' },
      { question: 'Does it work offline?', answer: 'Yes.' },
      { question: 'Can I use PNG screenshots?', answer: 'Yes.' },
      { question: 'Are files uploaded?', answer: 'No.' },
    ],
  }),

  // Tool 4: QR Code Generators
  'qr-code-generator': buildToolEditorial({
    whatItDoes:
      'The Formzilo QR Code Generator creates crisp, customizable QR codes locally in your browser using the `qrcode` library—supporting URLs, plain text, UPI payment links, WiFi credentials, phone numbers, SMS, email, vCard contacts, and WhatsApp chat links. Customize size, error correction level (L/M/Q/H), colors with automatic contrast checking, margin, optional center logo, and export as PNG, SVG, or printable PDF.',
    howToTitle: 'How to Generate & Test a Custom QR Code',
    steps: [
      'Select a QR type (URL/Text, UPI, WiFi, Phone, SMS, Email, vCard, or WhatsApp) and enter your details.',
      'Customize size, error correction level (pick Q or H if adding a center logo), and foreground/background colors.',
      'Check the automatic Contrast Safety indicator so scanners can read your QR reliably.',
      'Download PNG, SVG, or PDF and always perform a quick "Test Scan" with your phone camera before printing.',
    ],
    guidanceTitle: 'QR Design & Scanning Tips',
    guidancePoints: [
      'Keep foreground significantly darker than background (black on white is the most reliable across cheap Android cameras).',
      'If you upload an optional center logo, keep Error Correction at H (30%) and test scan on two phones before printing posters.',
    ],
    commonMistakes: [
      'Using pastel yellow or light grey foreground colors on a white background, making the QR unscannable.',
      'Adding a huge center logo with Low (L) error correction.',
    ],
    limitationsTitle: 'QR Scan Reliability Limits',
    limitations: [
      'Center logos intentionally cover QR modules; always test scan printed/exported QR codes with your phone before sharing.',
      'We generate static QR codes locally—no link tracking or analytics redirects are injected.',
    ],
    faqs: [
      { question: 'Do Formzilo QR codes ever expire?', answer: 'No. Because Formzilo encodes your URL/text directly without a redirect server, the QR code works forever.' },
      { question: 'What is the Contrast Check?', answer: 'It computes WCAG relative luminance between your foreground and background colors and warns you if contrast is too low for camera scanners.' },
      { question: 'Should I download PNG, SVG, or PDF?', answer: 'Pick SVG for crisp infinite scaling in print/Illustrator, PNG for digital sharing, or PDF for ready-to-print A4 sheets.' },
      { question: 'Does adding a center logo hurt scan reliability?', answer: 'Logos obscure central modules; using High (H) error correction compensates, but always test scan first.' },
      { question: 'Is my WiFi password or UPI ID sent to a server?', answer: 'Never. Everything generates locally in your browser.' },
    ],
  }),

  'upi-qr-code-generator': buildToolEditorial({
    whatItDoes:
      'UPI QR Code Generator creates standard `upi://pay` QR codes locally in your browser. Enter a valid UPI ID (VPA like `name@bank`), payee name, optional fixed INR amount, and transaction note—with built-in UPI ID format validation, contrast checking, and PNG/SVG/PDF export. Formzilo never processes, routes, or touches any payment.',
    howToTitle: 'How to Make a UPI Payment QR Code',
    steps: [
      'Enter your UPI ID (e.g. `merchant@okaxis` or `9876543210@ybl`) and Payee Name.',
      'Optionally enter a fixed Amount (INR) and short Note, or leave amount blank so payers enter it.',
      'Verify the contrast check and download PNG, SVG, or printable PDF.',
      'Test scan the QR with any UPI app (and cancel before paying) to confirm your name displays accurately.',
    ],
    guidanceTitle: 'UPI QR Safety Tips',
    guidancePoints: [
      'Always verify the recipient name shown in your UPI app during a test scan before printing shop stickers.',
      'Leave Amount blank for flexible donations/tips, or set a fixed amount for event tickets or fee collection.',
    ],
    commonMistakes: [
      'Typing an incomplete UPI ID missing the `@handle` suffix.',
      'Assuming a website generating `upi://pay` processes your money—it only encodes the standard NPCI link into squares.',
    ],
    limitationsTitle: 'Important Payment Disclaimer',
    limitations: [
      'Formzilo does NOT process payments, verify bank account ownership, or act as a payment gateway. Always test scan and verify payee name in your UPI app.',
    ],
    faqs: [
      { question: 'Does Formzilo take any commission or process UPI payments?', answer: 'No. The QR encodes a standard `upi://pay?...` URI directly to your VPA.' },
      { question: 'Does this work with GPay, PhonePe, Paytm, and BHIM?', answer: 'Yes, all NPCI-compliant UPI apps read standard `upi://pay` QR codes (some apps restrict high-value gallery-image scans vs live camera scans).' },
      { question: 'Can I lock a fixed INR amount?', answer: 'Yes, fill in the optional Amount field.' },
      { question: 'Is my UPI ID saved on any server?', answer: 'No.' },
      { question: 'Can I print it cleanly?', answer: 'Yes, download SVG or PDF for sharp printing.' },
    ],
  }),

  'wifi-qr-code-generator': buildToolEditorial({
    whatItDoes:
      'WiFi QR Code Generator creates a scannable `WIFI:` QR code locally so guests, classmates, or hostel visitors can point their phone camera to join your WiFi network without typing complex passwords. Supports WPA/WPA2, WEP, and open networks plus Hidden SSID toggle.',
    howToTitle: 'How to Create a Printable WiFi QR Code',
    steps: [
      'Enter your WiFi Network Name (SSID) exactly as shown (case-sensitive).',
      'Select encryption type (WPA/WPA2 is standard for modern routers) and enter your WiFi password.',
      'Download PNG or printable PDF and test scan with a phone camera.',
    ],
    guidanceTitle: 'WiFi Sharing Tips',
    guidancePoints: [
      'Keep your WiFi password private from remote websites—generating the QR locally in your browser keeps your credentials off the internet.',
    ],
    commonMistakes: [
      'Mistyping uppercase/lowercase letters in the WiFi SSID.',
    ],
    limitationsTitle: 'Device Compatibility',
    limitations: [
      'Modern Android (10+) and iOS (11+) cameras natively support `WIFI:` QR codes; very old phones may require a QR scanner app.',
    ],
    faqs: [
      { question: 'Is my WiFi password sent to any server?', answer: 'Never. The QR image is rendered locally in your browser.' },
      { question: 'Does it work for hidden WiFi networks?', answer: 'Yes, enable the Hidden Network checkbox.' },
      { question: 'What encryption should I choose?', answer: 'Almost all modern home/college routers use WPA/WPA2.' },
      { question: 'Can I print a WiFi card for my study room?', answer: 'Yes, export directly as PDF or high-res PNG.' },
      { question: 'Does it work offline?', answer: 'Yes.' },
    ],
  }),

  // Tool 5: Typing Tests
  'typing-test': buildToolEditorial({
    whatItDoes:
      'The Formzilo Typing Speed Test measures your live Words Per Minute (WPM), Net WPM, accuracy percentage, and error count across 1, 3, 5, or 10-minute timed drills. Practice with 20 original passages or paste your own custom paragraph, toggle backspace on/off, view your local progress chart, and download a PNG/PDF result certificate.',
    howToTitle: 'How to Test & Improve Your Typing Speed',
    steps: [
      'Select duration (1, 3, 5, or 10 minutes), pick an original passage or paste custom text, and choose Backspace On or Off.',
      'Start typing inside the input box—the timer begins on your first keystroke and ads stay paused during active tests.',
      'Review live WPM, Net WPM, and accuracy, then download your PNG/PDF result card.',
    ],
    guidanceTitle: 'Speed & Accuracy Tips',
    guidancePoints: [
      'Prioritize 97%+ accuracy before chasing higher WPM; corrected errors still cost time.',
      'Use the local history chart to track weekly progress.',
    ],
    commonMistakes: [
      'Looking down at the keyboard instead of keeping fingers anchored on the home row (`ASDF` / `JKL;`).',
    ],
    limitationsTitle: 'Scoring Notes',
    limitations: [
      'Standard WPM treats 5 keystrokes as 1 word (`(chars / 5) / minutes`), subtracting unfixed mistakes for Net WPM.',
    ],
    faqs: [
      { question: 'How are Gross WPM and Net WPM calculated?', answer: 'Gross WPM divides total typed characters by 5 and by elapsed minutes; Net WPM deducts error penalties.' },
      { question: 'Can I disable Backspace for strict practice?', answer: 'Yes, toggle Backspace Off before starting.' },
      { question: 'Where is my typing history stored?', answer: 'Only in your browser localStorage.' },
      { question: 'Are ads shown while I am typing?', answer: 'No, ads are disabled while a test timer is actively running.' },
      { question: 'Can I download a result image?', answer: 'Yes, export PNG or PDF locally.' },
    ],
  }),

  'typing-test-for-exams': buildToolEditorial({
    whatItDoes:
      'Typing Test for Govt Exams offers a configurable skill-test simulator where you can set duration, target WPM or Key Depressions Per Hour (KDPH), and error tolerance, plus starter practice presets. Every preset value is clearly marked to verify with your official exam notification.',
    howToTitle: 'How to Practice Exam Typing Skill Tests',
    steps: [
      'Choose a starter practice preset or customize duration, target WPM/KDPH, and Backspace mode.',
      'Verify your real exam’s rules (error formula, backspace allowed/blocked) against your official notification.',
      'Complete the timed passage and check whether your Net WPM and error percentage meet your practice target.',
    ],
    guidanceTitle: 'Exam Skill Test Tips',
    guidancePoints: [
      'Practice 10-minute and 15-minute sessions regularly, not just 1-minute sprints, to build finger stamina.',
    ],
    commonMistakes: [
      'Skipping a word or line in the passage, which shifts all subsequent characters out of alignment.',
    ],
    limitationsTitle: 'Official Notification Reminder',
    limitations: [
      'Exam boards update typing rules, half-mistake formulas, and backspace policies per cycle. Preset values are placeholders—verify with the official notification.',
    ],
    faqs: [
      { question: 'Are these official SSC or PSC exam benchmarks?', answer: 'No—presets are configurable practice placeholders. Always verify exact speed, KDPH, and error tolerance in your official exam notification.' },
      { question: 'Does it calculate Key Depressions Per Hour (KDPH)?', answer: 'Yes, live and final KDPH (`chars * 60 / minutes`) are displayed alongside WPM.' },
      { question: 'Can I paste my own practice passage?', answer: 'Yes.' },
      { question: 'Are ads hidden during the test?', answer: 'Yes.' },
      { question: 'Is my score saved locally?', answer: 'Yes, in browser localStorage.' },
    ],
  }),

  'tamil-typing-test': buildToolEditorial({
    whatItDoes:
      'Tamil Typing Test lets you practice Tamil Unicode typing speed across 10 original Tamil passages with on-screen Tamil99 and Phonetic keyboard layout hints. Word and character accuracy uses `Intl.Segmenter` grapheme clustering so combined Tamil uyirmei letters (`க` + `ா` = `கா`) are counted accurately instead of splitting base and vowel signs.',
    howToTitle: 'How to Practice Tamil Unicode Typing',
    steps: [
      'Choose a Tamil passage and duration (1, 3, 5, or 10 minutes).',
      'Toggle the on-screen Tamil99 or Phonetic hint card if you need key reference.',
      'Type using your OS Tamil keyboard (Tamil99 or Inscript) and review grapheme-accurate WPM and error stats.',
    ],
    guidanceTitle: 'Tamil Typing Tips',
    guidancePoints: [
      'Enable Tamil99 on Windows/macOS/Android for the fastest native Tamil Unicode typing.',
      'Use our Tamil Typing Online pad if you do not have a Tamil OS keyboard installed yet.',
    ],
    commonMistakes: [
      'Mixing legacy Bamini keystrokes into a Unicode typing test—switch your OS input language to Tamil Unicode first.',
    ],
    limitationsTitle: 'Input Method Note',
    limitations: [
      'Exam boards vary between physical Tamil typewriter, Bamini, and Tamil99 Unicode—verify which standard your exam tests in the official notification.',
    ],
    faqs: [
      { question: 'Why does Tamil typing need grapheme-aware counting?', answer: 'A Tamil letter like `கி` consists of two Unicode codepoints (`க` + `ி`). Counting graphemes treats it properly as one visible character.' },
      { question: 'Are the Tamil passages original?', answer: 'Yes, all 10 passages were written originally for Formzilo.' },
      { question: 'Can I download a Tamil typing result PDF/PNG?', answer: 'Yes.' },
      { question: 'Are ads shown during typing?', answer: 'No, ads pause while a test is running.' },
      { question: 'Does it work offline?', answer: 'Yes.' },
    ],
  }),

  'hindi-typing-test': buildToolEditorial({
    whatItDoes:
      'Hindi Typing Test provides 10 original Devanagari Hindi Unicode passages with on-screen Inscript keyboard layout hints, grapheme-aware word/error counting (`Intl.Segmenter` so matras and conjuncts count accurately), timed modes (1–10 min), and local result history.',
    howToTitle: 'How to Practice Hindi Unicode Typing',
    steps: [
      'Select a Hindi passage and test duration.',
      'Enable your system Hindi Inscript (or Mangal) keyboard, using the on-screen Inscript hint card as needed.',
      'Type through the passage and download your result card.',
    ],
    guidanceTitle: 'Hindi Typing Tips',
    guidancePoints: [
      'Practice Inscript matra placements (`ा`, `ि`, `ी`, `ु`, `ू`) cleanly before pushing speed.',
    ],
    commonMistakes: [
      'Using legacy Kruti Dev font expectations on a Unicode Mangal/Inscript test—always verify which font/layout your exam requires.',
    ],
    limitationsTitle: 'Official Layout Reminder',
    limitations: [
      'Some state/central tests use Mangal Inscript while others use Remington Gail or Kruti Dev—verify in your official notification.',
    ],
    faqs: [
      { question: 'Does it handle Hindi matras accurately?', answer: 'Yes, `Intl.Segmenter` groups Devanagari base letters and combining vowel marks cleanly.' },
      { question: 'Are there 10 original Hindi passages?', answer: 'Yes.' },
      { question: 'Can I turn backspace off?', answer: 'Yes.' },
      { question: 'Are ads disabled while typing?', answer: 'Yes.' },
      { question: 'Is history saved locally?', answer: 'Yes.' },
    ],
  }),

  // Tool 6: Tamil Font Converters
  'tamil-font-converter': buildToolEditorial({
    whatItDoes:
      'Tamil Font Converter performs two-way local conversion between universal Tamil Unicode and legacy 8-bit Tamil fonts including Bamini, TAM, TAB, Shree-Tam-0802, and Vanavil Avvaiyar. It reorders prefix vowel signs (`ெ`, `ே`, `ை`) and handles grantha characters (`ஜ`, `ஷ`, `ஸ`, `ஹ`, `க்ஷ`, `ஸ்ரீ`) inside your browser. Note: legacy mapping tables are marked Needs Verification for critical print work.',
    howToTitle: 'How to Convert Legacy Tamil Fonts to Unicode (or Back)',
    steps: [
      'Choose conversion direction (e.g. Bamini to Unicode, Unicode to Bamini, TAM to Unicode).',
      'Paste your source Tamil text (or load a built-in sample word) and inspect the live side-by-side output.',
      'Copy the converted text or download as `.txt` / `.docx`.',
    ],
    guidanceTitle: 'Legacy Tamil Font Tips',
    guidancePoints: [
      'Always keep a copy of your original text and proofread converted output against sample words for critical DTP/legal printing.',
      'To display Bamini/TAM text inside Microsoft Word, the matching `.ttf` font must be installed on your computer.',
    ],
    commonMistakes: [
      'Expecting Bamini text to show Tamil glyphs in Notepad or WhatsApp without converting it to Unicode first.',
    ],
    limitationsTitle: 'Mapping Verification Notice',
    limitations: [
      'Legacy font variants differ slightly between publishers. Mapping tables are marked "needs verification"—double-check rare conjuncts before final printing.',
    ],
    faqs: [
      { question: 'Why does Bamini text look like English letters ("tzf;fk;") when pasted?', answer: 'Legacy 8-bit fonts map Tamil glyphs onto ASCII keys. Converting to Unicode turns them into universal Tamil characters.' },
      { question: 'Does it handle prefix vowels like ெ, ே, ை properly?', answer: 'Yes, the converter reorders visual-left prefix signs between Bamini/TAM and logical-order Unicode.' },
      { question: 'Do I need Bamini font installed to convert to Unicode?', answer: 'No—conversion works purely on character codes in your browser.' },
      { question: 'Are my Tamil documents uploaded?', answer: 'Never.' },
      { question: 'Can I download `.docx`?', answer: 'Yes.' },
    ],
  }),

  'bamini-to-unicode': buildToolEditorial({
    whatItDoes:
      'Bamini to Unicode Converter turns legacy Bamini-encoded Tamil text (like `"tzf;fk;"` or PageMaker/Word 97 drafts) into clean UTF-8 Tamil Unicode (`"வணக்கம்"`) locally in your browser—handling prefix vowel reordering (`ெ`, `ே`, `ை`), compound signs (`ொ`, `ோ`), and grantha characters.',
    howToTitle: 'How to Convert Bamini to Tamil Unicode',
    steps: [
      'Paste your Bamini text into the left box.',
      'Review the converted Tamil Unicode in the right box immediately.',
      'Copy to clipboard or download as `.txt` or `.docx`.',
    ],
    guidanceTitle: 'Bamini Conversion Tips',
    guidancePoints: [
      'Verify rare grantha words and numbers if your source file mixed English words with Bamini.',
    ],
    commonMistakes: [
      'Mixing English headings inside Bamini text without separating them first.',
    ],
    limitationsTitle: 'Verification Status',
    limitations: [
      'Marked "needs verification" in `docs/VERIFY_TOOL_DATA.md`—always proofread critical official circulars.',
    ],
    faqs: [
      { question: 'Will converted Unicode work on WhatsApp and TNPSC portals?', answer: 'Yes, Tamil Unicode renders cleanly on all phones, browsers, and portals.' },
      { question: 'Does it handle க்ஷ and ஸ்ரீ?', answer: 'Yes, grantha mappings are included.' },
      { question: 'Can I convert back from Unicode to Bamini?', answer: 'Yes, click Swap or open Unicode to Bamini.' },
      { question: 'Is text uploaded?', answer: 'No.' },
      { question: 'Can I download `.docx`?', answer: 'Yes.' },
    ],
  }),

  'unicode-to-bamini': buildToolEditorial({
    whatItDoes:
      'Unicode to Bamini Converter converts modern Tamil Unicode text back into Bamini 8-bit encoding for desktop PageMaker, CorelDraw, or legacy Word templates that require Bamini font.',
    howToTitle: 'How to Convert Tamil Unicode to Bamini',
    steps: [
      'Paste Tamil Unicode text on the left.',
      'Copy the Bamini-encoded output on the right.',
      'Paste into your desktop app and apply the Bamini font.',
    ],
    guidanceTitle: 'DTP Workflow Tips',
    guidancePoints: [
      'Remember that the Bamini `.ttf` font must be installed on the target computer to render Tamil shapes.',
    ],
    commonMistakes: [
      'Forgetting to switch the font dropdown to Bamini after pasting in Word or PageMaker.',
    ],
    limitationsTitle: 'Verification Status',
    limitations: [
      'Mapping table marked "needs verification"—verify rare ligatures in your installed Bamini font.',
    ],
    faqs: [
      { question: 'Why does the output look like English symbols in the browser?', answer: 'Bamini uses ASCII byte positions (`f`, `k`, `;`); it renders as Tamil only when styled with the Bamini font in your editor.' },
      { question: 'Does it reorder ெ, ே, ை before consonants?', answer: 'Yes.' },
      { question: 'Is my text uploaded?', answer: 'No.' },
      { question: 'Can I export `.txt`?', answer: 'Yes.' },
      { question: 'Does it work offline?', answer: 'Yes.' },
    ],
  }),

  'tam-to-unicode': buildToolEditorial({
    whatItDoes:
      'TAM / TAB to Unicode Converter translates legacy TAM, TAB, Shree-Tam, and Vanavil Tamil encodings into standard Tamil Unicode (UTF-8) locally inside your browser. Legacy Tamil desktop publishing files created in PageMaker, CorelDRAW, or older government office documents often appear as unreadable English symbols when pasted into modern browsers or WhatsApp. This tool decodes those glyph sequences instantly with zero server uploads.',
    howToTitle: 'How to Convert TAM or TAB to Unicode',
    steps: [
      'Select TAM, TAB, Shree-Tam, or Vanavil from the encoding selector based on your source font.',
      'Paste your legacy Tamil text into the input box or load a `.txt` file.',
      'Inspect the live side-by-side Unicode output and check vowel signs and conjuncts.',
      'Copy the clean Tamil Unicode text or download it as `.txt` or `.docx`.',
    ],
    guidanceTitle: 'Conversion Tips',
    guidancePoints: [
      'Check sample phrases first to confirm which legacy encoding your document uses before converting a whole chapter.',
      'If English words appear scrambled inside Tamil sentences, switch between TAM (monolingual) and TAB (bilingual) modes.',
    ],
    commonMistakes: [
      'Using a TAM converter on Bamini text (or vice versa)—they use completely different glyph tables.',
      'Assuming all legacy Tamil fonts share one table; Vanavil and Shree-Tam differ slightly from pure TAM.',
    ],
    limitationsTitle: 'Verification Status',
    limitations: [
      'Legacy TAM/TAB/Shree-Tam/Vanavil mapping tables are deterministic, but rare conjuncts or custom DTP ligatures should be proofread before official printing.',
    ],
    faqs: [
      { question: 'What is the difference between TAM and TAB?', answer: 'TAM is monolingual (uses lower+upper bytes) while TAB is bilingual (keeps ASCII English intact and puts Tamil in 128–255).' },
      { question: 'Are my files uploaded?', answer: 'No. Every character replacement runs in browser JavaScript.' },
      { question: 'Can I download `.docx`?', answer: 'Yes, export clean UTF-8 Tamil text directly to `.txt` or `.docx`.' },
      { question: 'Does it work offline?', answer: 'Yes, once loaded it works completely offline.' },
      { question: 'Can I swap to Unicode-to-TAM?', answer: 'Yes, use the swap direction toggle to convert back when needed.' },
    ],
  }),

  'tamil-typing-online': buildToolEditorial({
    whatItDoes:
      'Tamil Typing Online gives you a fast browser-based Tamil Unicode typing pad with two modes: Phonetic Transliteration (type English letters like `"vanakkam"` to get `"வணக்கம்"`) and Tamil99 on-screen/keyboard layout mode. Copy your Tamil text anytime or download as `.txt` or `.docx`.',
    howToTitle: 'How to Type in Tamil Online Without Installing Keyboards',
    steps: [
      'Choose Phonetic Transliteration mode or Tamil99 Keyboard mode.',
      'Type in the editor (or tap Tamil99 virtual keys on mobile) to build clean Tamil Unicode.',
      'Copy to clipboard or download as `.txt` or `.docx`.',
    ],
    guidanceTitle: 'Phonetic Typing Tips',
    guidancePoints: [
      'Use `zh` for `ழ` (`thamizh` -> `தமிழ்`), `th` for `த`, `dh` for `த`, `nh` / `n` for `ந/ன`, and `R` for `ற`.',
    ],
    commonMistakes: [
      'Confusing `l` (`ல`) vs `L` (`ள`) vs `zh` (`ழ`) in phonetic words.',
    ],
    limitationsTitle: 'Transliteration Scope',
    limitations: [
      'Rule-based phonetic transliteration handles standard words deterministically; switch to Tamil99 mode for exact keystroke control.',
    ],
    faqs: [
      { question: 'Can I type `"vanakkam"` and get `"வணக்கம்"`?', answer: 'Yes, phonetic mode converts romanized Tamil syllables into Tamil Unicode.' },
      { question: 'Does it include a Tamil99 mode?', answer: 'Yes, toggle between Phonetic and Tamil99.' },
      { question: 'Can I download my Tamil text as Word (.docx)?', answer: 'Yes.' },
      { question: 'Does it work offline?', answer: 'Yes.' },
      { question: 'Is my writing saved on a server?', answer: 'Never.' },
    ],
  }),

  // Tool 7: Text Utility Routes
  'character-counter': buildToolEditorial({
    whatItDoes:
      'Character Counter measures exact characters with spaces, characters without spaces, grapheme-aware Tamil/Hindi characters (`Intl.Segmenter`), words, sentences, paragraphs, reading time, and top keyword density inside your browser. Whether you are filling out strict UPSC DAF bio boxes, university SOP prompts, or social captions, every metric updates instantaneously on your device without sending any draft text to external servers.',
    howToTitle: 'How to Count Characters & Graphemes',
    steps: [
      'Paste or type your draft text directly into the main editor box.',
      'Check live Characters (with spaces), No-Spaces, Words, Sentences, and Keyword Density panels.',
      'Set an optional character or word cap to see remaining allowance and overflow warnings.',
      'Clean extra spaces if needed, then copy or download your final text.',
    ],
    guidanceTitle: 'Counting Tips',
    guidancePoints: [
      'Use grapheme-aware character counting when checking Tamil or Hindi form field limits, because combined vowel marks look like one visual letter.',
      'Check keyword density to spot accidentally repeated filler words in statements of purpose or essays.',
    ],
    commonMistakes: [
      'Leaving trailing spaces or extra blank lines at the end of pasted portal answers that push you 2 characters over the cap.',
      'Confusing word count limits with character limits on scholarship and exam application portals.',
    ],
    limitationsTitle: 'Counting Notes',
    limitations: [
      'Some older portal backends count UTF-16 code units or CRLF line breaks (`\\r\\n` as 2 chars) while modern browsers count graphemes; leave a 5-character safety margin on strict forms.',
    ],
    faqs: [
      { question: 'Does it count spaces?', answer: 'Yes, it shows both Characters (with spaces) and Characters (no spaces) live.' },
      { question: 'Does it handle Tamil and Hindi properly?', answer: 'Yes, `Intl.Segmenter` counts visible user-perceived characters accurately.' },
      { question: 'Does it show keyword density?', answer: 'Yes, top repeated words and their percentages are listed automatically.' },
      { question: 'Is my text uploaded?', answer: 'No, everything is computed locally in browser memory.' },
      { question: 'Can I download `.txt`?', answer: 'Yes, export your edited draft as `.txt` in one click.' },
    ],
  }),

  'text-cleaner': buildToolEditorial({
    whatItDoes:
      'Text Cleaner removes extra spaces, blank lines, and duplicate lines, sorts lines A–Z/Z–A, fixes broken PDF line wraps, converts case, and extracts email addresses or phone numbers—all locally in your browser.',
    howToTitle: 'How to Clean Messy Text in One Click',
    steps: [
      'Paste messy text from emails, PDFs, or web pages.',
      'Click any cleanup action: Clean Spaces, Remove Duplicate Lines, Sort Lines, or Extract Emails/Numbers.',
      'Copy or download the cleaned `.txt`.',
    ],
    guidanceTitle: 'Cleanup Tips',
    guidancePoints: [
      'Run Remove Duplicate Lines + Sort A–Z to tidy up lists of names, roll numbers, or references.',
    ],
    commonMistakes: [
      'Running Fix PDF Line Breaks on a vertical list of names—use Remove Blank Lines instead when each line should stay separate.',
    ],
    limitationsTitle: 'Extraction Limits',
    limitations: [
      'Email and number extraction uses standard pattern matching and may skip obfuscated formats like `name [at] domain`.',
    ],
    faqs: [
      { question: 'Can it extract all emails from a messy document?', answer: 'Yes, click Extract Emails to list unique matches.' },
      { question: 'Can it remove duplicate lines?', answer: 'Yes, one click removes repeated lines while preserving order.' },
      { question: 'Does it sort lines alphabetically?', answer: 'Yes.' },
      { question: 'Is my text private?', answer: '100% browser-local.' },
      { question: 'Does it work offline?', answer: 'Yes.' },
    ],
  }),

  'case-converter': buildToolEditorial({
    whatItDoes:
      'Case Converter transforms pasted text between `UPPERCASE`, `lowercase`, `Title Case`, and `Sentence case` instantaneously in your browser—useful for exam application names, resume headings, essay titles, certificate names, and fixing accidental Caps Lock typing mistakes. All transformations run locally on your device so personal names, addresses, and application drafts never leave your browser.',
    howToTitle: 'How to Convert Text Case',
    steps: [
      'Paste or type your source text into the editor box.',
      'Click `UPPERCASE`, `lowercase`, `Title Case`, or `Sentence case` depending on your portal or document requirement.',
      'Review acronyms or proper nouns to make sure abbreviations like `TNPSC` or `B.Tech` match your preferred style.',
      'Copy the converted text or download it as a `.txt` file.',
    ],
    guidanceTitle: 'Case Tips',
    guidancePoints: [
      'Many Indian exam portals require candidate names on photo strips or OTR forms in `UPPERCASE`—convert cleanly in one click.',
      'Use `Title Case` for resume section headers and `Sentence case` to fix paragraphs typed with Caps Lock on.',
    ],
    commonMistakes: [
      'Applying `Sentence case` to acronyms like `TNPSC`, `UPSC`, or `CBSE` without capitalizing them back afterward.',
      'Leaving extra leading or trailing spaces around converted names before pasting into strict form fields.',
    ],
    limitationsTitle: 'Language Note',
    limitations: [
      'Case conversion applies to Latin and other cased alphabets; Tamil, Hindi, and other Indic scripts do not have upper/lower case and remain unchanged.',
    ],
    faqs: [
      { question: 'Does Sentence case capitalize after periods?', answer: 'Yes, it capitalizes the first letter of each sentence automatically.' },
      { question: 'Does it preserve line breaks?', answer: 'Yes, multi-line lists and paragraphs keep their original line structure.' },
      { question: 'Can I also trim extra spaces?', answer: 'Yes, use the extra-space cleanup option alongside case conversion.' },
      { question: 'Is text uploaded?', answer: 'No, everything runs locally in your browser.' },
      { question: 'Does it work offline?', answer: 'Yes, works offline anytime.' },
    ],
  }),

  'remove-line-breaks': buildToolEditorial({
    whatItDoes:
      'Remove Line Breaks unwraps awkward mid-sentence line breaks copied from PDFs and emails while intelligently keeping true paragraph breaks (`\\n\\n`) intact—saving minutes of manual Backspace editing.',
    howToTitle: 'How to Remove Unwanted Line Breaks',
    steps: [
      'Paste text copied from a PDF.',
      'Click Fix PDF Line Breaks (keeps paragraph breaks) or Join All Lines.',
      'Copy your clean paragraphs into Word or Docs.',
    ],
    guidanceTitle: 'PDF Copy-Paste Tips',
    guidancePoints: [
      'Enable Clean Extra Spaces right after unwrapping line breaks to fix double spaces.',
    ],
    commonMistakes: [
      'Using Join All Lines on bulleted lists—prefer Fix PDF Line Breaks when paragraphs are separated by blank lines.',
    ],
    limitationsTitle: 'Text Note',
    limitations: [
      'PDFs without blank lines between paragraphs may merge into one block and need manual Enter breaks.',
    ],
    faqs: [
      { question: 'Does Fix PDF Line Breaks keep paragraphs separate?', answer: 'Yes, double newlines (`\\n\\n`) stay intact as paragraph separators.' },
      { question: 'Can I copy in one click?', answer: 'Yes.' },
      { question: 'Is my text stored anywhere?', answer: 'No.' },
      { question: 'Does it work on mobile?', answer: 'Yes.' },
      { question: 'Does it work offline?', answer: 'Yes.' },
    ],
  }),

  // Tool 8: Everyday Student Calculators
  'percentage-calculator': buildToolEditorial({
    whatItDoes:
      'The Student Percentage Calculator handles all four everyday percentage calculations with the exact formula and a worked step-by-step example: X% of Y, Marks Obtained / Total Marks %, Percentage Increase/Decrease, and Percentage Change between two values. Whether you are checking college admission cut-offs, scholarship eligibility, or exam score improvements, every calculation runs instantaneously in your browser.',
    howToTitle: 'How to Calculate Percentages & Marks',
    steps: [
      'Pick one of the 4 percentage modes at the top of the calculator.',
      'Enter your numbers, marks obtained, and maximum marks carefully.',
      'Read the live result, formula breakdown, and worked example below.',
      'Copy the summary or export/share your calculation when needed.',
    ],
    guidanceTitle: 'Percentage Tips',
    guidancePoints: [
      'For exam eligibility cut-offs (e.g. 60.00% vs 59.99%), always check whether your university or recruitment board rounds percentages or truncates decimals.',
      'Double-check whether your board requires best-of-five subjects or all subjects included in the aggregate.',
    ],
    commonMistakes: [
      'Averaging subject percentages directly when subjects have different maximum marks (e.g. 100 vs 50)—always divide total marks obtained by total maximum marks instead.',
      'Confusing percentage change (`(New - Old) / Old`) with percentage point difference.',
    ],
    limitationsTitle: 'Rounding Note',
    limitations: [
      'Displays exact 2-decimal precision; check your exam board’s official rounding rule before entering values on admission forms.',
    ],
    faqs: [
      { question: 'How do I convert marks to percentage?', answer: 'Divide Marks Obtained by Total Maximum Marks and multiply by 100.' },
      { question: 'What is percentage change?', answer: '`((New - Old) / |Old|) * 100`, showing relative growth or drop.' },
      { question: 'Can I calculate a 15% discount or increase?', answer: 'Yes, use the Increase/Decrease mode to see both delta and final value.' },
      { question: 'Are inputs uploaded?', answer: 'No, all math runs locally in browser JavaScript.' },
      { question: 'Does it work offline?', answer: 'Yes, works offline anytime.' },
    ],
  }),

  'average-marks-calculator': buildToolEditorial({
    whatItDoes:
      'Average Marks Calculator lets you add any number of subjects with obtained marks and maximum marks to calculate total marks, overall aggregate percentage, mean score per subject, highest mark, and lowest mark—plus a visual bar breakdown of your strongest and weakest papers. Ideal for Class 10/12 board totals, semester subject reviews, and entrance test score tracking.',
    howToTitle: 'How to Calculate Average & Aggregate Marks',
    steps: [
      'Add or edit your subject rows with subject name, obtained marks, and maximum marks.',
      'Review live Total Marks, Overall Percentage, Average Score, Highest, and Lowest cards.',
      'Inspect the per-subject bar chart to spot papers that need extra revision.',
      'Export a clean PDF summary or shareable local snapshot.',
    ],
    guidanceTitle: 'Marks Calculation Tips',
    guidancePoints: [
      'Keep best-of-5 vs all-subject rules in mind when checking university admission cut-offs and merit lists.',
      'Separate theory and practical components if your board scores them out of different maximums (e.g. 70 + 30).',
    ],
    commonMistakes: [
      'Entering percentage instead of raw marks alongside a 100-mark scale for a 50-mark or 70-mark paper.',
      'Forgetting optional or sixth subjects that are excluded by your target college.',
    ],
    limitationsTitle: 'Scale Note',
    limitations: [
      'Calculates unweighted arithmetic totals and percentages; for credit-weighted college scores, use our Semester GPA Calculator.',
    ],
    faqs: [
      { question: 'Can subjects have different max marks like 100 and 50?', answer: 'Yes, overall percentage sums all obtained marks divided by all maximum marks.' },
      { question: 'Can I add more than 6 subjects?', answer: 'Yes, add or remove as many subject rows as needed.' },
      { question: 'Does it save locally?', answer: 'Yes, your subject entries stay saved in browser localStorage.' },
      { question: 'Is data uploaded?', answer: 'No, nothing leaves your device.' },
      { question: 'Does it work offline?', answer: 'Yes, works offline anytime.' },
    ],
  }),

  'attendance-calculator': buildToolEditorial({
    whatItDoes:
      'College Attendance Calculator computes your current attendance percentage and tells you immediately either how many consecutive classes you must attend to reach your target (e.g. 75%) or how many upcoming classes you can safely miss without dropping below the target.',
    howToTitle: 'How to Check Your 75% Attendance Buffer',
    steps: [
      'Enter Classes Attended so far and Total Classes Conducted.',
      'Set your required Target Percentage (75% default, or 80%/85%).',
      'See whether you have a safe miss buffer or how many next classes you must attend.',
    ],
    guidanceTitle: 'Attendance Planning Tips',
    guidancePoints: [
      'Keep a 2–3% safety buffer above 75% in case of unexpected illness or medical leave.',
    ],
    commonMistakes: [
      'Assuming missing 1 class only drops attendance by 1%—early in the semester, each missed class swings your percentage sharply.',
    ],
    limitationsTitle: 'Institutional Policy Note',
    limitations: [
      'Colleges vary on how OD (On-Duty), medical condonation, and lab hours are weighted—verify with your department handbook.',
    ],
    faqs: [
      { question: 'What formula finds classes needed to reach 75%?', answer: '`ceil((target * total - attended) / (1 - target))` where target is `0.75`.' },
      { question: 'What formula finds classes I can safely skip?', answer: '`floor((attended - target * total) / target)`.' },
      { question: 'Can I change 75% to 80%?', answer: 'Yes.' },
      { question: 'Does it store my attendance on a server?', answer: 'No.' },
      { question: 'Does it work offline?', answer: 'Yes.' },
    ],
  }),

  'gpa-calculator': buildToolEditorial({
    whatItDoes:
      'Semester GPA Calculator computes your credit-weighted Grade Point Average on a 10-point (Indian universities like Anna University, VTU, NITs, CBSE/UGC CBCS) or 4-point scale. Add courses with credits and grade points, view the exact formula `sum(credit * grade) / sum(credit)`, and export a clean summary without sending any academic records to a server.',
    howToTitle: 'How to Calculate Semester GPA',
    steps: [
      'Choose 10-point (Indian CBCS) or 4-point grading scale.',
      'Enter each course name, credit weight, and earned grade point.',
      'Add or remove courses until your full semester credit load matches your grade sheet.',
      'View your weighted GPA, total credits, and per-course contribution breakdown.',
    ],
    guidanceTitle: 'GPA Tips',
    guidancePoints: [
      'High-credit theory and project courses (4 credits) influence GPA twice as much as 2-credit labs—prioritize them when projecting target grades.',
      'Keep a copy of your semester credits and grade points so you can track cumulative CGPA across semesters.',
    ],
    commonMistakes: [
      'Taking a simple arithmetic average of grade points while ignoring course credit weights.',
      'Mixing 10-point and 4-point grade values in the same semester calculation.',
    ],
    limitationsTitle: 'University Scale Note',
    limitations: [
      'Verify your university’s exact letter-grade-to-point mapping (e.g. O=10, A+=9 or S=10, A=9) in your official academic regulations.',
    ],
    faqs: [
      { question: 'How is GPA different from CGPA?', answer: 'GPA covers one semester; CGPA averages across multiple semesters weighted by total credits.' },
      { question: 'Can I convert CGPA to Percentage?', answer: 'Yes, use our CGPA to Percentage Converter with standard Indian university formulas.' },
      { question: 'Does it support 4.0 US scale?', answer: 'Yes, switch to the 4-point scale anytime.' },
      { question: 'Is my transcript data uploaded?', answer: 'No, calculations run locally in browser memory.' },
      { question: 'Does it work offline?', answer: 'Yes, works offline anytime.' },
    ],
  }),

  'date-difference-calculator': buildToolEditorial({
    whatItDoes:
      'Date Difference Calculator finds the exact calendar years, months, and remaining days—plus total days and total weeks—between any two dates locally in your browser. It is helpful for checking experience certificate durations, notice-period lengths, scholarship timelines, project schedules, and exam preparation windows without manual calendar counting mistakes.',
    howToTitle: 'How to Calculate Days Between Two Dates',
    steps: [
      'Pick Start Date and End Date using the calendar inputs.',
      'Optionally enable "Include end day (+1 day)" when counting inclusive work or study days.',
      'Read exact Years, Months, and Days alongside total calendar days and weeks.',
    ],
    guidanceTitle: 'Date Calculation Tips',
    guidancePoints: [
      'Need to check exam age eligibility against a specific recruitment cut-off date? Use our Exam Age Eligibility Calculator.',
      'Enable the inclusive (+1 day) toggle when calculating total leave days or certificate employment duration.',
    ],
    commonMistakes: [
      'Forgetting leap years (366 days) or varying 30/31/28-day months when estimating multi-year spans manually.',
      'Confusing exclusive date difference (nights) with inclusive duration (calendar days worked).',
    ],
    limitationsTitle: 'Calendar Note',
    limitations: [
      'Uses standard Gregorian calendar month lengths and accounts for leap years automatically.',
    ],
    faqs: [
      { question: 'Does it handle leap years accurately?', answer: 'Yes, February 29 in leap years is counted accurately.' },
      { question: 'Can I check total weeks between dates?', answer: 'Yes, both total days and weeks + remainder days are shown.' },
      { question: 'Is it private?', answer: 'Yes, all date math runs locally in your browser.' },
      { question: 'Does it work offline?', answer: 'Yes, works offline anytime.' },
      { question: 'Can I calculate exam age cut-offs?', answer: 'Yes, or use our dedicated Age Eligibility Calculator.' },
    ],
  }),

  'countdown-to-exam': buildToolEditorial({
    whatItDoes:
      'Countdown to Exam lets you save one or more upcoming exam dates locally in your browser and see exact days, weeks, and study-days remaining—paired with direct links to our Study Timetable Maker and Exam Checklists. Whether you are preparing for TNPSC, UPSC, SSC, IBPS, GATE, or university semester finals, keeping a clean countdown helps you pace syllabus completion and final revision.',
    howToTitle: 'How to Track Exam Countdowns Locally',
    steps: [
      'Enter an exam title (e.g. TNPSC Group 2, GATE CS, NEET UG) and select the official exam date.',
      'Click Add Countdown—it saves automatically in your browser localStorage with zero account sign-in.',
      'Check remaining days and weeks, then jump straight to Study Timetable Maker to plan your schedule.',
    ],
    guidanceTitle: 'Countdown Tips',
    guidancePoints: [
      'Set a second countdown 7 to 10 days before the exam for your final mock-test, admit-card print, and document check.',
      'Pair your countdown with Exam Document Checklist so photo, signature, and ID proofs are ready early.',
    ],
    commonMistakes: [
      'Waiting until under 15 days remain to organize certificates, caste/income proofs, and hall-ticket requirements.',
      'Not accounting for travel days or rest days when dividing remaining days by syllabus chapters.',
    ],
    limitationsTitle: 'Local Storage Note',
    limitations: [
      'Countdowns are stored in your device’s browser localStorage and use your device’s local clock and calendar date.',
    ],
    faqs: [
      { question: 'Can I track multiple exams at once?', answer: 'Yes, add as many upcoming exam dates as you need.' },
      { question: 'Are my exam dates sent to a server?', answer: 'No, everything is stored locally on your device only.' },
      { question: 'Can I delete a past exam countdown?', answer: 'Yes, click Remove anytime to clear completed exams.' },
      { question: 'Does it work offline?', answer: 'Yes, works offline anytime once loaded.' },
      { question: 'Can I build a schedule for that exam date?', answer: 'Yes, open Study Timetable Maker directly from the result card.' },
    ],
  }),

  // Tool 9: Study Timetable Maker
  'study-timetable-maker': buildToolEditorial({
    whatItDoes:
      'Study Timetable Maker generates a deterministic, balanced day-by-day and weekly study schedule up to your exam date without any server or AI calls. Enter your exam date, subjects with priority/difficulty, daily available hours, rest days, and final revision days—then check off tasks locally, print/export PDF, or download an `.ics` calendar file.',
    howToTitle: 'How to Build a Realistic Exam Study Timetable',
    steps: [
      'Set your start date, exam date, daily study hours, rest day(s), and dedicated final revision days.',
      'Add your subjects with Priority (High/Medium/Low) and Difficulty.',
      'Click Generate Timetable, track daily completion checkboxes locally, and export PDF or `.ics` calendar.',
    ],
    guidanceTitle: 'Study Planning Tips',
    guidancePoints: [
      'Schedule at least 1 rest/buffer day per week so missed hours do not derail your entire plan.',
      'Reserve the final 15–25% of days before the exam strictly for full revision and mock papers.',
    ],
    commonMistakes: [
      'Planning 14 hours/day with zero rest days—sustainable 4–6 focused hours consistently beats burnout.',
    ],
    limitationsTitle: 'Planner Scope',
    limitations: [
      'Uses a deterministic weighted round-robin algorithm in your browser; adjust subject weights anytime as your confidence changes.',
    ],
    faqs: [
      { question: 'Can I import the timetable into Google Calendar or Apple Calendar?', answer: 'Yes! Click Download .ICS Calendar and open the file in Google/Apple/Outlook Calendar.' },
      { question: 'Are my completed checkboxes saved?', answer: 'Yes, saved locally in browser localStorage.' },
      { question: 'Can I export a printable PDF?', answer: 'Yes, click Download PDF Plan.' },
      { question: 'Does it use AI or send my syllabus to a server?', answer: 'No. Pure deterministic scheduling inside your browser.' },
      { question: 'Does it show days left to the exam?', answer: 'Yes, a live countdown header is included.' },
    ],
  }),

  'exam-study-planner': buildToolEditorial({
    whatItDoes:
      'Exam Study Planner builds a structured, revision-first preparation plan up to your exam date. Balance high-priority subjects, built-in spaced revision cycles, rest days, local progress tracking, PDF printing, and `.ics` calendar export completely offline.',
    howToTitle: 'How to Plan Revision Cycles Before Exams',
    steps: [
      'Enter your target exam date and daily available study hours.',
      'List subjects with priority and difficulty weights.',
      'Generate your day-by-day plan with revision cycles and export `.ics` or PDF.',
    ],
    guidanceTitle: 'Revision Strategy Tips',
    guidancePoints: [
      'Alternate heavy problem-solving subjects with reading/theory subjects across each day.',
    ],
    commonMistakes: [
      'Leaving revision until the final 2 days instead of reserving dedicated revision days.',
    ],
    limitationsTitle: 'Planner Note',
    limitations: [
      'Progress saves locally in your browser; export PDF or `.ics` to back up your schedule.',
    ],
    faqs: [
      { question: 'How are revision days scheduled?', answer: 'The final N days you specify before the exam rotate exclusively through Revision & Mock Practice across all subjects.' },
      { question: 'Can I mark Sunday as a rest day?', answer: 'Yes, toggle any weekday as a rest/catch-up day.' },
      { question: 'Does `.ics` work on Android Google Calendar?', answer: 'Yes, tap the downloaded `.ics` file to import events.' },
      { question: 'Is any data uploaded?', answer: 'No.' },
      { question: 'Does it work offline?', answer: 'Yes.' },
    ],
  }),
};
