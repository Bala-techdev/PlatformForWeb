import { sanitizeFilename } from '../download.js';

/**
 * Concurrency-limited batch queue + ZIP packager for Formzilo Flow.
 * Prevents device memory exhaustion and freezes during multi-file batches.
 */

export async function runFlowBatchQueue(
  items,
  processItemFn,
  { concurrency = 2, onItemUpdate, signal } = {}
) {
  const list = Array.isArray(items) ? items : [];
  if (list.length === 0) return [];

  let cursor = 0;
  const results = new Array(list.length);

  async function worker() {
    while (cursor < list.length) {
      if (signal?.aborted) break;
      const idx = cursor;
      cursor += 1;
      const item = list[idx];
      if (!item || item.status === 'cancelled' || item.status === 'done') {
        results[idx] = item;
        continue;
      }

      onItemUpdate?.(item.id, { status: 'processing', progress: 20, error: '' });
      try {
        const output = await processItemFn(item);
        if (item.controller?.signal?.aborted || signal?.aborted) {
          onItemUpdate?.(item.id, { status: 'cancelled', progress: 0, error: 'Cancelled by user.' });
          results[idx] = { ...item, status: 'cancelled' };
        } else {
          onItemUpdate?.(item.id, {
            status: 'done',
            progress: 100,
            error: '',
            output,
          });
          results[idx] = { ...item, status: 'done', output };
        }
      } catch (err) {
        const cancelled = item.controller?.signal?.aborted || /cancel/i.test(err?.message || '');
        const patch = cancelled
          ? { status: 'cancelled', progress: 0, error: 'Cancelled by user.' }
          : { status: 'error', progress: 0, error: err?.message || 'Processing failed.' };
        onItemUpdate?.(item.id, patch);
        results[idx] = { ...item, ...patch };
      }
    }
  }

  const workerCount = Math.max(1, Math.min(concurrency, list.length));
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}

export function deduplicateFilename(filename, usedNames) {
  const safe = sanitizeFilename(filename, 'output-file');
  if (!usedNames.has(safe.toLowerCase())) {
    usedNames.add(safe.toLowerCase());
    return safe;
  }
  const dot = safe.lastIndexOf('.');
  const stem = dot > 0 ? safe.slice(0, dot) : safe;
  const ext = dot > 0 ? safe.slice(dot) : '';
  let counter = 2;
  let candidate = `${stem}-${counter}${ext}`;
  while (usedNames.has(candidate.toLowerCase())) {
    counter += 1;
    candidate = `${stem}-${counter}${ext}`;
  }
  usedNames.add(candidate.toLowerCase());
  return candidate;
}

export async function buildFlowZip(completedItems) {
  const valid = (completedItems || []).filter((item) => item?.output?.blob instanceof Blob);
  if (valid.length === 0) {
    throw new Error('No completed output files available to package into ZIP.');
  }
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  const usedNames = new Set();

  for (const item of valid) {
    const uniqueName = deduplicateFilename(item.output.filename || item.file?.name || 'file', usedNames);
    const buf = await item.output.blob.arrayBuffer();
    zip.file(uniqueName, buf);
  }

  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
}
