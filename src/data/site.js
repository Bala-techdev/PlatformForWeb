import { CONTACT_EMAIL } from '../config/siteConfig.js';

export const SITE_NAME = 'Formzilo';
export const SITE_URL = 'https://formzilo.in';

/**
 * Author & publisher identity fields for About, Contact, Blog, and Exam pages.
 * Replace the TODO placeholders below with your real details before applying for Google AdSense.
 */
export const AUTHOR_NAME = 'TODO: Your Name (Formzilo Maintainer)';

export const AUTHOR_BIO =
  'TODO: Add 2-3 sentences about your background, why you maintain Formzilo, and how you test Indian exam document requirements.';

export const AUTHOR_EMAIL = CONTACT_EMAIL || 'TODO-your-email@example.com';

export const AUTHOR_LINKS = [
  { label: 'GitHub', url: 'TODO: https://github.com/your-handle' },
  { label: 'LinkedIn', url: 'TODO: https://linkedin.com/in/your-handle' },
];

export const SITE_REVIEWED_ON = '2026-12-09';

export const ABOUT_STORY = [
  'Formzilo was built to solve a frustrating everyday problem faced by millions of Indian students and job applicants: online recruitment, scholarship, and university portals reject photographs, signatures, thumb impressions, and certificate PDFs over strict pixel dimensions, minimum/maximum kilobyte bounds, DPI headers, and naming rules.',
  'Instead of forcing applicants to visit cyber cafes or upload sensitive Aadhaar cards, mark sheets, and portraits to unknown third-party websites, Formzilo runs every crop, compression binary search, DPI patch, PDF merge, and OCR pass 100% locally inside your own browser memory.',
  'How exam rules are checked: every exam preset records its official portal URL, notification year, and last checked date. Because recruitment boards revise rules between cycles, Formzilo never presents unconfirmed values as guaranteed facts and prompts you to confirm final specifications in the latest official notification PDF.',
  'Found an outdated dimension or KB limit? Visit our Contact Us page to submit a correction with the official notification link so we can review and update the preset.',
];
