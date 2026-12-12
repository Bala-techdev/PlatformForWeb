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
      question: 'Does the sample document contain real identity data?',
      answer:
        'No. The stored sample is a synthetic Formzilo document created for testing and contains no personal information.',
    },
  ],
};
