/**
 * Central site configuration for domain, legal contact, consent-gated analytics,
 * and AdSense deployment controls.
 * Override via Vite environment variables in Cloudflare dashboard before launch.
 */

export const SITE_NAME = 'Formzilo';

const rawOrigin =
  (typeof import.meta !== 'undefined' &&
    (import.meta.env?.VITE_SITE_URL || import.meta.env?.SITE_URL)) ||
  'https://formzilo.in';

export const SITE_ORIGIN = String(rawOrigin).replace(/\/+$/, '');
export const SITE_URL = SITE_ORIGIN;

export const CONTACT_EMAIL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_CONTACT_EMAIL) || '';

export const ADSENSE_CLIENT =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADSENSE_CLIENT) || '';

export const CF_ANALYTICS_TOKEN =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_CF_ANALYTICS_TOKEN) || '';

export const PLAUSIBLE_DOMAIN =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_PLAUSIBLE_DOMAIN) || '';
