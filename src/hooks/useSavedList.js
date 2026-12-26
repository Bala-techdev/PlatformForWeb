import { useEffect, useRef, useState } from 'react';
import { readCompatStorage, writeCompatStorage } from '../utils/localStorageCompat.js';

// Both SSR and hydration use the same initial list. Only explicit edits are written.
export function useSavedList(schema, enabled = true) {
  const [items, setItems] = useState(schema.initial);
  const [restored, setRestored] = useState(false);
  const saved = useRef(schema.initial);

  useEffect(() => {
    if (!enabled) { setRestored(false); return; }
    let list = schema.initial;
    try {
      const parsed = JSON.parse(readCompatStorage(schema.key, schema.legacy));
      if (Array.isArray(parsed)) {
        const valid = parsed.filter(item =>
          (typeof item?.id === 'string' || Number.isFinite(item?.id)) && schema.valid(item)
        );
        if (!parsed.length || valid.length) list = valid;
      }
    } catch {
      // Malformed storage must not block the tool or be overwritten on mount.
    }
    saved.current = list;
    setItems(list);
    setRestored(true);
  }, [schema, enabled]);

  useEffect(() => {
    if (!enabled || !restored || saved.current === items) return;
    writeCompatStorage(schema.key, JSON.stringify(items), schema.legacy);
    saved.current = items;
  }, [schema, enabled, restored, items]);

  return [items, setItems, restored];
}
