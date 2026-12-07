/**
 * Central site configuration for custom domain and contact readiness.
 * Override via Vite environment variables (VITE_SITE_URL, VITE_CONTACT_EMAIL)
 * in Cloudflare Pages project settings before deploying to a custom domain.
 */

const rawOrigin =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SITE_URL) ||
  'https://examsnap.pages.dev';

export const SITE_ORIGIN = String(rawOrigin).replace(/\/+$/, '');

export const CONTACT_EMAIL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_CONTACT_EMAIL) || '';
