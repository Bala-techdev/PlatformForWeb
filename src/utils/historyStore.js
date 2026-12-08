/**
 * Local-only recent tool/settings history & per-tool helpfulness ratings.
 * Never records image data, filenames, or personal text. Stored purely in localStorage.
 */

const HISTORY_KEY = 'examsnap.recent.history.v1';
const RATINGS_KEY = 'examsnap.ratings.v1';
const MAX_HISTORY_ITEMS = 8;

export function loadRecentHistory() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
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
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function clearRecentHistory() {
  if (typeof window === 'undefined') return [];
  try {
    window.localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore storage errors
  }
  return [];
}

export function loadToolRatings() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(RATINGS_KEY);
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
  try {
    window.localStorage.setItem(RATINGS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next[toolId];
}
