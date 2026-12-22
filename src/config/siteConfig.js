/**
 * Central site configuration for domain, legal contact, consent-gated analytics,
 * and AdSense deployment controls.
 * Override via Vite environment variables in Cloudflare dashboard before launch.
 */

export const SITE_NAME = 'Formzilo';

const viteOrigin =
  typeof import.meta !== 'undefined'
    ? import.meta.env?.VITE_SITE_URL || import.meta.env?.SITE_URL
    : '';
const processOrigin =
  typeof process !== 'undefined' ? process.env?.VITE_SITE_URL || process.env?.SITE_URL : '';
const rawOrigin = viteOrigin || processOrigin || 'https://formzilo.in';

export const SITE_ORIGIN = String(rawOrigin).replace(/\/+$/, '');
export const SITE_URL = SITE_ORIGIN;

export const CONTACT_EMAIL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_CONTACT_EMAIL) ||
  (typeof process !== 'undefined' && process.env?.VITE_CONTACT_EMAIL) ||
  'contactformzilo@gmail.com';

export const CONTACT_API_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_CONTACT_API_URL) ||
  (typeof process !== 'undefined' && process.env?.VITE_CONTACT_API_URL) ||
  '';

export const ADSENSE_CLIENT =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADSENSE_CLIENT) || '';

export const CF_ANALYTICS_TOKEN =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_CF_ANALYTICS_TOKEN) || '';

export const PLAUSIBLE_DOMAIN =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_PLAUSIBLE_DOMAIN) || '';

/**
 * Controls search-engine indexability of localized /hi/* and /ta/* routes.
 * Keep false until body content is fully human-reviewed in that language.
 */
export const LOCALE_INDEXING = {
  hi: false,
  ta: false,
};

/**
 * Pilot allowlist for individual localized routes that may be indexed while
 * LOCALE_INDEXING.hi / LOCALE_INDEXING.ta remain false. Default list is empty ([]).
 * TODO(human-review): A native Tamil speaker must review /ta/compress-pdf-to-100kb before deploying.
 */
export const LOCALE_INDEX_ALLOWLIST = ['/ta/compress-pdf-to-100kb'];
