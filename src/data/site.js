import { CONTACT_EMAIL, SITE_URL } from '../config/siteConfig.js';

export const SITE_NAME = 'Formzilo';

/**
 * Author & publisher identity fields for About, Contact, Blog, and Exam pages.
 * Contact email is configured via VITE_CONTACT_EMAIL in environment variables.
 */
export const AUTHOR_NAME = 'TODO: Set a factual author name';

export const AUTHOR_BIO =
  'TODO: Add a factual author biography before displaying author attribution.';

export const AUTHOR_EMAIL = CONTACT_EMAIL || '';
export const AUTHOR_CONFIGURED =
  !AUTHOR_NAME.startsWith('TODO:') && !AUTHOR_BIO.startsWith('TODO:');

export const AUTHOR_LINKS = [];

export const SITE_REVIEWED_ON = '';

export const ABOUT_STORY = [
  'Formzilo was built to help students and job applicants prepare photographs, signatures, thumb impressions, and certificate PDFs for online recruitment, scholarship, and university forms.',
  'Instead of forcing applicants to visit cyber cafes or upload sensitive Aadhaar cards, mark sheets, and portraits to unknown third-party websites, Formzilo runs every crop, compression binary search, DPI patch, PDF merge, and OCR pass 100% locally inside your own browser memory.',
  'How exam rules are checked: every exam preset records its official portal URL, notification year, and last checked date. Because recruitment boards revise rules between cycles, Formzilo never presents unconfirmed values as guaranteed facts and prompts you to confirm final specifications in the latest official notification PDF.',
  'Found an outdated dimension or KB limit? Visit our Contact Us page to submit a correction with the official notification link so we can review and update the preset.',
];
