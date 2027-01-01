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
const activeWorkMap = new Map(); // workId -> reason (never stores file data or user values)
const activeWorkListeners = new Set();
const dirtyElements = new Set(); // DOM elements edited by the user (cleared on reset/detach)
let baselineValues = new WeakMap(); // el -> true initial value before React mutates defaultValue
let dirtyTrackerUninstall = null;
let dirtyTrackerRefCount = 0;

function notifyActiveWorkListeners() {
  if (activeWorkListeners.size === 0) return;
  const snapshot = detectActiveWork();
  for (const fn of activeWorkListeners) {
    try {
      fn(snapshot);
    } catch {
      // Listener errors must never break updates or tools.
    }
  }
}

export function setActiveWorkBusy(workId, busy, reason = 'processing') {
  if (!workId) return;
  const key = String(workId);
  const had = activeWorkMap.has(key);
  const prevReason = activeWorkMap.get(key);
  if (busy) {
    const nextReason = String(reason || 'processing');
    if (had && prevReason === nextReason) return;
    activeWorkMap.set(key, nextReason);
  } else {
    if (!had) return;
    activeWorkMap.delete(key);
  }
  notifyActiveWorkListeners();
}

export function registerActiveWork(workId, reason = 'processing') {
  setActiveWorkBusy(workId, true, reason);
}

export function unregisterActiveWork(workId) {
  setActiveWorkBusy(workId, false);
}

export function clearActiveWorkFlags() {
  activeWorkMap.clear();
  dirtyElements.clear();
  baselineValues = new WeakMap();
  notifyActiveWorkListeners();
}

export function subscribeActiveWork(listener) {
  if (typeof listener !== 'function') return () => {};
  activeWorkListeners.add(listener);
  return () => {
    activeWorkListeners.delete(listener);
  };
}

function isIgnorableDirtyField(el) {
  if (!el || el.nodeType !== 1) return true;
  if (el.disabled || el.readOnly) return true;
  if (el.hasAttribute?.('data-sw-ignore-dirty')) return true;
  if (el.getAttribute?.('role') === 'searchbox') return true;
  if (el.closest?.('[data-sw-ignore-dirty]')) return true;
  const tag = el.tagName?.toLowerCase() || '';
  if (tag === 'input') {
    const type = (el.getAttribute('type') || 'text').toLowerCase();
    if (['search', 'hidden', 'button', 'submit', 'reset', 'image'].includes(type)) return true;
    return false;
  }
  if (tag === 'textarea' || tag === 'select') return false;
  return !el.isContentEditable;
}

function readCurrentControlValue(el) {
  const tag = el.tagName?.toLowerCase() || '';
  if (tag === 'input') {
    const type = (el.getAttribute('type') || 'text').toLowerCase();
    if (type === 'checkbox' || type === 'radio') return Boolean(el.checked);
    return String(el.value ?? '');
  }
  if (tag === 'textarea') return String(el.value ?? '');
  if (tag === 'select') {
    return Array.from(el.options || [])
      .map((opt) => (opt.selected ? '1' : '0'))
      .join('');
  }
  return (el.textContent || '').trim();
}

function captureBaselineIfMissing(el) {
  if (!el || isIgnorableDirtyField(el) || baselineValues.has(el)) return;
  const tag = el.tagName?.toLowerCase() || '';
  if (tag === 'input' && (el.getAttribute('type') || 'text').toLowerCase() === 'file') return;
  baselineValues.set(el, readCurrentControlValue(el));
}

function isFieldModifiedFromDefault(el) {
  if (isIgnorableDirtyField(el)) return false;
  const tag = el.tagName?.toLowerCase() || '';
  if (tag === 'input') {
    const type = (el.getAttribute('type') || 'text').toLowerCase();
    if (type === 'file') return Boolean(el.files && el.files.length > 0);
    if (baselineValues.has(el)) {
      return readCurrentControlValue(el) !== baselineValues.get(el);
    }
    if (type === 'checkbox' || type === 'radio') return el.checked !== el.defaultChecked;
    return String(el.value ?? '') !== String(el.defaultValue ?? '');
  }
  if (tag === 'textarea') {
    if (baselineValues.has(el)) {
      return readCurrentControlValue(el) !== baselineValues.get(el);
    }
    return String(el.value ?? '') !== String(el.defaultValue ?? '');
  }
  if (tag === 'select') {
    if (baselineValues.has(el)) {
      return readCurrentControlValue(el) !== baselineValues.get(el);
    }
    return Array.from(el.options || []).some((opt) => opt.selected !== opt.defaultSelected);
  }
  return Boolean(el.isContentEditable && (el.textContent || '').trim().length > 0);
}

/**
 * Installs a lightweight delegated input/change listener to detect user edits
 * across numeric, date, text, checkbox, select, and contenteditable controls
 * without relying solely on non-empty string checks or storing any field values.
 */
