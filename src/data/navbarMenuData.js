/**
 * Lightweight static snapshot of the original Navbar "Tools" menu.
 * Derived from the HEAD FEATURE_REGISTRY top-3 items per category so the
 * dropdown keeps its original labels, destinations, categories, and order
 * without importing the full registry into the initial JavaScript bundle.
 */
export const NAV_TOOL_CATEGORIES = [
  {
    id: 'Exam Photos & Signatures',
    label: 'Exam Photos & Signatures',
    items: [
      { route: '/custom-kb-resizer', title: 'Custom KB Resizer & JPG Converter' },
      { route: '/photo-name-date-strip', title: 'Photo with Name & Date Strip' },
      { route: '/thumb-impression-cleaner', title: 'Thumb Impression Cleaner & Resizer' },
    ],
  },
  {
    id: 'PDF Tools',
    label: 'PDF Tools',
    items: [
      { route: '/image-to-pdf', title: 'Image to PDF & KB Compressor' },
      { route: '/pdf-tools', title: 'PDF Tools (Split, Rotate, Delete, Compress)' },
      { route: '/pdf-merger', title: 'PDF Merger (Drag-to-Reorder)' },
    ],
  },
  {
    id: 'Document Tools',
    label: 'Document Tools',
    items: [
      { route: '/datalab', title: 'Formzilo DataLab — Data & Dev Workspace' },
      { route: '/document-tools', title: 'Document Tools Hub' },
      { route: '/text-to-excel', title: 'Messy Text to Excel' },
    ],
  },
  {
    id: 'Image Tools',
    label: 'Image Tools',
    items: [
      { route: '/flow', title: 'Formzilo Flow — File Workspace' },
      { route: '/dpi-changer', title: 'JPEG DPI Changer (200 / 300 DPI)' },
      { route: '/photo-background', title: 'Photo Background Tools' },
    ],
  },
  {
    id: 'Calculators',
    label: 'Calculators',
    items: [
      { route: '/calculators', title: 'Student & Exam Calculators Hub' },
      { route: '/percentage-calculator', title: 'Percentage Calculator' },
      { route: '/average-marks-calculator', title: 'Average Marks Calculator' },
    ],
  },
  {
    id: 'Student Tools',
    label: 'Student Tools',
    items: [
      { route: '/student-tools', title: 'Student & Everyday Tools Hub' },
      { route: '/resume-maker', title: 'Resume Maker' },
      { route: '/resume-maker-for-freshers', title: 'Resume Maker for Freshers' },
    ],
  },
];
