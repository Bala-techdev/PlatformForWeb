/**
 * Formzilo V3 Level 23 — PWA, Offline Experience & Local Storage Management (23A).
 * Ensures personal files and sensitive query strings are never cached by the service worker,
 * and marks cached exam rules/notifications clearly as potentially stale offline.
 */

import { activeCustomer } from './customerSession.js';

export const CACHE_STALE_NOTICE =
  'You are viewing cached or offline data. Exam rules, dates, and official notifications may have changed — always confirm online on the official portal before submitting.';

export const SW_RELOAD_GUARD_KEY = 'formzilo.swReloadGuard.v1';
const RELOAD_COOLDOWN_MS = 30000;
const activeWorkFlags = new Set();

export function setActiveWorkBusy(workId, busy) {
  if (!workId) return;
  if (busy) activeWorkFlags.add(String(workId));
  else activeWorkFlags.delete(String(workId));
}

export function clearActiveWorkFlags() {
  activeWorkFlags.clear();
}

/**
 * Checks whether reloading the current tab could interrupt user work:
 * registered busy jobs, an active Browsing Centre customer session,
 * visible processing progress bars, selected files, or edited form inputs.
 */
export function detectActiveWork(rootDoc = typeof document !== 'undefined' ? document : null) {
  const reasons = [];
  if (activeWorkFlags.size > 0) reasons.push('processing');

  try {
    if (activeCustomer()) reasons.push('customer-session');
  } catch {
    // Ignore customer-session lookup failures in non-browser contexts.
  }

  if (rootDoc) {
    const scope = rootDoc.querySelector?.('main') || rootDoc;
    if (scope.querySelector?.('[role="progressbar"]')) {
      reasons.push('processing');
    }
    const fileInputs = scope.querySelectorAll?.('input[type="file"]') || [];
    for (const input of fileInputs) {
      if (input.files && input.files.length > 0) {
        reasons.push('selected-file');
        break;
      }
    }
    const fields = scope.querySelectorAll?.('textarea, input[type="text"], input[type="email"], input[type="tel"], input[type="url"]') || [];
    for (const field of fields) {
      if (field.hasAttribute?.('data-sw-ignore-dirty')) continue;
      if (field.getAttribute?.('role') === 'searchbox') continue;
      if (field.disabled || field.readOnly) continue;
      const val = typeof field.value === 'string' ? field.value.trim() : '';
      if (val.length > 0) {
        reasons.push('unsaved-input');
        break;
      }
    }
  }

  const unique = [...new Set(reasons)];
  return { busy: unique.length > 0, reasons: unique };
}

/**
 * Records a non-personal reload timestamp in sessionStorage to prevent
 * repeated reloads if controllerchange fires more than once.
 */
export function recordUpdateReloadIntent(scriptKey = 'sw') {
  try {
    window.sessionStorage.setItem(
      SW_RELOAD_GUARD_KEY,
      JSON.stringify({ scriptKey: String(scriptKey || 'sw'), at: Date.now() })
    );
  } catch {
    // Ignore restricted sessionStorage errors.
  }
}

/**
 * Allows at most one automatic reload per worker script transition inside
 * cooldownMs. Returns false if a recent reload already occurred.
 */
export function canReloadForControllerChange(scriptKey = 'sw', cooldownMs = RELOAD_COOLDOWN_MS) {
  try {
    const raw = window.sessionStorage.getItem(SW_RELOAD_GUARD_KEY);
    if (!raw) return true;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return true;
    if (parsed.reloadedAt && Date.now() - Number(parsed.reloadedAt) < cooldownMs) {
      if (!scriptKey || parsed.scriptKey === scriptKey) return false;
    }
    return true;
  } catch {
    return true;
  }
}

export function markControllerReloadExecuted(scriptKey = 'sw') {
  try {
    window.sessionStorage.setItem(
      SW_RELOAD_GUARD_KEY,
      JSON.stringify({ scriptKey: String(scriptKey || 'sw'), reloadedAt: Date.now() })
    );
  } catch {
    // Ignore restricted sessionStorage errors.
  }
}

export function reloadCurrentPage() {
  if (typeof window !== 'undefined' && typeof window.location?.reload === 'function') {
    window.location.reload();
  }
}

export const OCR_PACK_INFO = [
  { code: 'eng', label: 'English (eng)', source: '/ocr/v7-1/', onDemand: true },
  { code: 'tam', label: 'Tamil (tam)', source: '/ocr/v7-1/', onDemand: true },
  { code: 'hin', label: 'Hindi (hin)', source: '/ocr/v7-1/', onDemand: true },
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
        ? 'Offline OCR requires the cached engine and selected pack'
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
