export default {
  path: '/compress-aadhaar-pdf',
  intro:
    'Reduce an Aadhaar-related PDF locally when a form requires a smaller attachment, while keeping all identity details readable. Formzilo does not decide the permitted size: check the destination’s current instructions, retain your original, and inspect every page before sharing.',
  steps: [
    'Check the destination form’s exact size and format instructions before selecting a target.',
    'Choose the PDF from your device and inspect its page previews locally.',
    'Remove only pages the recipient does not request, then select a compression mode and target.',
    'Open the output and verify the full document, including text, QR code, and page orientation, before attaching it.',
  ],
  whyRejected: [
    {
      reason: 'The attachment exceeds a form’s current limit.',
      detail:
        'Different services can set different limits. Do not assume one target applies everywhere; use the limit shown in the form you are completing.',
    },
    {
      reason: 'A compressed document is too faint or blurred to verify.',
      detail:
        'Identity fields and codes must remain readable. A small file is not useful if its text or security features cannot be inspected.',
    },
    {
      reason: 'A required page or side is missing.',
      detail:
        'Some identity documents include more than one page or view. Compare the output against the original and keep everything the destination explicitly requests.',
    },
    {
      reason: 'The PDF includes an unwanted crop, rotation, or blank scan.',
      detail:
        'Review every thumbnail and the final output. Correct orientation and page selection before you share the file.',
    },
    {
      reason: 'The user shares an identity document more widely than necessary.',
      detail:
        'Compression is not anonymization. Share an identity PDF only with the intended recipient and use redaction only when the recipient permits it.',
    },
  ],
  beforeUpload: [
    'Confirm the recipient and its current file-size requirement before processing.',
    'Use only the pages and information the recipient actually requests.',
    'Keep the original PDF unchanged in a private location.',
    'Inspect text, QR codes, page order, and orientation after compression.',
    'Share the file only through the intended, trusted application or service.',
  ],
  mistakes: [
    {
      mistake: 'Assuming every Aadhaar-related form accepts the same PDF size.',
      fix: 'Use the exact target specified by the destination form. The tool’s selectable examples are not official Aadhaar or portal limits.',
    },
    {
      mistake: 'Removing a page just because it looks repetitive.',
      fix: 'Check the destination’s instructions first and compare the compressed copy with the original before deleting anything.',
    },
    {
      mistake: 'Accepting a blurred QR code or unreadable text.',
      fix: 'Zoom into identity details after compression. If they are unclear, choose a less aggressive target or use a clearer source.',
    },
    {
      mistake: 'Thinking compression makes the file anonymous.',
      fix: 'Compression changes file size, not identity content. Avoid sending the document to anyone who does not need it.',
    },
  ],
  deviceTips: {
    phone: [
      'Select the original PDF from a trusted local folder rather than a messaging preview.',
      'Review each page on screen and enlarge the QR code and text after compression.',
      'Keep the downloaded result private and remove temporary copies from shared folders when appropriate.',
    ],
    laptop: [
      'Compare the output with the original side by side so missing pages or cropped edges are easier to spot.',
      'Use a clear filename that does not expose unnecessary identity details when saving.',
      'Do not upload the file to public cloud storage merely to move it between devices.',
    ],
  },
  workedExample: {
    type: 'pdf',
    asset: '/samples/formzilo-compression-sample.pdf',
    alt: 'Synthetic sample document used to demonstrate local PDF compression',
    caption:
      'This is a fictional sample document with no Aadhaar number or real identity data. Run the compressor to see measured output from your browser; the demo target is illustrative and not an official limit.',
  },
  faqs: [
    {
      question: 'Is it safe to compress an Aadhaar PDF here?',
      answer:
        'Supported compression runs in your browser and does not upload the selected PDF. You can confirm by checking the Network panel during processing. Still, handle the original as sensitive personal information.',
    },
    {
      question: 'What is the allowed Aadhaar PDF size?',
      answer:
        'There is no single limit for every destination. Please confirm the current requirement in the official portal or form where you plan to submit the document.',
    },
    {
      question: 'What if my file is still too large?',
      answer:
        'Check the destination’s maximum, remove only pages it does not request, and try a smaller target while checking that every detail remains legible.',
    },
    {
      question: 'Will compression remove personal information?',
      answer:
        'No. Compression reduces or rewrites file data; it does not anonymize, redact, or remove identity details. Do not share the result more widely than needed.',
    },
    {
      question: 'Can I delete a page before compressing?',
      answer:
        'The tool supports page removal, but remove a page only when the receiving service does not require it. Keep the original unchanged.',
    },
    {
      question: 'Can I compress an e-Aadhaar PDF that is password-protected?',
      answer:
        'Yes—if you know your own e-Aadhaar password (typically the first 4 letters of your name in CAPITALS + birth year YYYY), unlock it locally first using Formzilo’s Unlock PDF tool, then compress the unlocked file here.',
    },
    {
      question: 'Will compression remove or break the Aadhaar QR code?',
      answer:
        'Compression never intentionally removes the QR code, but setting an extreme target like 30–40 KB on a full-page scan can blur the QR squares. Always zoom to 200% on the preview before uploading.',
    },
    {
      question: 'Is 200 KB always safe for Aadhaar PDF uploads?',
      answer:
        '200 KB is widely accepted across bank KYC, college, and exam portals while keeping the QR code and 12-digit number sharp, though some strict portals enforce 100 KB. Confirm the exact cap on your target form.',
    },
  ],
  visualGuide: {
    type: 'aadhaar-qr-clarity',
    title: 'Compressed Aadhaar PDF: Sharp QR vs. Unreadable QR',
    subtitle: 'Zoom into the 12-digit Aadhaar number and QR finder squares before submitting.',
    notes: [
      'Accepted (120–180 KB): QR finder squares and all 12 digits stay crisp and scannable.',
      'Rejected (<50 KB): Over-compression smears digits (0/O, 8/B) and breaks QR verification.',
    ],
  },
  decisionTable: {
    title: 'Common Indian Portal Aadhaar PDF Size Limits (Verify in Active Notice)',
    subtitle: 'Illustrative portal ceilings—always confirm your specific form’s upload label.',
    columns: ['Portal / Use Case', 'Typical PDF Limit', 'Recommended Workflow'],
    rows: [
      ['Bank / NBFC e-KYC & Demat Forms', '100 KB – 200 KB', 'Unlock e-Aadhaar → Compress to 150 KB → Stamp “FOR KYC ONLY”'],
      ['Scholarship & University Portals', '100 KB – 200 KB', 'Crop excess white margin → Compress to 100–180 KB'],
      ['Government Exam ID Proof Upload', '50 KB – 300 KB', 'Check notice cap → Light mode first, Strong mode if needed'],
    ],
  },
  deepDiveSections: [
    {
      title: 'Safe Aadhaar KYC Upload Workflow (3 Local Steps)',
      intro:
        'Protect your Aadhaar copy while meeting strict portal limits without uploading it to third-party websites:',
      bullets: [
        'Step 1 — Unlock Your e-Aadhaar (/unlock-pdf): If downloaded from UIDAI with a password, remove the password locally using your own 8-character code.',
        'Step 2 — Compress Under Limit (/compress-aadhaar-pdf): Shrink to 100–200 KB and verify QR + 12-digit legibility at 200% zoom.',
        'Step 3 — Stamp Purpose Watermark (/watermark-pdf): Add a light 25% opacity “FOR KYC ONLY” watermark in the margin without covering the QR code.',
      ],
    },
  ],
  featuredGuides: [
    {
      to: '/blog/how-to-compress-aadhaar-pdf-safely',
      label: 'How to Compress Aadhaar PDF Safely Without Uploading',
      description: 'Unlocking e-Aadhaar, protecting QR legibility, and masked Aadhaar tips.',
    },
    {
      to: '/watermark-pdf',
      label: 'Stamp “FOR KYC ONLY” on Your Aadhaar PDF',
      description: 'Add a light purpose-limited watermark locally before sharing.',
    },
  ],
};
