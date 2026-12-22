import { CONTACT_EMAIL, SITE_URL } from '../config/siteConfig.js';

export const SITE_NAME = 'Formzilo';

/**
 * Author & publisher identity fields for About, Contact, Blog, and Exam pages.
 */

export const AUTHOR_NAME = 'Bala S';

export const AUTHOR_BIO =
  'Bala S is a full-stack developer and the creator of Formzilo. He builds practical web applications and digital tools designed to simplify everyday tasks for students and job applicants. His work focuses on accessible user experiences, privacy-conscious browser-based processing, and useful educational utilities. Through Formzilo, he aims to make essential online application tools accessible to everyone.';

export const AUTHOR_EMAIL = CONTACT_EMAIL || '';

export const AUTHOR_CONFIGURED =
  !AUTHOR_NAME.startsWith('TODO:') &&
  !AUTHOR_BIO.startsWith('TODO:');

export const EDITORIAL_BYLINE = AUTHOR_CONFIGURED ? `Prepared by ${AUTHOR_NAME}` : 'Prepared by Formzilo';

export const AUTHOR_LINKS = [
  {
    name: 'GitHub',
    url: 'https://github.com/bala-techdev',
  },
];

export const SITE_REVIEWED_ON = '2026-12-17';

export const ABOUT_STORY = [
  'Formzilo was built to help students and job applicants prepare photographs, signatures, thumb impressions, and certificate PDFs for online recruitment, scholarship, and university forms.',

  'Instead of forcing applicants to visit cyber cafes or upload sensitive Aadhaar cards, mark sheets, and portraits to unknown third-party websites, Formzilo runs every crop, compression binary search, DPI patch, PDF merge, and OCR pass 100% locally inside your own browser memory.',

  'How exam rules are checked: every exam preset records its official portal URL, notification year, and last checked date. Because recruitment boards revise rules between cycles, Formzilo never presents unconfirmed values as guaranteed facts and prompts you to confirm final specifications in the latest official notification PDF.',

  'Found an outdated dimension or KB limit? Visit our Contact Us page to submit a correction with the official notification link so we can review and update the preset.',
];