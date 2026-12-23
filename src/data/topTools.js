import { FEATURE_BY_ROUTE } from './featureRegistry.js';

/**
 * Configurable list of the Top 15 Quick Access tools shown near the top of the homepage.
 * Edit, reorder, or swap any route path below to update the Top 15 grid.
 */
export const TOP_15_TOOL_ROUTES = [
  '/pdf-compressor',
  '/custom-kb-resizer',
  '/exam-kits',
  '/resume-maker',
  '/image-to-text',
  '/image-to-pdf',
  '/student-tools',
  '/age-eligibility-calculator',
  '/signature-cleaner',
  '/word-to-pdf',
  '/heic-to-jpg',
  '/tamil-ocr',
  '/hindi-ocr',
  '/tnpsc-photo-resizer',
  '/photo-checker',
];

export function getTop15Tools() {
  return TOP_15_TOOL_ROUTES.map((route) => FEATURE_BY_ROUTE.get(route)).filter(Boolean);
}
