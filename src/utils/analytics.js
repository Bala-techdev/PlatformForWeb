import { CF_ANALYTICS_TOKEN, PLAUSIBLE_DOMAIN } from '../config/siteConfig.js';

let analyticsInitialized = false;

/**
 * Privacy-friendly consent-gated analytics hook (Cloudflare Web Analytics or Plausible).
 * Never transmits filenames, image metadata, or local storage contents.
 * @param {boolean} hasConsent
 * @returns {boolean}
 */
export function initPrivacyAnalyticsIfConsented(hasConsent) {
  if (!hasConsent || typeof document === 'undefined') {
    return false;
  }
  if (analyticsInitialized) {
    return true;
  }

  const cfToken = String(CF_ANALYTICS_TOKEN || '').trim();
  const plausibleDomain = String(PLAUSIBLE_DOMAIN || '').trim();

  if (cfToken && !document.querySelector('script[data-examsnap-cf-analytics="true"]')) {
    const s = document.createElement('script');
    s.defer = true;
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', JSON.stringify({ token: cfToken }));
    s.dataset.examsnapCfAnalytics = 'true';
    document.head.appendChild(s);
    analyticsInitialized = true;
    return true;
  }

  if (plausibleDomain && !document.querySelector('script[data-examsnap-plausible="true"]')) {
    const s = document.createElement('script');
    s.defer = true;
    s.setAttribute('data-domain', plausibleDomain);
    s.src = 'https://plausible.io/js/script.js';
    s.dataset.examsnapPlausible = 'true';
    document.head.appendChild(s);
    analyticsInitialized = true;
    return true;
  }

  return false;
}
