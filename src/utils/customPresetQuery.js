/**
 * Safe URL query parameter parser and serializer for Custom KB Resizer & Exam Kits.
 * Validates bounds and preserves defaults when parameters are missing or invalid.
 */

export function parseCustomPresetQuery(searchString, defaults = {}) {
  const base = {
    widthPx: defaults.widthPx ?? 413,
    heightPx: defaults.heightPx ?? 531,
    minKB: defaults.minKB ?? 20,
    maxKB: defaults.maxKB ?? 50,
    dpi: defaults.dpi ?? 200,
    outputFormat: defaults.outputFormat ?? 'JPG',
  };

  if (!searchString) return base;
  const clean = String(searchString).replace(/^[?#]+/, '');
  const params = new URLSearchParams(clean);

  const sizeRaw = params.get('size');
  if (sizeRaw) {
    const m = String(sizeRaw).trim().match(/^(\d+)\s*(kb)?$/i);
    if (m) {
      const kb = Number(m[1]);
      if (Number.isFinite(kb) && kb >= 1 && kb <= 10000) {
        base.maxKB = Math.round(kb);
        base.minKB = kb <= 20 ? 10 : kb <= 50 ? 20 : Math.min(base.minKB, Math.round(kb));
      }
    }
  }

  const wRaw = params.get('width');
  const w = wRaw !== null && wRaw.trim() !== '' ? Number(wRaw) : NaN;
  if (Number.isInteger(w) && w >= 10 && w <= 6000) base.widthPx = w;

  const hRaw = params.get('height');
  const h = hRaw !== null && hRaw.trim() !== '' ? Number(hRaw) : NaN;
  if (Number.isInteger(h) && h >= 10 && h <= 6000) base.heightPx = h;

  const minRaw = params.get('minKB');
  const min = minRaw !== null && minRaw.trim() !== '' ? Number(minRaw) : NaN;
  if (Number.isFinite(min) && min >= 0 && min <= 5000) base.minKB = Math.round(min);

  const maxRaw = params.get('maxKB');
  const max = maxRaw !== null && maxRaw.trim() !== '' ? Number(maxRaw) : NaN;
  if (Number.isFinite(max) && max >= 1 && max <= 10000) base.maxKB = Math.round(max);

  if (base.minKB > base.maxKB) {
    base.minKB = Math.max(0, Math.min(base.minKB, base.maxKB));
  }

  const dRaw = params.get('dpi');
  const d = dRaw !== null && dRaw.trim() !== '' ? Number(dRaw) : NaN;
  if (Number.isInteger(d) && d >= 72 && d <= 1200) base.dpi = d;

  const fmt = String(params.get('format') || '').trim().toUpperCase();
  if (fmt === 'JPG' || fmt === 'JPEG') base.outputFormat = 'JPG';
  else if (fmt === 'PNG') base.outputFormat = 'PNG';

  return base;
}

export function buildCustomPresetQuery({ widthPx, heightPx, minKB, maxKB, dpi = 200, outputFormat = 'JPG' }) {
  const params = new URLSearchParams();
  if (widthPx > 0) params.set('width', String(Math.round(widthPx)));
  if (heightPx > 0) params.set('height', String(Math.round(heightPx)));
  if (minKB >= 0) params.set('minKB', String(Math.round(minKB)));
  if (maxKB > 0) params.set('maxKB', String(Math.round(maxKB)));
  if (dpi >= 72 && dpi <= 1200) params.set('dpi', String(Math.round(dpi)));
  if (outputFormat === 'PNG' || outputFormat === 'JPG') params.set('format', outputFormat);
  return `?${params.toString()}`;
}
