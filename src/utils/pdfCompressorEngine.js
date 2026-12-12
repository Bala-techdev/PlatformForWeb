import { loadPdfLib } from './pdfProcessor.js';
import { destroyPdfJsDocument, loadPdfJs, parsePageRangeString } from './pdfJsLoader.js';

function checkAborted(signal) {
  if (signal?.aborted) {
    throw new DOMException('Operation cancelled by user.', 'AbortError');
  }
}

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

function canvasToUint8Array(canvas, mimeType = 'image/jpeg', quality = 0.85) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      async (blob) => {
        if (!blob) {
          reject(new Error('Failed to encode page canvas.'));
          return;
        }
        const buf = await blob.arrayBuffer();
        resolve(new Uint8Array(buf));
      },
      mimeType,
      quality
    );
  });
}

function mapPdfError(err) {
  const msg = String(err?.message || err || '');
  if (/password/i.test(msg) || err?.name === 'PasswordException') {
    return new Error(
      'This PDF is password-protected. Please unlock it first using the Unlock PDF tool.'
    );
  }
  if (/invalid pdf|corrupt|Unexpected/i.test(msg)) {
    return new Error('This PDF appears corrupted or malformed and could not be opened.');
  }
  return err instanceof Error ? err : new Error(msg || 'PDF processing failed.');
}

/**
 * Render lightweight thumbnail previews for every page in a PDF.
 * Returns { pageCount, thumbnails: [{ pageNumber, dataUrl, width, height }] }.
 */
export async function renderPdfThumbnails(
  pdfBytes,
  { maxThumbWidth = 180, maxThumbPages = 24, signal } = {}
) {
  let pdfDoc = null;
  let loadingTask = null;
  try {
    const pdfjs = await loadPdfJs();
    loadingTask = pdfjs.getDocument({ data: pdfBytes.slice() });
    pdfDoc = await loadingTask.promise;
    const total = pdfDoc.numPages;
    const limit = Math.min(total, Math.max(1, maxThumbPages));
    const thumbnails = [];

    for (let p = 1; p <= limit; p += 1) {
      checkAborted(signal);
      const page = await pdfDoc.getPage(p);
      try {
        const baseVp = page.getViewport({ scale: 1 });
        const scale = Math.min(1, maxThumbWidth / Math.max(1, baseVp.width));
        const vp = page.getViewport({ scale });
        const canvas = createCanvas(vp.width, vp.height);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
        thumbnails.push({
          pageNumber: p,
          dataUrl: canvas.toDataURL('image/jpeg', 0.72),
          width: canvas.width,
          height: canvas.height,
        });
        canvas.width = 0;
        canvas.height = 0;
      } finally {
        page.cleanup?.();
      }
      await new Promise((r) => setTimeout(r, 0));
    }

    return { pageCount: total, thumbnails, thumbnailsTruncated: total > limit };
  } catch (err) {
    throw mapPdfError(err);
  } finally {
    await destroyPdfJsDocument(pdfDoc, loadingTask);
  }
}

/**
 * Light (lossless structural) compression using pdf-lib:
 * - Copies selected/rotated pages into a fresh PDFDocument (drops unused objects)
 * - Strips heavy metadata
 * - Saves with useObjectStreams: true
 * Keeps vector text selectable.
 */
export async function compressPdfLight(pdfBytes, { pageOps = null, signal, onProgress } = {}) {
  try {
    checkAborted(signal);
    onProgress?.(20, 'Loading PDF structure...');
    const { PDFDocument, degrees } = await loadPdfLib();
    const srcDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
    const total = srcDoc.getPageCount();

    const activeOps =
      Array.isArray(pageOps) && pageOps.length > 0
        ? pageOps.filter((op) => !op.deleted && op.pageNumber >= 1 && op.pageNumber <= total)
        : Array.from({ length: total }, (_, i) => ({ pageNumber: i + 1, rotate: 0 }));

    if (activeOps.length === 0) {
      throw new Error('At least one page must remain in the PDF.');
    }

    onProgress?.(55, 'Rebuilding object streams & stripping metadata...');
    const outDoc = await PDFDocument.create();
    const indices = activeOps.map((op) => op.pageNumber - 1);
    const copied = await outDoc.copyPages(srcDoc, indices);

    copied.forEach((page, idx) => {
      const extraRotate = activeOps[idx]?.rotate || 0;
      if (extraRotate) {
        const current = page.getRotation().angle;
        page.setRotation(degrees((current + extraRotate) % 360));
      }
      outDoc.addPage(page);
    });

    outDoc.setTitle('');
    outDoc.setAuthor('');
    outDoc.setSubject('');
    outDoc.setKeywords([]);
    outDoc.setProducer('Formzilo Local PDF');
    outDoc.setCreator('Formzilo');

    checkAborted(signal);
    onProgress?.(85, 'Saving optimized PDF...');
    const outBytes = await outDoc.save({ useObjectStreams: true, addDefaultPage: false });
    onProgress?.(100, 'Done');

    return {
      bytes: outBytes,
      achievedKb: Math.round((outBytes.byteLength / 1024) * 10) / 10,
      mode: 'light',
      pageCount: activeOps.length,
      reachable: true,
    };
  } catch (err) {
    throw mapPdfError(err);
  }
}

