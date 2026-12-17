export default {
  path: '/watermark-pdf',
  intro:
    'Stamp clear, purpose-limited text watermarks such as “SELF ATTESTED”, “FOR BANK KYC ONLY”, or “FOR RENT AGREEMENT ONLY” onto your PDFs locally in your browser with adjustable opacity, font size, and diagonal or footer placement.',
  steps: [
    'Select your Aadhaar, PAN, marksheet, or agreement PDF locally from your device.',
    'Type your watermark text (for example, “FOR BANK KYC ONLY — 17-12-2026”) and choose Diagonal or Footer placement.',
    'Set opacity around 20%–35% so the stamp is visible without obscuring QR codes, ID numbers, or signatures.',
    'Download the watermarked PDF and verify at 100% zoom that every important detail stays readable.',
  ],
  whyRejected: [
    {
      reason: 'Dark watermark covers the Aadhaar QR code, PAN number, or registrar seal.',
      detail:
        'High opacity (70%+) blocks machine-readable QR codes and 12-digit numbers. Keep opacity between 20% and 35% or use Footer placement.',
    },
    {
      reason: 'Watermark is too faint to read when printed in black and white.',
      detail:
        'Opacity below 10% may disappear on office laser printers. Use 25%–35% slate/indigo tint for reliable visibility.',
    },
    {
      reason: 'Adding unauthorized text onto an official exam form that prohibits alterations.',
      detail:
        'Only stamp “SELF ATTESTED” or “FOR KYC ONLY” when self-attestation or purpose-limiting is requested or permitted.',
    },
  ],
  beforeUpload: [
    'Confirm whether the receiving bank, landlord, or portal accepts watermarked/self-attested copies.',
    'Verify that no QR code, barcode, photo, or ID number is blocked by the watermark.',
    'Keep a clean unwatermarked copy of your original PDF stored safely on your device.',
  ],
  mistakes: [
    {
      mistake: 'Using 80%+ opacity across the centre of an Aadhaar or PAN card.',
      fix: 'Lower opacity to 20%–30% or place the note cleanly in the bottom footer margin.',
    },
    {
      mistake: 'Omitting the date or specific recipient on KYC copies.',
      fix: 'Include the purpose and date (e.g., “FOR ABC BANK KYC ONLY — DEC 2026”) to prevent misuse.',
    },
    {
      mistake: 'Uploading sensitive ID PDFs to cloud watermarking websites.',
      fix: 'Process KYC documents 100% locally in Formzilo so your ID copy never touches a remote server.',
    },
  ],
  deviceTips: {
    phone: [
      'Unlock password-protected e-Aadhaar or e-PAN PDFs locally first via Unlock PDF before watermarking.',
      'Zoom into the downloaded PDF on your phone to confirm the QR code remains unobstructed.',
    ],
    laptop: [
      'Use Footer placement for dense marksheets and Diagonal 25% opacity for ID cards.',
      'If the final PDF exceeds a portal KB cap, compress it first and then add a light watermark.',
    ],
  },
  workedExample: {
    type: 'pdf',
    asset: '/samples/formzilo-compression-sample.pdf',
    alt: 'Synthetic Formzilo sample PDF demonstrating local PDF watermarking',
    caption:
      'Formzilo stamps vector watermark text onto PDF pages locally via pdf-lib without uploading your personal documents.',
  },
  visualGuide: {
    type: 'watermark-pdf-examples',
    title: 'Watermark Opacity & Placement Examples',
    subtitle: 'Compare safe 20–30% KYC/Self-Attested watermarks against overly dark overlays that block QR codes.',
    notes: [
      'Safe Diagonal (20–30%): Clearly marks purpose (“FOR KYC ONLY”) while keeping ID digits and QR sharp.',
      'Safe Footer: Ideal for certificates and marksheets where center text must remain untouched.',
    ],
  },
  deepDiveSections: [
    {
      title: 'Self-Attestation Watermark Rules for Indian Exams & KYC',
      intro:
        'Purpose-limiting watermarks protect your Aadhaar, PAN, and academic copies from unauthorized reuse:',
      bullets: [
        'Safe Wording: Use factual labels like “SELF ATTESTED”, “FOR BANK KYC ONLY”, or “FOR UNIVERSITY VERIFICATION ONLY” with the current date.',
        'What to Avoid: Never cover your photograph, signature, 12-digit Aadhaar/10-char PAN, or verification QR code, and never add stamps to original uneditable government portal uploads unless self-attestation is requested.',
      ],
    },
  ],
  featuredGuides: [
    {
      to: '/compress-aadhaar-pdf',
      label: 'Compress Aadhaar PDF Under 200 KB Safely',
      description: 'Shrink your Aadhaar PDF locally before or after adding a KYC watermark.',
    },
    {
      to: '/unlock-pdf',
      label: 'Unlock Owned Password PDFs Locally',
      description: 'Remove your known e-Aadhaar or e-PAN password before stamping.',
    },
  ],
  faqs: [
    {
      question: 'Will a watermark invalidate my Aadhaar or PAN copy?',
      answer:
        'A light, purpose-limiting watermark (such as “FOR KYC ONLY” at 20–30% opacity) is widely used for physical/PDF KYC, provided it does not block the QR code, photo, or ID number. Always follow the specific bank or portal instructions.',
    },
    {
      question: 'Can I remove a watermark later?',
      answer:
        'Once stamped and saved into a new PDF, treat the watermarked copy as permanent for that recipient—always keep your original unwatermarked PDF saved separately.',
    },
    {
      question: 'Does watermarking reduce PDF quality?',
      answer:
        'No. Formzilo adds vector text directly using pdf-lib without re-compressing or blurring the underlying pages.',
    },
    {
      question: 'Are my Aadhaar or PAN PDFs uploaded to a server?',
      answer:
        'No. Watermarking runs 100% locally inside your browser.',
    },
    {
      question: 'Can I watermark a password-protected e-Aadhaar PDF?',
      answer:
        'Unlock it locally first using Formzilo’s Unlock PDF tool with your known password, then add your watermark.',
    },
  ],
};
