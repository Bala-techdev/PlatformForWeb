function buildEditorial({
  whatItDoes,
  steps,
  tips,
  limitations,
  faqs,
}) {
  return {
    whatItDoes,
    howToTitle: 'Step-by-Step Guide',
    steps,
    guidanceTitle: 'Practical Tips for Best Results',
    guidancePoints: tips,
    commonMistakes: [
      'Uploading blurry or low-light smartphone captures when brighter daylight improves accuracy dramatically.',
      'Forgetting to double-check final dimensions, KB limits, or official instructions before portal submission.',
    ],
    limitationsTitle: 'Honest Limitations & Privacy Note',
    limitations: [
      ...limitations,
      '100% Browser-Local Privacy: Your photos, PDFs, signatures, and OCR documents never leave your device or touch any external server.',
    ],
    faqs,
  };
}

export const PHASE3_TOOL_CONTENT = {
  'photo-checker': buildEditorial({
    whatItDoes:
      'Smart Exam Photo Checker inspects your passport photograph directly inside your browser against your selected Indian exam preset (such as TNPSC, UPSC, SSC, IBPS, SBI, NEET UG, or GATE). It checks JPG format, KB byte range, exact pixel dimensions, sharpness via Laplacian variance blur detection, brightness and contrast balance, border background lightness and shadow uniformity, and centered face framing. You receive a plain-language pass/fail checklist and a direct Fix & Resize link without uploading personal photos anywhere.',
    steps: [
      'Select your target examination or ID portal from the preset dropdown.',
      'Upload the photograph you plan to submit on the application portal.',
      'Review each pass/fail check (format, KB range, pixels, blur score, lighting, background, and face centering).',
      'Click Fix & Resize to open the matching Formzilo kit and adjust any failing metric locally.',
    ],
    tips: [
      'Stand facing a bright window or soft indoor light so both ears and eyes are evenly lit without harsh wall shadows.',
      'Use a plain white or very light neutral wall at least 1–2 feet behind you to keep background variation low.',
      'Keep your phone camera steady at eye level rather than cropping a distant group photo.',
    ],
    limitations: [
      'This tool is an automated quality guide only—not an official government portal validator. Always inspect the image visually and confirm active rules in the official notification PDF.',
    ],
    faqs: [
      { question: 'Does Smart Photo Checker guarantee my photo will be accepted?', answer: 'No. It provides an automated technical guide for blur, lighting, background, pixels, and KB size. Final acceptance depends on your exam portal rules and visual review.' },
      { question: 'How does blur detection work?', answer: 'It computes Laplacian edge variance across the image pixels locally in JavaScript to flag soft or out-of-focus captures.' },
      { question: 'Does it work offline?', answer: 'Yes. All pixel checks run on-device using HTML5 Canvas and optional browser FaceDetector API with an offline framing heuristic.' },
      { question: 'Are my photos uploaded to a server?', answer: 'Never. Everything stays inside your browser RAM.' },
      { question: 'What if my photo fails the KB or pixel check?', answer: 'Click Fix & Resize to open the matching exam preset and compress or crop it cleanly.' },
    ],
  }),

  'exam-photo-checker': buildEditorial({
    whatItDoes:
      'Check If Your Exam Photo Will Be Accepted gives Indian competitive exam applicants a fast pre-submission diagnostic before risking application rejection. Portals like SSC, UPSC, TNPSC, and NTA reject photographs for excessive shadows, dark indoor lighting, motion blur, wrong JPG dimensions, or oversized KB files. This browser-local validator evaluates those exact technical factors in seconds, displays clear pass/fail cards with plain-language fixes, and links you straight to the matching resizer without uploading your photo.',
    steps: [
      'Pick your target recruitment or entrance exam from the list.',
      'Select your candidate photograph from mobile gallery or desktop.',
      'Inspect the sharpness, brightness, background uniformity, and size results.',
      'Follow any suggested fix or jump directly to the exam photo resizer.',
    ],
    tips: [
      'Avoid beauty-mode camera filters or heavy skin smoothing, which reduce Laplacian sharpness and look unnatural.',
      'Take the photo within the last 3 months if your exam notice requires a recent photograph or date stamp.',
    ],
    limitations: [
      'Subjective portal checks (such as whether spectacles reflect glare or whether a cap/mask is worn) still require your own visual inspection.',
    ],
    faqs: [
      { question: 'Why do exam portals reject photos that look fine on my phone?', answer: 'Phone galleries hide exact pixel dimensions, DPI, and KB size, and smooth out slight motion blur on small screens.' },
      { question: 'Can I check both TNPSC and UPSC photos here?', answer: 'Yes, switch between any of the 27 exam and ID presets anytime.' },
      { question: 'Is face detection sent to any cloud API?', answer: 'No. It uses only local Canvas analysis and on-device browser APIs.' },
      { question: 'Does it check background color?', answer: 'Yes, it samples border pixels to check for light backgrounds and uneven shadows.' },
      { question: 'Can I resize immediately after checking?', answer: 'Yes, use the Fix & Resize button right under your preview.' },
    ],
  }),

  'sign-pdf': buildEditorial({
    whatItDoes:
      'Sign PDF Online lets you draw a handwritten signature with touch or mouse, type a clean signature, or upload an existing scanned signature image and place it onto any page of a PDF document locally in your browser. You can resize, rotate, add an optional date stamp beneath the signature, apply it to a single page or all pages, and download a standard signed PDF without ever uploading confidential contracts, declarations, admission undertakings, or government application forms.',
    steps: [
      'Upload your PDF document from your phone or computer.',
      'Create your signature by drawing on the pad, typing your name, or uploading a transparent/white signature image.',
      'Click anywhere on the PDF page preview to position the signature, and adjust size, rotation, and optional date stamp.',
      'Choose Current Page or All Pages and click Download Signed PDF.',
    ],
    tips: [
      'Use Signature Background Cleaner first if your uploaded signature photo has a grey paper background.',
      'Your drawn signature can be saved locally in browser storage for quick reuse on future forms.',
      'On mobile phones, rotate your screen to landscape for more room to draw and position a signature.',
    ],
    limitations: [
      'This adds a visual handwritten/image signature to PDF pages (ideal for self-attestation and declarations). It is not a hardware USB/Aadhaar eSign cryptographic certificate.',
      'Password-protected PDFs must be unlocked before adding a signature.',
    ],
    faqs: [
      { question: 'Is this a legal cryptographic DSC token?', answer: 'No, it places a visual handwritten/image signature onto PDF pages for self-attested forms, undertakings, and declarations.' },
      { question: 'Are my PDFs and signatures uploaded?', answer: 'Never. Pages render via pdf.js and save via pdf-lib entirely inside your browser.' },
      { question: 'Can I sign multiple pages at once?', answer: 'Yes, select All Pages in the placement panel.' },
      { question: 'Can I add today’s date below my signature?', answer: 'Yes, enable the Stamp Date Below Signature checkbox.' },
      { question: 'Can I clear my saved signature?', answer: 'Yes, click Clear Saved Local Signature anytime.' },
      { question: 'Can I sign only a specific page?', answer: 'Yes, navigate to the page and choose Current Page before downloading the signed PDF.' },
      { question: 'Does it work on Android and iPhone?', answer: 'Yes, the signature pad supports touch input on mobile devices.' },
      { question: 'Can I rotate a tilted signature?', answer: 'Yes, adjust the rotation control before downloading.' },
      { question: 'Does the tool add a watermark?', answer: 'No, it embeds your signature and optional date stamp without adding a Formzilo watermark.' },
    ],
  }),

  'document-scanner': buildEditorial({
    whatItDoes:
      'Browser Document Scanner turns your phone camera or photo gallery into a fast, watermark-free multi-page PDF scanner. Capture paper certificates, Aadhaar copies, handwritten notes, or marksheets, trim unwanted desk edges, apply document enhancement filters (Enhance Document, Grayscale, Black & White, or Shadow Removal), reorder pages, and export a compact PDF at your chosen JPEG compression level—all offline inside your browser with zero account sign-in.',
    steps: [
      'Tap Scan with Camera on mobile or Add Pages (Upload) to pick existing document photos.',
      'Choose a scan filter such as Enhance Document or Shadow Removal to brighten paper and sharpen ink.',
      'Adjust the Edge Trim Margin slider if needed and reorder or delete pages.',
      'Set your PDF compression quality and click Export PDF.',
    ],
    tips: [
      'Place dark-bordered documents on a contrasting desk surface and shoot straight from above for minimal distortion.',
      'Use Shadow Removal when indoor ceiling lights cast a phone shadow across the page.',
      'Avoid using flash over laminated marksheets or ID cards to prevent glare.',
      'Keep JPEG quality around 75–85% for a balance between readable text and a smaller PDF.',
    ],
    limitations: [
      'Extremely large batches (25+ high-megapixel photos) can use significant mobile RAM; scan 5–10 pages per PDF and merge if needed.',
      'Margin trimming crops uniformly around page edges; straighten or crop heavily angled photos before scanning.',
    ],
    faqs: [
      { question: 'Does it add a scanner watermark?', answer: 'No, exported PDFs are 100% watermark-free.' },
      { question: 'Which filter is best for black-and-white forms?', answer: 'Try Enhance Document for crisp greyscale text or Black & White for high-contrast printed forms.' },
      { question: 'Can I reorder pages before exporting?', answer: 'Yes, use the Up and Down buttons on each page card.' },
      { question: 'Are my scanned certificates uploaded?', answer: 'No, everything runs locally in your browser.' },
      { question: 'Can I compress the scanned PDF further?', answer: 'Lower the PDF Compression Quality slider or use our PDF Compressor.' },
      { question: 'Can I scan multiple pages into one PDF?', answer: 'Yes, add multiple pages and export them together as one PDF, subject to your device memory.' },
      { question: 'Can I remove shadows from phone photos?', answer: 'Yes, Shadow Removal reduces midtone paper shadows while keeping printed text and ink visible.' },
      { question: 'Can I extract text from the scanned PDF?', answer: 'Yes, open the Image & Scanned PDF to Text (OCR) tool after exporting.' },
      { question: 'Does scanning work offline?', answer: 'After the scanner and its required resources are loaded, page processing and PDF creation happen locally in your browser.' },
      { question: 'Are scanned files stored by Formzilo?', answer: 'No, files are processed in your browser and are not uploaded to Formzilo.' },
    ],
  }),

  'image-to-text': buildEditorial({
    whatItDoes:
      'Image & Scanned PDF to Text OCR extracts editable Unicode text from photographs, screenshots, book pages, and scanned PDF documents directly inside your browser using Tesseract.js. It supports English, Tamil, Hindi, and bilingual combinations, caches downloaded language packs locally in browser storage for offline reuse, lets you edit the recognized text, and exports to .txt or .docx without sending sensitive pages to cloud OCR APIs.',
    steps: [
      'Select the document language (English, Tamil, Hindi, or bilingual).',
      'Upload an image (JPG/PNG/WebP) or a scanned PDF (up to 10 pages per run).',
      'Wait for the local OCR progress bar to complete.',
      'Proofread and edit the extracted text, then copy or download as .txt or .docx.',
    ],
    tips: [
      'Crop out noisy borders or multi-column sidebars before running OCR for much cleaner reading order.',
      'First-time language selection downloads the traineddata pack once and caches it in IndexedDB for offline use.',
    ],
    limitations: [
      'OCR accuracy drops on cursive handwriting, very low-resolution WhatsApp forwards, or complex multi-column tables. Always proofread the output.',
    ],
    faqs: [
      { question: 'Can it extract text from a scanned PDF?', answer: 'Yes, it renders PDF pages locally and runs OCR across up to 10 pages per batch.' },
      { question: 'Does it support Tamil and Hindi?', answer: 'Yes, switch to Tamil, Hindi, English+Tamil, or English+Hindi anytime.' },
      { question: 'Why does the first run take a few seconds longer?', answer: 'The browser downloads the selected OCR language pack once and caches it locally for future offline runs.' },
      { question: 'Are my documents uploaded for OCR?', answer: 'No, Tesseract.js runs locally inside WebAssembly in your browser.' },
      { question: 'Can I export directly to Word (.docx)?', answer: 'Yes, click Download .docx.' },
    ],
  }),

  'tamil-ocr': buildEditorial({
    whatItDoes:
      'Tamil Image & PDF to Unicode Text OCR converts scanned Tamil books, government gazettes, circulars, and study notes into editable Tamil Unicode (UTF-8) text locally in your browser. Pre-configured with the Tamil (`tam`) Tesseract language pack, it lets you inspect and fix recognized Tamil characters before exporting as `.txt` or `.docx`. You can also switch to English + Tamil mode for bilingual TNPSC or university circulars.',
    steps: [
      'Keep the OCR language set to Tamil (`tam`) or switch to English + Tamil for bilingual circulars.',
      'Upload a clear Tamil image or scanned Tamil PDF.',
      'Review the extracted Tamil Unicode text in the editor box.',
      'Copy to clipboard or download as `.txt` or `.docx`.',
    ],
    tips: [
      'High-contrast printed Tamil text at 200+ DPI yields dramatically higher accuracy than dim mobile photos.',
      'Use English + Tamil mode when extracting TNPSC circulars that mix English headings and Tamil paragraphs.',
    ],
    limitations: [
      'Old distorted newsprint, ornate display fonts, and handwritten Tamil notes may contain misrecognized vowel signs (`கொம்பு`, `சுழி`). Always proofread.',
    ],
    faqs: [
      { question: 'Does Tamil OCR output standard Tamil Unicode?', answer: 'Yes, standard UTF-8 Tamil Unicode compatible with Word, WhatsApp, and Google Docs.' },
      { question: 'Can I handle bilingual English and Tamil pages?', answer: 'Yes, pick English + Tamil in the language selector.' },
      { question: 'Does it work offline after first load?', answer: 'Yes, the Tamil traineddata file is cached locally in IndexedDB.' },
      { question: 'Can I convert legacy Bamini text instead?', answer: 'Yes, use our Bamini to Unicode Tamil Font Converter for digital text.' },
      { question: 'Are my Tamil PDFs uploaded?', answer: 'Never.' },
    ],
  }),

  'hindi-ocr': buildEditorial({
    whatItDoes:
      'Hindi Image & PDF to Unicode Text OCR extracts editable Devanagari Hindi Unicode text from scanned PDFs, exam question papers, notices, and textbook photos directly in your browser. Pre-loaded with the Hindi (`hin`) Tesseract pack and bilingual English + Hindi support, it keeps all personal and study documents on your device. Edit any matra or punctuation directly in the output box and download as `.txt` or `.docx`.',
    steps: [
      'Keep Hindi (`hin`) selected or choose English + Hindi for mixed exam papers.',
      'Upload your image or scanned PDF file.',
      'Wait for browser-local recognition to finish and edit any minor matra errors.',
      'Copy or download clean `.txt` or `.docx`.',
    ],
    tips: [
      'Ensure the Shirorekha (top horizontal line) on Devanagari words is horizontal and not rotated at an angle.',
      'Use Enhance Document in Document Scanner first if the original photo has dark paper shadows.',
    ],
    limitations: [
      'Handwritten Hindi and faint photocopies may require manual proofreading in the editable output box.',
    ],
    faqs: [
      { question: 'Does it support bilingual English and Hindi exam papers?', answer: 'Yes, select English + Hindi from the dropdown.' },
      { question: 'What formats can I download?', answer: 'Editable plain text (.txt) and Microsoft Word (.docx).' },
      { question: 'Is the Hindi language pack cached offline?', answer: 'Yes, after your first run it stays cached in browser storage.' },
      { question: 'Are files sent to a server?', answer: 'No, recognition runs 100% locally in your browser.' },
      { question: 'How many PDF pages can I OCR at once?', answer: 'Up to 10 pages per run to keep mobile browsers responsive.' },
    ],
  }),

  'document-pack': buildEditorial({
    whatItDoes:
      'Guided Exam Application Document Pack Maker walks you step by step through preparing every file required for an Indian exam application—passport photo, signature, thumb impression (where applicable), ID proof PDF, and category/educational certificates—according to the selected exam preset, then packages everything into one organized `.zip` archive locally in your browser.',
    steps: [
      'Select your target examination (such as TNPSC, UPSC, SSC, IBPS, SBI, NEET UG, or GATE) and check its verification badge.',
      'Upload your photo and signature in Steps 1 and 2—Formzilo automatically formats them to the preset pixels and KB range.',
      'Attach your ID proof and certificate PDFs in the remaining steps.',
      'Click Download Combined Application ZIP to save all ready files together.',
    ],
    tips: [
      'Check the verification badge and open the official notification link before uploading to confirm whether a name-and-date strip or handwritten declaration is needed.',
      'For fine-grained cropping or background cleaning, prepare your photo/signature in the dedicated Exam Kit first, then add them here.',
    ],
    limitations: [
      'Auto-processing here uses a center-fit crop; if your head or signature is off-center in the original photo, crop it first in the Exam Kit.',
    ],
    faqs: [
      { question: 'What files are included in the combined ZIP?', answer: 'Your formatted JPG photo, signature, optional thumb impression, and attached ID/certificate PDFs named cleanly by exam slug.' },
      { question: 'Are my Aadhaar or certificate PDFs uploaded?', answer: 'Never. JSZip builds the ZIP archive strictly inside your browser.' },
      { question: 'How do I know if the exam rules are verified?', answer: 'Check the Verification Badge at the top of the pack maker and open the linked official source.' },
      { question: 'Is my progress saved if I close the tab?', answer: 'Step completion metadata is saved locally in browser storage.' },
      { question: 'Can I pick a different exam?', answer: 'Yes, switch anytime using the Exam dropdown.' },
    ],
  }),
};
