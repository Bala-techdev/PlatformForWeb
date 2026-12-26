export default {
  path: '/ssc-photo-signature',
  intro:
    'Prepare an SSC application photograph or signature in your browser, inspect the exported file, and keep the original on your device. This page does not certify current SSC specifications: use the active official notice for every required dimension, format, and file-size limit.',
  steps: [
    'Open the active SSC notice and write down the separate photo and signature requirements before choosing a preset.',
    'Select the correct document tab, add a clear source file, and adjust its crop without cutting off important edges.',
    'Compare the preview and output details with the official instructions; change the chosen target only to match the notice.',
    'Download the result, reopen it once, and check that the correct file is attached to the correct application field.',
  ],
  whyRejected: [
    {
      reason: 'A signature image is selected in the photograph field, or the reverse.',
      detail:
        'The two files can look similar when their filenames are generic. Name the exports clearly and verify the image preview immediately before attaching each one.',
    },
    {
      reason: 'The portrait crop removes part of the head or shoulders.',
      detail:
        'A tight crop can appear acceptable in the editor but become visibly clipped in a portal thumbnail. Keep the subject comfortably inside the frame and inspect the whole output.',
    },
    {
      reason: 'The source is blurred, shadowed, or overexposed.',
      detail:
        'Compression cannot restore details that were missing in the camera image. Start with a sharp capture in even light and avoid a bright window directly behind the subject.',
    },
    {
      reason: 'The exported format or file size does not match the current notice.',
      detail:
        'A familiar preset is not proof of a current SSC rule. Compare the output properties with the exact instructions for the recruitment cycle you are applying to.',
    },
    {
      reason: 'A file is renamed instead of being genuinely converted.',
      detail:
        'Changing a filename extension does not convert the underlying image. Export a real image in the requested format and check that it opens normally.',
    },
  ],
  beforeUpload: [
    'Confirm the latest active SSC notice and the upload rules shown in your application form.',
    'Keep the original photo and signature untouched so you can make a new export if needed.',
    'Check that the crop, orientation, background, and writing are easy to see at normal zoom.',
    'Use distinct filenames for the photograph and signature to avoid swapping them.',
    'Open each downloaded file and compare its actual properties with the notice before submission.',
  ],
  mistakes: [
    {
      mistake: 'Choosing the photo target for a signature.',
      fix: 'Switch to the matching document tab, then verify the preview and output filename before saving.',
    },
    {
      mistake: 'Lowering image quality repeatedly without checking the selected limit.',
      fix: 'Read the official maximum first; reduce quality in small steps, such as five percentage points, and stop once the file meets that user-selected target while remaining clear.',
    },
    {
      mistake: 'Cropping right up to the face or ink strokes.',
      fix: 'Leave a visible margin around the subject or signature, then inspect the final crop at full size.',
    },
    {
      mistake: 'Trusting an old saved output.',
      fix: 'Generate a fresh file for the current application and recheck the active notice instead of reusing an export from an earlier recruitment cycle.',
    },
  ],
  deviceTips: {
    phone: [
      'Use the camera’s original file rather than a messaging-app copy, which may have been resized or recompressed.',
      'If the crop handles feel cramped, rotate the phone to landscape and enlarge the preview before applying the crop.',
      'Save the photo and signature in a clearly named folder and reopen the saved files from the phone’s file manager.',
    ],
    laptop: [
      'Use the browser preview at actual size to inspect hair edges, signature strokes, and unintended blank borders.',
      'Keep the official notice open in a separate tab and compare the exported properties before returning to the form.',
      'Avoid editing multiple applicants’ files in one folder; clear the tool and verify each filename between people.',
    ],
  },
  workedExample: {
    asset: '/samples/formzilo-document-sample.svg',
    alt: 'Original Formzilo geometric sample portrait used to demonstrate local image resizing',
    caption:
      'This synthetic illustration is a demonstration asset, not a candidate photo or an SSC specification. Generate the example to see actual source and output dimensions and byte counts computed locally by your browser.',
  },
  faqs: [
    {
      question: 'Does this page show confirmed SSC photo and signature limits?',
      answer:
        'No. The active official SSC notice is the source of truth. Any unverified preset is only a starting point and must be checked before use.',
    },
    {
      question: 'Is my photo or signature safe in this tool?',
      answer:
        'The supported image preparation runs in your browser. You can verify the operation by opening developer tools, selecting Network, and confirming that your selected file is not sent in a request.',
    },
    {
      question: 'What if my file is still too large?',
      answer:
        'First confirm the required maximum in the active notice. Then reduce dimensions or image quality gradually and inspect the result so fine facial or pen details remain legible.',
    },
    {
      question: 'Can I use a screenshot of my signature?',
      answer:
        'A screenshot can include extra interface borders, scaling, or compression. Prefer a clean source image and crop it carefully before exporting.',
    },
    {
      question: 'Will the tool guarantee acceptance by SSC?',
      answer:
        'No. The tool prepares files; the SSC application portal and its current instructions decide whether an upload is accepted.',
    },
    {
      question: 'Why does SSC reject my signature even when the file size looks right?',
      answer:
        'SSC portals frequently reject miniature, blurred, or squashed signatures caused by cropping too loosely around a full sheet or stretching a square photo into a wide 3:1 box. Crop tightly with a small margin before resizing.',
    },
    {
      question: 'How do I remove shadow from an SSC signature photo?',
      answer:
        'Capture your signature in bright daylight near a window without flash, or pass the image through Formzilo’s Signature Background Cleaner to turn grey paper into pure #FFFFFF white.',
    },
  ],
  visualGuide: {
    type: 'ssc-signature-proportion',
    title: 'SSC Signature Proportion: Balanced vs. Miniature/Squashed',
    subtitle: 'Avoid miniature corner ink or vertical stretching when fitting a horizontal signature box.',
    notes: [
      'Accepted: Ink fills roughly 70–80% of the horizontal box with clean white padding around all edges.',
      'Rejected: Uncropped A4 paper shrinks the signature into a tiny unreadable speck.',
    ],
  },
  decisionTable: {
    title: 'SSC Live Photo vs. Upload Slot Decision Guide',
    subtitle: 'Know which photo workflow applies to your SSC CGL, CHSL, GD, or MTS application on ssc.gov.in.',
    columns: ['Portal Prompt', 'When It Applies', 'Recommended Action'],
    rows: [
      ['Live Webcam / App Capture', 'Primary OTR & exam forms using ssc.gov.in live capture', 'Use a plain light wall, daylight, no spectacles glare, and keep head centred in the oval.'],
      ['File Upload Fallback / Signature Slot', 'Signature upload (or backup photo upload when permitted by notice)', 'Prepare a crisp cropped JPG locally in Formzilo matching the notice’s exact px & KB limits.'],
    ],
  },
  featuredGuides: [
    {
      to: '/blog/ssc-signature-size-rules',
      label: 'SSC Signature Size & Rejection Rules Guide',
      description: 'Avoid squashed strokes, capital-letter rejections, and grey paper shadows.',
    },
    {
      to: '/blog/what-to-do-when-portal-rejects-upload',
      label: 'What to Do When an Exam Portal Rejects Your Upload',
      description: 'Quick fixes for format, dimension, and KB errors.',
    },
  ],
};
