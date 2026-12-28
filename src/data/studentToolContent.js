/**
 * Original 500-700 word editorial content, common mistakes, limitations, tips,
 * privacy notes, and 5+ FAQs for every Student & Everyday Tool route.
 */

const LOCAL_PRIVACY =
  'Everything in this tool executes inside your browser RAM and localStorage (when you save drafts or history). Zero resumes, photos, typing logs, QR payloads, or study timetables are ever uploaded to a server.';

function buildToolEditorial({
  whatItDoes,
  whyAndWhen,
  howToTitle,
  steps,
  guidanceTitle,
  guidancePoints,
  commonMistakes,
  limitationsTitle,
  limitations,
  faqs,
  formatComparison,
  comparisonTitle,
  inputLabel,
  outputLabel,
  modeComparison,
}) {
  return {
    ...(whyAndWhen ? { whyAndWhen } : {}),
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
    ...(Array.isArray(formatComparison) && formatComparison.length
      ? { formatComparison, comparisonTitle, inputLabel, outputLabel }
      : {}),
    ...(Array.isArray(modeComparison) && modeComparison.length ? { modeComparison } : {}),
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
      'Mirror 8–12 keywords from the job description inside a dedicated Skills block instead of hiding them inside long paragraphs.',
      'Use a professional file name (Firstname_Lastname_Role.pdf) and re-export the PDF after every major edit.',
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
    comparisonTitle: 'ATS Resume Format Comparison',
    inputLabel: 'Approach',
    outputLabel: 'ATS Outcome',
    formatComparison: [
      { aspect: 'Single-column text', inputValue: 'Linear top-to-bottom blocks', outputValue: 'Parsed in reading order by most ATS engines' },
      { aspect: 'Photo toggle', inputValue: 'Optional candidate photo', outputValue: 'Keep off for corporate ATS portals' },
      { aspect: 'Export format', inputValue: 'Selectable PDF or editable DOCX', outputValue: 'Copyable text with no tables or scans' },
      { aspect: 'Section headings', inputValue: 'Standard Summary/Education/Projects labels', outputValue: 'Easier automatic field mapping' },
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
    whyAndWhen:
      'Use this preset-driven builder when you are preparing for campus placements, internships, or your first government application and do not yet have full-time work experience. It is built around academic evidence—degree, CGPA, projects, certifications, and workshops—and guides you to a clean one-page document. It is less useful for senior professionals who need multi-page leadership narratives, but it removes the blank-page problem for students writing a resume for the first time.',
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
      'Quantify project impact (users served, accuracy percentage, hours saved, team size) so recruiters can judge scope without an interview.',
      'Use the Government Application preset for PSU and bio-data formats that expect father’s name, date of birth, and a signed declaration line.',
      'Keep body text around 10.5–11pt with margins near 0.75 inch so the One-Page Fit helper has realistic room to work.',
      'Rename the downloaded file as Name_Role_College.pdf before uploading to a job portal or emailing a recruiter.',
      'Tailor the top three skills and the two-line objective for every campus drive instead of reusing one generic copy.',
    ],
    commonMistakes: [
      'Writing a long generic Career Objective copied from a template instead of a 2-line role-focused summary.',
      'Listing school marks without college project outcomes or technical tools used.',
      'Pasting the same resume into every campus drive without swapping the objective and top three skills for each role.',
      'Adding a photograph to corporate applications where the recruiter explicitly requested a photo-free PDF.',
      'Hiding projects inside a paragraph instead of giving each project a title, two bullets, and a technology line.',
    ],
    comparisonTitle: 'Which Fresher Preset Should You Pick?',
    modeComparison: [
      { mode: 'Campus Placement', bestFor: 'Final-year students in on-campus drives', tradeoff: 'Prioritises education, projects, and skills; limited space for long experience.' },
      { mode: 'Internship', bestFor: 'First or second-year students seeking internships', tradeoff: 'Highlights coursework and availability; may look thin for full-time roles.' },
      { mode: 'Government Application', bestFor: 'PSU, board, and bio-data style applications', tradeoff: 'Adds personal and declaration fields; less suitable for private tech recruiters.' },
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
    whyAndWhen:
      'Choose this builder when you are applying through a corporate careers portal, campus ATS, or recruiter inbox that screens hundreds of PDFs automatically. Keyword clarity and machine-readable text matter more than decoration here, so the output stays single-column with standard headings. It is less suitable for creative portfolios or design roles that explicitly invite an illustrated PDF, and it cannot replace human proofreading of your achievements.',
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
      'Put the target job title in your summary line so the first parsed paragraph already matches the role.',
      'Use standard month-year date formats (Jan 2025 – Apr 2025) because inconsistent date strings confuse parsers.',
      'Keep contact details as plain text—email, phone, city, and one portfolio link—not inside an image or text box.',
      'List skills as a comma-separated line with both acronyms and full forms (SQL, Structured Query Language) to match recruiter searches.',
      'Name sections with conventional labels such as Education, Experience, Projects, and Skills instead of creative headings.',
    ],
    commonMistakes: [
      'Using multi-column sidebars or tables that cause ATS software to merge left and right lines together.',
      'Exporting resumes as flattened PNG/JPG screenshots inside a PDF wrapper.',
      'Naming sections "My Journey" or "What I Bring" instead of standard Education, Experience, and Projects headings.',
      'Using icon-only contact rows that look clean visually but disappear when the file is parsed as text.',
      'Relying on skill-rating bars or percentage graphics that carry no machine-readable keyword value.',
    ],
    comparisonTitle: 'ATS-Safe vs Risky Resume Choices',
    inputLabel: 'Resume element',
    outputLabel: 'ATS-safe choice',
    formatComparison: [
      { aspect: 'Layout', inputValue: 'Single column, top-to-bottom', outputValue: 'Two-column sidebar or nested table' },
      { aspect: 'Section headings', inputValue: 'Summary, Education, Projects, Skills', outputValue: 'Creative headings with icons' },
      { aspect: 'Dates', inputValue: 'Month YYYY (Jan 2025 – Apr 2025)', outputValue: 'Inconsistent or numeric-only dates' },
      { aspect: 'Skills', inputValue: 'Comma-separated keyword line', outputValue: 'Rating bars or tag graphics' },
      { aspect: 'File format', inputValue: 'Selectable-text PDF or DOCX', outputValue: 'Flattened image PDF or scan' },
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
    whyAndWhen:
      'Apple iPhones and iPads save camera portraits by default in High Efficiency Image Container (.heic / .heif) format to save phone storage. While HEIC looks crisp on iOS, almost every Indian government recruitment portal (TNPSC, UPSC, SSC, IBPS, NTA), university admission form, and Windows desktop viewer rejects .heic uploads immediately. Simply renaming .heic to .jpg in a file manager fails because portals inspect internal binary headers rather than file extensions. Formzilo decodes HEIC images locally inside your browser using lazy-loaded heic2any, strips sensitive GPS/camera EXIF tags if desired, and encodes genuine JFIF .jpg files—perfect for single portraits or batch iPhone folders.',
    inputLabel: 'iPhone HEIC / HEIF',
    outputLabel: 'Universal JFIF JPG',
    formatComparison: [
      { aspect: 'Compression & Format', inputValue: 'HEVC-based .heic container', outputValue: 'Standard JFIF .jpg (FF D8 FF)' },
      { aspect: 'Portal Compatibility', inputValue: 'Rejected by most exam & visa portals', outputValue: 'Accepted across Indian & global portals' },
      { aspect: 'Privacy & EXIF Tags', inputValue: 'Contains GPS, device model & serial', outputValue: 'Optional EXIF strip removes GPS & tags' },
      { aspect: 'Batch Export', inputValue: 'Multiple individual iPhone photos', outputValue: 'Single JPGs or one bundled ZIP archive' },
    ],
    howToTitle: 'How to Convert iPhone HEIC Photos to JPG in 4 Steps',
    steps: [
      'Drop one or more .heic or .heif photographs from your iPhone, Mac, or cloud backup into the drop zone.',
      'Choose your JPEG quality slider (88% default keeps facial details sharp) and optional max pixel width.',
      'Keep Strip EXIF Metadata enabled if you want GPS coordinates and camera serial tags removed before uploading.',
      'Click Convert Files, inspect the before/after byte sizes, and download individual JPGs or one ZIP archive.',
    ],
    guidanceTitle: 'Tips for iPhone Exam & Visa Photos',
    guidancePoints: [
      'After converting HEIC to JPG, open Custom KB Resizer or your Exam Kit if the portal also requires exact 276 × 354 px or 20–50 KB bounds.',
      'Sequential browser decoding prevents mobile RAM spikes when converting 10+ high-resolution iPhone photos together.',
    ],
    commonMistakes: [
      'Manually renaming photo.heic to photo.jpg—portals detect the mismatching HEIF header and reject the upload.',
      'Uploading unstripped iPhone photos carrying home GPS coordinates onto public scholarship or job forms.',
    ],
    limitationsTitle: 'Browser HEIC Limits',
    limitations: [
      'Decoding 48 MP ProRAW/HEIC files in JavaScript takes 2–4 seconds per photo on budget phones.',
      'Paired Live Photo .mov video clips are ignored; only the still photograph is converted.',
    ],
    flowBanner: true,
    faqs: [
      {
        question: 'Why do Indian exam portals reject iPhone HEIC photos even if I rename them to .jpg?',
        answer:
          'Portal validators inspect the internal binary header bytes of a file. A renamed .heic file still starts with an ISOBMFF ftyp/heic signature instead of a JPEG FF D8 FF signature, so only a real re-encode produces a valid JPG.',
      },
      {
        question: 'Does converting HEIC to JPG strip my home GPS location?',
        answer:
          'Yes. When Strip EXIF Metadata is enabled (default), HTML5 Canvas re-encoding removes GPS coordinates, camera model, and timestamps cleanly.',
      },
      {
        question: 'Can I batch convert dozens of iPhone photos and download one ZIP?',
        answer:
          'Yes. Select multiple .heic files together, convert them locally, and click Download All (ZIP) to save them in a single archive.',
      },
      {
        question: 'Does this HEIC converter work on Android Chrome and Windows?',
        answer:
          'Yes. Because decoding runs inside WebAssembly/JavaScript in your browser, you can open iPhone .heic files on Windows or Android without installing codecs.',
      },
      {
        question: 'Are my iPhone photos uploaded to any server?',
        answer:
          'No. All HEIC decoding, Canvas rendering, and ZIP packaging run 100% locally inside your browser memory.',
      },
    ],
  }),

  'webp-to-jpg': buildToolEditorial({
    whyAndWhen:
      'Modern websites, Chrome/Edge "Save image as...", and WhatsApp Web frequently save downloaded images in Google’s .webp format because WebP files are smaller on the web. However, almost all Indian exam application portals, banking KYC forms, resume builders, and older desktop office suites still reject .webp files and strictly require .jpg. Worse, WebP images with transparent backgrounds can turn black or fail to preview if converted carelessly. Formzilo’s WebP to JPG Converter decodes .webp files locally via HTML5 Canvas, fills any transparent regions with your chosen solid background color (white by default), and exports clean, universally compatible JFIF .jpg files.',
    inputLabel: 'WebP (.webp)',
    outputLabel: 'Standard JPG (.jpg)',
    formatComparison: [
      { aspect: 'Primary Purpose', inputValue: 'Modern web delivery format', outputValue: 'Universal photo & portal upload format' },
      { aspect: 'Transparency Handling', inputValue: 'Supports alpha transparency', outputValue: 'Flattened onto chosen fill color (white default)' },
      { aspect: 'Portal Acceptance', inputValue: 'Rejected by most exam & KYC portals', outputValue: 'Accepted across all standard image uploaders' },
      { aspect: 'Metadata & Output', inputValue: 'May carry XMP/EXIF chunks', outputValue: 'Clean stripped JPG or batch ZIP' },
    ],
    howToTitle: 'How to Convert WebP to JPG in 4 Steps',
    steps: [
      'Drop one or more .webp images saved from Chrome, WhatsApp Web, or a website into the upload zone.',
      'Select JPEG quality (85–90% recommended) and confirm the background fill color (#FFFFFF white default for transparent WebPs).',
      'Optionally set a maximum pixel width if the source image is oversized for your target form.',
      'Click Convert Files, compare original vs. JPG sizes, and download individual JPGs or a batch ZIP.',
    ],
    guidanceTitle: 'WebP Conversion Tips',
    guidancePoints: [
      'Always use a pure white (#FFFFFF) background fill when converting transparent WebP signatures, stamps, or logos to JPG.',
      'Canvas re-encoding automatically strips embedded web XMP/EXIF chunks.',
    ],
    commonMistakes: [
      'Uploading .webp files directly—or renaming .webp to .jpg—on legacy exam forms that check JPEG FF D8 headers.',
      'Leaving transparent WebP backgrounds unfilled in tools that default alpha pixels to solid black.',
    ],
    limitationsTitle: 'WebP Notes',
    limitations: [
      'Animated WebP files export their first static frame when converted to JPEG.',
    ],
    flowBanner: true,
    faqs: [
      {
        question: 'Why does Chrome or WhatsApp Web save images as .webp instead of .jpg?',
        answer: 'Websites and messaging web apps serve WebP to reduce bandwidth, even though many recruitment portals and PDF tools still require .jpg.',
      },
      {
        question: 'What happens to transparent areas in a WebP file when converted to JPG?',
        answer: 'Because JPEG does not support transparency, Formzilo paints transparent pixels onto your chosen solid background color (white by default) instead of turning them black.',
      },
      {
        question: 'Does renaming a .webp file to .jpg work for exam forms?',
        answer: 'No. Portal uploaders inspect internal file bytes and reject RIFF/WEBP headers disguised with a .jpg filename.',
      },
      {
        question: 'Can I batch convert multiple WebP images offline?',
        answer: 'Yes. Drop multiple WebP files, convert them locally in your browser, and download a single ZIP archive.',
      },
      {
        question: 'Are my WebP images uploaded to a server?',
        answer: 'No. Every WebP decode and JPEG export executes strictly inside browser memory with zero network transfer.',
      },
    ],
  }),

  'png-to-jpg': buildToolEditorial({
    whyAndWhen:
      'Screenshots on Windows, macOS, and Android—as well as exported signatures, scanned certificates, and Canva graphics—are usually saved as .png files. Because PNG uses lossless compression, a single full-screen certificate or smartphone screenshot can weigh 1.5 MB to 6 MB and fail strict 50 KB or 200 KB portal limits. Additionally, transparent PNG signatures turn into unreadable solid-black rectangles when flattened by naive JPEG encoders. Formzilo’s PNG to JPG Converter solves both issues locally in your browser: it flattens alpha transparency cleanly onto your chosen background color (Pure White #FFFFFF by default) and encodes compact, portal-friendly .jpg files.',
    inputLabel: 'PNG (.png)',
    outputLabel: 'Compact JPG (.jpg)',
    formatComparison: [
      { aspect: 'Compression Type', inputValue: 'Lossless (large for photos/scans)', outputValue: 'Perceptual lossy (much smaller KB)' },
      { aspect: 'Alpha Transparency', inputValue: 'Transparent pixels supported', outputValue: 'Flattened onto chosen solid fill (white default)' },
      { aspect: 'Typical File Size', inputValue: '500 KB – 6 MB for screenshots/scans', outputValue: 'Often 4× to 10× smaller at 85% quality' },
      { aspect: 'Exam Portal Support', inputValue: 'Often blocked on JPG-only photo slots', outputValue: 'Accepted universally on photo & signature slots' },
    ],
    howToTitle: 'How to Convert PNG to JPG Without Black Backgrounds in 4 Steps',
    steps: [
      'Drop one or more .png screenshots, portraits, or transparent signature files into the converter.',
      'Verify the Background Fill color (#FFFFFF white default prevents black boxes on transparent PNGs) and adjust JPEG quality.',
      'Optionally set a max pixel width to shrink oversized 4K screenshots before encoding.',
      'Click Convert Files, inspect the before/after size reduction, and download single JPGs or a batch ZIP.',
    ],
    guidanceTitle: 'Tips for PNG to JPG',
    guidancePoints: [
      'Converting PNG certificate screenshots to 85% JPG dramatically shrinks file size before assembling PDFs.',
      'Keep pure white (#FFFFFF) selected when converting transparent signatures for TNPSC, SSC, or IBPS forms.',
    ],
    commonMistakes: [
      'Converting transparent PNG signatures in tools that turn alpha transparency solid black.',
      'Uploading multi-megabyte PNG screenshots to portals that expect lightweight JPEGs.',
    ],
    limitationsTitle: 'Format Limits',
    limitations: [
      'JPEG does not support transparent backgrounds; use JPG to PNG or Image to WebP if you need transparency preserved.',
    ],
    flowBanner: true,
    faqs: [
      {
        question: 'Why does a transparent PNG turn black in some JPG converters?',
        answer: 'Because JPEG has no alpha channel, encoders that ignore alpha channels treat transparent RGB(0,0,0,0) pixels as black. Formzilo composites onto white (or your chosen color) first.',
      },
      {
        question: 'Why is JPG so much smaller than PNG for photos and scans?',
        answer: 'PNG stores lossless pixel patterns suited for flat UI icons, whereas JPEG uses perceptual compression tailored for photographs and paper scans.',
      },
      {
        question: 'Can I choose a light blue or grey background instead of white?',
        answer: 'Yes. Pick any custom hex color in the Background Fill selector before converting.',
      },
      {
        question: 'Does converting PNG to JPG upload my certificates or signatures?',
        answer: 'No. All Canvas flattening and JPEG compression happen strictly inside your browser tab.',
      },
      {
        question: 'Can I batch convert multiple PNG screenshots into one ZIP?',
        answer: 'Yes. Drop multiple PNG files together and click Download All (ZIP) to save every converted JPG in one archive.',
      },
    ],
  }),

  'jpg-to-png': buildToolEditorial({
    whyAndWhen:
      'Every time you edit, crop, and re-save a .jpg file, lossy JPEG compression introduces additional blockiness and edge ringing around text, signatures, and logos. When you are preparing graphics for multi-step editing in Canva, Figma, Photoshop, or printing workflows—or when a submission portal explicitly asks for lossless .png format—converting your JPEG to PNG locks the current pixels in a lossless container so no further compression artifacts accumulate. Formzilo performs JPG to PNG conversion 100% locally in browser memory, stripping EXIF metadata and supporting batch ZIP downloads.',
    inputLabel: 'JPEG (.jpg / .jpeg)',
    outputLabel: 'Lossless PNG (.png)',
    formatComparison: [
      { aspect: 'Compression Type', inputValue: 'Lossy perceptual compression', outputValue: 'Lossless DEFLATE compression' },
      { aspect: 'Repeated Editing', inputValue: 'Degrades slightly on every re-save', outputValue: 'Zero additional quality loss on edits' },
      { aspect: 'Typical File Size', inputValue: 'Compact (30 KB – 500 KB)', outputValue: 'Larger (lossless pixel storage)' },
      { aspect: 'EXIF Metadata', inputValue: 'May contain camera/GPS tags', outputValue: 'Stripped cleanly on Canvas export' },
    ],
    howToTitle: 'How to Convert JPG to PNG in 4 Steps',
    steps: [
      'Drop one or more .jpg or .jpeg images into the upload box.',
      'Optionally set a maximum pixel width if you want to downscale huge camera images while converting.',
      'Click Convert Files to encode lossless .png outputs locally in your browser.',
      'Preview the output size and download individual .png files or click Download All (ZIP).',
    ],
    guidanceTitle: 'When to Use PNG',
    guidancePoints: [
      'Convert to PNG before performing multiple rounds of annotation, cropping, or graphic compositing so compression artifacts do not stack.',
      'If you also want to remove a solid wall background to transparent PNG, open our Photo Background Tools.',
    ],
    commonMistakes: [
      'Expecting JPG-to-PNG conversion to sharpen an already blurry 20 KB JPEG—PNG preserves existing pixels without inventing lost detail.',
      'Uploading large PNG files to Indian exam portals that explicitly accept only JPG.',
    ],
    limitationsTitle: 'Size Expectation',
    limitations: [
      'Converting a compressed JPG to lossless PNG usually increases file size because PNG retains every pixel without lossy quantization.',
    ],
    flowBanner: true,
    faqs: [
      {
        question: 'Does converting JPG to PNG improve photo resolution or sharpness?',
        answer: 'No. Converting to PNG prevents future compression loss during editing, but cannot restore detail already discarded in the original JPEG.',
      },
      {
        question: 'Does JPG to PNG automatically make the background transparent?',
        answer: 'No. Standard JPEGs have no transparency data; to erase a solid background into transparent PNG, use Photo Background Tools.',
      },
      {
        question: 'Why did the PNG file become larger than my original JPG?',
        answer: 'PNG uses lossless compression, so photographic textures require more bytes than lossy JPEG.',
      },
      {
        question: 'Are my photos uploaded or stored during conversion?',
        answer: 'Never. Conversion runs completely offline inside your browser Canvas.',
      },
      {
        question: 'Can I batch convert multiple JPG files to PNG at once?',
        answer: 'Yes. Drop multiple JPEGs into the queue and download all converted PNGs in a single ZIP archive.',
      },
    ],
  }),

  'image-to-webp': buildToolEditorial({
    whyAndWhen:
      'WebP is Google’s modern web image format designed for fast-loading websites, blogs, e-commerce product cards, and Core Web Vitals optimization. Compared to PNG and older JPEG encoders, WebP routinely cuts image byte size by 25% to 50% while preserving crisp detail—and unlike JPEG, WebP supports full alpha transparency just like PNG. Formzilo’s Image to WebP Converter lets developers, bloggers, and students convert JPG, PNG, and BMP images into lightweight .webp assets locally in the browser with quality control, optional max-width resizing, and batch ZIP export.',
    inputLabel: 'JPG / PNG / BMP',
    outputLabel: 'Modern WebP (.webp)',
    formatComparison: [
      { aspect: 'File Size Efficiency', inputValue: 'Larger PNG or standard JPG', outputValue: '25%–50% smaller on average for web' },
      { aspect: 'Transparency Support', inputValue: 'PNG yes / JPG & BMP no', outputValue: 'Full alpha transparency preserved from PNG' },
      { aspect: 'Best Use Case', inputValue: 'Camera originals & raw edits', outputValue: 'Websites, blogs, Lighthouse optimization' },
      { aspect: 'Exam Portal Warning', inputValue: 'JPG accepted by exam forms', outputValue: 'Not accepted by most Indian exam portals' },
    ],
    howToTitle: 'How to Convert Images to WebP in 4 Steps',
    steps: [
      'Drop one or more JPG, PNG, or BMP files into the converter.',
      'Set the WebP quality slider (80%–85% balances sharp visuals and small KB size) and optional max width.',
      'Click Convert Files to encode .webp locally and preserve any PNG transparency automatically.',
      'Review the byte savings comparison and download individual .webp files or a batch ZIP.',
    ],
    guidanceTitle: 'Web Performance Tips',
    guidancePoints: [
      'Pair 1200px–1600px max-width resizing with 82% WebP quality to cut multi-megabyte hero images down to ~80–150 KB.',
      'Keep transparent PNG logos and icons as transparent WebP for faster page loads.',
    ],
    commonMistakes: [
      'Uploading .webp images to Indian government exam portals (TNPSC, UPSC, SSC, IBPS) instead of .jpg.',
    ],
    limitationsTitle: 'Compatibility Note',
    limitations: [
      'All modern browsers support WebP display and encoding, though legacy government portals and older desktop viewers still require JPG or PNG.',
    ],
    flowBanner: true,
    faqs: [
      {
        question: 'Does Image to WebP preserve transparent backgrounds from PNG files?',
        answer: 'Yes. Transparent pixels in PNG sources stay transparent in the exported .webp file.',
      },
      {
        question: 'Can I upload a .webp photo to TNPSC, UPSC, or SSC?',
        answer: 'No. Almost all Indian recruitment portals strictly require JFIF .jpg files—use Custom KB Resizer or WebP to JPG for exam uploads.',
      },
      {
        question: 'What WebP quality setting is best for websites?',
        answer: '80% to 85% usually looks visually identical to the source PNG/JPG while saving substantial bandwidth.',
      },
      {
        question: 'Can I convert a batch of website images at once?',
        answer: 'Yes. Drop multiple images together and export all converted .webp files in a single ZIP archive.',
      },
      {
        question: 'Are my images uploaded when encoding WebP?',
        answer: 'Never. All WebP encoding and ZIP creation run locally on your device.',
      },
    ],
  }),

  'bmp-to-jpg': buildToolEditorial({
    whyAndWhen:
      'Windows Paint, legacy flatbed document scanners, and older cyber-cafe desktop software often save scanned certificates, IDs, and signatures as uncompressed .bmp bitmap files. Because BMP stores raw pixel arrays with zero compression, a single A4 mark sheet scan can weigh 8 MB to 25 MB and immediately fail online upload forms that cap files at 200 KB or 2 MB. Formzilo’s BMP to JPG Converter decodes .bmp files locally inside browser memory, flattens backgrounds cleanly, optionally resizes oversized pixel dimensions, and outputs compact, portal-ready .jpg files without uploading sensitive scans to any server.',
    inputLabel: 'Uncompressed BMP (.bmp)',
    outputLabel: 'Compressed JPG (.jpg)',
    formatComparison: [
      { aspect: 'Compression', inputValue: 'None (raw uncompressed bitmap)', outputValue: 'Perceptual JPEG compression' },
      { aspect: 'Typical Scan Size', inputValue: '5 MB – 25 MB per page', outputValue: '150 KB – 800 KB (often 90%+ smaller)' },
      { aspect: 'Web Form Support', inputValue: 'Rejected by almost all web portals', outputValue: 'Accepted universally on forms & PDF tools' },
      { aspect: 'Privacy', inputValue: 'Local file on disk', outputValue: 'Processed 100% in browser RAM' },
    ],
    howToTitle: 'How to Convert BMP to JPG in 4 Steps',
    steps: [
      'Drop one or more .bmp bitmap scans into the upload area or tap to browse your computer.',
      'Choose JPEG quality (85%–90% keeps printed certificate text and seals crisp) and optional max width.',
      'Click Convert Files to inspect the dramatic byte-size reduction in the output card.',
      'Download individual .jpg files or click Download All (ZIP) for multi-page batches.',
    ],
    guidanceTitle: 'Tips for Scanner BMP Files',
    guidancePoints: [
      'Converting a 12 MB BMP scan at 88% JPEG quality typically shrinks it by over 90% with virtually no visible blur.',
      'If an exam portal also enforces a strict 50 KB or 100 KB limit, pass the converted JPG into Custom KB Resizer.',
    ],
    commonMistakes: [
      'Trying to upload raw .bmp files to online forms that only permit .jpg or .png.',
      'Setting JPEG quality to 100%, which inflates file size unnecessarily when 88% looks identical.',
    ],
    limitationsTitle: 'BMP Notes',
    limitations: [
      'Standard 24-bit and 32-bit browser-decodable BMP files are supported. Rare OS/2 or RLE-compressed BMP variants should be re-saved in Paint or Preview first.',
    ],
    flowBanner: true,
    faqs: [
      {
        question: 'Why are .bmp files so much larger than .jpg files?',
        answer: 'BMP stores every pixel uncompressed in a raw bitmap array, whereas JPEG uses perceptual compression to discard invisible color redundancy.',
      },
      {
        question: 'How much smaller will my scanned certificate be after converting BMP to JPG?',
        answer: 'Typically 10× to 25× smaller at 85%–90% quality while keeping printed seals and text sharp.',
      },
      {
        question: 'Can I batch convert multiple BMP scanner files into one ZIP?',
        answer: 'Yes. Drop multiple .bmp files together and download them all in a single ZIP archive.',
      },
      {
        question: 'Are my scanned documents uploaded to any server?',
        answer: 'Never. Decoding, Canvas rendering, and JPEG encoding run 100% locally in your browser.',
      },
      {
        question: 'Does BMP to JPG work offline once the page is loaded?',
        answer: 'Yes. Because it uses the browser Canvas API and local JSZip packaging, it works offline without internet access.',
      },
    ],
  }),

  'tnpsc-photo-resizer-20kb': buildToolEditorial({
    whatItDoes:
      'TNPSC Photo Preparation Tool helps you crop, resize, and compress passport photographs for TNPSC One Time Registration (OTR) and Group exams locally in your browser with zero server uploads. Because exact pixel dimensions, KB limits, DPI, and name-and-date strip requirements vary across notices and are currently unverified in Formzilo safe mode, enter the values directly from your active TNPSC notification PDF.',
    howToTitle: 'How to Prepare a TNPSC Photo Locally',
    steps: [
      'Open the active TNPSC notification PDF on tnpsc.gov.in and note the exact photo dimensions, KB range, DPI, and name-and-date instructions.',
      'Enter those values in the manual safe-mode form and upload a recent front-facing passport photo against a plain light background.',
      'Align your head and shoulders inside the crop guide using zoom, rotation, or straighten controls, and enable the optional Name & Date strip only if your active notice asks for it.',
      'Check the technical file size, dimensions, format, and EXIF-stripped JPG output before downloading and reviewing the portal preview.',
    ],
    guidanceTitle: 'TNPSC Photograph Checklist Tips',
    guidancePoints: [
      'Ensure both ears, eyes, and full face are clearly visible with neutral lighting and no heavy shadows behind your head.',
      'Double-check whether the current TNPSC notification asks for a recent photo with candidate name and date printed at the bottom.',
    ],
    commonMistakes: [
      'Using a blurred screenshot or heavily filtered selfie that distorts facial proportions after cropping.',
      'Relying on an old cycle’s KB ceiling or pixel size instead of checking the current recruitment PDF.',
    ],
    limitationsTitle: 'Official Rule Verification',
    limitations: [
      'TNPSC updates OTR and recruitment-specific photo rules periodically. Confirm exact pixel, DPI, KB, and name/date rules on tnpsc.gov.in before final submission.',
    ],
    faqs: [
      { question: 'What is the TNPSC photo pixel size and KB limit?', answer: 'Formzilo does not claim authoritatively verified TNPSC dimensions or KB limits. Confirm exact pixel size, DPI, and KB range in your active notification PDF on tnpsc.gov.in, then enter them manually.' },
      { question: 'Why are preset values not auto-filled here?', answer: 'Because conflicting historical TNPSC specifications were found during review, Formzilo suppresses automatic defaults in safe mode so you only export to values from your current notice.' },
      { question: 'Does Formzilo strip phone EXIF and GPS metadata?', answer: 'Yes, re-encoding through HTML5 Canvas removes camera EXIF, GPS, and device tags.' },
      { question: 'Can I also prepare my TNPSC signature here?', answer: 'Yes, switch to the TNPSC Signature Preparation Tool or full TNPSC Photo Kit and enter the signature dimensions from your active notice.' },
      { question: 'Are my photos uploaded to any server?', answer: 'No. Everything runs 100% locally in browser memory.' },
    ],
  }),

  'tnpsc-signature-resizer': buildToolEditorial({
    whatItDoes:
      'TNPSC Signature Preparation Tool formats your scanned handwritten signature for TNPSC One Time Registration (OTR) and Group exams directly in your browser. Because conflicting historical signature dimensions were found during review, automatic defaults are suppressed in safe mode. Enter the exact dimensions, DPI, and KB limits from your active TNPSC notification PDF to crop and export locally with zero server uploads.',
    howToTitle: 'How to Prepare a TNPSC Signature Locally',
    steps: [
      'Check the active TNPSC notification PDF on tnpsc.gov.in for exact signature dimensions, DPI, ink rules, and KB range.',
      'Enter those verified values into the manual safe-mode form above to unlock the local signature editor.',
      'Sign clearly on unruled white paper, upload the image (or clean grey paper shadows first in Signature Background Cleaner), and crop cleanly around the strokes.',
      'Confirm technical file size and pixel dimensions match the values you entered, then download and inspect the preview at full zoom.',
    ],
    guidanceTitle: 'TNPSC Signature Quality Tips',
    guidancePoints: [
      'Sign naturally in a horizontal box with clear margins so no strokes get clipped when resized to your notice dimensions.',
      'Avoid ruled notebook lines, shadows across the strokes, or faint pencil/light gel ink.',
    ],
    commonMistakes: [
      'Uploading a full A4 scan of a signature instead of cropping neatly around the handwritten strokes.',
      'Using outdated dimensions or KB limits from an older notification cycle without confirming on tnpsc.gov.in.',
    ],
    limitationsTitle: 'Official Rule Verification',
    limitations: [
      'Formzilo has not authoritatively verified current TNPSC signature rules against an archived official PDF. Verify exact pixel, DPI, ink, and KB rules on tnpsc.gov.in before uploading.',
    ],
    faqs: [
      { question: 'What is the TNPSC signature size in pixels and KB?', answer: 'Conflicting historical values exist across guides. Formzilo suppresses automatic defaults in safe mode — confirm the exact pixel dimensions, DPI, and KB range in your active TNPSC notification on tnpsc.gov.in.' },
      { question: 'Why is there no pre-filled signature preset on this page?', answer: 'To avoid misleading applicants with outdated or conflicting specifications, manual entry is required until rules are verified against an archived official PDF.' },
      { question: 'What ink color should I use?', answer: 'Check the active TNPSC notification PDF for ink color and paper rules; most notices prefer clear dark ink on plain unruled white paper.' },
      { question: 'How do I remove dark grey paper background?', answer: 'Use our Signature Background Cleaner first to make the paper crisp pure white.' },
      { question: 'Does it work offline without uploads?', answer: 'Yes, all cropping and JPEG compression run locally in your browser.' },
    ],
  }),

  // Tool 3: Document Photo Size Pages
  'compress-aadhaar-pdf': buildToolEditorial({
    whyAndWhen:
      'Government scholarship portals, UPSC/TNPSC/SSC applications, bank KYC desks, and college admission forms frequently ask for an e-Aadhaar or scanned Aadhaar card PDF under 200 KB. Official e-Aadhaar PDFs downloaded from UIDAI are password-protected by default and often carry high-resolution vector/image layers that exceed tight portal limits, while phone-camera scans of physical cards routinely weigh 2 MB to 5 MB. Uploading your Aadhaar number, address, and QR code to random cloud compressors exposes sensitive identity data. Formzilo compresses your Aadhaar PDF 100% locally inside browser memory—letting you preview pages, keep the 12-digit number and QR code crisp under 200 KB, and never transmit a single byte.',
    inputLabel: 'Raw / Scanned Aadhaar PDF',
    outputLabel: 'Portal-Ready Aadhaar PDF (≤ 200 KB)',
    formatComparison: [
      { aspect: 'File Size', inputValue: '500 KB – 5 MB', outputValue: '80 KB – 195 KB (under 200 KB cap)' },
      { aspect: 'QR Code & 12-Digit Clarity', inputValue: 'High-res but oversized', outputValue: 'Crisp & scannable for 1-page Aadhaar' },
      { aspect: 'Password Lock', inputValue: 'UIDAI e-Aadhaar requires open password', outputValue: 'Unlock locally in Unlock PDF first if needed' },
      { aspect: 'Privacy', inputValue: 'Contains sensitive personal ID', outputValue: 'Zero server upload; 100% browser RAM' },
    ],
    howToTitle: 'How to Compress an Aadhaar PDF Safely in 4 Steps',
    steps: [
      'If your e-Aadhaar PDF still asks for an open password (first 4 letters of name in CAPS + birth year), unlock it locally first in Unlock PDF.',
      'Drop your Aadhaar PDF here and confirm the pre-selected 200 KB target (or choose 100 KB / 500 KB).',
      'Pick Strong mode for scanned cards or Light mode to preserve selectable text on digital e-Aadhaar PDFs, then click Compress PDF.',
      'Zoom into your 12-digit Aadhaar number and QR code in the preview before downloading.',
    ],
    guidanceTitle: 'Privacy & Safety Tips for Aadhaar',
    guidancePoints: [
      'Consider downloading a Masked Aadhaar from UIDAI or adding a purpose watermark ("FOR EXAM KYC ONLY") using Watermark PDF.',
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
      { question: 'Why does my downloaded e-Aadhaar fail to compress directly?', answer: 'UIDAI e-Aadhaar PDFs are encrypted with a password (first 4 letters of your name in CAPS + birth year). Unlock your PDF locally in Unlock PDF first.' },
      { question: 'Will 200 KB keep my Aadhaar QR code and number readable?', answer: 'Yes. A 1-page Aadhaar PDF stays very sharp and QR-scannable under 200 KB.' },
      { question: 'Does Formzilo store or upload my Aadhaar card?', answer: 'Never. All rendering, binary-search compression, and PDF rebuilding run strictly inside your browser memory.' },
      { question: 'Is 200 KB an official UIDAI limit?', answer: 'No—individual recruitment and KYC portals set their own upload caps. Always verify in the active official notification.' },
      { question: 'Can I keep text selectable inside the compressed Aadhaar PDF?', answer: 'Use Light mode if your Aadhaar PDF is already close to the limit and needs selectable text.' },
    ],
  }),

  'compress-pan-card-pdf': buildToolEditorial({
    whyAndWhen:
      'When submitting PAN proof for banking onboarding, demat KYC, tax verification, or government job document verification, portals routinely reject multi-megabyte scans or Protean (NSDL) / UTIITSL e-PAN PDFs that exceed 200 KB or 100 KB. A blurry PAN PDF where the 10-character Permanent Account Number, signature line, or embedded QR code is smeared triggers manual KYC rejection. Formzilo’s PAN Card PDF Compressor shrinks your e-PAN or scanned card locally inside your browser—preserving crisp contrast on the PAN number, photograph, and signature while landing cleanly under your target KB limit.',
    inputLabel: 'Raw e-PAN / Scanned PDF',
    outputLabel: 'KYC-Ready PAN PDF (≤ 200 KB)',
    formatComparison: [
      { aspect: 'File Size', inputValue: '400 KB – 4 MB', outputValue: '70 KB – 195 KB (100/200 KB presets)' },
      { aspect: 'PAN & Signature Sharpness', inputValue: 'Often bloated by white margins', outputValue: 'Crisp 10-character PAN, photo & signature' },
      { aspect: 'e-PAN Password', inputValue: 'Often DOB (DDMMYYYY) locked', outputValue: 'Unlock locally in Unlock PDF first if locked' },
      { aspect: 'Server Upload', inputValue: 'High risk on cloud tools', outputValue: 'Zero uploads; 100% browser-local' },
    ],
    howToTitle: 'How to Compress a PAN Card PDF in 4 Steps',
    steps: [
      'If your e-PAN PDF from NSDL/UTIITSL requires a date-of-birth password, unlock it locally in Unlock PDF first.',
      'Drop your PAN PDF into the workspace and verify the 200 KB target (or pick 100 KB if your portal requires a tighter cap).',
      'Remove any extra instruction pages in the thumbnail strip, then click Compress PDF.',
      'Inspect the downloaded PDF to confirm the 10-character PAN, signature, and QR code are sharp.',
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
      { question: 'Can I compress e-PAN PDFs downloaded from Protean (NSDL) or UTIITSL?', answer: 'Yes. If your e-PAN asks for a DOB password to open, unlock it locally in Unlock PDF first.' },
      { question: 'Should I choose 100 KB or 200 KB for PAN uploads?', answer: 'Use 200 KB unless your portal specifically enforces a 100 KB cap—always check the active portal instructions.' },
      { question: 'Does Formzilo upload my PAN card to any server?', answer: 'No. Every byte is processed locally inside your browser tab with zero network uploads.' },
      { question: 'Can I add a "Self-Attested" or purpose watermark to my PAN PDF?', answer: 'Yes, use Formzilo’s Watermark PDF tool locally before uploading.' },
      { question: 'Does PAN PDF compression work on Android Chrome?', answer: 'Yes. Sequential browser processing works smoothly on mobile phones without installing apps.' },
    ],
  }),

  'compress-marksheet-pdf': buildToolEditorial({
    whyAndWhen:
      'College counselling portals (TNEA, JoSAA, CUET), state scholarship forms, and recruitment document verification portals (UPSC DAF, TNPSC, IBPS, SSC) require uploading Class 10 SSLC, Class 12 HSC, or multi-semester university mark sheets—often capped at 200 KB or 500 KB. Smartphone scanner apps routinely create 4 MB to 15 MB PDFs with sideways pages or blank backs, and aggressive compression ruins tiny subject grade tables and registration numbers. Formzilo lets you preview every page thumbnail, rotate sideways scans upright, delete blank pages, and run adaptive target-KB compression locally in your browser so marks and seals stay legible.',
    inputLabel: 'Multi-Page Marksheet Scans',
    outputLabel: 'Portal-Ready Academic PDF',
    formatComparison: [
      { aspect: 'Page Orientation', inputValue: 'Often rotated sideways from phone', outputValue: 'Per-page 90° rotation before compression' },
      { aspect: '1 – 4 Pages', inputValue: '2 MB – 8 MB raw scans', outputValue: 'Fits cleanly under 200 KB with legible marks' },
      { aspect: '5 – 8 Semesters', inputValue: '8 MB – 20 MB combined', outputValue: 'Use 500 KB or split semesters for clarity' },
      { aspect: 'Academic Privacy', inputValue: 'Contains roll numbers & grades', outputValue: 'Processed 100% locally in browser RAM' },
    ],
    howToTitle: 'How to Compress a Marksheet PDF Without Blur in 4 Steps',
    steps: [
      'Upload your mark sheet PDF (or multiple semester PDFs for batch ZIP processing).',
      'Use the thumbnail strip to rotate sideways scans upright and delete any blank or extra pages.',
      'Select your portal KB limit (200 KB pre-selected, or 500 KB for 5+ dense semester sheets) and click Compress PDF.',
      'Zoom into small subject grades and roll numbers in the downloaded PDF to confirm clarity.',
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
      { question: 'How many mark sheet pages fit clearly inside 200 KB?', answer: 'Typically 1 to 4 cleanly cropped pages remain sharp under 200 KB; 5–8 dense pages usually need 500 KB.' },
      { question: 'Can I merge 10th and 12th mark sheets before compressing?', answer: 'Yes. Combine them in chronological order in PDF Merger, then compress to your target KB here.' },
      { question: 'Are my academic transcripts uploaded to Formzilo?', answer: 'Never. All page rendering and compression stay strictly inside your browser.' },
      { question: 'Can I fix a sideways or upside-down mark sheet page?', answer: 'Yes. Click the rotate icon on any page thumbnail before starting compression.' },
      { question: 'Should I confirm the KB cap in my admission notice?', answer: 'Yes. Always confirm whether your portal asks for 200 KB, 500 KB, or 1 MB.' },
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
    whyAndWhen:
      'Use this preset when an exam or recruitment portal rejects ordinary phone photos for being too large and its notification specifies a tight window such as 15–25 KB. It keeps the process local, so a personal photograph never leaves your device. If your portal allows 20–50 KB or 50–100 KB, choose the larger preset instead—forcing a detailed portrait into a very small file can soften facial features that the portal’s face check needs to see.',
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
      'Measure the printed photo: 3.5 cm × 4.5 cm is the common passport size, but portals usually enforce pixels rather than centimetres.',
      'Keep the face centred with roughly 70–80% of the frame height so the crop still looks like a passport photo at 20 KB.',
      'Avoid heavy beauty filters, tilted angles, and dark backgrounds if the portal runs a face-detection check.',
      'Use the pass/fail badge as a first check, then confirm the downloaded file size in your phone’s file manager before uploading.',
      'Start from the original high-resolution photo every time instead of re-compressing an already compressed JPEG.',
    ],
    commonMistakes: [
      'Taking a wide full-body photo instead of a tight head-and-shoulders crop before resizing to 20 KB.',
      'Uploading a screenshot of a photo instead of the original JPG, which adds compression artefacts and often fails the face check.',
      'Compressing the same JPEG repeatedly, which stacks extra artefacts on every save.',
      'Ignoring the pixel-size field and chasing only the KB number, producing a correctly sized file with the wrong dimensions.',
    ],
    comparisonTitle: 'Common Photo KB Windows',
    inputLabel: 'KB window',
    outputLabel: 'Where it usually fits',
    formatComparison: [
      { aspect: '15–25 KB', inputValue: 'Tightly compressed head-and-shoulders JPG', outputValue: 'State PSC and older forms with small upload caps' },
      { aspect: '20–50 KB', inputValue: 'Common passport crop range', outputValue: 'Check exact KB limits in your active exam notification' },
      { aspect: '50–100 KB', inputValue: 'Higher-resolution portrait', outputValue: 'Visa and newer portals that allow more detail' },
      { aspect: '276 × 354 px', inputValue: 'Aspect-locked crop at 200 DPI', outputValue: 'Frequently requested Indian exam print size' },
      { aspect: 'Custom range', inputValue: 'Exact minimum and maximum from the notice', outputValue: 'Safest choice when the notification is specific' },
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
    whyAndWhen:
      'Reach for this preset when your notification allows a 20–50 KB photograph and you want a sharp portrait without hand-tuning a compression slider. It is the most common window for Indian recruitment boards because it balances facial clarity with fast portal uploads. If the notice asks for “less than 20 KB”, switch to the tighter preset; if it allows 50 KB or more, a larger file may preserve more detail for print or visa checks.',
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
      'Aim for even, front-facing lighting; a shadow on one side of the face can trigger a manual rejection.',
      'If the notice mentions 200 DPI, set it in the export options even though pixels decide most portal checks.',
      'Print a test copy at 3.5 × 4.5 cm to confirm the face is not cropped too tightly at the edges.',
      'Keep a copy of the original photo so you can regenerate a different KB variant for another exam later.',
    ],
    commonMistakes: [
      'Forgetting to verify whether the Name & Date strip is mandatory in the current year’s notification.',
      'Choosing a cropped selfie with a tilted head instead of a straight passport-style portrait.',
      'Letting the background turn grey or cream when the notice explicitly asks for white.',
      'Uploading the same file for both photo and signature slots by mistake.',
    ],
    comparisonTitle: 'Choosing the Right Photo Size',
    inputLabel: 'Option',
    outputLabel: 'When to use it',
    formatComparison: [
      { aspect: '20–50 KB', inputValue: 'Most Indian exam and state PSC portals', outputValue: 'Balanced clarity for face edges and printed names' },
      { aspect: 'Under 20 KB', inputValue: 'Very small upload slots', outputValue: 'Faster upload but fewer pixels and softer detail' },
      { aspect: '50–100 KB', inputValue: 'Visa and high-resolution portals', outputValue: 'Sharper print but may exceed strict exam caps' },
      { aspect: '200 DPI metadata', inputValue: 'Portals that read JFIF headers', outputValue: 'Satisfies DPI checks without changing pixel dimensions' },
      { aspect: '300 DPI metadata', inputValue: 'Print-oriented submissions', outputValue: 'Better physical print quality at the same pixels' },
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
    whyAndWhen:
      'Use this preset when a form asks for a signature under roughly 10 KB or inside an 8–15 KB window. Signatures are mostly white paper, so they compress aggressively; the challenge is cropping close enough without cutting strokes. This local tool lets you test the exact byte size before uploading, which avoids the repeated rejections that happen when a phone photo carries a full sheet of desk and shadow.',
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
      'Write large enough to fill most of the crop width; a tiny signature forces upscaling, which blurs thin strokes.',
      'Leave 2–3 mm of white space around the ink so the portal does not clip the first or last stroke.',
      'Scan at 200–300 DPI or take a straight-on phone photo in even daylight to avoid shadows across the page.',
      'Set the required pixel dimensions first, then let the KB search adjust compression quality.',
      'Keep the signature horizontal; a rotated crop wastes bytes on empty corners.',
      'Check the final KB value in your file manager rather than trusting the preview thumbnail size.',
    ],
    commonMistakes: [
      'Including half a sheet of blank desk around a tiny signature before resizing.',
      'Using a ruled notebook page, where printed lines appear as dark bands behind the signature.',
      'Applying a filter that turns blue ink grey, which can fail a dark-ink check.',
      'Cropping so tightly that the tail of the last stroke disappears at the edge.',
      'Saving a transparent PNG and then wondering why the portal shows a black signature background.',
    ],
    comparisonTitle: 'Signature Size Options',
    inputLabel: 'Window or dimension',
    outputLabel: 'Typical use',
    formatComparison: [
      { aspect: '8–15 KB', inputValue: 'Very tight signature slots', outputValue: 'Small state-board forms and older portals' },
      { aspect: '10–20 KB', inputValue: 'Standard recruitment ceiling', outputValue: 'SSC, IBPS, and many state PSC uploads' },
      { aspect: '230 × 75 px', inputValue: 'Wide horizontal crop', outputValue: 'Common signature box ratio' },
      { aspect: '140 × 60 px', inputValue: 'Compact signature box', outputValue: 'Portals with narrow upload fields' },
      { aspect: '200 DPI metadata', inputValue: 'JFIF-aware portals', outputValue: 'Satisfies DPI checks at small byte sizes' },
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
    whyAndWhen:
      'Choose this preset when the notification allows up to 20 KB for a signature, which is common on banking, SSC, and state recruitment portals. The extra headroom compared with a 10 KB cap means you can keep naturally thick gel-pen strokes and still pass the size check. It is the safer choice for candidates whose handwriting is dense, but you should still confirm the exact pixel box and whether the portal also checks DPI metadata.',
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
      'A 10–20 KB ceiling leaves room for thicker strokes, so write naturally instead of with a hairline pen.',
      'Crop the signature horizontally; a tall portrait crop wastes bytes on empty paper above and below the ink.',
      'Set 200 DPI unless the notification explicitly asks for 300 DPI.',
      'Open the downloaded image in your gallery before uploading; a zero-byte or broken file usually means the browser tab closed mid-export.',
      'Sign the same way on the exam-day attendance sheet so the uploaded image is recognisably yours.',
      'Keep the ink dark and the paper white; improving contrast usually lowers file size while improving legibility.',
      'If the portal rejects a valid KB size, re-check the pixel box—dimensions are checked separately from bytes.',
    ],
    commonMistakes: [
      'Rotating a vertical signature sideways instead of keeping it horizontal.',
      'Signing on a coloured or textured sheet, which raises file size and can look like a shadow.',
      'Cropping so tightly that the top of a capital letter or the tail of a stroke is cut off.',
      'Using a mouse-drawn signature that looks jagged when compared with the exam-day pen signature.',
      'Uploading a photo of a signature taken at an angle, which leaves a shadow gradient that looks like a grey background.',
    ],
    comparisonTitle: 'Signature Settings Compared',
    inputLabel: 'Setting',
    outputLabel: 'Effect on the upload',
    formatComparison: [
      { aspect: '10–20 KB', inputValue: 'Common recruitment ceiling', outputValue: 'Room for natural ink thickness' },
      { aspect: '8–15 KB', inputValue: 'Tighter state-board window', outputValue: 'Forces lighter strokes or a smaller crop' },
      { aspect: '230 × 75 px', inputValue: 'Wide signature box', outputValue: 'Keeps long signatures from being squeezed' },
      { aspect: '200 DPI', inputValue: 'Default metadata choice', outputValue: 'Meets most JFIF DPI checks' },
      { aspect: '300 DPI', inputValue: 'Print-oriented portal requirement', outputValue: 'Sharper physical print at the same pixels' },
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
    whyAndWhen:
      'Use this generator when you need a ready-to-print payment code for a shop counter, tuition class, event desk, or temple donation box, and you want the UPI ID encoded locally rather than sent to a website. It supports both open-amount codes for tips and fixed-amount codes for tickets or fees. It does not replace a payment gateway: you still confirm receipts in your bank or UPI app, and you should test-scan every sticker before displaying it.',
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
      'Print at least 3 × 3 cm for counter use and keep a white quiet zone around the code.',
      'Re-test the QR after changing your UPI handle or bank; old stickers keep working but pay the old VPA.',
      'Ask a friend to scan and confirm the payee name before laminating a shop sticker.',
      'For fee collection, print the amount and purpose next to the QR so payers do not send the wrong value.',
      'Avoid glossy paper under direct light, which creates glare that blocks phone cameras.',
    ],
    commonMistakes: [
      'Typing an incomplete UPI ID missing the `@handle` suffix.',
      'Assuming a website generating `upi://pay` processes your money—it only encodes the standard NPCI link into squares.',
      'Printing on glossy paper under direct light, which creates glare that blocks the camera.',
      'Using a long transaction note that makes the QR denser and harder to scan at small sizes.',
      'Displaying an old QR after switching banks without removing the previous sticker.',
    ],
    comparisonTitle: 'UPI QR Types Compared',
    inputLabel: 'QR type',
    outputLabel: 'Best for',
    formatComparison: [
      { aspect: 'Open-amount QR', inputValue: 'Amount left blank', outputValue: 'Donations, tips, and variable payments' },
      { aspect: 'Fixed-amount QR', inputValue: 'Amount locked in the link', outputValue: 'Event tickets, fees, and fixed-price sales' },
      { aspect: 'Personal VPA', inputValue: 'Individual UPI ID', outputValue: 'Small shops, tutors, and freelancers' },
      { aspect: 'Printable PDF', inputValue: 'High-contrast vector output', outputValue: 'Counter stickers and notice-board posters' },
      { aspect: 'SVG export', inputValue: 'Infinite scaling', outputValue: 'Professional print shops and design software' },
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
    whyAndWhen:
      'Use this generator when guests, classmates, or short-stay visitors need to join a WiFi network without reading a long password aloud. A printed card beside the router or in a study room is faster and avoids typo-driven support calls. Generate it locally so the password is never transmitted to a third-party site, and prefer a guest network for visitors rather than sharing the main household or office credential.',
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
      'Write the SSID exactly as the router broadcasts it, including spaces and capital letters.',
      'Use a guest network for visitors so your main password is not printed on a card.',
      'Print the QR at 4 × 4 cm and place it where guests can hold a phone 15–20 cm away.',
      'Re-generate the QR whenever you change the WiFi password, and remove old cards.',
      'Test the card with both an Android phone and an iPhone before placing it in a public area.',
      'Keep the guest network password long enough to be safe, since the QR makes it easy to share; rotate it when guests leave.',
    ],
    commonMistakes: [
      'Mistyping uppercase/lowercase letters in the WiFi SSID.',
      'Typing the password with autocorrect or a trailing space, which produces a QR that fails to connect.',
      'Choosing WPA2 when the router actually uses WPA3, or leaving encryption set to open.',
      'Printing the code too small for older phone cameras to focus on.',
      'Sharing the main network password with temporary visitors instead of a guest SSID.',
      'Posting a screenshot of the QR and SSID on public social media.',
    ],
    comparisonTitle: 'WiFi Security Modes',
    inputLabel: 'Mode',
    outputLabel: 'When it applies',
    formatComparison: [
      { aspect: 'WPA/WPA2', inputValue: 'Modern home and college routers', outputValue: 'Standard choice for almost every network' },
      { aspect: 'WPA3', inputValue: 'Newer routers with stronger encryption', outputValue: 'Use only if the router broadcasts WPA3' },
      { aspect: 'WEP', inputValue: 'Very old equipment', outputValue: 'Weak and best replaced rather than shared' },
      { aspect: 'Open network', inputValue: 'Guest or public WiFi without a password', outputValue: 'No password field is encoded' },
      { aspect: 'Hidden SSID', inputValue: 'Network name is not broadcast', outputValue: 'Scanner must be told the exact name' },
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
      'Exam boards update typing rules, half-mistake formulas, and backspace policies per cycle. Built-in presets are optional user-configurable practice settings, not official recruitment benchmarks—always confirm current rules in your active official notification.',
    ],
    faqs: [
      { question: 'Are these official SSC or PSC exam benchmarks?', answer: 'No. These presets are optional, user-configurable practice settings for timed drills—not officially required recruitment benchmarks. Always confirm exact speed, KDPH, duration, and error tolerance in your active official exam notification.' },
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
    whyAndWhen:
      'Use this converter when you open an old Tamil document, PageMaker file, or government circular and see Latin-looking text such as “tzf;fk;” instead of Tamil script. The original text was typed with the legacy Bamini font, and modern phones, browsers, and portals expect Unicode. Converting a short sample first tells you whether the source is Bamini or a different legacy table before you process a full chapter.',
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
      'Paste a short sample first; if the output contains random Latin letters, you may have selected the wrong legacy font.',
      'Proofread vowel signs at word starts (ெ, ே, ை) because visual-order legacy text often stores them before the consonant.',
      'Keep the original file until you have compared names, dates, and numerals in the converted output.',
      'For long documents, convert paragraph by paragraph so a single bad mapping is easy to spot.',
      'Check that the converted Tamil renders in the same font size as the surrounding Word text before final layout.',
      'Check Tamil numerals and English digits separately after conversion; mixed-number tables are the most common source of silent errors.',
      'If a word still looks wrong, try the TAM/TAB converter instead—the source may not be Bamini after all.',
    ],
    commonMistakes: [
      'Mixing English headings inside Bamini text without separating them first.',
      'Converting a Unicode file twice, which can turn valid Tamil back into gibberish.',
      'Mixing Bamini and TAM blocks in one paste; convert each block with the matching source font.',
      'Assuming the converted text is print-ready without proofreading names and numerals.',
      'Discarding the original file before the final proofread.',
      'Converting text extracted from a PDF without checking whether that PDF already embedded Unicode.',
    ],
    comparisonTitle: 'Legacy Tamil Encoding Guide',
    inputLabel: 'Source encoding',
    outputLabel: 'Typical origin',
    formatComparison: [
      { aspect: 'Bamini', inputValue: 'ASCII-key Tamil mapping', outputValue: 'Tamil Nadu DTP, PageMaker, and older Word files' },
      { aspect: 'TAM', inputValue: 'Monolingual byte table', outputValue: 'Older government and textbook documents' },
      { aspect: 'TAB', inputValue: 'Bilingual byte table', outputValue: 'Files that mix English ASCII with Tamil' },
      { aspect: 'Shree-Tam', inputValue: 'Publisher-specific mapping', outputValue: 'Some magazines and book layouts' },
      { aspect: 'Vanavil', inputValue: 'Another legacy table', outputValue: 'Specific DTP houses; always sample-check first' },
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
    whyAndWhen:
      'Use this converter when a legacy Tamil file is not Bamini—often it came from an older government office, textbook, or DTP workflow that used TAM, TAB, Shree-Tam, or Vanavil. The wrong table produces plausible-looking but incorrect Tamil, so the selector matters. Convert a sample line first, compare a known word or name, and only then paste the full document.',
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
      'Compare a known proper noun or place name against the source to confirm the correct encoding table.',
      'Keep the original file and convert in small batches so a wrong selector choice is easy to undo.',
      'Check numerals and punctuation separately; legacy tables sometimes map digits differently from letters.',
    ],
    commonMistakes: [
      'Using a TAM converter on Bamini text (or vice versa)—they use completely different glyph tables.',
      'Assuming all legacy Tamil fonts share one table; Vanavil and Shree-Tam differ slightly from pure TAM.',
      'Converting an entire book before testing a single sentence against a known word.',
      'Forgetting to confirm that the output renders as Tamil in the final Word or PDF layout.',
    ],
    comparisonTitle: 'TAM vs TAB vs Other Legacy Tables',
    inputLabel: 'Encoding',
    outputLabel: 'Best for',
    formatComparison: [
      { aspect: 'TAM', inputValue: 'Monolingual Tamil byte mapping', outputValue: 'Older government files with no English mixing' },
      { aspect: 'TAB', inputValue: 'Bilingual byte mapping', outputValue: 'Documents that keep English ASCII intact' },
      { aspect: 'Shree-Tam', inputValue: 'Publisher-specific table', outputValue: 'Certain magazines and book layouts' },
      { aspect: 'Vanavil', inputValue: 'Legacy DTP table', outputValue: 'Specific typesetting houses; verify a sample' },
      { aspect: 'Bamini', inputValue: 'Separate ASCII-key table', outputValue: 'Use the dedicated Bamini converter instead' },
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
    whyAndWhen:
      'Use the Exam Study Planner when you have a fixed exam date and a syllabus that must be finished in a defined number of weeks, especially when you keep losing track of revision. It emphasises spaced revision cycles and a final mock-paper phase rather than hour-by-hour college scheduling. If you mainly need a repeating weekly routine around classes, the Study Timetable Maker is a better fit; the two tools complement each other.',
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
      'Split the syllabus into measurable units (chapters, units, tests) before assigning priorities.',
      'Keep at least one weekly buffer day for backlog instead of scheduling seven full days.',
      'Reserve the final 20–30% of the calendar for full-length mocks and revision, not new topics.',
      'Review the generated plan every Sunday and rebalance subjects that slipped behind.',
      'Print the plan and keep it visible so daily check-offs survive browser restarts and device changes.',
      'Keep the daily load realistic: 4–6 focused hours consistently beats an unsustainable 10-hour plan.',
      'Add short review blocks after each new topic instead of relying only on the final revision phase.',
      'Use the countdown header to decide when to stop adding new topics and switch fully to revision.',
    ],
    commonMistakes: [
      'Leaving revision until the final 2 days instead of reserving dedicated revision days.',
      'Treating the plan as fixed; a good planner is rebalanced weekly as confidence changes.',
      'Scheduling only new topics and leaving zero days for previous-paper practice.',
      'Planning 10–12 hours daily with no rest day, then abandoning the plan after one missed week.',
      'Copying a friend’s subject weights instead of reflecting your own weak areas.',
    ],
    comparisonTitle: 'Exam Study Planner vs Weekly Timetable',
    modeComparison: [
      { mode: 'Exam Study Planner', bestFor: 'A fixed exam date with a multi-week syllabus', tradeoff: 'Adds revision phases and mocks; less granular per-hour timing' },
      { mode: 'Study Timetable Maker', bestFor: 'A repeating weekly routine alongside college or work', tradeoff: 'More granular daily slots; revision must be planned manually' },
      { mode: 'Combined approach', bestFor: 'Long preparation with fixed classes', tradeoff: 'Use the planner for the overall arc and a timetable for each week' },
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
