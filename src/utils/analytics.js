import { CF_ANALYTICS_TOKEN, PLAUSIBLE_DOMAIN } from '../config/siteConfig.js';
import { FEATURE_BY_ID } from '../data/featureRegistry.js';

let analyticsInitialized = false;
let analyticsConsent = false;
const recentDedupeKeys = new Map();

export const ALLOWED_ANALYTICS_EVENTS = new Set([
  'tool_view',
  'tool_started',
  'processing_started',
  'processing_success',
  'processing_failed',
  'download_completed',
  'workflow_started',
  'workflow_completed',
  'search_result_selected',
  'preset_selected',
  'favourite_added',
  'language_changed',
]);

const ALLOWED_PROP_KEYS = new Set(['toolId', 'category', 'language', 'errorCode', 'outcome']);
const ALLOWED_LANGUAGES = new Set(['en', 'ta', 'hi']);
const SENSITIVE_VALUE_RE = /(@|https?:\/\/|data:image|blob:|\.(?:pdf|jpg|jpeg|png|webp|heic|docx|xlsx|csv|txt)\b|\d{10,})/i;
const SAFE_TOKEN_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/i;

/**
 * Sets runtime consent state for privacy-safe event dispatch.
 * Revoking immediately clears deduplication cache and blocks all further dispatches.
 */
export function setAnalyticsConsent(granted) {
  analyticsConsent = Boolean(granted);
  if (!analyticsConsent) {
    recentDedupeKeys.clear();
  }
}

export function getAnalyticsConsentState() {
  return analyticsConsent;
}

/**
 * Strictly sanitizes analytics event payloads using allowlisted keys and safe tokens only.
 * Never transmits filenames, contents, previews, OCR text, names, DOBs, IDs, search queries,
 * resume details, payment info, or passwords.
 */
export function sanitizeEventPayload(eventName, rawProps = {}) {
  if (!ALLOWED_ANALYTICS_EVENTS.has(eventName)) {
    return { ok: false, reason: 'disallowed-event', props: {} };
  }
  const cleanProps = {};
  const input = rawProps && typeof rawProps === 'object' ? rawProps : {};

  for (const [key, val] of Object.entries(input)) {
    if (!ALLOWED_PROP_KEYS.has(key)) continue;
    const str = String(val ?? '').trim();
    if (!str || str.length > 48 || SENSITIVE_VALUE_RE.test(str)) continue;
    if (key === 'language') {
      if (ALLOWED_LANGUAGES.has(str)) cleanProps.language = str;
      continue;
    }
    if (key === 'toolId') {
      if (FEATURE_BY_ID.has(str) || SAFE_TOKEN_RE.test(str)) cleanProps.toolId = str;
      continue;
    }
    if (SAFE_TOKEN_RE.test(str)) {
      cleanProps[key] = str;
    }
  }
  return { ok: true, reason: '', props: cleanProps };
}

/**
 * Dispatches a privacy-safe, consent-gated, deduplicated analytics event.
 * Never sends external requests unless explicitly consented AND configured.
 */
export function trackPrivacyEvent(eventName, rawProps = {}, { dedupeKey = '', dedupeMs = 2000, transport = null, now = Date.now() } = {}) {
  if (!analyticsConsent) {
    return { sent: false, reason: 'consent-denied' };
  }
  const sanitized = sanitizeEventPayload(eventName, rawProps);
  if (!sanitized.ok) {
    return { sent: false, reason: sanitized.reason };
  }

  const effectiveKey = dedupeKey || `${eventName}:${sanitized.props.toolId || ''}:${sanitized.props.outcome || ''}`;
  const prevAt = recentDedupeKeys.get(effectiveKey);
  if (prevAt !== undefined && now - prevAt < dedupeMs) {
    return { sent: false, reason: 'duplicate-suppressed' };
  }
  recentDedupeKeys.set(effectiveKey, now);

  // Bounded cache eviction
  if (recentDedupeKeys.size > 200) {
    const oldestKey = recentDedupeKeys.keys().next().value;
    recentDedupeKeys.delete(oldestKey);
  }

  if (typeof transport === 'function') {
    transport(eventName, sanitized.props);
    return { sent: true, reason: 'custom-transport', props: sanitized.props };
  }

  const plausibleDomain = String(PLAUSIBLE_DOMAIN || '').trim();
  if (plausibleDomain && typeof window !== 'undefined' && typeof window.plausible === 'function') {
    window.plausible(eventName, { props: sanitized.props });
    return { sent: true, reason: 'plausible', props: sanitized.props };
  }

  return { sent: false, reason: 'provider-not-configured', props: sanitized.props };
}

export function __resetAnalyticsForTests() {
  analyticsInitialized = false;
  analyticsConsent = false;
  recentDedupeKeys.clear();
}

/**
 * Privacy-friendly consent-gated analytics hook (Cloudflare Web Analytics or Plausible).
 * Never transmits filenames, image metadata, or local storage contents.
 * @param {boolean} hasConsent
 * @returns {boolean}
 */
export function initPrivacyAnalyticsIfConsented(hasConsent) {
  setAnalyticsConsent(hasConsent);
  if (!hasConsent || typeof document === 'undefined') {
    return false;
  }
  if (analyticsInitialized) {
    return true;
  }

  const cfToken = String(CF_ANALYTICS_TOKEN || '').trim();
  const plausibleDomain = String(PLAUSIBLE_DOMAIN || '').trim();

  if (cfToken && !document.querySelector('script[data-formzilo-cf-analytics="true"]')) {
    const s = document.createElement('script');
    s.defer = true;
    s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon', JSON.stringify({ token: cfToken }));
    s.dataset.formziloCfAnalytics = 'true';
    document.head.appendChild(s);
    analyticsInitialized = true;
    return true;
  }

  if (plausibleDomain && !document.querySelector('script[data-formzilo-plausible="true"]')) {
    const s = document.createElement('script');
    s.defer = true;
    s.setAttribute('data-domain', plausibleDomain);
    s.src = 'https://plausible.io/js/script.js';
    s.dataset.formziloPlausible = 'true';
    document.head.appendChild(s);
    analyticsInitialized = true;
    return true;
  }

  return false;
}
