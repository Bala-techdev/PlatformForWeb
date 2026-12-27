// F4 safe-mode editorial guides for the 18 Indian exam, counselling, and ID routes
// that previously lacked dedicated pageContent modules. Strictly avoids unverified
// numeric dimensions, KB/MB/DPI caps, and fabricated eligibility rules.

const mk = (cfg) => ({
  path: cfg.path,
  intro: cfg.intro,
  steps: cfg.steps,
  whyRejected: cfg.whyRejected,
  beforeUpload: cfg.beforeUpload,
  mistakes: cfg.mistakes,
  deviceTips: cfg.deviceTips,
  deepDiveSections: cfg.deepDiveSections,
  featuredGuides: cfg.featuredGuides,
  faqs: cfg.faqs,
});

export const INDIAN_EXAM_KIT_CONTENT = [
  mk({
    path: '/cuet-photo-resizer',
    intro: 'Prepare digital application files locally for NTA CUET (UG / PG) university entrance portals without sending personal documents to external servers. Because NTA updates information bulletins separately for UG and PG cycles, review your active bulletin on exams.nta.ac.in first and enter exact limits manually.',
    steps: [
      'Open the latest NTA CUET Information Bulletin for your exact stream (UG or PG) at https://exams.nta.ac.in/CUET-UG/ and locate the upload checklist.',
      'Check whether your cycle requests a scanned upload, live capture, or both, and confirm permitted file formats and size limits.',
      'Enter the exact verified values from your active bulletin inside Formzilo’s manual workspace and frame carefully.',
      'Inspect every exported file at full zoom inside the NTA confirmation preview before submitting fees.',
    ],
    whyRejected: [
      { reason: 'Mixing CUET UG instructions with CUET PG bulletin clauses', detail: 'NTA publishes distinct PDF bulletins and portals for UG and PG admissions. Always verify upload slots inside the specific cycle you are registering for.' },
      { reason: 'Low-contrast mobile captures shared via messaging apps', detail: 'Compressed forwarded copies lose edge detail during resizing. Start from an original daylight capture whenever possible.' },
      { reason: 'Overlooking supporting category or university-specific PDFs', detail: 'CUET counselling later requires participating universities’ own forms. Keep original clean scans archived for post-exam admission portals.' },
    ],
    beforeUpload: [
      'Download the active NTA CUET Information Bulletin from https://exams.nta.ac.in/CUET-UG/.',
      'Check name spelling and date-of-birth consistency against your Class 10 certificate before locking registration.',
      'Review the final confirmation page preview carefully prior to fee payment.',
    ],
    mistakes: [
      { mistake: 'Copying last year’s blog dimensions into the CUET portal.', fix: 'Read the active NTA bulletin annexure and enter those exact numbers manually.' },
      { mistake: 'Uploading a blurry screenshot of an existing admit card.', fix: 'Capture a fresh, well-lit image directly from the original subject or paper.' },
      { mistake: 'Skipping backup copies for post-result university counselling.', fix: 'Save both your untouched originals and final portal-ready files in a clearly labelled local folder.' },
    ],
    deviceTips: {
      phone: ['Capture documents flat in diffused daylight without flash glare over glossy paper.', 'Keep your CUET application number and password private—never enter them in third-party tools.'],
      laptop: ['Open the active NTA bulletin PDF beside Formzilo so you type every limit accurately.', 'Verify every exported image opens cleanly outside the browser before uploading.'],
    },
    featuredGuides: [
      { to: '/blog/avoid-common-application-rejections', label: 'Avoiding Common Exam Form Rejections', description: 'Practical checks before final portal submission.' },
      { to: '/blog/scan-documents-on-phone-pdf', label: 'Scanning Certificates Cleanly on Mobile', description: 'Prepare sharp category and mark-sheet PDFs locally.' },
    ],
    faqs: [
      { question: 'Where do I verify the active CUET upload requirements?', answer: 'Download the latest Information Bulletin directly from exams.nta.ac.in for your specific UG or PG cycle.' },
      { question: 'Do CUET UG and CUET PG always share identical instructions?', answer: 'Not necessarily. NTA issues separate bulletins for UG and PG, so always verify the upload annexure inside your own portal.' },
      { question: 'Why are CUET specifications not prefilled automatically here?', answer: 'Formzilo withholds unverified numeric rules until checked against archived authority notices. Manual entry prevents relying on stale values.' },
      { question: 'Should I save my CUET originals after registration?', answer: 'Yes. Participating central, state, and private universities may ask for fresh uploads during post-CUET counselling.' },
      { question: 'Are my CUET files uploaded to Formzilo?', answer: 'No. Every crop and resize runs strictly inside your browser memory.' },
    ],
  }),

  mk({
    path: '/exam-kits/ibps-clerk',
    intro: 'Prepare digital files locally for IBPS Clerical Cadre (CRP) applications without uploading personal images to cloud services. IBPS CRP notifications commonly request multiple distinct upload slots, so check your active annexure at ibps.in carefully before entering values manually.',
    steps: [
      'Download the active IBPS CRP notification PDF from https://www.ibps.in/ and read the Guidelines for Scanning and Upload annexure.',
      'List every requested slot separately—for example portrait, handwritten copy, impression, or declaration wording if listed in your cycle.',
      'Prepare each slot one by one inside Formzilo’s manual workspace using the exact numbers stated in your active annexure.',
      'Confirm each file lands in its correct IBPS upload field during the portal preview step before final payment.',
    ],
    whyRejected: [
      { reason: 'Swapping clerical upload files across separate IBPS slots', detail: 'Because IBPS CRP forms include multiple image slots on the same screen, accidentally attaching a declaration inside another slot causes immediate preview errors.' },
      { reason: 'Using an old handwritten declaration sentence from a previous cycle', detail: 'Read the exact wording printed in your active CRP advertisement rather than copying text from an earlier year or coaching message.' },
      { reason: 'Uploading dim paper scans with yellow or grey indoor shadows', detail: 'Uneven lighting reduces ink clarity when resized. Use diffused daylight and check contrast at full zoom.' },
    ],
    beforeUpload: [
      'Open the current CRP notification PDF directly from https://www.ibps.in/.',
      'Label each local output clearly by slot name so files are never mixed up during upload.',
      'Check every uploaded preview box inside the IBPS portal before clicking final submit.',
    ],
    mistakes: [
      { mistake: 'Using an IBPS PO file list blindly for a Clerk cycle without reading the active PDF.', fix: 'Verify every single slot and wording clause in your current CRP Clerk notice.' },
      { mistake: 'Writing a declaration in capital letters or on lined notebook paper.', fix: 'Use plain unruled paper and follow the handwriting instruction printed in the active notice.' },
      { mistake: 'Leaving the browser on a shared cyber-café computer with downloaded personal files.', fix: 'Delete temporary downloads after submission and clear browser history on shared systems.' },
    ],
    deviceTips: {
      phone: ['Use even window light when scanning handwritten white sheets and hold the lens directly parallel to the page.', 'Name each exported file distinctly (e.g., ibps-clerk-slot-1) so mobile file pickers stay easy to navigate.'],
      laptop: ['Keep the IBPS CRP annexure open next to Formzilo to double-check every limit before exporting.', 'Verify all uploaded preview thumbnails carefully at 100% browser zoom.'],
    },
    featuredGuides: [
      { to: '/blog/scan-signature-on-phone', label: 'Clean Handwritten Scans on Mobile', description: 'Remove shadow casts without washing out fine strokes.' },
      { to: '/blog/government-job-application-document-checklist', label: 'Government Job Document Checklist', description: 'Organize certificates and IDs before deadline week.' },
    ],
    faqs: [
      { question: 'Where can I confirm current IBPS Clerk upload rules?', answer: 'Check the active CRP Clerical notification annexure published on ibps.in before preparing your files.' },
      { question: 'Should I verify the handwritten declaration wording for each IBPS cycle?', answer: 'Yes. Always copy the exact text printed inside the active notice PDF rather than reusing an old screenshot.' },
      { question: 'How do I avoid putting the wrong file into an IBPS upload slot?', answer: 'Rename each exported file clearly by slot and visually inspect every preview box on the IBPS portal before final submission.' },
      { question: 'Does Formzilo prefill unverified IBPS Clerk dimensions?', answer: 'No. Zero tracked rules are officially verified yet, so you enter the active annexure values manually.' },
      { question: 'Are my IBPS application files kept private on my device?', answer: 'Yes. Processing happens locally in browser memory with zero server uploads.' },
    ],
  }),

  mk({
    path: '/exam-kits/india-post-gds',
    intro: 'Prepare digital files locally for India Post Gramin Dak Sevak (GDS) engagement applications on indiapostgdsonline.gov.in. GDS notifications list specific upload rules and circle-wise language criteria, so confirm your active notification PDF before typing values manually.',
    steps: [
      'Open the official India Post GDS portal at https://indiapostgdsonline.gov.in/ and read the active engagement notification for your postal circle.',
      'Confirm circle-specific local-language eligibility, mark-sheet requirements, and current digital upload rules.',
      'Enter the exact values from your active notification into Formzilo’s manual workspace and inspect visual legibility.',
      'Keep clean Class 10 mark-sheet and circle-preference notes ready before completing final stage submission.',
    ],
    whyRejected: [
      { reason: 'Entering incorrect Class 10 board grades or mismatched spellings', detail: 'GDS shortlisting relies heavily on entered secondary-school marks matching the original certificate during document verification.' },
      { reason: 'Mixing up circle preferences or local-language requirements', detail: 'Each postal circle specifies applicable local language rules; confirm yours directly inside the active engagement PDF.' },
      { reason: 'Uploading blurry phone captures of old paper prints', detail: 'Re-photographing printed images introduces glare and loss of sharpness. Use clean original captures wherever possible.' },
    ],
    beforeUpload: [
      'Check the active schedule PDF directly on https://indiapostgdsonline.gov.in/.',
      'Cross-verify your name, parent name, date of birth, and Class 10 board roll details letter-by-letter.',
      'Keep original physical documents organized for downstream verification stages.',
    ],
    mistakes: [
      { mistake: 'Relying on informal social-media summaries for GDS circle vacancies or rules.', fix: 'Always download the official circle notification directly from indiapostgdsonline.gov.in.' },
      { mistake: 'Ignoring portal preview clipping before locking submission.', fix: 'Zoom in on every preview tile and re-export from your original capture if edges look tight.' },
      { mistake: 'Leaving out backup copies of your GDS registration receipt.', fix: 'Save your application summary PDF offline for verification day.' },
    ],
    deviceTips: {
      phone: ['Hold the phone parallel to plain paper sheets in indirect window light for even contrast.', 'Close extra browser tabs on budget devices before processing multiple scans.'],
      laptop: ['Review your Class 10 mark sheet side-by-side with the GDS entry form before confirming.', 'Use descriptive local filenames to avoid confusing older engagement cycles.'],
    },
    featuredGuides: [
      { to: '/blog/what-to-do-when-portal-rejects-upload', label: 'Fixing Portal Upload Errors', description: 'Step-by-step checklist when a government form refuses a file.' },
      { to: '/blog/avoid-common-application-rejections', label: 'Common Application Mistakes', description: 'Data consistency checks before fee payment.' },
    ],
    faqs: [
      { question: 'Where are official India Post GDS notifications published?', answer: 'Download active schedules and circle notifications exclusively from indiapostgdsonline.gov.in.' },
      { question: 'Does GDS use document verification after online shortlisting?', answer: 'Yes. Ensure every detail entered during online registration matches your original certificates cleanly.' },
      { question: 'Why does Formzilo require manual entry on this GDS page?', answer: 'Formzilo withholds unverified numeric rules until formally verified against official notices.' },
      { question: 'Can I prepare GDS files on a mobile phone without uploading them?', answer: 'Yes. All resizing and local inspection run directly inside your mobile browser.' },
      { question: 'Should I save my GDS registration acknowledgement?', answer: 'Yes. Keep a downloaded copy alongside your Class 10 certificate and category documents.' },
    ],
  }),

  mk({
    path: '/exam-kits/jee-main',
    intro: 'Prepare digital files locally for NTA JEE (Main) Session 1 and Session 2 registrations on jeemain.nta.nic.in without uploading student records. Because NTA may revise annexures between sessions, check your active Information Bulletin first and enter values manually.',
    steps: [
      'Download the active JEE (Main) Information Bulletin from https://jeemain.nta.nic.in/ and review the online upload annexure.',
      'Check whether your active session uses direct image upload, live capture, or separate category certificate slots.',
      'Type the exact limits from your active bulletin into Formzilo’s manual workspace and export locally.',
      'Inspect every preview inside the NTA dashboard carefully before locking Session 1 or Session 2 fee payment.',
    ],
    whyRejected: [
      { reason: 'Assuming Session 1 rules automatically carry unchanged into Session 2', detail: 'Always check the latest public notice on jeemain.nta.nic.in before editing or starting a Session 2 registration.' },
      { reason: 'Uploading cropped screenshots of dark phone screens or glossy ID cards', detail: 'Screen glare and moiré grid lines reduce clarity quickly during resizing.' },
      { reason: 'Missing supporting category/PwD certificate formats required by NTA', detail: 'Verify annexure certificate formats well before the closing window to avoid last-day rushes.' },
    ],
    beforeUpload: [
      'Verify active instructions directly at https://jeemain.nta.nic.in/.',
      'Check exact name spelling across your Aadhaar/ID, Class 10 certificate, and JEE (Main) form.',
      'Save a backup folder containing untouched originals for JoSAA / CSAB counselling later.',
    ],
    mistakes: [
      { mistake: 'Using an unverified size table copied from a coaching forum.', fix: 'Confirm every value directly inside the official NTA Information Bulletin PDF.' },
      { mistake: 'Compressing a multi-page certificate PDF too aggressively before uploading.', fix: 'Inspect small numbers and official seals at 2× zoom; use higher KB headroom whenever permitted.' },
      { mistake: 'Waiting until the final evening to prepare all required files.', fix: 'Prepare and inspect every image and PDF locally days before the closing deadline.' },
    ],
    deviceTips: {
      phone: ['Disable camera flash when capturing printed documents and place sheets flat on a plain table.', 'Avoid sharing sensitive student IDs over public cyber-café messaging accounts.'],
      laptop: ['Keep the NTA bulletin open in a second tab while entering manual limits in Formzilo.', 'Back up the final confirmation page PDF safely offline after submission.'],
    },
    featuredGuides: [
      { to: '/blog/light-vs-strong-pdf-compression', label: 'Light vs. Strong PDF Compression', description: 'Keep scanned certificates legible under portal ceilings.' },
      { to: '/blog/why-exam-photos-get-rejected', label: 'Common Online Photo Framing Mistakes', description: 'Fix shadows, stretching, and low-contrast captures.' },
    ],
    faqs: [
      { question: 'Where do I find the authoritative JEE (Main) upload rules?', answer: 'Download the latest Information Bulletin directly from jeemain.nta.nic.in for your exact session.' },
      { question: 'Should I keep my JEE (Main) source files after applying?', answer: 'Yes. You will likely need consistent, clean files for admit cards and JoSAA/CSAB counselling later.' },
      { question: 'Why doesn’t Formzilo auto-fill JEE (Main) dimensions?', answer: 'Unverified numeric specs are withheld under Formzilo safe mode until checked against archived authority notices.' },
      { question: 'Does Formzilo store student documents or application numbers?', answer: 'No. File processing stays locally inside your browser tab with zero server uploads.' },
      { question: 'Can I prepare supporting PDF certificates here too?', answer: 'Yes. Use Image to PDF (/image-to-pdf) and PDF Compressor (/pdf-compressor) locally before uploading.' },
    ],
  }),

  mk({
    path: '/exam-kits/pan-nsdl',
    intro: 'Prepare digital files locally for Protean (formerly NSDL) PAN applications and corrections without uploading identity records. Protean e-Sign, paperless e-KYC, and physical-scan modes have different upload screens, so confirm your chosen mode on onlineservices.nsdl.com first.',
    steps: [
      'Open the official Protean (NSDL) portal at https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html and pick your submission mode (e-KYC, e-Sign, or physical forward).',
      'Check the exact upload rules displayed inside your chosen mode’s instruction panel—paperless e-KYC often pulls details directly instead of asking for manual scans.',
      'For modes requiring uploaded images or supporting PDFs, enter the exact portal limits manually inside Formzilo.',
      'Inspect crispness of both text and any official ID details at full zoom before completing submission.',
    ],
    whyRejected: [
      { reason: 'Mixing up Protean (NSDL) upload rules with UTIITSL PAN guidelines', detail: 'India operates two authorized PAN service providers—Protean and UTIITSL—with separate portals and upload validators. Always follow the instructions of the exact portal where you started Form 49A/CSF.' },
      { reason: 'Submitting blurry supporting proof PDFs or missing reverse sides of address proof', detail: 'When using e-Sign/scanned submission, confirm every required page is crisp, upright, and uncropped.' },
      { reason: 'Name or Date-of-Birth mismatch between Aadhaar and PAN request', detail: 'Verify exact spelling and initial expansion carefully against your official ID before paying.' },
    ],
    beforeUpload: [
      'Verify active instructions directly on the official Protean (NSDL) PAN portal.',
      'Confirm whether your chosen mode actually requires scanned uploads or only Aadhaar-based e-KYC.',
      'Redact nothing required for official filing, and never upload identity files to untrusted cloud converters.',
    ],
    mistakes: [
      { mistake: 'Using a UTIITSL checklist while filling out a Protean (NSDL) form.', fix: 'Keep your work tied strictly to the portal displaying your token/acknowledgement number.' },
      { mistake: 'Over-compressing ID scans until small numbers blur.', fix: 'Check every digit at 2× zoom before downloading and uploading.' },
      { mistake: 'Leaving unlocked copies of personal PAN/Aadhaar documents on shared devices.', fix: 'Clear downloads and browser tabs immediately when using a café or office computer.' },
    ],
    deviceTips: {
      phone: ['Keep your phone parallel to flat documents in bright natural light to avoid flash glare on laminated cards.', 'Avoid sending raw identity scans through third-party messaging apps.'],
      laptop: ['Verify the Protean HTTPS domain in your address bar before entering personal details or paying fees.', 'Store your acknowledgement receipt offline safely for status tracking.'],
    },
    featuredGuides: [
      { to: '/blog/how-to-compress-aadhaar-pdf-safely', label: 'Compressing Identity PDFs Privately', description: 'Local-only processing habits for Aadhaar and PAN documents.' },
      { to: '/compress-pan-card-pdf', label: 'Compress PAN Card PDF Locally', description: 'Shrink scanned e-PAN/PAN PDFs without server uploads.' },
    ],
    faqs: [
      { question: 'Is Protean (NSDL) PAN the same portal as UTIITSL PAN?', answer: 'No. They are separate authorized PAN agencies with distinct application portals and upload validators. Always follow the portal where you generated your token.' },
      { question: 'Do all Protean PAN modes require uploading scanned images?', answer: 'No. Paperless Aadhaar e-KYC differs from e-Sign and physical-document workflows. Check your selected option inside onlineservices.nsdl.com.' },
      { question: 'Why should I compress PAN supporting PDFs locally instead of online?', answer: 'Identity documents contain sensitive personal numbers and addresses. Local browser processing keeps those bytes on your own device.' },
      { question: 'Does Formzilo prefill unverified Protean dimensions?', answer: 'No. Enter exact values shown on your active Protean upload screen.' },
      { question: 'Where do I track my Protean PAN acknowledgement?', answer: 'Only on the official Protean/NSDL status page using your genuine acknowledgement number.' },
    ],
  }),

  mk({
    path: '/exam-kits/pan-utiitsl',
    intro: 'Prepare digital files locally for UTIITSL PAN applications, updates, and reprints without sending personal identity records to third-party servers. UTIITSL uses its own upload screen separate from Protean (NSDL), so check pan.utiitsl.com directly before entering values manually.',
    steps: [
      'Open the official UTIITSL PAN portal at https://www.pan.utiitsl.com/PAN/ and select your application type (new PAN, correction, or reprint).',
      'Read the active document-upload specification panel displayed inside your UTIITSL application session.',
      'Enter the exact verified parameters manually into Formzilo and export your image or PDF locally.',
      'Check clarity of small details and upright orientation before submitting through UTIITSL.',
    ],
    whyRejected: [
      { reason: 'Applying Protean (NSDL) upload settings inside a UTIITSL session', detail: 'UTIITSL and Protean enforce independent validators. Confirm every setting directly inside your UTIITSL screen.' },
      { reason: 'Sideways or dark scans of supporting address and identity proofs', detail: 'Rotate pages upright and inspect readability before attaching supporting proof documents.' },
      { reason: 'Uploading a password-protected e-Aadhaar PDF as supporting proof', detail: 'Encrypted PDFs fail automated ingestion; unlock your own copy locally first with Unlock PDF (/unlock-pdf) if submitting an electronic proof.' },
    ],
    beforeUpload: [
      'Confirm active guidelines directly at https://www.pan.utiitsl.com/PAN/.',
      'Double-check whether your correction request asks for documentary proof of the specific field being changed.',
      'Inspect every digit, seal, and signature on supporting scans before uploading.',
    ],
    mistakes: [
      { mistake: 'Confusing the UTIITSL coupon number workflow with Protean’s token workflow.', fix: 'Keep your receipt and uploads inside the exact portal you started with.' },
      { mistake: 'Renaming an image extension instead of genuinely re-encoding it.', fix: 'Always export properly through Formzilo so the actual file bytes match the requested format.' },
      { mistake: 'Forgetting to delete personal files from a shared computer after uploading.', fix: 'Remove downloaded copies and close tabs once you confirm your receipt.' },
    ],
    deviceTips: {
      phone: ['Shoot laminated ID cards slightly angled away from direct overhead bulbs, then crop tightly—or scan flat in shaded window light.', 'Keep your mobile downloads folder tidy so sensitive ID files are not left lying around.'],
      laptop: ['Verify the official pan.utiitsl.com domain carefully before logging in or uploading identity proofs.', 'Save your generated application PDF safely offline.'],
    },
    featuredGuides: [
      { to: '/compress-pan-card-pdf', label: 'Compress PAN Card PDF Locally', description: 'Private browser-only compression for PAN documents.' },
      { to: '/unlock-pdf', label: 'Unlock Your Own Password PDF Locally', description: 'Remove a known open password before merging or compressing.' },
    ],
    faqs: [
      { question: 'Why does UTIITSL have a separate guide from Protean (NSDL)?', answer: 'Each authorized PAN service provider runs its own portal, validator, and tracking reference. Always follow the screen on pan.utiitsl.com when applying through UTIITSL.' },
      { question: 'What if my supporting e-Aadhaar PDF is password-locked?', answer: 'Unlock your own PDF locally using Formzilo Unlock PDF (/unlock-pdf) before uploading or compressing.' },
      { question: 'Does Formzilo store my PAN application documents?', answer: 'Never. Processing executes exclusively inside your local browser memory.' },
      { question: 'Are UTIITSL numeric dimensions hardcoded here?', answer: 'No. Enter exact values shown directly on your active UTIITSL upload screen.' },
      { question: 'Can I merge front and back proof scans into one PDF locally?', answer: 'Yes. Use Image to PDF (/image-to-pdf) or PDF Merger (/pdf-merger) privately in your browser.' },
    ],
  }),

  mk({
    path: '/exam-kits/rrb-group-d',
    intro: 'Prepare digital files locally for Railway Recruitment Board (RRB) Level 1 / Group D applications on rrbapply.gov.in. Check whether your active CEN notification requires live camera capture or manual uploads, then configure only the permitted slots locally.',
    steps: [
      'Open the official centralized railway portal at https://www.rrbapply.gov.in/ and download the active Level 1 CEN notification PDF.',
      'Check the exact capture/upload rules for your cycle—live camera capture slots must be completed inside the official portal, never bypassed.',
      'For permitted manual file uploads, enter the exact active CEN specifications inside Formzilo and inspect output clarity.',
      'Review zone selection, scribe/community certificates, and preview screens carefully before final locking.',
    ],
    whyRejected: [
      { reason: 'Trying to upload an archived image into a portal slot that mandates live capture', detail: 'When an RRB notice specifies live camera capture inside the portal, complete that step live on rrbapply.gov.in with clean daylight.' },
      { reason: 'Mixing up CEN recruitment cycles or regional RRB notices', detail: 'Each Centralized Employment Notice carries its own annexures and deadlines. Verify every requirement inside your active CEN PDF.' },
      { reason: 'Incomplete or unreadable community/PwBD certificate PDFs', detail: 'Keep supporting certificates crisp, upright, and legible at full zoom before submission.' },
    ],
    beforeUpload: [
      'Read the active CEN instructions directly on https://www.rrbapply.gov.in/.',
      'Check that your mobile or laptop webcam works smoothly if live capture applies.',
      'Save a copy of your finalized RRB application summary PDF offline.',
    ],
    mistakes: [
      { mistake: 'Using an old railway blog checklist from a previous CEN year.', fix: 'Confirm every rule inside the current CEN PDF on rrbapply.gov.in.' },
      { mistake: 'Over-darkening or shadowing handwritten scans captured under poor lighting.', fix: 'Use bright indirect daylight and inspect crispness at 100% zoom.' },
      { mistake: 'Choosing the wrong RRB zone hastily during form submission.', fix: 'Verify zone vacancies and language options calmly before paying the fee.' },
    ],
    deviceTips: {
      phone: ['Ensure your mobile browser allows camera access for rrbapply.gov.in if live capture is requested.', 'Place paper sheets flat away from direct lamp glare before capturing supporting scans.'],
      laptop: ['Keep the active CEN PDF open beside Formzilo to double-check every manual parameter.', 'Inspect downloaded certificates thoroughly before attaching them to the portal.'],
    },
    deepDiveSections: [
      {
        title: 'Group D preparation: keep the Level 1 CEN as the source of truth',
        intro: 'This workspace is for a Railway Recruitment Board Level 1 / Group D application. Keep it separate from an NTPC application: use the active Level 1 CEN and its own portal screens when you make a checklist. Formzilo only prepares permitted files; it does not decide zone, category, scribe, or certificate eligibility.',
        bullets: [
          'Make a short list from the active notice: portal capture or manual upload for each slot, documents the notice asks you to keep ready, and any screen that must be reviewed before final submission.',
          'For a manual upload, compare the selected local file with the exact slot shown in the live application preview. Do not substitute a saved picture if that slot requires camera capture.',
          'Keep the application summary and supporting certificate files in a separate local folder so the selected zone and application record can be checked again.',
        ],
        templateBox: {
          label: 'Practical example — Level 1 file check',
          text: 'Active Level 1 CEN → verify the slot instruction → prepare only permitted files → inspect the preview and application summary. Do not copy NTPC settings or infer a value from an older notice.',
        },
      },
      {
        title: 'If a Group D upload or preview does not match your checklist',
        intro: 'Treat the active RRB page as authoritative. A missing manual-file control can mean the portal is asking for an in-portal capture or a different step; it is not a reason to bypass the instruction.',
        bullets: [
          'Reopen the Level 1 CEN and match the notice cycle and slot label to the current portal screen before preparing another copy.',
          'If a certificate preview is hard to read, check its orientation and legibility in the original file, then use the relevant PDF or image tool only if the notice permits an edited copy.',
          'If zone, community, or scribe information is unclear, resolve it from the active notice or official RRB channel; image processing cannot validate those claims.',
        ],
      },
    ],
    featuredGuides: [
      { to: '/blog/what-to-do-when-portal-rejects-upload', label: 'Fixing Rejected Portal Uploads', description: 'Quick diagnostic checklist for format, clarity, and size issues.' },
      { to: '/blog/government-job-application-document-checklist', label: 'Exam Document Preparation Checklist', description: 'Organize certificates and IDs calmly ahead of closing day.' },
      { to: '/exam-notifications', label: 'Exam Notifications', description: 'Open the notice source before preparing a cycle-specific checklist.' },
      { to: '/official-portals', label: 'Official Portals', description: 'Use the listed official RRB links to reach the active recruitment page.' },
    ],
    faqs: [
      { question: 'Why doesn’t this Group D page show a static upload box when live capture applies?', answer: 'When an active RRB notice requires live camera capture inside rrbapply.gov.in, Formzilo respects that restriction instead of prompting a static upload.' },
      { question: 'Where can I check the official RRB Level 1 CEN notice?', answer: 'Download active Centralized Employment Notices exclusively from rrbapply.gov.in or your regional official RRB website.' },
      { question: 'Does Formzilo store my railway application documents?', answer: 'No. Every permitted local file operation runs solely in your browser memory.' },
      { question: 'Should I use a different guide for RRB NTPC?', answer: 'Each CEN has its own annexure. Always check the specific CEN PDF matching the post you are applying for.' },
      { question: 'How do I check certificate readability before uploading?', answer: 'Zoom into serial numbers, dates, and issuing stamps at 2× in Page Review or your PDF viewer.' },
      { question: 'Can this page decide whether a Group D certificate or category claim is valid?', answer: 'No. It helps you prepare permitted files and check readability only. Verify certificate requirements and claims against the active Level 1 CEN and official RRB guidance.' },
      { question: 'What should I check in the final Group D application summary?', answer: 'Compare the selected Level 1 CEN, zone and other choices shown on the portal, certificate details, and every file preview with your own records before confirming.' },
    ],
  }),

  mk({
    path: '/exam-kits/ssc-chsl',
    intro: 'Prepare permitted digital uploads locally for SSC Combined Higher Secondary Level (10+2) applications on ssc.gov.in. Verify active CHSL Notice of Examination requirements—including live capture vs. manual upload clauses—before configuring any file manually.',
    steps: [
      'Sign in only on https://ssc.gov.in/ and download the current CHSL Notice of Examination PDF.',
      'Check your OTR profile status and confirm which fields rely on live portal capture versus uploaded files.',
      'For permitted manual uploads, type the exact notice limits inside Formzilo and inspect legibility at full zoom.',
      'Review the complete CHSL preview screen (board marks, post codes, upload thumbnails) before paying fees.',
    ],
    whyRejected: [
      { reason: 'Confusing CHSL (10+2) eligibility or post preferences with CGL/GD forms', detail: 'Check Class 12/equivalent qualification cut-off dates and post-specific clauses inside the active CHSL PDF.' },
      { reason: 'Leaving an old, blurry OTR upload uncorrected across new SSC cycles', detail: 'Inspect your existing OTR preview before submitting each new CHSL application.' },
      { reason: 'Skipping the official portal preview check on mobile screens', detail: 'Small screens can hide cropped edges; inspect previews carefully before locking submission.' },
    ],
    beforeUpload: [
      'Verify active instructions directly in the CHSL Notice of Examination at https://ssc.gov.in/.',
      'Confirm your OTR profile details match your Class 10 and Class 12 certificates.',
      'Check whether typing/skill-test language preference needs to be selected accurately during registration.',
    ],
    mistakes: [
      { mistake: 'Reusing unverified settings from social-media videos.', fix: 'Read the active CHSL notice annexure directly and enter exact bounds manually.' },
      { mistake: 'Rushing through live capture in a dim room with strong backlight.', fix: 'Face indirect natural daylight against a plain wall when completing official portal live capture.' },
      { mistake: 'Forgetting to download the finalized CHSL confirmation PDF.', fix: 'Archive the submission receipt locally after fee verification.' },
    ],
    deviceTips: {
      phone: ['Verify typing-test and camera settings carefully before submitting via the mobile portal.', 'Keep lighting flat and bright across paper sheets when preparing manual scans.'],
      laptop: ['Use a desktop screen to verify CHSL preview thumbnails and double-check board percentages.', 'Bookmark ssc.gov.in directly to avoid lookalike websites.'],
    },
    deepDiveSections: [
      {
        title: 'CHSL application review: profile, post choice, and skill-test fields',
        intro: 'CHSL is the Combined Higher Secondary Level application flow. Review its active notice and the specific post options shown in the portal. Keep personal and qualification entries grounded in the applicant’s records; do not copy CGL or GD values just because the SSC sign-in is shared.',
        bullets: [
          'Before uploading, compare the OTR profile preview with the applicant’s identity and education documents. Correct discrepancies through the official SSC flow before proceeding.',
          'When the current application presents a post preference or typing/skill-test choice, read the help text on that screen and the CHSL notice before selecting it.',
          'At final review, check the selected CHSL post code and each preview thumbnail independently; a correct file does not confirm the correctness of an application field.',
        ],
        templateBox: {
          label: 'Practical example — CHSL review note',
          text: 'CHSL notice and cycle → applicant’s certificate details → only the post/skill fields shown in the active form → final preview. Leave no choice to an old CGL/GD checklist.',
        },
      },
      {
        title: 'Troubleshooting a CHSL profile or preview mismatch',
        intro: 'When an OTR value or saved image appears different from the current application, stop before final submission and identify which screen owns that information.',
        bullets: [
          'Compare the value with the source document and the official OTR/application instructions; do not try to fix a profile mismatch by changing an image file.',
          'If a preview crops an edge on a phone, inspect the same preview at a larger size and return to the portal’s crop step if the portal allows adjustment.',
          'If a field or preference is not shown, follow the active portal and notice rather than assuming a previous CHSL cycle used the same option.',
        ],
      },
    ],
    featuredGuides: [
      { to: '/blog/ssc-signature-size-rules', label: 'SSC Signature Preparation Guide (Notice-First)', description: 'Lighting, cleaning, and manual notice verification tips.' },
      { to: '/typing-test', label: 'English Typing Speed Practice', description: 'Offline WPM and accuracy practice for skill-test preparation.' },
      { to: '/age-eligibility-calculator', label: 'Age Eligibility Calculator', description: 'Check a date against the cut-off stated by the active CHSL notice.' },
      { to: '/official-portals', label: 'Official Portals', description: 'Open the official SSC destination before signing in.' },
    ],
    faqs: [
      { question: 'Does SSC CHSL share the same OTR portal as other SSC exams?', answer: 'Yes, SSC manages One-Time Registration at ssc.gov.in, yet each exam publishes its own Notice of Examination with specific eligibility and cycle dates.' },
      { question: 'Can I bypass SSC live capture with a static file?', answer: 'No. Always complete mandatory live capture directly inside the official SSC portal.' },
      { question: 'Where do I verify active CHSL upload specifications?', answer: 'Read the current CHSL Notice of Examination PDF published on ssc.gov.in.' },
      { question: 'Can I practice CHSL typing speed locally on Formzilo?', answer: 'Yes. Open Typing Test (/typing-test) or Hindi Typing Test (/hindi-typing-test) to practice offline.' },
      { question: 'Are my CHSL scans uploaded to Formzilo?', answer: 'No. Processing happens entirely inside your local browser memory.' },
      { question: 'What should I verify on the CHSL final preview?', answer: 'Check the current CHSL cycle, the post choice shown in the application, applicant details against source records, and each uploaded-file preview. A technically valid image does not verify the other application fields.' },
      { question: 'Does a resized file confirm that SSC CHSL will accept it?', answer: 'No. Formzilo can inspect file properties, but only the active SSC notice and portal can establish the applicable requirements and accept the submission.' },
    ],
  }),

  mk({
    path: '/exam-kits/ssc-gd',
    intro: 'Prepare permitted digital uploads locally for SSC Constable (GD) CAPFs, SSF, and Rifleman applications on ssc.gov.in. Confirm active GD notice rules—especially live capture and physical-eligibility prerequisites—before setting manual file bounds.',
    steps: [
      'Download the latest Constable (GD) Notice of Examination PDF directly from https://ssc.gov.in/.',
      'Confirm domicile/border-district certificate needs, force preferences, and active live-capture vs. manual upload rules.',
      'For permitted manual files, enter the exact current notice bounds inside Formzilo and inspect sharp contrast.',
      'Check every force preference code and uploaded preview before locking final submission.',
    ],
    whyRejected: [
      { reason: 'Incorrect domicile or border/naxal-area certificate claims during GD filing', detail: 'Constable (GD) allocations rely strictly on valid domicile/category proof matching the active notice annexure formats.' },
      { reason: 'Skipping NCC certificate or age-relaxation verification checks', detail: 'Verify every claimed bonus or relaxation against official certificates dated within the active notice window.' },
      { reason: 'Unreadable scans captured quickly at night before closing day', detail: 'Dim shadows obscure fine strokes during resizing; capture in bright daylight and inspect at 100% zoom.' },
    ],
    beforeUpload: [
      'Read the active Constable (GD) notice directly at https://ssc.gov.in/.',
      'Order your CAPF force preferences thoughtfully before submitting—changes are usually restricted afterward.',
      'Verify domicile and community certificates match your OTR profile spelling.',
    ],
    mistakes: [
      { mistake: 'Confusing CHSL or CGL preferences with GD Constable physical/domicile clauses.', fix: 'Read the dedicated GD Constable Notice of Examination end-to-end.' },
      { mistake: 'Attempting to upload an old cropped photo where live capture applies.', fix: 'Use the official ssc.gov.in live capture flow in balanced lighting.' },
      { mistake: 'Failing to save payment status and final application confirmation.', fix: 'Download and store both receipts offline immediately after submission.' },
    ],
    deviceTips: {
      phone: ['Ensure your phone camera lens is wiped clean before completing live capture or scanning paper sheets.', 'Avoid last-hour uploads on unstable mobile data connections.'],
      laptop: ['Keep your force-preference draft list written down beside the SSC portal before entering codes.', 'Inspect every preview thumbnail carefully on a full monitor.'],
    },
    deepDiveSections: [
      {
        title: 'GD application preparation: separate image work from eligibility claims',
        intro: 'The Constable (GD) flow can present application choices and certificate-related details that are not image settings. Use the current GD notice to understand each field. Formzilo can prepare a permitted file but cannot validate domicile, area, category, NCC, age-relaxation, or physical-standard claims.',
        bullets: [
          'Keep the notice, the applicant’s original records, and any certificate being entered available together; reconcile names and dates before typing portal fields.',
          'If the active screen asks for force preferences, record the shown choices in order and review the final portal summary before locking them.',
          'Handle a live-capture step only in the official SSC portal. Use the image workspace only for a slot that the current notice and screen allow to be uploaded as a file.',
        ],
        templateBox: {
          label: 'Practical example — GD application checklist',
          text: 'Current GD notice → record only the displayed preference and certificate tasks → prepare a permitted image if requested → compare portal preview and saved confirmation.',
        },
      },
      {
        title: 'Troubleshooting GD certificate or preference questions',
        intro: 'GD-related area, certificate, or preference questions must be answered from the applicable notice and official application. A file tool cannot establish whether a certificate supports a claim.',
        bullets: [
          'If a certificate label or required evidence is unclear, check the GD notice annexure and official SSC guidance before uploading anything.',
          'If the preference summary differs from the list you prepared, revisit the portal’s own review step; do not rely on a local note as proof that a selection was saved.',
          'If capture is mandatory, complete it on the portal. A previously saved crop is not a substitute for a live-capture instruction.',
        ],
      },
    ],
    featuredGuides: [
      { to: '/blog/ssc-signature-size-rules', label: 'SSC Signature Preparation Guide (Notice-First)', description: 'Shadow cleanup and manual active-notice verification.' },
      { to: '/age-eligibility-calculator', label: 'Exam Age Eligibility Calculator', description: 'Check exact years, months, and days against your notice cut-off.' },
      { to: '/exam-notifications', label: 'Exam Notifications', description: 'Locate the current SSC GD notice before planning uploads.' },
      { to: '/official-portals', label: 'Official Portals', description: 'Open SSC from the official portal directory.' },
    ],
    faqs: [
      { question: 'What makes SSC GD preparation different from SSC CHSL?', answer: 'GD Constable forms involve force-preference ordering, domicile/area categories, and physical-standard clauses in addition to SSC OTR verification.' },
      { question: 'Where can I confirm current SSC GD upload rules?', answer: 'Always read the active Constable (GD) Notice of Examination PDF at ssc.gov.in.' },
      { question: 'Does Formzilo store my GD application documents?', answer: 'No. Everything runs locally in your browser without server uploads.' },
      { question: 'Should I save my payment acknowledgement for SSC GD?', answer: 'Yes. Verify payment succeeded inside the SSC dashboard and keep the confirmation PDF offline.' },
      { question: 'Why does Formzilo require manual limits on this page?', answer: 'Zero tracked rules are formally verified yet; manual entry keeps your file faithful to the active notice.' },
      { question: 'Can Formzilo verify domicile, NCC, or physical-standard eligibility?', answer: 'No. This workspace does not assess eligibility claims. Check the active Constable (GD) notice and official SSC instructions for the evidence and conditions that apply to your application.' },
      { question: 'Can a previously saved photo replace a live-capture step?', answer: 'No. When the active portal requires live capture, complete that step on ssc.gov.in. Use a prepared image only for a slot that the current instructions permit you to upload.' },
    ],
  }),

  mk({
    path: '/exam-kits/tnea',
    intro: 'Prepare digital certificate and application files locally for Tamil Nadu Engineering Admissions (TNEA) counselling on tneaonline.org. Because TNEA handles multi-document certificate verification online, keep every scan legible, properly ordered, and sized to your active TNEA guideline.',
    steps: [
      'Open the official TNEA portal at https://www.tneaonline.org/ and check the active year’s Information Brochure and Certificate Upload Checklist.',
      'Gather every applicable certificate—Class 10, Class 11/12 mark sheets, Transfer Certificate, Community/Nativity, First Graduate, or Income proof as listed in your brochure.',
      'Prepare each image or PDF locally inside Formzilo using the exact file caps printed on your TNEA upload screen.',
      'Verify every uploaded document opens cleanly in the TNEA candidate dashboard before TFC verification dates.',
    ],
    whyRejected: [
      { reason: 'Blurry Class 12 mark-sheet subject totals or smudged EMIS/registration numbers', detail: 'TFC verifiers must read every digit clearly to calculate engineering cut-off marks accurately. Zoom in at 2× before uploading.' },
      { reason: 'Uploading a missing reverse side on community or transfer certificates', detail: 'Check both front and back pages of every printed certificate before combining them into a single PDF.' },
      { reason: 'Confusing First Graduate / special reservation certificate formats', detail: 'Confirm exact issuing authority and validity rules inside the official TNEA brochure before attaching proof.' },
    ],
    beforeUpload: [
      'Verify active counselling instructions directly on https://www.tneaonline.org/.',
      'Name each certificate PDF clearly by document type so you never attach a TC inside a Community slot.',
      'Check the orientation of every scanned page before finalizing.',
    ],
    mistakes: [
      { mistake: 'Using compressed messaging-app copies of mark sheets forwarded from a parent’s phone.', fix: 'Scan the original printed certificate cleanly in bright daylight for crisp numbers.' },
      { mistake: 'Uploading password-locked DigiLocker or e-certificate PDFs.', fix: 'Confirm every PDF opens without a password prompt before submitting to TNEA.' },
      { mistake: 'Missing the certificate verification correction window.', fix: 'Check your TNEA dashboard messages regularly during verification week.' },
    ],
    deviceTips: {
      phone: ['Use Document Scanner (/document-scanner) in daylight to flatten shadows on large A4 mark sheets.', 'Check EMIS numbers and dates of birth by zooming in closely on each captured image.'],
      laptop: ['Combine front-and-back sheets using Image to PDF (/image-to-pdf) and keep a clearly named counselling folder.', 'Use Tamil or English browser settings comfortably—your files stay local either way.'],
    },
    featuredGuides: [
      { to: '/cgpa-to-percentage-calculator', label: 'CGPA / Percentage Calculator', description: 'Double-check academic mark calculations locally.' },
      { to: '/blog/merge-pdfs-for-exam-uploads', label: 'Ordering Multi-Page Certificate PDFs', description: 'Combine front and back scans cleanly without losing clarity.' },
    ],
    faqs: [
      { question: 'Where do I confirm the active TNEA certificate upload limits?', answer: 'Read the active year’s brochure and upload screen instructions directly at tneaonline.org.' },
      { question: 'Should I scan both sides of my Transfer and Community certificates?', answer: 'Check whether the reverse contains official seals, signatures, or registration notes—if so, include both pages in one upright PDF.' },
      { question: 'Can I combine separate mark-sheet photos into one PDF privately?', answer: 'Yes. Use Image to PDF (/image-to-pdf) and PDF Compressor (/pdf-compressor) inside your browser with zero uploads.' },
      { question: 'Are TNEA student records stored by Formzilo?', answer: 'No. Every conversion and compression runs strictly in your local browser memory.' },
      { question: 'What should I check after uploading to tneaonline.org?', answer: 'Reopen each uploaded preview link inside your dashboard to confirm clarity, orientation, and correct slot placement.' },
    ],
  }),

  mk({
    path: '/gate-photo-resizer',
    intro: 'Prepare digital files locally for GATE (GOAPS) postgraduate engineering registrations without uploading personal records. Each year a different organizing IIT hosts GOAPS with its own brochure annexure, so verify the active organizing IIT portal first and enter limits manually.',
    steps: [
      'Open the active year’s organizing IIT GATE portal (for example https://gate2026.iitg.ac.in/ for the 2026 host listed in our directory) and download the Information Brochure.',
      'Locate the Documents Required & Upload section and note exact permitted formats, size bounds, and certificate rules.',
      'Enter those active values manually into Formzilo and inspect sharpness at full zoom.',
      'Review every uploaded thumbnail inside GOAPS during registration and track defect-rectification emails promptly.',
    ],
    whyRejected: [
      { reason: 'Following outdated instructions from a previous organizing IIT’s website', detail: 'GATE rotates annually among IISc and IITs. Always read the Information Brochure published by the current organizing institute.' },
      { reason: 'Ignoring GOAPS scrutiny/defect messages after submission', detail: 'Organizing institutes often flag unclear images during scrutiny with a short rectification window—check your registered email and GOAPS login regularly.' },
      { reason: 'Poorly lit handwritten scans or tilted ID proof PDFs', detail: 'Ensure crisp contrast and upright orientation so scrutinizers approve documents on the first pass.' },
    ],
    beforeUpload: [
      'Confirm the active organizing IIT host URL and read its current GATE Information Brochure.',
      'Check valid photo ID details match the exact ID you plan to carry into the exam centre.',
      'Keep clean originals archived locally in case GOAPS requests a clearer re-upload during scrutiny.',
    ],
    mistakes: [
      { mistake: 'Using an old year’s GOAPS link bookmarked in the browser.', fix: 'Confirm the active organizing institute portal directly before logging in.' },
      { mistake: 'Ignoring category/PwD certificate issue-date clauses.', fix: 'Read the specific certificate validity annexure inside the current GATE brochure.' },
      { mistake: 'Submitting cropped files without checking the GOAPS preview box.', fix: 'Inspect every preview cleanly at 100% zoom before fee payment.' },
    ],
    deviceTips: {
      phone: ['Capture documents flat in natural indirect light and avoid flash reflections off glossy paper.', 'Keep your GOAPS enrollment ID and email alerts accessible for scrutiny notices.'],
      laptop: ['Keep the current GATE brochure PDF open beside Formzilo while entering manual settings.', 'Verify exported files in an external viewer before uploading to GOAPS.'],
    },
    featuredGuides: [
      { to: '/blog/difference-between-dpi-and-pixels', label: 'Pixels vs. DPI Reference', description: 'Check print headers versus true image detail.' },
      { to: '/blog/light-vs-strong-pdf-compression', label: 'Keeping Certificate PDFs Sharp', description: 'Choose lossless cleanup vs. target-KB compression.' },
    ],
    faqs: [
      { question: 'Why does the official GATE portal URL change each year?', answer: 'GATE rotates annually among IISc and the IITs. Always check the current organizing institute’s Information Brochure before applying.' },
      { question: 'What happens if GOAPS flags my uploaded file as defective?', answer: 'Check your email and GOAPS dashboard promptly, re-prepare a clearer file from your untouched original capture, and upload within the rectification window.' },
      { question: 'Does Formzilo store my GATE photo or ID proof?', answer: 'No. Every local edit happens inside your browser memory with zero uploads.' },
      { question: 'Why are GATE numeric limits entered manually here?', answer: 'Formzilo withholds unverified numeric rules until verified against archived official brochures.' },
      { question: 'Can I reuse this guide for COAP/CCMT counselling later?', answer: 'Use the clean originals archived here, then follow the separate upload instructions published by COAP, CCMT, or individual institutes.' },
    ],
  }),

  mk({
    path: '/lic-photo-resizer',
    intro: 'Prepare digital files locally for LIC AAO, ADO, and Assistant recruitment applications on licindia.in/bottom-links/careers. Recruitment drives vary by post and cadre, so download the active notification PDF first and configure exact limits manually.',
    steps: [
      'Open https://licindia.in/bottom-links/careers and download the active notification PDF for your exact post (AAO, ADO, Assistant, or Specialist).',
      'Read the scanning and upload guidelines annexure carefully, checking every requested slot and handwritten wording clause.',
      'Enter verified limits manually into Formzilo and inspect exported files at full zoom.',
      'Double-check each slot inside the official application portal preview before paying fees.',
    ],
    whyRejected: [
      { reason: 'Reusing an old recruitment declaration wording from a previous LIC drive', detail: 'Verify the exact text printed inside your active notification before scanning any handwritten sheet.' },
      { reason: 'Mixing up AAO, ADO, and Assistant post-specific annexures', detail: 'Always follow the document attached to your exact advertisement number.' },
      { reason: 'Dim, shadowed phone captures causing washed-out strokes', detail: 'Capture in diffused daylight on unruled white paper and inspect legibility before upload.' },
    ],
    beforeUpload: [
      'Verify the active advertisement PDF directly on https://licindia.in/bottom-links/careers.',
      'Label exported files clearly by upload slot so nothing gets attached in the wrong field.',
      'Keep your registered phone and email active for call-letter updates.',
    ],
    mistakes: [
      { mistake: 'Assuming banking blog rules apply identically to every LIC recruitment.', fix: 'Confirm every upload parameter directly in the active LIC PDF.' },
      { mistake: 'Cropping tightly through loops or margins.', fix: 'Leave clean white breathing room around handwritten edges.' },
      { mistake: 'Failing to inspect the final confirmation printout PDF.', fix: 'Save a complete offline copy of your submitted form and fee receipt.' },
    ],
    deviceTips: {
      phone: ['Place white paper sheets flat near window daylight without casting hand shadows.', 'Use short, distinct filenames for mobile upload pickers.'],
      laptop: ['Review each uploaded preview thumbnail at 100% browser zoom.', 'Cross-check experience/qualification entries against original letters before locking submission.'],
    },
    featuredGuides: [
      { to: '/blog/scan-signature-on-phone', label: 'Clean Mobile Signature Scans', description: 'Fix grey paper shadows locally before resizing.' },
      { to: '/blog/government-job-application-document-checklist', label: 'Recruitment Document Checklist', description: 'Keep certificates organized before the closing date.' },
    ],
    faqs: [
      { question: 'Where do I find official LIC recruitment notifications?', answer: 'Download notices exclusively from licindia.in/bottom-links/careers.' },
      { question: 'Do LIC AAO, ADO, and Assistant ads always have identical rules?', answer: 'Always read the exact notification PDF matching your advertisement number instead of assuming.' },
      { question: 'Why does Formzilo use manual configuration here?', answer: 'Unverified numeric rules remain withheld under safe mode until verified against archived official PDFs.' },
      { question: 'Are my LIC application files uploaded to Formzilo?', answer: 'No. All resizing and cleaning occur locally inside your browser.' },
      { question: 'What should I save after submitting my LIC form?', answer: 'Archive your submitted application confirmation PDF and fee receipt safely offline.' },
    ],
  }),

  mk({
    path: '/passport-seva-photo',
    intro: 'Prepare digital portraits locally for reference or printable sheets alongside Indian Passport Seva (passportindia.gov.in) workflows. Because Passport Seva PSK/POPSK appointments capture live photographs at the counter while some online flows request attachments, check your exact checklist first.',
    steps: [
      'Open the official Passport Seva portal at https://www.passportindia.gov.in/ and consult the Document Advisor for your application type (Fresh, Re-issue, Tatkaal, Minor, or Police Clearance).',
      'Confirm whether your appointment relies on live capture at the PSK/POPSK counter or requests a physical print/digital file.',
      'If a physical print or digital upload is requested in your specific workflow, enter the exact official specifications manually inside Formzilo.',
      'Check original address, birth-date, and annexure documents calmly before attending your appointment slot.',
    ],
    whyRejected: [
      { reason: 'Assuming a home-edited file replaces mandatory PSK/POPSK counter biometrics', detail: 'Standard Indian passport appointments capture applicant photographs and biometrics directly inside the Passport Seva Kendra. Always verify what your specific appointment slip requests.' },
      { reason: 'Confusing Indian domestic Passport Seva with overseas Embassy/VFS consular rules', detail: 'Applicants renewing abroad through consulates or VFS/BLS follow mission-specific checklists rather than domestic PSK flows.' },
      { reason: 'Submitting glossy glare or altered backgrounds when prints are requested (e.g., minor/special cases)', detail: 'Use natural lighting against a plain wall and print cleanly without beauty filters.' },
    ],
    beforeUpload: [
      'Verify your exact document checklist via the Document Advisor on https://www.passportindia.gov.in/.',
      'Confirm whether your application is domestic PSK/POPSK or overseas mission/VFS.',
      'Verify spelling across Aadhaar, PAN, Voter ID, and birth/school certificates prior to slot booking.',
    ],
    mistakes: [
      { mistake: 'Bringing edited prints where unedited live capture or specific annexures apply.', fix: 'Read the appointment confirmation SMS/PDF instructions carefully.' },
      { mistake: 'Using an unofficial lookalike passport website charging extra service fees.', fix: 'Always verify the authentic passportindia.gov.in domain before logging in or paying.' },
      { mistake: 'Arriving at PSK without original copies of uploaded or declared address/ID proofs.', fix: 'Carry original documents plus clean self-attested photocopies as listed by the Document Advisor.' },
    ],
    deviceTips: {
      phone: ['Use Passport Seva Document Advisor on your phone first to confirm exact proofs needed.', 'Keep your ARN (Application Reference Number) confirmation accessible for slot entry.'],
      laptop: ['Download your appointment receipt PDF and save clean supporting document scans locally.', 'Use Print View at 100% Actual Size if printing a permitted sheet.'],
    },
    featuredGuides: [
      { to: '/blog/how-to-take-passport-photo-at-home', label: 'Clean Home Portrait Lighting Tips', description: 'Avoid shadows, glare, and lens distortion.' },
      { to: '/official-portals', label: 'Official Government Portals Directory', description: 'Verify authentic .gov.in domains before paying fees.' },
    ],
    faqs: [
      { question: 'Does Passport Seva still take my photo live at the PSK/POPSK counter?', answer: 'Yes for standard domestic appointments. Always check the official Document Advisor and your appointment receipt for whether prints or digital uploads are needed for your specific case (such as infants or overseas missions).' },
      { question: 'Are overseas Indian passport renewals different from domestic PSK rules?', answer: 'Yes. Missions abroad and partners like VFS/BLS publish separate checklists. Verify directly on the relevant embassy/consulate site.' },
      { question: 'How do I avoid fake Passport Seva websites?', answer: 'Confirm the address bar shows passportindia.gov.in before entering personal data or paying fees.' },
      { question: 'Does Formzilo store my passport documents?', answer: 'No. Everything executes locally inside your browser tab.' },
      { question: 'Can I compress address-proof PDFs privately if needed?', answer: 'Yes. Use PDF Compressor (/pdf-compressor) locally without uploading sensitive records.' },
    ],
  }),

  mk({
    path: '/rrb-photo-resizer',
    intro: 'Prepare permitted digital uploads locally for Railway Recruitment Board (RRB) NTPC applications on rrbapply.gov.in. Because each CEN defines its own live-capture vs. file-upload clauses, verify the active NTPC notification PDF first and configure only permitted files manually.',
    steps: [
      'Open https://www.rrbapply.gov.in/ and download the active NTPC Centralized Employment Notice (CEN) PDF.',
      'Check graduate vs. undergraduate post eligibility, live-capture instructions, and permitted manual upload slots.',
      'For permitted manual files, enter the exact CEN specifications inside Formzilo and inspect legibility.',
      'Review RRB zone selection, exam language, and all preview screens carefully before locking payment.',
    ],
    whyRejected: [
      { reason: 'Attempting to attach a static image where live portal capture applies', detail: 'Complete mandatory live capture inside rrbapply.gov.in under even daylight rather than trying to substitute an older image.' },
      { reason: 'Mixing up NTPC Graduate and Undergraduate CEN rules', detail: 'Verify post eligibility, age cut-offs, and upload annexures inside the specific CEN matching your target post.' },
      { reason: 'Uploading dim, crooked handwritten scans or blurry supporting PDFs', detail: 'Check every preview closely at 100% zoom before submitting.' },
    ],
    beforeUpload: [
      'Confirm active CEN instructions directly on https://www.rrbapply.gov.in/.',
      'Check degree/Class 12 dates match the active cut-off clause.',
      'Keep clean originals archived for CBAT/CBT-2/document verification stages.',
    ],
    mistakes: [
      { mistake: 'Relying on outdated RRB dimensions from earlier years.', fix: 'Verify every requirement inside the current CEN PDF.' },
      { mistake: 'Selecting the wrong exam language or regional RRB zone hastily.', fix: 'Review your zone and language choices carefully before clicking final submit.' },
      { mistake: 'Deleting your confirmation printout PDF after fee payment.', fix: 'Store an offline copy alongside your registration number.' },
    ],
    deviceTips: {
      phone: ['Grant browser camera permission only to rrbapply.gov.in if live capture is requested.', 'Scan supporting documents flat in shaded daylight without flash glare.'],
      laptop: ['Keep the active NTPC CEN PDF open beside Formzilo for easy cross-checking.', 'Verify uploaded preview thumbnails cleanly on a full screen.'],
    },
    deepDiveSections: [
      {
        title: 'NTPC preparation: keep the selected post tied to its own CEN',
        intro: 'RRB NTPC can include graduate and undergraduate post groups. The applicable eligibility wording, post choices, and upload instructions come from the exact active CEN and portal screen, so this guide does not provide a shared numeric preset.',
        bullets: [
          'Record the CEN and post group you are applying under before preparing documents. Keep this checklist separate from an RRB Level 1 / Group D application.',
          'Match education and other application entries to the applicant’s records and the active CEN cut-off wording; do not infer eligibility from a post title alone.',
          'Review zone, exam-language, and post selections in the official summary. For any later stage named by the notice, follow the instructions for that specific post and cycle.',
        ],
        templateBox: {
          label: 'Practical example — NTPC post cross-check',
          text: 'Active NTPC CEN → chosen graduate/undergraduate post → compare each portal field with the notice and applicant record → prepare only permitted upload slots → save the final summary.',
        },
      },
      {
        title: 'Troubleshooting an NTPC post or document mismatch',
        intro: 'A document or post option from one NTPC CEN should not be assumed to apply to another. Recheck the active notice whenever the portal screen and your saved checklist disagree.',
        bullets: [
          'If the post group, qualification field, or upload slot is unexpected, verify the CEN title and post selection at the official portal before continuing.',
          'If a scan is difficult to read, review the source at full zoom and use a suitable local document tool only when a file upload is permitted.',
          'If live capture is requested, complete it in the official portal and do not substitute a previously prepared image.',
        ],
      },
    ],
    featuredGuides: [
      { to: '/blog/avoid-common-application-rejections', label: 'Avoiding Common Exam Rejections', description: 'Check clarity, orientation, and data accuracy before submitting.' },
      { to: '/age-eligibility-calculator', label: 'Age Eligibility Calculator', description: 'Check exact age against any active notice cut-off date.' },
      { to: '/exam-notifications', label: 'Exam Notifications', description: 'Find the active NTPC CEN and cycle notice.' },
      { to: '/official-portals', label: 'Official Portals', description: 'Use official RRB links for the active application.' },
    ],
    faqs: [
      { question: 'Where are official RRB NTPC notices published?', answer: 'Check rrbapply.gov.in and your regional official RRB website exclusively.' },
      { question: 'Do Graduate and Undergraduate NTPC CENs share identical dates or clauses?', answer: 'No—each CEN can carry distinct eligibility dates and upload notes. Always verify the exact CEN PDF.' },
      { question: 'Does Formzilo store my NTPC application files?', answer: 'No. Local browser processing keeps all files on your device.' },
      { question: 'What if the RRB portal mandates live camera capture?', answer: 'Complete that capture directly inside rrbapply.gov.in using bright, even front lighting.' },
      { question: 'Why must I type dimensions manually here?', answer: 'Formzilo withholds unverified numeric rules until checked against archived official notices.' },
      { question: 'Can I use my Group D checklist for an NTPC application?', answer: 'Keep them separate. Group D and NTPC have different CENs and application contexts; check the exact active NTPC notice and selected post before preparing a file list.' },
      { question: 'Does this tool determine whether I qualify for a Graduate or Undergraduate NTPC post?', answer: 'No. Compare your records with the active NTPC CEN and official application guidance. The image workspace does not assess educational or other eligibility.' },
    ],
  }),

  mk({
    path: '/sbi-po-clerk-kit',
    intro: 'Prepare digital files locally for State Bank of India (SBI PO, Junior Associate / Clerk, and Specialist Officer) applications on sbi.co.in/web/careers. Because SBI posts publish distinct advertisement PDFs and declaration wording, read your active notice first and enter limits manually.',
    steps: [
      'Open https://sbi.co.in/web/careers and download the active advertisement PDF for your exact post (PO, Clerk/JA, or SO).',
      'Locate the Guidelines for Scanning and Upload annexure and note every required slot plus exact handwritten declaration text.',
      'Prepare each slot individually inside Formzilo using manual values from your active advertisement PDF.',
      'Inspect every preview box on the SBI registration portal before paying fees.',
    ],
    whyRejected: [
      { reason: 'Reusing an IBPS or old SBI declaration sentence without checking wording', detail: 'Even small wording differences in handwritten declarations can cause scrutiny issues. Copy strictly from your active SBI advertisement.' },
      { reason: 'Mixing Specialist Officer (SO) supporting PDF uploads with PO/Clerk image slots', detail: 'SO recruitments often request experience certificates, resumes, and brief write-ups as separate PDFs—keep filenames clearly organized.' },
      { reason: 'Grey shadows across white handwritten sheets after indoor flash photos', detail: 'Photograph in soft indirect daylight and inspect crisp ink edges at 100% zoom.' },
    ],
    beforeUpload: [
      'Verify active rules directly in the advertisement PDF at https://sbi.co.in/web/careers.',
      'Label every exported slot file clearly so nothing is swapped during upload.',
      'Confirm experience/category certificates match your exact SBI cut-off dates.',
    ],
    mistakes: [
      { mistake: 'Assuming SBI PO, Clerk, and SO recruitments share identical upload lists.', fix: 'Read the specific advertisement number PDF for every post you apply to.' },
      { mistake: 'Uploading a tiny compressed WhatsApp image instead of a clear original.', fix: 'Start from an original daylight capture for sharp strokes and legible edges.' },
      { mistake: 'Closing your browser without saving the submitted application PDF.', fix: 'Save your final registration form and e-receipt offline immediately.' },
    ],
    deviceTips: {
      phone: ['Keep paper flat against a table near window light when capturing handwritten sheets.', 'Double-check mobile filenames before tapping Upload inside the portal.'],
      laptop: ['Open the SBI PDF annexure beside Formzilo to enter exact verified limits manually.', 'Inspect SO resume/experience PDFs at 2× zoom before attaching.'],
    },
    featuredGuides: [
      { to: '/blog/scan-signature-on-phone', label: 'Scanning Clean Signatures on Mobile', description: 'Fix shadows and low-contrast paper scans locally.' },
      { to: '/resume-maker', label: 'ATS-Friendly Resume Builder', description: 'Prepare a clean single-column CV for SBI SO or interview stages.' },
    ],
    faqs: [
      { question: 'Where do I confirm official SBI recruitment specifications?', answer: 'Download the active advertisement PDF directly from sbi.co.in/web/careers.' },
      { question: 'Are SBI SO upload checklists different from PO or Clerk?', answer: 'Often yes—SO posts typically require additional resume, brief-profile, or experience certificate PDFs.' },
      { question: 'Should I verify the handwritten declaration wording for each SBI drive?', answer: 'Yes. Always copy the exact sentence shown in your active advertisement PDF.' },
      { question: 'Does Formzilo store my SBI files?', answer: 'No. Every local edit executes inside your browser memory.' },
      { question: 'Why doesn’t Formzilo auto-fill SBI limits?', answer: 'Formzilo withholds unverified numeric rules until verified against archived official notices.' },
    ],
  }),

  mk({
    path: '/tnpsc-group-4-photo',
    intro: 'Prepare digital files locally for TNPSC Combined Civil Services Examination (Group IV & VAO) applications through tnpsc.gov.in and apply.tnpscexams.in. Because Group 4 updates follow TNPSC OTR rules and cycle-specific notices, check your active PDF first and enter values manually.',
    steps: [
      'Download the active Group IV / VAO notification PDF from https://www.tnpsc.gov.in/ and log into your OTR profile only at https://apply.tnpscexams.in/.',
      'Check whether your active notice asks you to refresh your OTR files or includes any optional name-and-date strip wording.',
      'Enter the exact verified parameters manually inside Formzilo and inspect clarity before exporting.',
      'Verify Tamil/English name spelling, PSTM/community certificate numbers, and preview thumbnails before locking submission.',
    ],
    whyRejected: [
      { reason: 'Submitting outdated OTR details without reviewing your active Group IV notice', detail: 'TNPSC links individual Group IV applications to your existing OTR profile. Verify current uploads and certificates before final payment.' },
      { reason: 'Mismatched Tamil/English spelling or certificate serial numbers', detail: 'Double-check community, PSTM, and SSLC details against original certificates to prevent verification-stage queries.' },
      { reason: 'Shadows, ruled notebook lines, or cropped ink strokes on white paper scans', detail: 'Capture in even window daylight on unruled white sheets and inspect at 100% zoom.' },
    ],
    beforeUpload: [
      'Read the active Group IV notification PDF directly on https://www.tnpsc.gov.in/.',
      'Confirm PSTM (if applicable) and community certificates are current and legible.',
      'Double-check whether your active cycle requests a date/name strip before enabling any text overlay.',
    ],
    mistakes: [
      { mistake: 'Enabling a name/date strip blindly from an old blog guide without checking the active notice.', fix: 'Confirm in the active TNPSC Group IV notification PDF first.' },
      { mistake: 'Using an unofficial portal instead of apply.tnpscexams.in.', fix: 'Always verify the domain before entering OTR credentials or Aadhaar details.' },
      { mistake: 'Leaving out saved copies of your TNPSC acknowledgement PDF.', fix: 'Download and store your completed Group IV summary offline.' },
    ],
    deviceTips: {
      phone: ['Keep your phone directly overhead in natural light when scanning certificates or white paper sheets.', 'Switch Formzilo to Tamil UI anytime via the language menu—your selected file stays private in browser memory.'],
      laptop: ['Keep your Group IV notification PDF open next to apply.tnpscexams.in and Formzilo to double-check every limit.', 'Verify every uploaded preview thumbnail carefully before locking the form.'],
    },
    featuredGuides: [
      { to: '/tnpsc-photo-resizer', label: 'General TNPSC OTR Preparation Kit', description: 'Broader TNPSC portal checklist and manual workspace.' },
      { to: '/tamil-typing-test', label: 'Tamil Typing Practice Tool', description: 'Offline Tamil Unicode typing practice.' },
    ],
    faqs: [
      { question: 'Is TNPSC Group 4 submitted through the TNPSC OTR portal?', answer: 'Yes. Verify notices on tnpsc.gov.in and log into your OTR profile on apply.tnpscexams.in.' },
      { question: 'Should I automatically add a name and date strip for Group 4?', answer: 'Only if your active Group IV notification PDF explicitly instructs you to do so. Confirm first before enabling the optional strip.' },
      { question: 'Why are conflicting historical TNPSC numbers hidden here?', answer: 'Formzilo withholds unverified and conflicting specifications until verified against archived official notices.' },
      { question: 'Can I prepare Group 4 supporting PDFs privately on Formzilo?', answer: 'Yes. Image to PDF (/image-to-pdf) and PDF Compressor (/pdf-compressor) run locally in your browser.' },
      { question: 'Are my TNPSC files uploaded to Formzilo servers?', answer: 'No. Zero files leave your device during processing.' },
    ],
  }),

  mk({
    path: '/tnusrb-photo-resizer',
    intro: 'Prepare digital application files locally for Tamil Nadu Uniformed Services Recruitment Board (TNUSRB SI, PC, Fireman, Jail Warder) portals at tnusrb.tn.gov.in. Verify your active recruitment notification PDF first and type the exact limits manually into the local workspace.',
    steps: [
      'Download the active recruitment notification and information brochure directly from https://www.tnusrb.tn.gov.in/.',
      'Check all required certificate slots (SSLC, HSC/Degree, Community, PSTM, NCC/NSS/Sports where applicable) alongside permitted upload specs.',
      'Enter verified limits manually inside Formzilo and inspect sharp readability at full zoom.',
      'Review every uploaded file preview on tnusrb.tn.gov.in before completing online payment.',
    ],
    whyRejected: [
      { reason: 'Blurry or partial scans of NCC, NSS, Sports, or PSTM certificates', detail: 'Special-quota and extra-mark claims depend on crystal-clear certificates readable down to serial numbers and official stamps.' },
      { reason: 'Mixing up SI (Taluk/AR/TSP) brochures with Common Recruitment (PC/Fireman/Warders) brochures', detail: 'Each TNUSRB drive issues its own brochure and deadline schedule—verify strictly inside the one matching your application.' },
      { reason: 'Submitting phone captures with glare or clipped page edges', detail: 'Flatten documents under indirect daylight and include complete borders before exporting.' },
    ],
    beforeUpload: [
      'Read the active brochure on https://www.tnusrb.tn.gov.in/ end-to-end.',
      'Check physical eligibility notes and post-preference order carefully before locking.',
      'Confirm every certificate PDF opens clearly with zero password lock.',
    ],
    mistakes: [
      { mistake: 'Using an unverified size list from a previous year’s police recruitment video.', fix: 'Enter exact limits directly from your active TNUSRB brochure.' },
      { mistake: 'Missing one side of a stamped sports/community certificate.', fix: 'Include both front and back if the reverse contains stamps, signatures, or dates.' },
      { mistake: 'Leaving out saved copies of your submitted application receipt.', fix: 'Archive your application number and PDF summary safely offline.' },
    ],
    deviceTips: {
      phone: ['Use Document Scanner (/document-scanner) in daylight for clean, flat certificate PDFs.', 'Verify every printed digit at full zoom before selecting Upload.'],
      laptop: ['Name certificate files distinctly (e.g., sslc, community, pstm) so slots never get confused.', 'Confirm you are on tnusrb.tn.gov.in before entering personal information.'],
    },
    featuredGuides: [
      { to: '/blog/merge-pdfs-for-exam-uploads', label: 'Combining Front & Back Certificates Cleanly', description: 'Keep official stamps readable inside merged PDFs.' },
      { to: '/blog/avoid-common-application-rejections', label: 'Preventing Application Verification Errors', description: 'Final checklist before locking payment.' },
    ],
    faqs: [
      { question: 'Where do I confirm current TNUSRB upload requirements?', answer: 'Download the active recruitment notification and brochure directly from tnusrb.tn.gov.in.' },
      { question: 'Do TNUSRB SI and PC recruitments use the same brochure?', answer: 'No—each recruitment drive publishes its own brochure. Always follow your exact active notification.' },
      { question: 'Should I scan the reverse side of NCC/Sports/Community certificates?', answer: 'Yes whenever stamps, signatures, or serial dates appear on the reverse.' },
      { question: 'Does Formzilo store TNUSRB candidate documents?', answer: 'No. Every tool runs locally inside your browser tab.' },
      { question: 'Why must I enter dimensions manually on this page?', answer: 'Unverified numeric limits remain withheld under safe mode until verified against official notices.' },
    ],
  }),

  mk({
    path: '/trb-photo-resizer',
    intro: 'Prepare digital application files locally for Tamil Nadu Teachers Recruitment Board (TN TRB — PG Assistant, TNTET, UG TRB, Polytechnic, Assistant Professor) portals at trb.tn.gov.in. Verify your specific examination notification first and enter exact limits manually.',
    steps: [
      'Open https://www.trb.tn.gov.in/ and download the active notification PDF for your exact teaching cadre (e.g., TNTET, PG TRB, UG TRB, or Assistant Professor).',
      'List every educational, B.Ed./TET, community, PSTM, and experience certificate required for that specific notification.',
      'Enter verified limits manually inside Formzilo and inspect exported files closely at full zoom.',
      'Check every uploaded preview link inside the TRB candidate login before closing submission.',
    ],
    whyRejected: [
      { reason: 'Combining missing semester mark sheets or omitting B.Ed./TET pass proofs', detail: 'TRB applications frequently require multiple academic stages in chronological order. Verify all pages are present and legible.' },
      { reason: 'Confusing TNTET rules with PG TRB or UG TRB notifications', detail: 'Each TRB notification sets its own qualification cut-off dates and certificate checklists.' },
      { reason: 'Low-contrast scans of older laminated degree or teaching certificates', detail: 'Overhead bulb glare hides fine registration digits on laminated sheets—shoot in shaded natural window light.' },
    ],
    beforeUpload: [
      'Read the active notification PDF directly on https://www.trb.tn.gov.in/.',
      'Check equivalence G.O. notes if your degree title differs slightly from the advertised subject.',
      'Verify every scanned PDF opens without a password prompt.',
    ],
    mistakes: [
      { mistake: 'Using an unverified size template shared in social groups.', fix: 'Confirm every value directly inside your active TRB PDF and enter it manually.' },
      { mistake: 'Leaving out the reverse side of university degree or equivalence certificates.', fix: 'Include both sides whenever official seals or notes appear on the back.' },
      { mistake: 'Waiting until the last evening to organize 5–8 academic PDFs.', fix: 'Scan, check, and name every file cleanly several days ahead of the deadline.' },
    ],
    deviceTips: {
      phone: ['Hold your phone slightly angled away from ceiling bulbs if scanning glossy or laminated university certificates.', 'Store clean originals separately for post-exam certificate verification (CV).'],
      laptop: ['Keep the active TRB notification PDF open beside Formzilo to double-check every requirement.', 'Reopen each uploaded preview inside your TRB login to confirm orientation and legibility.'],
    },
    featuredGuides: [
      { to: '/blog/scan-documents-on-phone-pdf', label: 'Scanning Academic Certificates Clearly', description: 'Even daylight capture without glare or shadows.' },
      { to: '/pdf-merger', label: 'Merge Multi-Page Degree PDFs Locally', description: 'Order semester mark sheets chronologically offline.' },
    ],
    faqs: [
      { question: 'Where are official TN TRB notifications published?', answer: 'Check trb.tn.gov.in exclusively for active notifications, corrigenda, and application portals.' },
      { question: 'Do TNTET, PG TRB, and UG TRB share identical upload checklists?', answer: 'No. Always follow the specific notification PDF and annexures matching your target examination.' },
      { question: 'Can I merge semester mark sheets into one PDF privately?', answer: 'Yes. Use PDF Merger (/pdf-merger) and PDF Compressor (/pdf-compressor) locally in your browser.' },
      { question: 'Does Formzilo store academic certificates?', answer: 'No. All file operations run strictly inside your browser memory.' },
      { question: 'Why doesn’t this page prefill TRB dimensions?', answer: 'Formzilo withholds unverified numeric rules until formally checked against archived official notices.' },
    ],
  }),
];
