export default {
  path: '/compress-pan-card-pdf',
  intro:
    'Shrink Protean (NSDL) or UTIITSL e-PAN PDFs and scanned PAN card copies under 100 KB or 200 KB locally in your browser without uploading files. Keep your 10-character PAN number, photograph, signature, and QR code sharp for bank KYC and exam portals.',
  steps: [
    'If your e-PAN PDF is password-protected (usually DDMMYYYY), unlock it locally first using Unlock PDF.',
    'Select your unlocked e-PAN or scanned PAN card PDF in the browser workspace.',
    'Choose a target cap (200 KB for most KYC forms or 100 KB for stricter portals) and run compression.',
    'Zoom to 200% on the preview to verify your 10-character PAN, name, signature, and QR code before downloading.',
  ],
  whyRejected: [
    {
      reason: 'Blurred 10-character PAN number (B/8 or 0/O indistinguishable).',
      detail:
        'Over-compressing a full-page scan below 50 KB smudges small alphanumeric characters. Stay near 100–180 KB when permitted.',
    },
    {
      reason: 'Missing or unscannable e-PAN QR code.',
      detail:
        'Avoid cropping off the QR block on e-PAN letters and check that the square QR modules stay crisp after compression.',
    },
    {
      reason: 'Uploading a password-protected e-PAN PDF directly.',
      detail:
        'Portals reject locked e-PAN PDFs with “Invalid or encrypted PDF”. Unlock it locally with your DDMMYYYY birth-date password first.',
    },
    {
      reason: 'Excessive dark table margins around a mobile scan.',
      detail:
        'Dark backgrounds waste KB budget. Crop tightly around the PAN card on a white surface before converting or compressing.',
    },
  ],
  beforeUpload: [
    'Confirm whether the portal asks for 100 KB, 200 KB, or 300 KB.',
    'Verify the PDF is unlocked and opens without a password prompt.',
    'Check at 200% zoom that your 10-character PAN, photo, and signature are sharp.',
  ],
  mistakes: [
    {
      mistake: 'Compressing a dark, shadowed mobile photo of a plastic PAN card to 50 KB.',
      fix: 'Reshoot in bright daylight without flash glare on the laminated card, crop cleanly, and target 100–200 KB.',
    },
    {
      mistake: 'Uploading an unwatermarked PAN PDF to unknown third-party sites.',
      fix: 'Keep identity documents 100% browser-local and add a light “FOR KYC ONLY” watermark if appropriate.',
    },
    {
      mistake: 'Skipping Light mode on a digital e-PAN PDF.',
      fix: 'Try Light mode first on digital e-PANs; switch to Strong mode only if you must hit a strict 100–200 KB limit.',
    },
  ],
  deviceTips: {
    phone: [
      'Disable camera flash when photographing a glossy PAN card so glare never hides your PAN number or signature.',
      'Use Unlock PDF first if you just downloaded your e-PAN from Protean or UTIITSL.',
    ],
    laptop: [
      'Inspect the 10-character PAN and QR code at 200% zoom on your monitor before submitting.',
      'Combine with Watermark PDF if your bank or landlord requests a purpose-dated KYC copy.',
    ],
  },
  workedExample: {
    type: 'pdf',
    asset: '/samples/formzilo-compression-sample.pdf',
    alt: 'Synthetic Formzilo sample PDF illustrating local PAN PDF compression',
    caption:
      'Formzilo compresses PAN card PDFs locally in your browser without sending your PAN number or identity data to any server.',
  },
  visualGuide: {
    type: 'pan-card-clarity',
    title: 'Compressed PAN Card PDF: Crisp Characters vs. Smeared Text',
    subtitle: 'Ensure your 10-character PAN, signature, and QR code remain unmistakable after compression.',
    notes: [
      'Accepted (100–200 KB): Characters like 8/B and 0/O remain crisp and signature strokes stay clear.',
      'Rejected: Heavy compression or flash glare smears the PAN number and signature.',
    ],
  },
  deepDiveSections: [
    {
      title: 'PAN KYC Upload Workflow (Unlock → Compress → Watermark)',
      intro:
        'Follow this 3-step local workflow to prepare Protean/UTIITSL e-PANs for bank KYC, demat, or exam ID uploads:',
      bullets: [
        'Step 1 — Unlock e-PAN (/unlock-pdf): Remove the DDMMYYYY birth-date password locally in your browser.',
        'Step 2 — Compress PAN PDF (/compress-pan-card-pdf): Shrink 400 KB–4 MB e-PANs down to 100–200 KB while verifying legibility.',
        'Step 3 — Stamp KYC Watermark (/watermark-pdf): Optionally add a 25% opacity “FOR BANK KYC ONLY” stamp away from the PAN number and QR code.',
      ],
    },
  ],
  featuredGuides: [
    {
      to: '/unlock-pdf',
      label: 'Step 1: Unlock Password-Protected e-PAN PDF',
      description: 'Remove your DDMMYYYY password locally before compressing.',
    },
    {
      to: '/watermark-pdf',
      label: 'Step 3: Add “FOR KYC ONLY” Watermark',
      description: 'Protect your PAN copy with a light purpose watermark.',
    },
  ],
  faqs: [
    {
      question: 'My e-PAN PDF is password-protected — what do I do?',
      answer:
        'Protean (NSDL) and UTIITSL e-PAN PDFs usually open with your date of birth in DDMMYYYY format. Unlock it locally first in Formzilo’s Unlock PDF tool, then compress it here.',
    },
    {
      question: 'Can I compress a scanned photo of my physical PAN card?',
      answer:
        'Yes. Convert the clean daylight photo using Image to PDF first, or compress an existing scanned PAN PDF here while checking text clarity.',
    },
    {
      question: 'Is 100 KB or 200 KB better for bank KYC?',
      answer:
        '200 KB preserves sharper QR codes and signatures if the bank portal allows it. Choose 100 KB only when a portal explicitly enforces a 100 KB ceiling.',
    },
    {
      question: 'Are my PAN card PDFs uploaded to any server?',
      answer:
        'No. All PDF inspection and compression run 100% locally inside your browser.',
    },
    {
      question: 'What if my compressed PAN PDF is still slightly above 200 KB?',
      answer:
        'Crop excess blank paper margins around the card or lower the target KB slightly (e.g., 185 KB) and re-check the 10-character PAN at 200% zoom.',
    },
  ],
};
