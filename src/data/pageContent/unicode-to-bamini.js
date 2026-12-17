export default {
  path: '/unicode-to-bamini',
  intro:
    'Modern phones, Google Docs, and government portals write Tamil in standard Unicode, but many DTP print shops, PageMaker layouts, CorelDraw banners, and older invitation templates still require legacy Bamini font encoding. Unicode to Bamini converts standard Tamil Unicode text into Bamini-mapped characters instantly inside your browser without uploading documents, letting print designers and students copy or export .txt/.docx files safely.',
  steps: [
    'Open the converter with "Unicode -> Bamini" preselected in the mode bar.',
    'Paste your standard Tamil Unicode text (for example, "வணக்கம் தமிழ்") into the left input box.',
    'Inspect the converted Bamini output on the right, click Copy Output, or download as .txt or .docx.',
    'In PageMaker, Word, or CorelDraw, select the pasted output and apply the Bamini TrueType font.',
  ],
  whyRejected: [
    {
      reason: 'Converted text looks like scrambled English letters ("tzf;fk;") when pasted into Word.',
      detail:
        'Bamini is a legacy ASCII-mapped font encoding, not a Unicode script. You must highlight the pasted output and set the font family to "Bamini" in your desktop app.',
    },
    {
      reason: 'Grantha letters (ஜ, ஷ, ஸ, ஹ) or rare conjuncts render inaccurately.',
      detail:
        'Legacy 8-bit encodings vary slightly across Bamini font versions. Always proofread names, dates, and official circulars after applying the Bamini font.',
    },
    {
      reason: 'Pasting Bamini-encoded text into a Tamil web form or TNPSC portal.',
      detail:
        'Web forms and government portals require Unicode Tamil, never Bamini. Use Bamini to Unicode if you are going from print to web.',
    },
  ],
  beforeUpload: [
    'Confirm that your print shop or desktop layout actually uses Bamini (and not TAM, TAB, or Shree Tam).',
    'Verify the Bamini TTF font is installed on the computer where you open the .docx or .txt file.',
    'Proofread proper nouns, numbers, and punctuation in the target DTP software before printing.',
  ],
  mistakes: [
    {
      mistake: 'Expecting the browser output box to display Tamil glyphs for Bamini output.',
      fix: 'Because browsers do not bundle the proprietary Bamini TTF font, the output shows the exact Bamini keystrokes (e.g., "tzf;fk;") ready to render once styled with Bamini.',
    },
    {
      mistake: 'Using Unicode to Bamini for government portal uploads or emails.',
      fix: 'Keep text in standard Tamil Unicode for web forms, PDFs, and emails; convert to Bamini only for legacy DTP print workflows.',
    },
  ],
  decisionTable: {
    title: 'Worked Examples: Tamil Unicode to Bamini Mapping',
    subtitle: 'Sample inputs and their corresponding Bamini font keystroke strings.',
    columns: ['Tamil Unicode Input', 'Bamini Encoded Output', 'Length & Use Case'],
    rows: [
      ['வணக்கம்', 'tzf;fk;', '7 chars -> renders "வணக்கம்" in Bamini font'],
      ['தமிழ் நாடு', 'jkpo; ehL', '9 chars -> DTP banner / PageMaker heading'],
      ['அரசு தேர்வு', 'muR Njh;T', '9 chars -> legacy exam booklet layout'],
    ],
  },
  faqs: [
    {
      question: 'Why does the converted Bamini text show English letters like "tzf;fk;"?',
      answer:
        'Bamini maps Tamil glyphs onto Latin ASCII positions. Once you paste the output into Word, PageMaker, or CorelDraw and set the font to Bamini, it displays as Tamil.',
    },
    {
      question: 'Can I download the converted Bamini text as a Word file?',
      answer:
        'Yes. Click Download .DOCX or Download .TXT directly in the workspace—everything is generated locally in your browser.',
    },
    {
      question: 'Should I use Bamini for TNPSC or Tamil government portals?',
      answer:
        'No. Online portals, emails, and modern PDFs require standard Tamil Unicode. Only use Bamini for legacy desktop publishing templates.',
    },
    {
      question: 'Is my Tamil text uploaded to a server during conversion?',
      answer:
        'No. All character mapping tables run locally in your browser JavaScript memory with zero server requests.',
    },
    {
      question: 'What if my print shop uses TAM or TAB instead of Bamini?',
      answer:
        'Open the full Tamil Font Converter and switch the mode dropdown to "Unicode -> TAM / TAB".',
    },
  ],
  featuredGuides: [
    {
      to: '/blog/how-to-convert-bamini-to-unicode',
      label: 'How to Convert Bamini to Unicode',
      description: 'Understand legacy Tamil font encodings vs. modern Unicode.',
    },
    {
      to: '/blog/extract-tamil-hindi-text-ocr',
      label: 'Extract Tamil & Hindi Text with OCR',
      description: 'Scan printed Tamil pages into editable Unicode before converting.',
    },
  ],
};
