import { PLAUSIBLE_DOMAIN } from '../config/siteConfig.js';
import { FEATURE_BY_ID, FEATURE_BY_ROUTE } from '../data/featureRegistry.js';
import { CUSTOMER_KEY, inCustomerMode } from './customerSession.js';

const allowedEvents = new Set([
  'tool_view', 'tool_started', 'processing_started', 'processing_success',
  'processing_failed', 'download_completed', 'workflow_started', 'workflow_completed',
  'search_result_selected', 'preset_selected', 'favourite_added', 'language_changed',
]);

export const ALLOWED_ANALYTICS_EVENTS = new Set(allowedEvents);

// Only these registry entries are measured. A newly registered page is never
// automatically eligible. No document-specific, identity or career routes.
const measured = new Set([
  'custom-kb-resizer', 'formzilo-flow', 'student-percentage-calculator',
  'student-average-marks-calculator', 'student-attendance-calculator',
  'student-gpa-calculator', 'student-date-difference-calculator',
  'doc-word-counter', 'student-character-counter',
]);
const enums = {
  language: ['en', 'ta', 'hi'],
  category: ['image', 'pdf', 'calculator', 'workflow', 'text'],
  outcome: ['ok', 'failed', 'cancelled', 'partial', 'outside-range'],
  errorCode: ['processing', 'validation', 'unsupported', 'size-limit'],
};
const recent = new Map();
const requests = new Set();
let consent = false;
let generation = 0;

export function setAnalyticsConsent(granted) {
  consent = granted === true && !inCustomerMode();
  if (consent) return;
  generation++;
  recent.clear();
  for (const request of requests) request.abort();
  requests.clear();
}
export const getAnalyticsConsentState = () => consent;
export const __resetAnalyticsForTests = () => setAnalyticsConsent(false);

export function sanitizeEventPayload(eventName, raw = {}) {
  const props = {};
  if (!allowedEvents.has(eventName)) return { ok:false, reason:'disallowed-event', props };
  const id = raw?.toolId;
  if (id !== undefined) {
    if (measured.has(id) && FEATURE_BY_ID.has(id)) props.toolId = id;
    else return { ok:false, reason:'unknown-tool', props };
  }
  for (const [key, values] of Object.entries(enums)) {
    if (values.includes(raw?.[key])) props[key] = raw[key];
  }
  return { ok:true, props, reason:'' };
}

function configured() {
  return PLAUSIBLE_DOMAIN === 'formzilo.in' && import.meta.env.VITE_ANALYTICS_ENABLED === 'true';
}

// No third-party auto-tracker, pageview, persistent queue or replay on grant.
// The fixed root is independent of the current path, referrer, query and hash.
function deliver(name, props) {
  const request = new AbortController();
  requests.add(request);
  fetch('https://plausible.io/api/event', {
    method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error',
    cache: 'no-store', signal: request.signal,
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ name, props, domain:'formzilo.in', url:'https://formzilo.in/' }),
  }).catch(() => {}).finally(() => requests.delete(request));
}

export function trackPrivacyEvent(eventName, rawProps, { transport, now = Date.now() } = {}) {
  if (!consent || inCustomerMode()) return { sent:false, reason:'consent-denied' };
  const sanitized = sanitizeEventPayload(eventName, rawProps);
  if (!sanitized.ok) return { sent:false, reason:sanitized.reason };
  const {props} = sanitized;
  if (!transport && !configured()) return { sent:false, reason:'provider-not-configured' };
  if (!measured.has(props.toolId)) return { sent:false, reason:'excluded-tool' };
  if (!transport) {
    try {
      const record = JSON.parse(localStorage.getItem('formzilo.consent.v1'));
      if (localStorage.getItem(CUSTOMER_KEY) || record?.decided !== true || record.analytics !== true) {
        setAnalyticsConsent(false);
        return { sent:false, reason:'consent-denied' };
      }
    } catch {
      setAnalyticsConsent(false);
      return { sent:false, reason:'consent-denied' };
    }
  }
  if (requests.size >= 12) return { sent:false, reason:'busy' };
  const key = eventName + JSON.stringify(props);
  if (now - (recent.get(key) ?? -Infinity) < 2000) return { sent:false, reason:'duplicate-suppressed' };
  recent.set(key, now);
  if (recent.size > 200) recent.delete(recent.keys().next().value);
  try {
    (transport || deliver)(eventName, props);
    return { sent:true, props };
  } catch {
    return { sent:false, reason:'transport-failed' };
  }
}

export function trackTool(event, route, props = {}) {
  const path = route.split(/[?#]/)[0].replace(/^\/(ta|hi)(?=\/|$)/,'').replace(/\/$/,'');
  const toolId = FEATURE_BY_ROUTE.get(path)?.id;
  if (measured.has(toolId)) trackPrivacyEvent(event, { ...props, toolId });
}

// Async work started before grant or across a revocation must never be replayed.
export function beginMeasurement(event, route) {
  const current = generation;
  if (!consent) return () => {};
  trackTool(event, route);
  return (result, props) => {
    if (current === generation) trackTool(result, route, props);
  };
}
