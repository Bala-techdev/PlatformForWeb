import {drawPage} from './pdfHealth.js';
import {verifyImage} from './imageReview.js';
import { loadPdfLib } from './pdfProcessor.js';
import { destroyPdfJsDocument, loadPdfJs, parsePageRangeString } from './pdfJsLoader.js';

export function strictPages(raw,total) {
  if (raw.trim()) {
    for (const token of raw.split(',')) {
      if (!/^\s*\d+\s*(-\s*\d+\s*)?$/.test(token) ||
        token.split('-').some(n=>Number(n)<1 || Number(n)>total)) {
        throw new Error('Use page numbers from 1 to '+total+', for example 1, 3-5.');
      }
    }
  }
  return parsePageRangeString(raw,total);
}

function checkAborted(signal) {
  if (signal?.aborted) {
    throw new DOMException('Operation cancelled by user.', 'AbortError');
  }
}

function createCanvas(width, height) {
  if (!Number.isFinite(width*height) || width*height>12000000 || Math.max(width,height)>8192) {
    throw new Error('Page exceeds the safe rendering limit. Reduce the scale or split the PDF.');
  }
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
    if (await pdfDoc.getPermissions()) throw new Error('Open an authorized copy using the current password first.');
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
        await drawPage(page,canvas,vp,signal);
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
  let srcPdf;
  const rendered = [];
  let pixels = 0;

  try {
    srcPdf=await loadingTask.promise;
    for (let i = 0; i < activeOps.length; i += 1) {
      checkAborted(signal);
      const op = activeOps[i];
      const page = await srcPdf.getPage(op.pageNumber);
      try {
        const vp = page.getViewport({ scale, rotation: (page.rotate + (op.rotate || 0)) % 360 });
        pixels += Math.ceil(vp.width)*Math.ceil(vp.height);
        if (pixels>24000000) throw new Error('Compression would use too much memory. Split this PDF or use light mode.');
        const canvas = createCanvas(vp.width, vp.height);
        try { await drawPage(page,canvas,vp,signal); }
        catch(error) {canvas.width=canvas.height=0; throw error;}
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
    let total;
    try {
      const probeDoc=await probeTask.promise;
      total=probeDoc.numPages;
      if(await probeDoc.getPermissions()) throw new Error('Open a permitted copy with the current password first.');
    } finally { await destroyPdfJsDocument(null,probeTask); }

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
      let rendered;
      try {
        rendered=await renderPagesAsCanvases(
        pdfBytes,
        activeOps,
        scale,
        signal,
        onProgress,
        10 + sIdx * 16,
        22 + sIdx * 16
        );
      } catch (err) {
        if (sIdx+1<scales.length && /too much memory|safe rendering limit/.test(err.message)) continue;
        throw err;
      }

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
  const results = [];
  try {
    const pdfjs = await loadPdfJs();
    loadingTask = pdfjs.getDocument({ data: pdfBytes.slice() });
    pdfDoc = await loadingTask.promise;
    const total = pdfDoc.numPages;
    if (await pdfDoc.getPermissions()) throw new Error('Open a permitted copy with the current password first.');
    const pages = strictPages(pageRange,total);
    if (pages.length === 0) {
      throw new Error(`No valid pages found in range "${pageRange}".`);
    }

    const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
    const ext = format === 'png' ? 'png' : 'jpg';
    let outputBytes=0;
    for (let i = 0; i < pages.length; i += 1) {
      checkAborted(signal);
      const p = pages[i];
      const page = await pdfDoc.getPage(p);
      const vp = page.getViewport({ scale });
      const canvas = createCanvas(vp.width, vp.height);
      try {
        await drawPage(page,canvas,vp,signal);

      const bytes = await canvasToUint8Array(canvas, mimeType, quality);
      const blob = new Blob([bytes], { type: mimeType });
      outputBytes+=blob.size;
      if (outputBytes>64*1024*1024) throw new Error('Select fewer pages to keep the image export within 64 MB.');
      await verifyImage(blob,ext==='jpg'?'jpeg':'png',canvas.width,canvas.height);
      checkAborted(signal);
      results.push({
        pageNumber: p,
        filename: `page-${String(p).padStart(3, '0')}.${ext}`,
        blob,
        url: URL.createObjectURL(blob),
        width: canvas.width,
        height: canvas.height,
        sizeKb: Math.round((bytes.byteLength / 1024) * 10) / 10,
      });

      } finally { canvas.width=canvas.height=0; page.cleanup(); }
      onProgress?.(Math.round(((i + 1) / pages.length) * 100), `Rendered page ${p}`);
    }

    checkAborted(signal);
    return results;
  } catch (err) {
    results.forEach(item=>URL.revokeObjectURL(item.url));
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
    exclude = '',
    fontSize = 11,
    marginPt = 28,
  } = {}
) {
  try {
    const { PDFDocument, StandardFonts, rgb, degrees } = await loadPdfLib();
    const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const pages = doc.getPages();
    const total = pages.length;

    const skipped=new Set(exclude.trim()?strictPages(exclude,total):[]);
    if(skipFirstPage) skipped.add(1);
    if(skipped.size>=total) throw new Error('Leave at least one page to number.');
    let next=startNumber;
    pages.forEach((page, index) => {
      if(skipped.has(index+1)) return;
      const displayNum = next++;
      const displayTotal = startNumber+total-skipped.size-1;

      let label = String(displayNum);
      if (formatStyle === 'page-x') label = `Page ${displayNum}`;
      else if (formatStyle === 'page-of-total') label = `Page ${displayNum} of ${displayTotal}`;

      const box=page.getCropBox();
      const angle=(page.getRotation().angle%360+360)%360;
      const width=angle%180?box.height:box.width;
      const height=angle%180?box.width:box.height;
      const textWidth = font.widthOfTextAtSize(label, fontSize);

      let x = (width - textWidth) / 2;
      if (position.endsWith('right')) x = Math.max(marginPt, width - marginPt - textWidth);
      else if (position.endsWith('left')) x = marginPt;

      const y = position.startsWith('top') ? Math.max(marginPt, height - marginPt) : marginPt;

      if (width<textWidth+2*marginPt || height<2*marginPt+fontSize) throw new Error('Page too small for this label and margin.');
      const [px,py]=angle===90?[box.width-y,x]:angle===180?[box.width-x,box.height-y]:angle===270?[y,box.height-x]:[x,y];
      page.drawText(label, {
        x:box.x+px, y:box.y+py, rotate:degrees(angle),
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
        const size = Math.min(14, fontSize,(width-48)/font.widthOfTextAtSize(cleanText,1));
        if(size<5) throw new Error('Shorten the watermark for small pages.');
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
        const size=Math.min(fontSize,Math.min(width,height)*.8/font.widthOfTextAtSize(cleanText,1));
        if(size<5) throw new Error('Shorten the watermark for small pages.');
        const tw = font.widthOfTextAtSize(cleanText, size);
        page.drawText(cleanText, {
          x: width/2-tw*.41+size*.28,
          y: height/2-tw*.287-size*.41,
          size,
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

// PDF.js performs normal password authentication. No permission removal.
export async function unlockPdfDocument(pdfBytes, { password = '', signal, onProgress } = {}) {
  if (pdfBytes.length>32*1024*1024) throw new Error('Choose a PDF under 32 MB.');
  if (!password) throw new Error('Enter the current document password.');
  const { PDFDocument } = await loadPdfLib();
  let pdfDoc,loadingTask;
  try {
    checkAborted(signal);
    const pdfjs = await loadPdfJs();
    loadingTask = pdfjs.getDocument({data:pdfBytes.slice(),password,isEvalSupported:false});
    pdfDoc = await loadingTask.promise;
    const permissions = await pdfDoc.getPermissions();
    if (!permissions || ![pdfjs.PermissionFlag.COPY,pdfjs.PermissionFlag.PRINT,pdfjs.PermissionFlag.MODIFY_CONTENTS]
      .every(flag=>permissions.has(flag))) {
      throw new Error('No eligible encrypted document or insufficient permissions. Request an authorized copy.');
    }
    const total = pdfDoc.numPages;
    if (total>60) throw new Error('Use a document of up to 60 pages.');
    const outDoc = await PDFDocument.create();
    for (let p = 1; p <= total; p += 1) {
      checkAborted(signal);
      const page = await pdfDoc.getPage(p);
      const scale = 2;
      const vp = page.getViewport({ scale });
      const canvas = createCanvas(vp.width, vp.height);
      try {
        await drawPage(page,canvas,vp,signal);

      const jpgBytes = await canvasToUint8Array(canvas, 'image/jpeg', 0.9);
      const img = await outDoc.embedJpg(jpgBytes);
      const outPage = outDoc.addPage([vp.width / scale, vp.height / scale]);
      outPage.drawImage(img, { x: 0, y: 0, width: vp.width / scale, height: vp.height / scale });

      } finally { canvas.width=canvas.height=0; page.cleanup(); }
      onProgress?.(Math.round((p / total) * 100), `Decrypted page ${p} of ${total}`);
    }

    checkAborted(signal);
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
  } finally {
    await destroyPdfJsDocument(pdfDoc,loadingTask);
  }
}
