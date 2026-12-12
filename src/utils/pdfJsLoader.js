import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

let pdfJsPromise = null;

/**
 * Lazy-load pdfjs-dist and configure its bundled worker once.
 * Keeps heavy PDF rendering/parsing code out of the initial route bundle.
 * @returns {Promise<typeof import('pdfjs-dist')>}
 */
export async function loadPdfJs() {
  if (!pdfJsPromise) {
    pdfJsPromise = (async () => {
      const pdfjs = await import('pdfjs-dist');
      if (typeof window !== 'undefined' && pdfjs.GlobalWorkerOptions) {
        pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
      }
      return pdfjs;
    })();
  }
  return pdfJsPromise;
}

export async function destroyPdfJsDocument(pdfDoc, loadingTask) {
  if (loadingTask && typeof loadingTask.destroy === 'function') {
    try {
      await loadingTask.destroy();
      return;
    } catch {
      // Fall through to proxy cleanup.
    }
  }
  if (pdfDoc && typeof pdfDoc.cleanup === 'function') {
    try {
      await pdfDoc.cleanup();
    } catch {
      // Cleanup is optional and must not replace the real processing result/error.
    }
  }
  if (pdfDoc && typeof pdfDoc.destroy === 'function') {
    try {
      await pdfDoc.destroy();
    } catch {
      // Cleanup is optional and must not replace the real processing result/error.
    }
  }
}

/**
 * Parse a 1-indexed page range string (e.g. "1-3,5") into sorted unique 1-based page numbers.
 * Empty/blank string returns all pages [1..totalPages].
 */
export function parsePageRangeString(rangeStr, totalPages) {
  const clean = String(rangeStr || '').trim();
  if (!clean) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = new Set();
  const parts = clean.split(',').map((s) => s.trim()).filter(Boolean);
  for (const part of parts) {
    if (part.includes('-')) {
      const [rawStart, rawEnd] = part.split('-').map((n) => Number.parseInt(n.trim(), 10));
      if (!Number.isFinite(rawStart) || !Number.isFinite(rawEnd)) continue;
      const start = Math.max(1, Math.min(rawStart, rawEnd));
      const end = Math.min(totalPages, Math.max(rawStart, rawEnd));
      for (let p = start; p <= end; p += 1) {
        pages.add(p);
      }
    } else {
      const single = Number.parseInt(part, 10);
      if (Number.isFinite(single) && single >= 1 && single <= totalPages) {
        pages.add(single);
      }
    }
  }
  return Array.from(pages).sort((a, b) => a - b);
}
