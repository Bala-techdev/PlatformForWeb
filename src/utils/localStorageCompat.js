// Accessing the getter itself can throw in a restricted browser context.
function browserStorage() {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Backward-compatible localStorage helpers for migrating legacy `examsnap.*` keys
 * to `formzilo.*` without losing existing users' saved data, preferences, or drafts.
 */

export function readCompatStorage(primaryKey, legacyKey, storage = browserStorage()) {
  if (!storage) return null;
  try {
    const current = storage.getItem(primaryKey);
    if (current !== null) return current;
    if (legacyKey) {
      const legacy = storage.getItem(legacyKey);
      if (legacy !== null) {
        try {
          storage.setItem(primaryKey, legacy);
        } catch {
          // Ignore quota errors during read-time migration
        }
        return legacy;
      }
    }
  } catch {
    // Ignore storage restrictions
  }
  return null;
}

export function writeCompatStorage(primaryKey, value, legacyKey, storage = browserStorage()) {
  if (!storage) return;
  try {
    storage.setItem(primaryKey, value);
    if (legacyKey && legacyKey !== primaryKey) {
      storage.removeItem(legacyKey);
    }
  } catch {
    // Ignore storage quota/restriction errors
  }
}

export function removeCompatStorage(primaryKey, legacyKey, storage = browserStorage()) {
  if (!storage) return;
  try {
    storage.removeItem(primaryKey);
    if (legacyKey && legacyKey !== primaryKey) {
      storage.removeItem(legacyKey);
    }
  } catch {
    // Ignore storage restriction errors
  }
}