async function renderPagesAsCanvases(pdfBytes, activeOps, scale, signal, onProgress, startPct, endPct) {
  const pdfjs = await loadPdfJs();
  const loadingTask = pdfjs.getDocument({ data: pdfBytes.slice() });
  const srcPdf = await loadingTask.promise;
  const rendered = [];

  try {
    for (let i = 0; i < activeOps.length; i += 1) {
      checkAborted(signal);
      const op = activeOps[i];
      const page = await srcPdf.getPage(op.pageNumber);
      try {
        const vp = page.getViewport({ scale, rotation: (page.rotate + (op.rotate || 0)) % 360 });
        const canvas = createCanvas(vp.width, vp.height);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
        rendered.push({
          canvas,
          widthPt: vp.width / scale,
          heightPt: vp.height / scale,
        });
      } finally {
        page.cleanup?.();
      }
      const pct = startPct + ((i + 1) / activeOps.length) * (endPct - startPct);
      onProgress?.(Math.round(pct), `Rendering page ${i + 1} of ${activeOps.length}...`);
      await new Promise((r) => setTimeout(r, 0));
    }
    return rendered;
  } catch (err) {
    disposeCanvases(rendered);
    throw err;
  } finally {
    await destroyPdfJsDocument(srcPdf, loadingTask);
  }
}

async function buildPdfFromRenderedCanvases(rendered, quality, signal) {
  const { PDFDocument } = await loadPdfLib();
  const outDoc = await PDFDocument.create();
  for (const item of rendered) {
    checkAborted(signal);
    const jpgBytes = await canvasToUint8Array(item.canvas, 'image/jpeg', quality);
    const embedded = await outDoc.embedJpg(jpgBytes);
    const page = outDoc.addPage([item.widthPt, item.heightPt]);
    page.drawImage(embedded, { x: 0, y: 0, width: item.widthPt, height: item.heightPt });
  }
  return outDoc.save({ useObjectStreams: true });
}

function disposeCanvases(rendered) {
  for (const item of rendered) {
    item.canvas.width = 0;
    item.canvas.height = 0;
  }
}

/**
 * Strong (rasterized + adaptive binary search) PDF compression.
 * Searches JPEG quality and render scale to land <= targetKb.
 */
export async function compressPdfStrong(
  pdfBytes,
  { targetKb = 200, pageOps = null, signal, onProgress } = {}
) {
  try {
    checkAborted(signal);
    const pdfjs = await loadPdfJs();
    const probeTask = pdfjs.getDocument({ data: pdfBytes.slice() });
    const probeDoc = await probeTask.promise;
    const total = probeDoc.numPages;
    await destroyPdfJsDocument(probeDoc, probeTask);

    const activeOps =
      Array.isArray(pageOps) && pageOps.length > 0
        ? pageOps.filter((op) => !op.deleted && op.pageNumber >= 1 && op.pageNumber <= total)
        : Array.from({ length: total }, (_, i) => ({ pageNumber: i + 1, rotate: 0 }));

    if (activeOps.length === 0) {
      throw new Error('At least one page must remain in the PDF.');
    }

    const targetBytes = Math.max(10, targetKb) * 1024;
    const scales = [1.5, 1.15, 0.9, 0.72, 0.56];

    let bestUnder = null;
    let smallestOverall = null;

    for (let sIdx = 0; sIdx < scales.length; sIdx += 1) {
      checkAborted(signal);
      const scale = scales[sIdx];
      onProgress?.(
        Math.round(10 + sIdx * 16),
        `Testing scale ${scale}x for ${targetKb} KB target...`
      );
      const rendered = await renderPagesAsCanvases(
        pdfBytes,
        activeOps,
        scale,
        signal,
        onProgress,
        10 + sIdx * 16,
        22 + sIdx * 16
      );

      try {
        // Test minimum quality at this scale first
        const minQ = 0.22;
        const minBytes = await buildPdfFromRenderedCanvases(rendered, minQ, signal);
        if (!smallestOverall || minBytes.byteLength < smallestOverall.bytes.byteLength) {
          smallestOverall = { bytes: minBytes, quality: minQ, scale };
        }

        if (minBytes.byteLength > targetBytes) {
          // Even lowest readable quality at this scale exceeds targetBytes -> try smaller scale
          continue;
        }

        // Binary search quality [0.22 .. 0.92]
        let lo = 0.22;
        let hi = 0.92;
        bestUnder = { bytes: minBytes, quality: minQ, scale };

        for (let iter = 0; iter < 6; iter += 1) {
          checkAborted(signal);
          const mid = Math.round(((lo + hi) / 2) * 100) / 100;
          const candidate = await buildPdfFromRenderedCanvases(rendered, mid, signal);
          if (candidate.byteLength <= targetBytes) {
            bestUnder = { bytes: candidate, quality: mid, scale };
            lo = mid;
          } else {
            hi = mid;
          }
          if (hi - lo < 0.04) break;
        }
        break;
      } finally {
        disposeCanvases(rendered);
      }
    }

    const winner = bestUnder || smallestOverall;
    onProgress?.(100, 'Compression complete');

    return {
      bytes: winner.bytes,
      achievedKb: Math.round((winner.bytes.byteLength / 1024) * 10) / 10,
      quality: Math.round(winner.quality * 100),
      scale: winner.scale,
      mode: 'strong',
      pageCount: activeOps.length,
      reachable: Boolean(bestUnder),
    };
  } catch (err) {
    throw mapPdfError(err);
  }
}

