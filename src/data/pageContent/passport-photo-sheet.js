export default {
  path: '/passport-photo-sheet',
  intro:
    'Arrange multiple passport or visa photos onto printable A4 or 4×6 inch PDF sheets locally in your browser with exact millimeter sizing (35×45 mm Indian or 51×51 mm US 2×2 in), thin cut guides, 200–600 DPI resolution, and preserved aspect ratios.',
  steps: [
    'Select your cropped passport photograph (JPG, PNG, WebP, or HEIC) from your device.',
    'Choose sheet size (4×6 inch photo paper or A4), photo preset (35×45 mm or 51×51 mm), and number of copies.',
    'Enable thin cut guides, select 300 DPI print resolution, and generate the multi-copy PDF locally.',
    'Print at 100% Actual Size (disable “Fit to Page”) on glossy/matte photo paper.',
  ],
  whyRejected: [
    {
      reason: 'Printer “Fit to Page” shrinks photos by 5–8% below 35×45 mm.',
      detail:
        'Always select “Actual Size” or “100% Scale” in your print dialog so physical millimeter dimensions remain exact.',
    },
    {
      reason: 'Photos look stretched or squashed on the sheet.',
      detail:
        'Formzilo preserves your photo’s aspect ratio and crops cleanly—never force a wide landscape selfie into a vertical 35×45 mm slot.',
    },
    {
      reason: 'Printing on thin 70 GSM office paper for physical visa/passport submission.',
      detail:
        'Physical passport/visa counters require crisp photo paper (180–260 GSM glossy or matte) with clean straight scissor/cutter edges.',
    },
  ],
  beforeUpload: [
    'Confirm whether your physical submission needs 35×45 mm (Indian/Schengen/UK) or 51×51 mm (US 2×2 in).',
    'Verify printer scaling is set to 100% Actual Size before printing.',
    'Inspect cut guides so every copy has clean uniform borders.',
  ],
  mistakes: [
    {
      mistake: 'Leaving “Shrink to Printable Area” enabled when printing the 4×6 PDF.',
      fix: 'Set Scale = 100% / Actual Size so 35×45 mm prints measure 35×45 mm with a ruler.',
    },
    {
      mistake: 'Using a tiny 20 KB compressed exam upload JPG to print a 300 DPI sheet.',
      fix: 'Always feed your high-resolution original portrait into the Sheet Maker so prints look studio-sharp.',
    },
    {
      mistake: 'Forgetting to leave a small margin around the 4×6 edge.',
      fix: 'Keep default sheet margins enabled if your home printer is not borderless.',
    },
  ],
  deviceTips: {
    phone: [
      'Generate the 4×6 PDF on your phone and share it directly to any local print shop for ₹10–₹20 glossy printing.',
      'Check page count if you request more copies than fit on one 4×6 sheet (spillover creates page 2 automatically).',
    ],
    laptop: [
      'Use 300 DPI for crisp studio prints or 600 DPI for fine-detail passport/visa counters.',
      'Open the generated PDF in Chrome/Adobe Reader and verify Actual Size before sending to print.',
    ],
  },
  workedExample: {
    type: 'pdf',
    asset: '/samples/formzilo-compression-sample.pdf',
    alt: 'Synthetic Formzilo PDF sample illustrating local printable sheet generation',
    caption:
      'Formzilo builds multi-copy A4 and 4×6 PDF sheets locally via jsPDF with exact millimeter geometry and zero uploads.',
  },
  visualGuide: {
    type: 'passport-sheet-layout',
    title: 'Sample 4×6 Inch Sheet Layout (8 Copies • 35×45 mm)',
    subtitle: 'Thin cut guides keep every copy aligned for clean trimming after printing.',
    notes: [
      'When Needed: Physical exam admit cards, passport/visa counter submissions, college ID forms, and coaching-center prints.',
      'Print Rule: Always choose 100% Actual Size (never “Fit to Page”) and 180–260 GSM photo paper.',
    ],
  },
  featuredGuides: [
    {
      to: '/blog/passport-photo-size-pixels-and-cm',
      label: 'Passport Photo Size Guide (MM, CM, Inches & DPI)',
      description: 'Understand 35×45 mm vs. 2×2 inch physical print dimensions.',
    },
    {
      to: '/photo-background',
      label: 'Clean Photo Background to White Before Printing',
      description: 'Turn home wall shots into studio-white portraits locally.',
    },
  ],
  faqs: [
    {
      question: 'Can I print this passport photo sheet on regular A4 paper?',
      answer:
        'You can print the A4 sheet layout on regular paper for draft checks, but for physical exam, passport, or visa submissions, print on glossy or matte photo paper (180–260 GSM).',
    },
    {
      question: 'What paper weight is best for passport photo sheets?',
      answer:
        'Use 200–260 GSM glossy or semi-matte photo paper on 4×6 inch or A4 sheets at 300 DPI.',
    },
    {
      question: 'Why are my cut guides misaligned or smaller after printing?',
      answer:
        'Printer drivers often enable “Fit to Page” or “Shrink to Printable Area” by default. Switch scaling to “Actual Size” (100%) in the print dialog.',
    },
    {
      question: 'How many 35×45 mm photos fit on a single 4×6 inch sheet?',
      answer:
        'Typically 6 to 8 copies fit cleanly on one 4×6 inch sheet depending on margin and spacing settings; extra copies spill automatically onto page 2.',
    },
    {
      question: 'Are my photos uploaded to a server?',
      answer:
        'No. Sheet layout and PDF generation run 100% inside your browser.',
    },
  ],
};
