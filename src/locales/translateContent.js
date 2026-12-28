const STRUCTURAL_PATH_KEYS = new Set(['to', 'href', 'path', 'canonicalPath', 'route', 'sourceUrl', 'asset', 'type', 'verbatimText']);

export function translateContent(value, tr, key = null) {
  if (typeof value === 'string') return STRUCTURAL_PATH_KEYS.has(key) ? value : tr(value);
  if (Array.isArray(value)) return value.map(child => translateContent(child, tr, key));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([childKey, child]) => [childKey, translateContent(child, tr, childKey)]));
  }
  return value;
}