/**
 * Convert PDF pages to JPG or PNG image blobs (for /pdf-to-jpg).
 */
export async function pdfToImages(
  pdfBytes,
  { format = 'jpeg', scale = 1.5, quality = 0.9, pageRange = '', signal, onProgress } = {}
) {
  let pdfDoc = null;
  let loadingTask = null;
  try {
    const pdfjs = await loadPdfJs();
    loadingTask = pdfjs.getDocument({ data: pdfBytes.slice() });
    pdfDoc = await loadingTask.promise;
    const total = pdfDoc.numPages;
    const pages = parsePageRangeString(pageRange, total);
    if (pages.length === 0) {
      throw new Error(`No valid pages found in range "${pageRange}".`);
    }

    const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
    const ext = format === 'png' ? 'png' : 'jpg';
    const results = [];

    for (let i = 0; i < pages.length; i += 1) {
      checkAborted(signal);
      const p = pages[i];
      const page = await pdfDoc.getPage(p);
      const vp = page.getViewport({ scale });
      const canvas = createCanvas(vp.width, vp.height);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;

      const bytes = await canvasToUint8Array(canvas, mimeType, quality);
      const blob = new Blob([bytes], { type: mimeType });
      results.push({
        pageNumber: p,
        filename: `page-${String(p).padStart(3, '0')}.${ext}`,
        blob,
        url: URL.createObjectURL(blob),
        width: canvas.width,
        height: canvas.height,
        sizeKb: Math.round((bytes.byteLength / 1024) * 10) / 10,
      });

      canvas.width = 0;
      canvas.height = 0;
      onProgress?.(Math.round(((i + 1) / pages.length) * 100), `Rendered page ${p}`);
    }

    return results;
  } catch (err) {
    throw mapPdfError(err);
  } finally {
    await destroyPdfJsDocument(pdfDoc, loadingTask);
  }
}

/**
 * Stamp vector page numbers onto every page using pdf-lib.
 */
export async function addPageNumbersToPdf(
  pdfBytes,
  {
    position = 'bottom-center',
    formatStyle = 'page-of-total', // 'number' | 'page-x' | 'page-of-total'
    startNumber = 1,
    skipFirstPage = false,
    fontSize = 11,
    marginPt = 28,
  } = {}
) {
  try {
    const { PDFDocument, StandardFonts, rgb } = await loadPdfLib();
    const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const pages = doc.getPages();
    const total = pages.length;

    pages.forEach((page, index) => {
      if (skipFirstPage && index === 0) return;
      const effectiveIndex = skipFirstPage ? index - 1 : index;
      const displayNum = startNumber + effectiveIndex;
      const displayTotal = skipFirstPage ? startNumber + total - 2 : startNumber + total - 1;

      let label = String(displayNum);
      if (formatStyle === 'page-x') label = `Page ${displayNum}`;
      else if (formatStyle === 'page-of-total') label = `Page ${displayNum} of ${displayTotal}`;

      const { width, height } = page.getSize();
      const textWidth = font.widthOfTextAtSize(label, fontSize);

      let x = (width - textWidth) / 2;
      if (position.endsWith('right')) x = Math.max(marginPt, width - marginPt - textWidth);
      else if (position.endsWith('left')) x = marginPt;

      const y = position.startsWith('top') ? Math.max(marginPt, height - marginPt) : marginPt;

      page.drawText(label, {
        x,
        y,
        size: fontSize,
        font,
        color: rgb(0.2, 0.25, 0.33),
      });
    });

    return await doc.save({ useObjectStreams: true });
  } catch (err) {
    throw mapPdfError(err);
  }
}

