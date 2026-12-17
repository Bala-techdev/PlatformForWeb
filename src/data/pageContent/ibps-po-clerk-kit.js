export default {
  path: '/ibps-po-clerk-kit',
  intro:
    'Prepare the photo and signature files for an IBPS application with a browser-local workflow. Review each export before attaching it, and confirm every active limit in the official notification for the specific recruitment cycle because this page does not certify current IBPS requirements.',
  steps: [
    'Open the relevant IBPS recruitment notification and note the separate upload instructions for each image.',
    'Choose the photo or signature control in the workspace and load the original image from your device.',
    'Adjust framing and compression to the confirmed values, then compare the downloaded file with the notification.',
    'Return to the application form and attach the verified photo and signature to their matching fields.',
  ],
  whyRejected: [
    {
      reason: 'The applicant uploads an old photograph without checking the current notice.',
      detail:
        'A file that worked for a prior recruitment may not match the current form. Use the live notice and portal instructions for the role you selected.',
    },
    {
      reason: 'A signature is faint or sits inside a large blank image.',
      detail:
        'Thin strokes can disappear when a portal scales the preview. Use an even-lit capture with visible ink and trim excess blank paper without cutting the strokes.',
    },
    {
      reason: 'The source photograph is not framed cleanly.',
      detail:
        'A tilted camera, busy background, or crop close to the head can make an otherwise clear photo difficult to review. Correct the source before compression.',
    },
    {
      reason: 'The uploaded file does not match the portal’s actual requirements.',
      detail:
        'The tool can produce an export, but only the active IBPS notice determines the acceptable dimensions, format, and byte range.',
    },
    {
      reason: 'The photo and signature are attached in the wrong fields.',
      detail:
        'Similar filenames or several open tabs make mix-ups easy. Keep the output names descriptive and verify each portal preview before final submission.',
    },
  ],
  beforeUpload: [
    'Confirm that the recruitment cycle and post on the application form match the official notice you reviewed.',
    'Read the photo and signature rules separately; do not assume that both files share one size or format.',
    'Use a sharp photo and a legible signature source before resizing.',
    'Check the final file extension and actual file properties after download.',
    'Inspect both portal previews before completing the application.',
  ],
  mistakes: [
    {
      mistake: 'Applying one target setting to both photo and signature.',
      fix: 'Select each document type independently and enter only the requirement stated for that file in the current notice.',
    },
    {
      mistake: 'Using a forwarded image as the original.',
      fix: 'Return to the camera or scanner source when possible; messaging services may alter dimensions and compression.',
    },
    {
      mistake: 'Shrinking the file until the signature becomes a thin grey line.',
      fix: 'Make a clean high-contrast source first, then adjust compression in small increments and compare at normal zoom.',
    },
    {
      mistake: 'Reusing a successful file from a different post.',
      fix: 'Check the current role’s instructions again; do not assume a past upload setting applies to another application.',
    },
  ],
  deviceTips: {
    phone: [
      'Capture the signature on a flat, evenly lit surface and avoid cast shadows from the phone.',
      'Use the native file picker so the original image is selected rather than a social-media preview.',
      'After saving, open the photo and signature separately to verify that each file is clear and correctly oriented.',
    ],
    laptop: [
      'Keep the official notice and the Formzilo tool side by side so each output value can be checked against the correct instruction.',
      'Use descriptive filenames that include the document type and recruitment cycle, without adding personal information unnecessarily.',
      'Inspect the portal’s own preview; a local preview cannot reproduce every portal crop or display behavior.',
    ],
  },
  workedExample: {
    asset: '/samples/formzilo-document-sample.svg',
    alt: 'Original Formzilo geometric sample portrait used to demonstrate local image resizing',
    caption:
      'The sample is an original synthetic illustration. Its demonstration dimensions and byte counts are generated on your device and are not an IBPS requirement or a candidate image.',
  },
  faqs: [
    {
      question: 'Are the IBPS preset values verified for the current cycle?',
      answer:
        'Use the verification badge and source link. If the badge does not say verified from the current official notice, confirm all exact requirements in that notice.',
    },
    {
      question: 'Does the tool send my photo or signature to a server?',
      answer:
        'Supported image processing runs locally in the browser. Check the browser Network panel if you want to confirm that your chosen file is not uploaded.',
    },
    {
      question: 'What should I do if the output remains above the portal limit?',
      answer:
        'Confirm the correct limit first, then adjust crop, dimensions, or compression quality gradually. Review the final image for clarity before using it.',
    },
    {
      question: 'Can I use the same signature image for another IBPS form?',
      answer:
        'Only if it meets the instructions for that specific application and remains a clear, current representation of your signature.',
    },
    {
      question: 'Does a successful preview mean IBPS will accept the file?',
      answer:
        'No. Formzilo checks and prepares the local file; the active portal performs its own validation and determines acceptance.',
    },
    {
      question: 'Can I use the same thumb impression for IBPS PO and IBPS Clerk?',
      answer:
        'Yes, provided the left thumb impression JPG is clear, unsmudged, and matches the exact dimensions and KB range listed in each active IBPS notification.',
    },
    {
      question: 'What if my IBPS handwritten declaration JPG is too large?',
      answer:
        'Crop excess blank paper around your four-line paragraph first, then export at 50–100 KB (or the active notice limit) while zooming in to confirm every word stays sharp.',
    },
  ],
  visualGuide: {
    type: 'ibps-thumb-declaration',
    title: 'IBPS Left Thumb Impression & Handwritten Declaration Guide',
    subtitle: 'Visual reference for clean ridge clarity and well-margined black-ink declaration formatting.',
    notes: [
      'Thumb Impression: Press lightly once on white paper using blue/black ink pad—avoid over-inking.',
      'Handwritten Declaration: Write in running hand (not all capitals) in black ink on unruled white paper.',
    ],
  },
  deepDiveSections: [
    {
      title: 'IBPS Thumb Impression Rejection Reasons & Handwritten Declaration Template',
      intro:
        'IBPS PO, Clerk, and RRB forms validate four separate uploads: photograph, signature, left thumb impression, and a handwritten declaration.',
      bullets: [
        'Thumb Impression Rejections: Smudged ink blobs with zero ridge lines, faint dry pad prints, wrong hand (right thumb instead of left), or heavy phone shadow.',
        'Handwritten Declaration Formatting: Write neatly on unruled white A4 paper with 1-inch margins, black ink, and normal sentence-case handwriting (never ALL CAPS).',
      ],
      templateBox: {
        label: 'Standard IBPS Declaration Text (Verify exact wording in active IBPS notice)',
        text: '“I, _______ (Name of the candidate), hereby declare that all the information submitted by me in the application form is correct, true and valid. I will present the supporting documents as and when required.”',
      },
    },
  ],
  featuredGuides: [
    {
      to: '/blog/exam-application-document-checklist',
      label: 'Banking & Government Exam Document Checklist',
      description: 'Prepare all 4 IBPS upload slots before the portal timer expires.',
    },
    {
      to: '/blog/scan-signature-on-phone',
      label: 'How to Scan Signatures & Handwritten Declarations on Phone',
      description: 'Shadow-free framing and background whitening tips.',
    },
  ],
};
