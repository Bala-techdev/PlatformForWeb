/**
 * Formzilo V3 Level 23 — PWA, Offline Experience & Local Storage Management (23A).
 * Ensures personal files and sensitive query strings are never cached by the service worker,
 * and marks cached exam rules/notifications clearly as potentially stale offline.
 */

export const CACHE_STALE_NOTICE =
  'You are viewing cached or offline data. Exam rules, dates, and official notifications may have changed — always confirm online on the official portal before submitting.';

export const OCR_PACK_INFO = [
  { code: 'eng', label: 'English (eng)', source: 'cdn.jsdelivr.net', onDemand: true },
  { code: 'tam', label: 'Tamil (tam)', source: 'cdn.jsdelivr.net', onDemand: true },
  { code: 'hin', label: 'Hindi (hin)', source: 'cdn.jsdelivr.net', onDemand: true },
];

const OCR_TOOL_IDS = new Set(['image-to-text', 'tamil-ocr', 'hindi-ocr', 'pdf-to-word']);
const EXAM_INFO_IDS = new Set(['exam-kits', 'exam-notifications', 'my-exams', 'exam-checklist']);

/**
 * Determines whether a URL is safe for service worker caching.
 * Blocks cross-origin, API endpoints, blob/data URLs, and URLs with query strings.
 */
export function isSafeToCacheUrl(rawUrl, origin = 'https://formzilo.in') {
  try {
    const url = new URL(rawUrl, origin);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
    if (url.origin !== origin) return false;
    if (url.pathname.startsWith('/api/')) return false;
    if (url.search) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Honest offline-capability indicator for tools and exam pages.
 */
export function getOfflineCapabilityBadge(toolId = '', isOnline = true) {
  if (OCR_TOOL_IDS.has(toolId)) {
    return {
      status: isOnline ? 'on-demand-pack' : 'pack-required',
      label: isOnline
        ? 'Offline after first-time OCR pack download'
        : 'Requires previously cached OCR language pack',
    };
  }
  if (EXAM_INFO_IDS.has(toolId)) {
    return {
      status: isOnline ? 'verify-live' : 'cached-stale-warning',
      label: isOnline
        ? 'Check official portal for latest updates'
        : 'Offline copy — rules and dates may be stale',
    };
  }
  return {
    status: 'offline-ready',
    label: 'Works offline after initial page load',
  };
}

/**
 * Queries browser storage estimate safely.
 */
export async function getStorageUsageEstimate() {
  if (typeof navigator === 'undefined' || !navigator.storage?.estimate) {
    return { supported: false, usageBytes: 0, quotaBytes: 0, percentUsed: 0 };
  }
  try {
    const est = await navigator.storage.estimate();
    const usage = Number(est.usage) || 0;
    const quota = Number(est.quota) || 0;
    return {
      supported: true,
      usageBytes: usage,
      quotaBytes: quota,
      percentUsed: quota > 0 ? Math.round((usage / quota) * 1000) / 10 : 0,
    };
  } catch {
    return { supported: false, usageBytes: 0, quotaBytes: 0, percentUsed: 0 };
  }
}

/**
 * Deletes only Formzilo/legacy offline service worker caches.
 */
export async function clearFormziloCaches() {
  if (typeof caches === 'undefined') return { ok: false, deleted: 0 };
  try {
    const keys = await caches.keys();
    const targets = keys.filter(
      (k) => k.startsWith('formzilo-offline-') || k.startsWith('examsnap-offline-')
    );
    await Promise.all(targets.map((k) => caches.delete(k)));
    return { ok: true, deleted: targets.length };
  } catch {
    return { ok: false, deleted: 0 };
  }
}

/**
 * Clears Formzilo-scoped localStorage keys (leaving unrelated origins/keys untouched)
 * and optionally wipes Formzilo offline caches.
 */
export async function clearAllLocalAppData({ includeCaches = true } = {}) {
  let removedKeys = 0;
  if (typeof window !== 'undefined') {
    try {
      const toRemove = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        if (key && (key.startsWith('formzilo') || key.startsWith('examsnap'))) {
          toRemove.push(key);
        }
      }
      for (const k of toRemove) {
        window.localStorage.removeItem(k);
        removedKeys += 1;
      }
    } catch (err) {
      return { ok: false, removedKeys, deletedCaches: 0, error: err?.message || 'Storage error.' };
    }
  }
  const cacheResult = includeCaches ? await clearFormziloCaches() : { ok: true, deleted: 0 };
  return { ok: true, removedKeys, deletedCaches: cacheResult.deleted };
}
