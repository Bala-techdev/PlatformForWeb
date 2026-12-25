import { useEffect, useState } from 'react';
import { readCompatStorage, writeCompatStorage, removeCompatStorage } from '../utils/localStorageCompat.js';

// Only keys from the fixed schema can enter storage. Never serialize the tool state.
export function numericPreferences(schema, values) {
  return Object.fromEntries(Object.entries(schema).map(([key, { initial, min }]) => {
    const raw = values?.[key];
    const value = typeof raw === 'string' && raw.trim() ? Number(raw) : raw;
    return [key, Number.isFinite(value) && value >= min ? value : initial];
  }));
}

// Schema and keys are module constants for the lifetime of the mounted tool.
export function useNumericPreferences(schema, key, legacyKey) {
  const [values, setValues] = useState(() => numericPreferences(schema));
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    try {
      const saved = readCompatStorage(key) ?? readCompatStorage(legacyKey);
      if (saved) setValues(numericPreferences(schema, JSON.parse(saved)));
    } catch {
      // Invalid JSON or disabled storage leaves the in-memory defaults usable.
    }
    setRestored(true);
  }, [schema, key, legacyKey]);

  useEffect(() => {
    if (!restored) return;
    try {
      const safe = numericPreferences(schema, values);
      if (Object.keys(schema).every(field => safe[field] === schema[field].initial)) {
        removeCompatStorage(key, legacyKey);
      } else {
        writeCompatStorage(key, JSON.stringify(safe), legacyKey);
      }
    } catch {
      // Some browsers block access to the storage getter itself.
    }
  }, [schema, key, legacyKey, restored, values]);

  return [values, setValues];
}