/**
 * Stamp a vector text watermark across every page using pdf-lib.
 */
export async function addWatermarkToPdf(
  pdfBytes,
  {
    text = 'SELF ATTESTED',
    placement = 'diagonal', // 'diagonal' | 'footer'
    opacity = 0.25,
    fontSize = 42,
    colorHex = '#4f46e5',
  } = {}
) {
  try {
    const { PDFDocument, StandardFonts, degrees, rgb } = await loadPdfLib();
    const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
    const font = await doc.embedFont(StandardFonts.HelveticaBold);

    const cleanHex = colorHex.replace('#', '');
    const r = Number.parseInt(cleanHex.slice(0, 2), 16) / 255 || 0.3;
    const g = Number.parseInt(cleanHex.slice(2, 4), 16) / 255 || 0.27;
    const b = Number.parseInt(cleanHex.slice(4, 6), 16) / 255 || 0.9;

    const cleanText = String(text || 'CONFIDENTIAL').trim() || 'CONFIDENTIAL';
    const clampedOpacity = Math.max(0.05, Math.min(0.9, Number(opacity) || 0.25));

    for (const page of doc.getPages()) {
      const { width, height } = page.getSize();
      if (placement === 'footer') {
        const size = Math.min(14, fontSize);
        const tw = font.widthOfTextAtSize(cleanText, size);
        page.drawText(cleanText, {
          x: Math.max(24, (width - tw) / 2),
          y: 24,
          size,
          font,
          color: rgb(r, g, b),
          opacity: clampedOpacity,
        });
      } else {
        const tw = font.widthOfTextAtSize(cleanText, fontSize);
        page.drawText(cleanText, {
          x: Math.max(30, width / 2 - tw * 0.35),
          y: height / 2 - fontSize * 0.4,
          size: fontSize,
          font,
          color: rgb(r, g, b),
          opacity: clampedOpacity,
          rotate: degrees(35),
        });
      }
    }

    return await doc.save({ useObjectStreams: true });
  } catch (err) {
    throw mapPdfError(err);
  }
}

/**
 * Unlock a PDF the user owns locally:
 * - If only owner restrictions exist (no open password), pdf-lib strips restrictions losslessly.
 * - If an open password is required, pdf.js decrypts with the user-supplied password and rebuilds an unlocked PDF.
 */
export async function unlockPdfDocument(pdfBytes, { password = '', signal, onProgress } = {}) {
  const { PDFDocument } = await loadPdfLib();

  // First try lossless owner-lock removal if no password was provided
  if (!password) {
    try {
      const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
      const out = await doc.save({ useObjectStreams: true });
      onProgress?.(100, 'Owner restrictions cleared losslessly');
      return { bytes: out, method: 'lossless', pageCount: doc.getPageCount() };
    } catch {
      // Fall through to pdf.js
    }
  }

  try {
    const pdfjs = await loadPdfJs();
    const loadingTask = pdfjs.getDocument({ data: pdfBytes.slice(), password });
    const pdfDoc = await loadingTask.promise;
    const total = pdfDoc.numPages;

    const outDoc = await PDFDocument.create();
    for (let p = 1; p <= total; p += 1) {
      checkAborted(signal);
      const page = await pdfDoc.getPage(p);
      const scale = 2;
      const vp = page.getViewport({ scale });
      const canvas = createCanvas(vp.width, vp.height);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;

      const jpgBytes = await canvasToUint8Array(canvas, 'image/jpeg', 0.9);
      const img = await outDoc.embedJpg(jpgBytes);
      const outPage = outDoc.addPage([vp.width / scale, vp.height / scale]);
      outPage.drawImage(img, { x: 0, y: 0, width: vp.width / scale, height: vp.height / scale });

      canvas.width = 0;
      canvas.height = 0;
      onProgress?.(Math.round((p / total) * 100), `Decrypted page ${p} of ${total}`);
    }

    await destroyPdfJsDocument(pdfDoc, loadingTask);
    const out = await outDoc.save({ useObjectStreams: true });
    return { bytes: out, method: 'decrypted', pageCount: total };
  } catch (err) {
    const msg = String(err?.message || err || '');
    if (/Incorrect Password/i.test(msg) || err?.code === 2) {
      throw new Error('Incorrect PDF password. Please double-check and try again.');
    }
    if (/No password given/i.test(msg) || err?.code === 1) {
      throw new Error('This PDF requires an open password. Please enter the password above.');
    }
    throw mapPdfError(err);
  }
}
