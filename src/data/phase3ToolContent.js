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
      'Tamil Image & PDF to Unicode Text OCR converts scanned Tamil textbooks, TNPSC gazettes, official Tamil Nadu government circulars, and printed study notes into clean, editable Tamil Unicode (UTF-8) text directly inside your browser. Powered by Tesseract.js with the Tamil (tam) language pack—and optional English + Tamil bilingual mode—it lets you extract, proofread, and copy standard Tamil Unicode compatible with Microsoft Word, Google Docs, and state portal forms without uploading sensitive documents. Once downloaded, the Tamil traineddata file is cached locally in IndexedDB for fast offline reuse.',
    steps: [
      'Keep Tamil (tam) selected for pure Tamil pages, or choose English + Tamil for bilingual TNPSC notices and university circulars.',
      'Upload a crisp 300 DPI image (JPG, PNG, WebP) or a scanned Tamil PDF (up to 10 pages per run).',
      'Wait for browser-local recognition to finish, then review vowel-consonant ligatures (உயிர்மெய்) and pulli (புள்ளி) marks in the editor.',
      'Copy the extracted Tamil Unicode text directly or download as an editable .txt or .docx Word file.',
    ],
    tips: [
      'Capture printed Tamil pages at 300 DPI in bright, even daylight so curved vowel signs (கொம்பு, சுழி) and dots above consonants stay distinct from paper grain.',
      'Avoid angled phone shots; crop out dark borders or neighboring columns before running OCR to keep Tamil sentence flow clean.',
      'If you already have digital Tamil text typed in legacy Bamini or TAB/TAM encoding rather than an image, use Formzilo’s Bamini to Unicode Converter instead of OCR.',
    ],
    limitations: [
      'Faint photocopies, decorative temple/poster display fonts, old newsprint bleed-through, and cursive handwritten Tamil notes can produce occasional character substitutions—always proofread the editable output box before exporting.',
    ],
    faqs: [
      {
        question: 'Does Tamil OCR produce standard UTF-8 Tamil Unicode?',
        answer:
          'Yes. Every extracted character uses standard UTF-8 Tamil Unicode, which pastes cleanly into Microsoft Word, Google Docs, WhatsApp, and TNPSC/state government web forms.',
      },
      {
        question: 'How can I improve accuracy on Tamil vowel signs (கொம்பு and சுழி)?',
        answer:
          'Scan or photograph the page straight-on at 300 DPI with high black-on-white contrast, and clean shadowy phone captures first using Document Scanner.',
      },
      {
        question: 'Can it read bilingual English and Tamil circulars together?',
        answer:
          'Yes. Switch the language selector to English + Tamil when extracting TNPSC circulars, college notices, or bilingual forms.',
      },
      {
        question: 'Does Tamil OCR work offline after the first run?',
        answer:
          'Yes. Your browser downloads the Tamil traineddata pack once and caches it locally in IndexedDB so subsequent runs work offline.',
      },
      {
        question: 'Are my Tamil PDFs or scanned notes uploaded to any server?',
        answer:
          'Never. Tesseract.js runs 100% locally inside WebAssembly in your browser memory with zero network uploads.',
      },
    ],
  }),

  'hindi-ocr': buildEditorial({
    whatItDoes:
      'Hindi Image & PDF to Unicode Text OCR extracts editable Devanagari Hindi Unicode (UTF-8) text from scanned PDFs, UPSC/SSC/CBSE question papers, government notices, and Hindi textbook pages locally inside your browser. Pre-configured with the Hindi (hin) Tesseract language model and bilingual English + Hindi support, it processes every page inside WebAssembly on your device without uploading files. You can inspect and fix matra or conjunct consonant errors directly in the live text box and export clean .txt or .docx files.',
    steps: [
      'Select Hindi (hin) for pure Devanagari pages, or pick English + Hindi for bilingual competitive exam question papers and circulars.',
      'Upload a high-contrast image (JPG, PNG, WebP) or scanned PDF (up to 10 pages per batch).',
      'Wait for local OCR progress to complete, then review matra placement and punctuation in the editable preview.',
      'Copy the clean Hindi Unicode output or download as .txt or Microsoft Word (.docx).',
    ],
    tips: [
      'Keep the Devanagari Shirorekha (top horizontal headline) straight and level—tilted mobile photos cause OCR engines to split conjunct consonants (संयुक्ताक्षर) incorrectly.',
      'Use 300 DPI scans or enhance dim paper photos in Document Scanner first so tiny vowel signs (इ, ई, उ, ऊ, अनुस्वार) remain sharp.',
      'Crop out multi-column answer keys or margins when extracting long Hindi passages for cleaner paragraph order.',
    ],
    limitations: [
      'Handwritten Hindi notebooks, skewed camera shots, and low-contrast photocopies may introduce minor matra or half-letter mistakes; always proofread before final submission.',
    ],
    faqs: [
      {
        question: 'Does Hindi OCR support bilingual English and Hindi exam papers?',
        answer:
          'Yes. Choose English + Hindi in the language dropdown to recognize mixed Hindi paragraphs, English headings, and numerical options together.',
      },
      {
        question: 'Why does skew or rotation hurt Devanagari Hindi OCR more than English?',
        answer:
          'Devanagari characters are joined along the top Shirorekha bar; if a phone photo is rotated or curved, Tesseract struggles to segment words and matras cleanly.',
      },
      {
        question: 'What file formats can I export after Hindi OCR?',
        answer:
          'You can copy UTF-8 Hindi Unicode text to your clipboard or download an editable .txt or .docx Word document.',
      },
      {
        question: 'Is the Hindi OCR language pack cached for offline use?',
        answer:
          'Yes. After the first download, the Hindi traineddata model stays cached locally in your browser’s IndexedDB storage.',
      },
      {
        question: 'Are my Hindi PDFs or documents sent to any external API?',
        answer:
          'No. All PDF page rendering and Devanagari OCR recognition execute 100% locally in your browser.',
      },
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
