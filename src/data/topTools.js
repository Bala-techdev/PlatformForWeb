import { FEATURE_BY_ROUTE } from './featureRegistry.js';

/**
 * Configurable list of the Top 15 Quick Access tools shown near the top of the homepage.
 * Edit, reorder, or swap any route path below to update the Top 15 grid.
 */
export const TOP_15_TOOL_ROUTES = [
  '/tnpsc-photo-resizer',
  '/upsc-photo-resizer',
  '/ssc-photo-signature',
  '/ibps-po-clerk-kit',
  '/custom-kb-resizer',
  '/signature-cleaner',
  '/photo-name-date-strip',
  '/pdf-compressor',
  '/image-to-pdf',
  '/document-scanner',
  '/sign-pdf',
  '/photo-checker',
  '/word-to-pdf',
  '/heic-to-jpg',
  '/age-eligibility-calculator',
];

export function getTop15Tools() {
  return TOP_15_TOOL_ROUTES.map((route) => FEATURE_BY_ROUTE.get(route)).filter(Boolean);
}