export function installDirtyInputTracker(rootDoc = typeof document !== 'undefined' ? document : null) {
  if (!rootDoc?.addEventListener) return () => {};
  dirtyTrackerRefCount += 1;
  if (dirtyTrackerUninstall) {
    return () => {
      dirtyTrackerRefCount = Math.max(0, dirtyTrackerRefCount - 1);
      if (dirtyTrackerRefCount === 0 && dirtyTrackerUninstall) {
        dirtyTrackerUninstall();
        dirtyTrackerUninstall = null;
      }
    };
  }

  // Snapshot initial baselines for fields already mounted inside <main>.
  const initialScope = rootDoc.querySelector?.('main') || rootDoc;
  const initialControls = initialScope.querySelectorAll?.('input, textarea, select') || [];
  for (const ctrl of initialControls) {
    captureBaselineIfMissing(ctrl);
  }

  const handleBeforeEdit = (event) => {
    const target = event?.target;
    if (!target || isIgnorableDirtyField(target)) return;
    const scope = rootDoc.querySelector?.('main');
    if (scope && !scope.contains(target)) return;
    captureBaselineIfMissing(target);
  };

  const handleEvent = (event) => {
    const target = event?.target;
    if (!target || isIgnorableDirtyField(target)) return;
    const scope = rootDoc.querySelector?.('main');
    if (scope && !scope.contains(target)) return;
    const modified = isFieldModifiedFromDefault(target);
    const had = dirtyElements.has(target);
    if (modified) dirtyElements.add(target);
    else dirtyElements.delete(target);
    if (modified !== had) {
      notifyActiveWorkListeners();
    }
  };

  rootDoc.addEventListener('focusin', handleBeforeEdit, true);
  rootDoc.addEventListener('pointerdown', handleBeforeEdit, true);
  rootDoc.addEventListener('input', handleEvent, true);
  rootDoc.addEventListener('change', handleEvent, true);
  dirtyTrackerUninstall = () => {
    rootDoc.removeEventListener('focusin', handleBeforeEdit, true);
    rootDoc.removeEventListener('pointerdown', handleBeforeEdit, true);
    rootDoc.removeEventListener('input', handleEvent, true);
    rootDoc.removeEventListener('change', handleEvent, true);
  };

  return () => {
    dirtyTrackerRefCount = Math.max(0, dirtyTrackerRefCount - 1);
    if (dirtyTrackerRefCount === 0 && dirtyTrackerUninstall) {
      dirtyTrackerUninstall();
      dirtyTrackerUninstall = null;
    }
  };
}

/**
 * Checks whether reloading the current tab could interrupt user work using:
 * 1) Application-level active-work registry (workspaces, editors, OCR, results, sheets, resumes, calculators)
 * 2) Active Browsing Centre customer session
 * 3) Tracked dirty form controls (including numeric, date, select, text, checkbox, contenteditable)
 * 4) Safe DOM fallback for progressbars, selected files, and modified fields.
 */
export function detectActiveWork(rootDoc = typeof document !== 'undefined' ? document : null) {
  const reasons = [];

  for (const reason of activeWorkMap.values()) {
    reasons.push(reason);
  }

  try {
    if (activeCustomer()) reasons.push('customer-session');
  } catch {
    // Ignore customer-session lookup failures in non-browser contexts.
  }

  // Prune detached or reset dirty elements to avoid stale guards.
  for (const el of [...dirtyElements]) {
    if (!el || !el.isConnected || !isFieldModifiedFromDefault(el)) {
      dirtyElements.delete(el);
    }
  }
  if (dirtyElements.size > 0) {
    reasons.push('unsaved-input');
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
    const fields =
      scope.querySelectorAll?.(
        'textarea, select, input[type="text"], input[type="number"], input[type="date"], input[type="month"], input[type="time"], input[type="datetime-local"], input[type="email"], input[type="tel"], input[type="url"], input[type="password"], [contenteditable="true"]'
      ) || [];
    for (const field of fields) {
      if (isIgnorableDirtyField(field)) continue;
      const tag = field.tagName?.toLowerCase() || '';
      const type = (field.getAttribute?.('type') || '').toLowerCase();
      if (tag === 'input' && (type === 'number' || type === 'date' || type === 'month' || type === 'time' || type === 'datetime-local')) {
        if (isFieldModifiedFromDefault(field)) {
          reasons.push('unsaved-input');
          break;
        }
        continue;
      }
      if (tag === 'select') {
        if (isFieldModifiedFromDefault(field)) {
          reasons.push('unsaved-input');
          break;
        }
        continue;
      }
      const val = typeof field.value === 'string'
        ? field.value.trim()
        : field.isContentEditable
          ? (field.textContent || '').trim()
          : '';
      if (tag === 'textarea' && val.length > 0) {
        reasons.push('unsaved-input');
        break;
      }
      if (val.length > 0 && isFieldModifiedFromDefault(field)) {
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
  return { ok: cacheResult.ok, removedKeys, deletedCaches: cacheResult.deleted };
}
