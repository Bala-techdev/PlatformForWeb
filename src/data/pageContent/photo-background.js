export default {
  path: '/photo-background',
  intro:
    'Exam portals, passport offices, and visa systems routinely reject home-taken portraits because of cream wall tints, bedroom shadows, or busy room backdrops. Photo Background Tools cleans plain or lightly shaded backgrounds into Pure White (#FFFFFF), Light Grey, Studio Sky Blue, or Transparent PNG locally in your browser using colour-tolerance segmentation and a manual hair/collar touch-up brush. Choose Pure White JPG for UPSC, NEET, JEE, and passport portals; choose Studio Blue only when an older state or ID notice permits blue; and pair with Custom KB Resizer or Photo + Name & Date Strip afterward to match final pixel and KB rules.',
  steps: [
    'Upload a front-facing portrait taken against a plain or lightly shaded wall from your device.',
    'Choose your target backdrop (Pure White #FFFFFF for NEET/UPSC/Passport/Visa, Light Grey, Studio Blue, or Transparent PNG).',
    'Adjust the background tolerance slider and use the manual restore/erase brush around hair strands and shirt collars.',
    'Download the cleaned JPG (for exam portals) or PNG, then resize to exact KB/pixels in Custom KB Resizer.',
  ],
  whyRejected: [
    {
      reason: 'Uneven indoor wall or chin shadow leaves grey blotches.',
      detail:
        'If tolerance is too low, corner shadows stay yellow/grey. Increase tolerance gradually and clean remaining edge spots with the manual brush.',
    },
    {
      reason: 'Uploading a transparent PNG where an exam portal demands opaque white JPG.',
      detail:
        'Legacy portal validators often flatten transparent PNGs onto solid black. Always export Pure White (#FFFFFF) JPG for Indian exam uploads.',
    },
    {
      reason: 'Complex patterned curtains or outdoor trees cannot be cleanly separated by colour tolerance.',
      detail:
        'Colour-based background cleanup works best on plain, solid-tone walls. Retake against a plain wall if your source has busy patterns.',
    },
  ],
  beforeUpload: [
    'Zoom into hair, ears, and shirt collar to confirm smooth edges without jagged halos.',
    'Confirm your target exam or visa requires Pure White (#FFFFFF) or Studio Blue.',
    'Resize the cleaned portrait to exact px and KB limits before uploading.',
  ],
  mistakes: [
    {
      mistake: 'Setting tolerance too high on a white shirt against a white wall.',
      fix: 'Wear a darker solid-colour shirt against a plain light wall so the tool separates your shoulders cleanly.',
    },
    {
      mistake: 'Exporting Transparent PNG for TNPSC, UPSC, SSC, or NTA portals.',
      fix: 'Select Pure White (#FFFFFF) JPG for exam portals so transparent pixels never turn black.',
    },
    {
      mistake: 'Skipping the manual brush on small shadow patches near the neck.',
      fix: 'Use the manual touch-up brush to paint out stray wall shadows or restore clipped hair edges.',
    },
  ],
  deviceTips: {
    phone: [
      'Stand ~1 metre in front of a plain wall facing a bright window so your shadow falls behind you out of frame.',
      'Pinch-zoom or use a stylus/finger with the manual brush to tidy collar edges.',
    ],
    laptop: [
      'Use a mouse with the manual touch-up brush for precise hair and ear cleanup.',
      'Follow up immediately in Custom KB Resizer to hit exact 20–50 KB exam bounds.',
    ],
  },
  workedExample: {
    asset: '/samples/formzilo-document-sample.svg',
    alt: 'Synthetic Formzilo sample illustrating local portrait background replacement',
    caption:
      'All background segmentation, colour replacement, and manual brush edits run 100% locally in your browser with zero uploads.',
  },
  visualGuide: {
    type: 'photo-background-examples',
    title: 'Before & After: Wall Cleanup to Pure White, Light Grey & Studio Blue',
    subtitle: 'See how uneven indoor wall tones convert to clean exam-ready backdrops.',
    notes: [
      'Wall Photography Tip: Stand 1 metre away from a plain wall, wear a dark/medium shirt, and face indirect daylight.',
      'Manual Brush Tip: Lower tolerance if shirt edges fade, then brush out leftover wall corners manually.',
    ],
  },
  featuredGuides: [
    {
      to: '/blog/change-photo-background-to-white',
      label: 'How to Make a Photo Background Pure White Locally',
      description: 'Lighting distance, shirt contrast, and tolerance tips.',
    },
    {
      to: '/custom-kb-resizer',
      label: 'Next Step: Resize Cleaned Photo to Exact KB',
      description: 'Set exact exam pixels, DPI, and min/max KB bounds.',
    },
  ],
  faqs: [
    {
      question: 'Why are my hair edges jagged after removing the background?',
      answer:
        'High tolerance or harsh indoor shadows create stair-stepped hair edges. Lower the tolerance slider slightly and use the soft manual touch-up brush to restore natural hair edges.',
    },
    {
      question: 'Can I use this on a photo with a patterned wall or outdoor trees?',
      answer:
        'Colour-tolerance cleanup works reliably only on plain, evenly lit walls. Complex patterned curtains or outdoor foliage will leave artifacts—retake against a plain wall first.',
    },
    {
      question: 'What tolerance setting works best for a shadow under the chin?',
      answer:
        'Start around 20–30 tolerance so facial skin tones stay untouched, then use the manual brush to clean any remaining wall shadow without eating into your chin or neck.',
    },
    {
      question: 'Should I download White JPG or Transparent PNG for exam forms?',
      answer:
        'Always download Pure White (#FFFFFF) JPG for Indian exam and visa portals, because transparent PNGs can turn solid black on older portal validators.',
    },
    {
      question: 'Are my portraits uploaded to any server?',
      answer:
        'No. All pixel processing and brush edits happen 100% inside your browser.',
    },
  ],
};
