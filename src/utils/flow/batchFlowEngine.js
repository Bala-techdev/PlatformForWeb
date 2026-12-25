import { buildOutputZip } from '../batchExport.js';
import { runLocalTask } from '../localTask.js';
export { deduplicateFilename } from '../batchExport.js';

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

      const itemSignal = item.controller?.signal || signal;
      const cancelItem = () => item.controller?.abort();
      signal?.addEventListener('abort', cancelItem, { once: true });
      const patch = await runLocalTask(
        (context) => {
          context.onProgress(20);
          return processItemFn(item, context);
        },
        {
          signal: itemSignal,
          onProgress: progress => onItemUpdate?.(item.id, { status: 'processing', progress, error: '' }),
        }
      );
      signal?.removeEventListener('abort', cancelItem);
      onItemUpdate?.(item.id, patch);
      results[idx] = { ...item, ...patch };
    }
  }

  const workerCount = Math.max(1, Math.min(concurrency, list.length));
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}

export function buildFlowZip(completedItems = []) {
  return buildOutputZip(completedItems.map(item => ({
    blob: item?.output?.blob,
    filename: item?.output?.filename || item?.file?.name,
  })));
}
