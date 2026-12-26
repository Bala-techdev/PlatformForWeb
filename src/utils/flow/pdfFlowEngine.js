import {
  extractPdfPages,
  inspectPdfDetail,
  mergePdfFiles,
  parsePageRangeSpec,
  transformPdfPages,
} from '../pdfProcessor.js';
import {
  compressPdfLight,
  compressPdfStrong,
  renderPdfThumbnails,
} from '../pdfCompressorEngine.js';
import { sanitizeFilename } from '../download.js';

/**
 * Formzilo Flow PDF Engine:
 * Reuses existing pdf-lib & pdfjs-dist utilities with realistic memory guards
 * and honest password/corruption error handling.
 */

export async function inspectFlowPdf(file) {
  try {
    const info = await inspectPdfDetail(file);
    return {
      ok: true,
      pageCount: info.pageCount,
      isEncrypted: info.isEncrypted,
      title: info.title || '',
      bytes: file.size,
    };
  } catch (err) {
    const msg = err?.message || 'Unable to read PDF structure.';
    if (/encrypt|password/i.test(msg)) {
      return {
        ok: false,
        isEncrypted: true,
        error: 'This PDF is password-protected or encrypted. Unlock it first using the PDF Unlocker tool before editing.',
      };
    }
    return {
      ok: false,
      isEncrypted: false,
      error: `Corrupted or unsupported PDF: ${msg}`,
    };
  }
}

export async function loadFlowPdfThumbnails(file, { maxPages = 12, maxThumbWidth = 140, signal } = {}) {
  const buf = await file.arrayBuffer();
  const { loadPdfJs } = await import('../pdfJsLoader.js');
  const pdfjs = await loadPdfJs();
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
  const total = doc.numPages;
  const limit = Math.min(total, maxPages);
  const thumbs = [];
  try {
    for (let i = 1; i <= limit && !signal?.aborted; i += 1) {
      const page = await doc.getPage(i);
      const canvas = document.createElement('canvas');
      try {
        const vp = page.getViewport({ scale: 1 });
        const scale = Math.min(1, maxThumbWidth / Math.max(1, vp.width));
        const scaled = page.getViewport({ scale });
        canvas.width = Math.max(1, Math.round(scaled.width));
        canvas.height = Math.max(1, Math.round(scaled.height));
        await page.render({ canvasContext: canvas.getContext('2d'), viewport: scaled }).promise;
        thumbs.push({ pageNumber: i, dataUrl: canvas.toDataURL('image/jpeg', 0.72) });
      } finally {
        canvas.width = canvas.height = 0;
        page.cleanup?.();
      }
    }
  } finally {
    await doc.destroy?.();
  }
  return { totalPages: total, thumbs, truncated: total > limit };
}

export async function runFlowPdfOperation(files, options = {}) {
  const {
    operation = 'merge', // 'merge' | 'extract' | 'transform' | 'compress-light' | 'compress-strong'
    rangeSpec = '1-2',
    pageOps = [], // [{ index, rotate }]
    targetKB = 200,
    signal,
    onProgress,
  } = options;

  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Select at least one PDF file.');
  }
  if (signal?.aborted) throw new Error('Operation cancelled.');

  if (operation === 'merge') {
    if (files.length < 2) {
      throw new Error('Select at least 2 PDF files to merge.');
    }
    const result = await mergePdfFiles(files.map((file) => ({ file })));
    return {
      blob: result.blob,
      filename: 'formzilo-flow-merged.pdf',
      pageCount: result.pageCount,
      originalBytes: files.reduce((sum, f) => sum + f.size, 0),
      outputBytes: result.blob.size,
      note: `Merged ${files.length} PDFs (${result.pageCount} pages).`,
    };
  }

  const primary = files[0];
  const baseName = sanitizeFilename(primary.name.replace(/\.pdf$/i, ''), 'document');

  if (operation === 'extract') {
    const info = await inspectFlowPdf(primary);
    if (!info.ok) throw new Error(info.error);
    const indices = parsePageRangeSpec(rangeSpec, info.pageCount);
    if (indices.length === 0) {
      throw new Error(`Invalid page range "${rangeSpec}" for a ${info.pageCount}-page PDF.`);
    }
    const result = await extractPdfPages(primary, indices);
    return {
      blob: result.blob,
      filename: `${baseName}-extracted.pdf`,
      pageCount: result.pageCount,
      originalBytes: primary.size,
      outputBytes: result.blob.size,
      note: `Extracted ${result.pageCount} page(s) (${rangeSpec}).`,
    };
  }

  if (operation === 'transform') {
    if (!pageOps.length) {
      throw new Error('No pages selected to keep.');
    }
    const result = await transformPdfPages(primary, pageOps);
    return {
      blob: result.blob,
      filename: `${baseName}-edited.pdf`,
      pageCount: result.pageCount,
      originalBytes: primary.size,
      outputBytes: result.blob.size,
      note: `Saved ${result.pageCount} reordered/rotated page(s).`,
    };
  }

  const rawBytes = new Uint8Array(await primary.arrayBuffer());
  if (operation === 'compress-light') {
    const res = await compressPdfLight(rawBytes, { signal, onProgress });
    const blob = new Blob([res.bytes], { type: 'application/pdf' });
    return {
      blob,
      filename: `${baseName}-compressed-light.pdf`,
      pageCount: res.pageCount,
      originalBytes: primary.size,
      outputBytes: blob.size,
      note: 'Light lossless compression applied (text remains selectable).',
    };
  }

  if (operation === 'compress-strong') {
    const targetKb = Math.max(20, Number(targetKB) || 200);
    const res = await compressPdfStrong(rawBytes, {
      targetKb,
      signal,
      onProgress,
    });
    const blob = new Blob([res.bytes], { type: 'application/pdf' });
    return {
      blob,
      filename: `${baseName}-compressed-${targetKb}kb.pdf`,
      pageCount: res.pageCount,
      originalBytes: primary.size,
      outputBytes: blob.size,
      note: !res.reachable
        ? `Strong compression finished at ${Math.round(blob.size / 1024)} KB (target ${targetKb} KB was below minimum readable quality).`
        : `Strong compression finished (${Math.round(blob.size / 1024)} KB; pages rasterized).`,
    };
  }

  throw new Error(`Unsupported PDF operation: ${operation}`);
}
