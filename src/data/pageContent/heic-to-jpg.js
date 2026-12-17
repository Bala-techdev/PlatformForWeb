export default {
  path: '/heic-to-jpg',
  intro:
    'Convert Apple iPhone HEIC and HEIF photos into genuine JFIF .jpg files locally in your browser with automatic GPS/EXIF metadata stripping, adjustable quality, and batch ZIP downloads—fixing the #1 reason iPhone photos get rejected by Indian exam portals.',
  steps: [
    'Select one or multiple .heic / .heif photos from your iPhone, Mac, or Android device.',
    'Choose your JPEG quality level (85%–92% recommended for portraits) and click Convert to JPG.',
    'Download individual .jpg files or export all converted photos together as a ZIP archive.',
    'Continue to Custom KB Resizer or Photo + Name & Date Strip if your exam portal requires exact pixel and KB bounds.',
  ],
  whyRejected: [
    {
      reason: 'Manually renaming .heic to .jpg in Files or Finder.',
      detail:
        'Exam portals inspect binary file headers (magic bytes), not filename extensions. A renamed HEIC still contains ftypheic headers and gets rejected.',
    },
    {
      reason: 'Hidden GPS location and camera EXIF metadata left inside raw phone photos.',
      detail:
        'Formzilo re-encodes via HTML5 Canvas, automatically stripping sensitive GPS coordinates and device EXIF tags.',
    },
    {
      reason: 'HEIC photo is converted to JPG but still exceeds 50 KB or 200 KB limits.',
      detail:
        'iPhone portraits often convert to 1–3 MB JPGs. Pass the converted JPG into Custom KB Resizer to hit exact portal KB targets.',
    },
  ],
  beforeUpload: [
    'Verify the downloaded file is a true .jpg binary (not a renamed .heic).',
    'Check final pixel dimensions and KB size against your exam notification.',
    'Inspect facial lighting and background before attaching to your application.',
  ],
  mistakes: [
    {
      mistake: 'Sending an iPhone photo via WhatsApp to convert it to JPG.',
      fix: 'WhatsApp aggressively shrinks resolution and adds blur. Convert the original HEIC directly in Formzilo.',
    },
    {
      mistake: 'Converting 20+ large 48 MP ProRAW/HEIC files at once on a low-memory phone.',
      fix: 'Convert 3–5 photos per batch on mobile browsers so memory stays responsive.',
    },
    {
      mistake: 'Stopping after HEIC-to-JPG without checking exam pixel/KB rules.',
      fix: 'Always finish in Custom KB Resizer or the matching Exam Kit before portal upload.',
    },
  ],
  deviceTips: {
    phone: [
      'Works directly inside iOS Safari and Android Chrome without installing any App Store converter.',
      'To avoid memory spikes on older iPhones, convert batches of 3–5 photos at a time.',
    ],
    laptop: [
      'Drag and drop AirDropped .heic folders directly onto the drop-zone and export a single ZIP.',
      'Compare file sizes before and after EXIF stripping right in the output list.',
    ],
  },
  workedExample: {
    asset: '/samples/formzilo-document-sample.svg',
    alt: 'Synthetic Formzilo sample illustrating local HEIC to JPG conversion and EXIF stripping',
    caption:
      'Formzilo decodes HEIC locally via heic2any and outputs clean, EXIF-free JFIF .jpg binaries with zero server uploads.',
  },
  visualGuide: {
    type: 'heic-to-jpg-workflow',
    title: 'iPhone HEIC to Exam Portal Upload Workflow',
    subtitle: 'Convert HEIC to genuine EXIF-free JPG, resize to exact KB/pixels, and optionally stamp Name & Date.',
    notes: [
      'Privacy Bonus: Re-encoding automatically strips GPS location and camera EXIF metadata.',
      'True Binary Output: Passes strict portal magic-byte checks unlike renamed .heic files.',
    ],
  },
  deepDiveSections: [
    {
      title: 'HEIC for Indian Exam Portals (TNPSC, UPSC, SSC, IBPS, NTA)',
      intro:
        'Almost all Indian government recruitment and entrance portals reject .heic/.heif uploads with “Invalid file format” errors:',
      bullets: [
        'Portals Expect Standard JPG: TNPSC OTR, UPSC OTR, SSC, IBPS, and NTA NEET/JEE validate JPEG (FF D8 FF) headers.',
        'Recommended Next Step: After converting HEIC to JPG here, open Custom KB Resizer (/custom-kb-resizer) or Photo + Name & Date Strip (/photo-name-date-strip) to match your notice’s exact px and KB bounds.',
      ],
    },
  ],
  featuredGuides: [
    {
      to: '/blog/how-to-convert-heic-to-jpg-on-android',
      label: 'How to Convert HEIC to JPG on Android & iPhone Offline',
      description: 'Why renaming extensions fails and how to keep portrait sharpness.',
    },
    {
      to: '/custom-kb-resizer',
      label: 'Next Step: Resize Converted JPG to Exact KB & Pixels',
      description: 'Hit 20–50 KB or 100–200 KB portal targets locally.',
    },
  ],
  faqs: [
    {
      question: 'Why does my portal still reject the JPG after I renamed .heic to .jpg?',
      answer:
        'Renaming a file extension does not change its internal binary format. Portals inspect JPEG magic bytes—Formzilo decodes the HEIC pixel data and writes a genuine JFIF .jpg file.',
    },
    {
      question: 'Does HEIC to JPG conversion reduce photo quality?',
      answer:
        'At 88%–92% quality, visual detail stays virtually identical to the original while reducing file size and stripping heavy EXIF metadata.',
    },
    {
      question: 'Can I convert iPhone HEIC photos on an Android phone or Windows PC?',
      answer:
        'Yes. Formzilo bundles a browser-local HEIC decoder so Android Chrome, Windows Edge/Chrome, and macOS Safari can all convert .heic files without installing extra codecs.',
    },
    {
      question: 'Are my personal iPhone photos uploaded to a server?',
      answer:
        'No. HEIC decoding and JPEG encoding run 100% inside your browser.',
    },
    {
      question: 'How do I resize the converted JPG to 20–50 KB for TNPSC or SSC?',
      answer:
        'Click the Custom KB Resizer link right after downloading your JPG, or use the dedicated Exam Kit for your target portal.',
    },
  ],
};
