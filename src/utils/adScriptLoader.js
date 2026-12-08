import { ADSENSE_CLIENT } from '../config/siteConfig.js';

let adScriptInjected = false;

/**
 * Single centralized Google AdSense script loader.
 * Strictly gated on:
 * 1) VITE_ADSENSE_CLIENT environment variable being non-empty (e.g. ca-pub-XXXX)
 * 2) Explicit user advertising consent (`hasConsent === true`)
 *
 * @param {boolean} hasConsent
 * @param {string} [clientOverride]
 * @returns {boolean} true if script tag was injected or already active
 */
export function loadAdSenseScriptIfConsented(hasConsent, clientOverride = '') {
  const client = String(clientOverride || ADSENSE_CLIENT || '').trim();
  if (!hasConsent || !client || typeof document === 'undefined') {
    return false;
  }

  if (adScriptInjected || document.querySelector('script[data-examsnap-adsense="true"]')) {
    adScriptInjected = true;
    return true;
  }

  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.dataset.examsnapAdsense = 'true';
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
    client
  )}`;
  document.head.appendChild(script);
  adScriptInjected = true;
  return true;
}
