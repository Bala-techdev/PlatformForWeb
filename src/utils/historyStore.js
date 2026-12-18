/**
 * Local-only recent tool/settings history & per-tool helpfulness ratings.
 * Never records image data, filenames, or personal text. Stored purely in localStorage.
 */

import { readCompatStorage, removeCompatStorage, writeCompatStorage } from './localStorageCompat.js';

const HISTORY_KEY = 'formzilo.recent.history.v1';
const LEGACY_HISTORY_KEY = 'examsnap.recent.history.v1';
const RATINGS_KEY = 'formzilo.ratings.v1';
const LEGACY_RATINGS_KEY = 'examsnap.ratings.v1';
const MAX_HISTORY_ITEMS = 8;

export function loadRecentHistory() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = readCompatStorage(HISTORY_KEY, LEGACY_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordRecentHistory(entry) {
  if (typeof window === 'undefined' || !entry?.path || !entry?.label) return [];
  const existing = loadRecentHistory();
  const cleanEntry = {
    path: String(entry.path),
    label: String(entry.label),
    meta: entry.meta ? String(entry.meta) : '',
    usedAt: new Date().toISOString(),
  };
  const filtered = existing.filter((item) => item.path !== cleanEntry.path);
  const next = [cleanEntry, ...filtered].slice(0, MAX_HISTORY_ITEMS);
  writeCompatStorage(HISTORY_KEY, JSON.stringify(next), LEGACY_HISTORY_KEY);
  return next;
}

export function clearRecentHistory() {
  if (typeof window === 'undefined') return [];
  removeCompatStorage(HISTORY_KEY, LEGACY_HISTORY_KEY);
  return [];
}

export function loadToolRatings() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = readCompatStorage(RATINGS_KEY, LEGACY_RATINGS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveToolRating(toolId, vote) {
  if (typeof window === 'undefined' || !toolId) return null;
  const ratings = loadToolRatings();
  const next = {
    ...ratings,
    [toolId]: {
      vote: vote === 'yes' ? 'yes' : 'no',
      votedAt: new Date().toISOString(),
    },
  };
  writeCompatStorage(RATINGS_KEY, JSON.stringify(next), LEGACY_RATINGS_KEY);
  return next[toolId];
}
