import { ADSENSE_CLIENT } from '../config/siteConfig.js';

import { inCustomerMode } from './customerSession.js';

export function validPublisher(client, slot) {
  return typeof client === 'string' && /^ca-pub-(?!0{16}$)\d{16}$/.test(client)
    && typeof slot === 'string' && /^(?!0{10}$)\d{10}$/.test(slot);
}

export function isEditorialPlacement(path) {
  return /^\/(?:ta\/|hi\/)?blog\/?$/.test(path);
}

// No account or certified consent adapter is installed. Environment flags
// alone must never authorize a Google request or a page-wide Auto Ads tag.
const publisher = null;

export function eligiblePlacement() {
  return typeof window !== 'undefined' && !inCustomerMode()
    && isEditorialPlacement(window.location.pathname)
    && !window.location.search && !window.location.hash
    && import.meta.env.VITE_ADSENSE_OWNER_AUTHORIZED === 'true'
    && validPublisher(ADSENSE_CLIENT, import.meta.env.VITE_ADSENSE_GUIDE_SLOT)
    && publisher?.hasConsent() === true;
}

let consentDefaultsInitialized = false;
let latestAdConsent = false;
let cancelPendingLoad = null;

/**
 * Cancels any pending deferred AdSense injection timer.
 */
export function cancelPendingAdSenseLoad() {
  if (typeof cancelPendingLoad === 'function') {
    cancelPendingLoad();
    cancelPendingLoad = null;
  }
}

/**
 * Sets Google Consent Mode v2 defaults (denied) before any Google tag executes.
 * Advertising stays denied until owner-authorized ad code and a certified CMP are integrated.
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
 * Keeps Google advertising signals denied because local preferences cannot
 * authorize ads. Analytics storage remains tied to the explicit local choice.
 */
export function updateGoogleConsentMode({ analytics = false } = {}) {
  // The local preference panel is not a certified CMP and cannot authorize ads.
  latestAdConsent = false;
  if (!latestAdConsent) {
    cancelPendingAdSenseLoad();
  }
  if (typeof window === 'undefined') return;
  ensureGoogleConsentDefaults();
  window.gtag('consent', 'update', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: analytics ? 'granted' : 'denied',
  });
}

// Only a reviewed page-scoped adapter can mount a unit. Cancel on navigation,
// withdrawn consent or slot unmount, and re-evaluate at the time of dispatch.
export function loadAdSenseScriptIfConsented(hasConsent, container) {
  if (hasConsent !== true || !eligiblePlacement() || !container?.isConnected) {
    cancelPendingAdSenseLoad();
    return false;
  }
  return deferPlacement(() => {
    if (latestAdConsent && eligiblePlacement() && container.isConnected) {
      publisher.mount(container, ADSENSE_CLIENT, import.meta.env.VITE_ADSENSE_GUIDE_SLOT);
    }
  });
}

export function deferPlacement(mount) {
  cancelPendingAdSenseLoad();
  const id = window.setTimeout(() => {
    cancelPendingLoad = null;
    mount();
  }, 3000);
  cancelPendingLoad = () => window.clearTimeout(id);
  return true;
}

export function __resetAdScriptLoaderForTests() {
  cancelPendingAdSenseLoad();
  consentDefaultsInitialized = false;
  latestAdConsent = false;
}
