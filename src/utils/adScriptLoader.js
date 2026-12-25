import { ADSENSE_CLIENT } from '../config/siteConfig.js';

let adScriptInjected = false;
let adScriptScheduled = false;
let consentDefaultsInitialized = false;
let latestAdConsent = false;
let cancelPendingLoad = null;

/**
 * Cancels any pending deferred AdSense injection timer and interaction listeners.
 */
export function cancelPendingAdSenseLoad() {
  if (typeof cancelPendingLoad === 'function') {
    cancelPendingLoad();
    cancelPendingLoad = null;
  }
  adScriptScheduled = false;
}

/**
 * Sets Google Consent Mode v2 defaults (denied) before any Google tag executes.
 * Keeps ad_personalization denied until a Google-certified TCF v2.2 CMP is integrated.
 */
export function ensureGoogleConsentDefaults() {
  if (typeof window === 'undefined' || consentDefaultsInitialized) {
    return;
  }
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    wait_for_update: 500,
  });
  consentDefaultsInitialized = true;
}

/**
 * Updates Google Consent Mode v2 from local ConsentBanner preferences.
 * Note: ad_personalization remains 'denied' until a certified TCF v2.2 CMP is active.
 */
export function updateGoogleConsentMode({ ads = false, analytics = false } = {}) {
  latestAdConsent = Boolean(ads);
  if (!latestAdConsent) {
    cancelPendingAdSenseLoad();
  }
  if (typeof window === 'undefined') return;
  ensureGoogleConsentDefaults();
  window.gtag('consent', 'update', {
    ad_storage: latestAdConsent ? 'granted' : 'denied',
    ad_user_data: latestAdConsent ? 'granted' : 'denied',
    ad_personalization: 'denied',
    analytics_storage: analytics ? 'granted' : 'denied',
  });
}

function injectAdSenseScriptTag(client) {
  if (typeof document === 'undefined' || !latestAdConsent) return false;
  if (adScriptInjected || document.querySelector('script[data-formzilo-adsense="true"]')) {
    adScriptInjected = true;
    return true;
  }

  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.dataset.formziloAdsense = 'true';
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
    client
  )}`;
  document.head.appendChild(script);
  adScriptInjected = true;
  return true;
}

/**
 * Single centralized Google AdSense script loader.
 * Strictly gated on:
 * 1) VITE_ADSENSE_CLIENT environment variable being non-empty (e.g. ca-pub-XXXX)
 * 2) Explicit user advertising consent (`hasConsent === true`)
 * Defers script injection until after window load AND (first user interaction OR 3s idle).
 * Revoking consent before the trigger fires cancels injection completely.
 *
 * @param {boolean} hasConsent
 * @param {string} [clientOverride]
 * @returns {boolean} true if script tag was injected or scheduled
 */
export function loadAdSenseScriptIfConsented(hasConsent, clientOverride = '') {
  latestAdConsent = Boolean(hasConsent);
  if (!latestAdConsent) {
    cancelPendingAdSenseLoad();
    return false;
  }

  const client = String(clientOverride || ADSENSE_CLIENT || '').trim();
  if (!client || typeof document === 'undefined' || typeof window === 'undefined') {
    return false;
  }

  ensureGoogleConsentDefaults();

  if (adScriptInjected || document.querySelector('script[data-formzilo-adsense="true"]')) {
    adScriptInjected = true;
    return true;
  }

  if (adScriptScheduled) {
    return true;
  }
  adScriptScheduled = true;

  let timerId = null;
  let onLoadRef = null;
  let triggerRef = null;

  const cleanup = () => {
    if (timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
    if (triggerRef) {
      window.removeEventListener('pointerdown', triggerRef);
      window.removeEventListener('keydown', triggerRef);
      window.removeEventListener('scroll', triggerRef);
      triggerRef = null;
    }
    if (onLoadRef) {
      window.removeEventListener('load', onLoadRef);
      onLoadRef = null;
    }
  };
  cancelPendingLoad = cleanup;

  const scheduleAfterLoad = () => {
    if (!latestAdConsent) {
      cancelPendingAdSenseLoad();
      return;
    }
    let done = false;
    const trigger = () => {
      if (done) return;
      done = true;
      cleanup();
      cancelPendingLoad = null;
      adScriptScheduled = false;
      if (!latestAdConsent) return;
      injectAdSenseScriptTag(client);
    };
    triggerRef = trigger;

    window.addEventListener('pointerdown', trigger, { once: true, passive: true });
    window.addEventListener('keydown', trigger, { once: true, passive: true });
    window.addEventListener('scroll', trigger, { once: true, passive: true });
    timerId = window.setTimeout(trigger, 3000);
  };

  if (document.readyState === 'complete') {
    scheduleAfterLoad();
  } else {
    onLoadRef = scheduleAfterLoad;
    window.addEventListener('load', onLoadRef, { once: true });
  }

  return true;
}

export function __resetAdScriptLoaderForTests() {
  cancelPendingAdSenseLoad();
  adScriptInjected = false;
  adScriptScheduled = false;
  consentDefaultsInitialized = false;
  latestAdConsent = false;
}
