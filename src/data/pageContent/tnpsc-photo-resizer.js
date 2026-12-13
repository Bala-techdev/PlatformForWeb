export default {
  path: '/tnpsc-photo-resizer',
  intro:
    'Use this browser-local workspace to prepare an application photo or signature associated with a TNPSC form. Check the current notification before choosing any dimensions or file limits; this page is an independent utility and does not declare unverified values to be official.',
  steps: [
    'Open the current TNPSC notification or application instructions and identify what is required for the selected upload field.',
    'Choose the photo or signature panel and load the original file from your device.',
    'Crop and export the file to the values confirmed in the notice, then inspect the result at normal size.',
    'Attach the correct downloaded file in the TNPSC application and review the portal preview before continuing.',
  ],
  whyRejected: [
    {
      reason: 'The file was prepared for an older TNPSC application cycle.',
      detail:
        'A saved preset or file may reflect an earlier notice. Recheck the active notification and update the output settings before submitting.',
    },
    {
      reason: 'The photograph has a distracting background or harsh shadow.',
      detail:
        'Uneven lighting can obscure the outline of the subject. Start with a plain, evenly lit capture rather than trying to repair a difficult source after compression.',
    },
    {
      reason: 'The signature is cropped too tightly or partly clipped.',
      detail:
        'Inspect the edges of the downloaded image. Leave enough margin for the full handwritten strokes while excluding unnecessary paper space.',
    },
    {
      reason: 'The output file has the wrong type or size for the active portal.',
      detail:
        'A tool preset is not an official rule. Compare the real file properties with the instructions in the current TNPSC notification.',
    },
    {
      reason: 'The applicant checks only a thumbnail and misses a quality issue.',
      detail:
        'A small preview can hide blur, compression artifacts, or faint ink. Open the saved file at a useful zoom before attaching it.',
    },
  ],
  beforeUpload: [
    'Confirm the exact recruitment and notice number before using a preset.',
    'Read photo and signature requirements as separate entries in the official instructions.',
    'Use the clearest available original and avoid repeated exports from compressed copies.',
    'Check orientation, crop edges, and readability in the downloaded result.',
    'Verify the portal’s own preview before finalizing the application.',
  ],
  mistakes: [
    {
      mistake: 'Assuming a familiar TNPSC preset is current.',
      fix: 'Compare every value with the active official notice; do not rely on an older saved result.',
    },
    {
      mistake: 'Increasing compression before fixing a poor crop.',
      fix: 'Crop out unnecessary background first. Then adjust the output quality in small increments to match the confirmed target.',
    },
    {
      mistake: 'Using a flash photo of glossy or laminated material.',
      fix: 'Recapture without glare in diffuse light; image compression cannot remove reflections hiding printed information.',
    },
    {
      mistake: 'Leaving two outputs with indistinguishable filenames.',
      fix: 'Label the photo and signature separately and reopen each file before attaching it to the application form.',
    },
  ],
  deviceTips: {
    phone: [
      'Place paper on a contrasting flat surface and hold the phone parallel to it to reduce perspective distortion.',
      'Turn off flash when it creates a bright spot or hard shadow, then check focus before taking the source image.',
      'After export, use the phone file manager to confirm the photo and signature did not overwrite each other.',
    ],
    laptop: [
      'Use a larger display to inspect the full crop and confirm that no edge is clipped.',
      'Compare output properties with the exact TNPSC notice rather than a search snippet or prior application.',
      'Keep a copy of the official PDF open while working, and save the original source separately from the export.',
    ],
  },
  workedExample: {
    asset: '/samples/formzilo-document-sample.svg',
    alt: 'Original Formzilo geometric sample portrait used to demonstrate local image resizing',
    caption:
      'This synthetic sample is only a processing demonstration. The browser computes its before-and-after dimensions and byte counts locally; those values do not describe TNPSC rules.',
  },
  faqs: [
    {
      question: 'What are the standard TNPSC OTR photo and signature dimensions and KB limits?',
      answer:
        'Under standard TNPSC One-Time Registration (OTR) guidelines, the passport photograph is typically 276 × 354 px (3.5 × 4.5 cm) in 200 DPI JPG format between 20 KB and 50 KB with the candidate’s name and photo date printed at the bottom, and the signature is 140 × 60 px (3.5 × 1.5 cm) in 200 DPI JPG format between 10 KB and 20 KB in black or blue ink on white paper. Always confirm with your active recruitment notification.',
    },
    {
      question: 'Are my selected files uploaded to Formzilo?',
      answer:
        'The supported image preparation is browser-local. To verify for yourself, open developer tools, watch the Network panel, and confirm that the selected file is not part of a request.',
    },
    {
      question: 'What if my file is still too large?',
      answer:
        'Check the maximum listed by the active notice. Then reduce dimensions or quality gradually, checking the result for clear facial detail or signature strokes.',
    },
    {
      question: 'Can this tool check whether a TNPSC application will be accepted?',
      answer:
        'No. It helps prepare an image but does not connect to or validate against the TNPSC application portal.',
    },
    {
      question: 'Why is keeping the original important?',
      answer:
        'A fresh export from the original preserves more detail than repeatedly editing an already compressed file.',
    },
    {
      question: 'Does the synthetic example use a real candidate photo?',
      answer:
        'No. It is an original geometric illustration created for demonstration and contains no applicant image or personal data.',
    },
  ],
};
