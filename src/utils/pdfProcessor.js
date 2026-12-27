/**
 * Reusable browser-only PDF processing engine.
 * Dynamically imports pdf-lib so heavy PDF code stays out of initial route bundles.
 * Converts multiple JPG/PNG certificate images into A4 PDFs and adaptively
 * compresses source images until the verified final PDF byte size meets targetKB.
 */

import { canvasToBlob } from './imageProcessor.js';
import verifiedRulesData from '../data/verifiedRules.json';
import { formatSafeSlotSummary, getSlotSafeMode } from './examSafeMode.js';
import { getExamRuleSummary } from './ruleVerification.js';
import {
  detectFormatFromBytes,
  readBinaryBytes,
  validateImageFileWithContent,
  validatePdfFile,
} from './validation.js';

export const A4_PAGE_WIDTH_PT = 595.28;
export const A4_PAGE_HEIGHT_PT = 841.89;
export const LETTER_PAGE_WIDTH_PT = 612;
export const LETTER_PAGE_HEIGHT_PT = 792;
export const MM_TO_PT = 72 / 25.4;
export const SHEET_4X6_WIDTH_PT = 4 * 72;
export const SHEET_4X6_HEIGHT_PT = 6 * 72;

let pdfLibPromise = null;

/**
 * Lazy-load pdf-lib on demand.
 * @returns {Promise<typeof import('pdf-lib')>}
 */
export async function loadPdfLib() {
  if (!pdfLibPromise) {
    pdfLibPromise = import('pdf-lib');
  }
  return pdfLibPromise;
}

/**
 * Inspect page count and byte size of a local PDF File without uploading it.
 * @param {File} file
 * @returns {Promise<{ pageCount: number, sizeBytes: number }>}
 */
export async function inspectPdfMetadata(file) {
  if (!file) {
    throw new TypeError('A valid PDF File is required.');
  }

  const { PDFDocument } = await loadPdfLib();
  const bytes = await readBinaryBytes(file);
  const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: false });

  return {
    pageCount: pdfDoc.getPageCount(),
    sizeBytes: file.size,
  };
}

function loadHtmlImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode certificate image.'));
    img.src = src;
  });
}

/**
 * Validate and decode a JPG or PNG certificate image into a reusable preview URL + dimensions.
 * @param {File} file
 * @returns {Promise<{ previewUrl: string, width: number, height: number, detectedFormat: string, revoke: () => void }>}
 */
export async function decodeCertificateImage(file) {
  const check = await validateImageFileWithContent(file, {
    allowHeic: false,
    allowedFormats: ['jpeg', 'png', 'webp', 'bmp', 'gif'],
  });
  if (!check.valid) {
    throw new Error(check.error || 'Only valid JPG, PNG, WebP, BMP, or GIF images are supported.');
  }

  const previewUrl = URL.createObjectURL(file);
  try {
    const img = await loadHtmlImage(previewUrl);
    return {
      previewUrl,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      detectedFormat: check.detectedFormat,
      revoke: () => URL.revokeObjectURL(previewUrl),
    };
  } catch (error) {
    URL.revokeObjectURL(previewUrl);
    throw error;
  }
}

/**
 * Render a certificate image URL onto a bounded canvas and encode as JPEG bytes.
 * @param {string} imageUrl
 * @param {number} maxSidePx
 * @param {number} jpegQuality
 * @returns {Promise<{ jpegBytes: Uint8Array, width: number, height: number }>}
 */
export async function renderCertificateJpegBytes(imageUrl, maxSidePx, jpegQuality, rotationDeg = 0) {
  const img = await loadHtmlImage(imageUrl);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  const rot = ((rotationDeg % 360) + 360) % 360;
  const rotated = rot === 90 || rot === 270;

  const baseW = rotated ? srcH : srcW;
  const baseH = rotated ? srcW : srcH;
  const scale = Math.min(1, maxSidePx / Math.max(baseW, baseH));
  const targetW = Math.max(1, Math.round(baseW * scale));
  const targetH = Math.max(1, Math.round(baseH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to acquire 2D canvas context for PDF image preparation.');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  if (rot) {
    ctx.translate(targetW / 2, targetH / 2);
    ctx.rotate((rot * Math.PI) / 180);
    const drawW = rotated ? targetH : targetW;
    const drawH = rotated ? targetW : targetH;
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  } else {
    ctx.drawImage(img, 0, 0, targetW, targetH);
  }

  const blob = await canvasToBlob(canvas, 'image/jpeg', jpegQuality);
  const jpegBytes = await readBinaryBytes(blob);
  return {
    jpegBytes,
    width: targetW,
    height: targetH,
  };
}

/**
 * Assemble a PDF from ordered JPEG byte buffers and measure exact output bytes.
 * Supports numeric marginPt (backward-compatible) OR `{ pageSize, marginPt }`.
 * @param {Array<{ jpegBytes: Uint8Array, width: number, height: number }>} encodedPages
 * @param {number | { pageSize?: 'a4' | 'letter' | 'fit', marginPt?: number }} [optionsOrMarginPt]
 * @returns {Promise<{ pdfBytes: Uint8Array, pageCount: number }>}
 */
export async function assembleA4PdfFromJpegs(encodedPages, optionsOrMarginPt = 24) {
  const { PDFDocument } = await loadPdfLib();
  const pdfDoc = await PDFDocument.create();

  const opts =
    typeof optionsOrMarginPt === 'number'
      ? { pageSize: 'a4', marginPt: optionsOrMarginPt }
      : { pageSize: optionsOrMarginPt?.pageSize || 'a4', marginPt: optionsOrMarginPt?.marginPt ?? 24 };

  const marginPt = Math.max(0, Number(opts.marginPt) || 0);

  for (const pageItem of encodedPages) {
    const embedded = await pdfDoc.embedJpg(pageItem.jpegBytes);
    let pageW = A4_PAGE_WIDTH_PT;
    let pageH = A4_PAGE_HEIGHT_PT;

    if (opts.pageSize === 'letter') {
      pageW = LETTER_PAGE_WIDTH_PT;
      pageH = LETTER_PAGE_HEIGHT_PT;
    } else if (opts.pageSize === 'fit') {
      pageW = Math.max(120, embedded.width + marginPt * 2);
      pageH = Math.max(120, embedded.height + marginPt * 2);
    }

    const maxDrawW = Math.max(20, pageW - marginPt * 2);
    const maxDrawH = Math.max(20, pageH - marginPt * 2);
    const page = pdfDoc.addPage([pageW, pageH]);
    const scale = Math.min(maxDrawW / embedded.width, maxDrawH / embedded.height);
    const drawW = embedded.width * scale;
    const drawH = embedded.height * scale;

    page.drawImage(embedded, {
      x: (pageW - drawW) / 2,
      y: (pageH - drawH) / 2,
      width: drawW,
      height: drawH,
    });
  }

  const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
  return {
    pdfBytes,
    pageCount: pdfDoc.getPageCount(),
  };
}

/**
 * Build an A4 PDF from ordered certificate images and adaptively compress source images
 * until the actual measured final PDF byte size is <= targetKB (or honestly report if exceeded).
 *
 * @param {Array<{ previewUrl: string }>} items
 * @param {{
 *   targetKB: number,
 *   marginPt?: number,
 *   encodePage?: (item: { previewUrl: string }, maxSidePx: number, quality: number) => Promise<{ jpegBytes: Uint8Array, width: number, height: number }>,
 *   onProgress?: (info: { attempt: number, currentKB: number }) => void,
 * }} options
 * @returns {Promise<{
 *   blob: Blob,
 *   sizeBytes: number,
 *   actualKB: number,
 *   targetKB: number,
 *   pageCount: number,
 *   withinTarget: boolean,
 *   attempts: number,
 *   settingsUsed: { maxSidePx: number, quality: number },
 *   message: string,
 * }>}
 */
export async function buildCompressedCertificatePdf(items, options) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Add at least one JPG or PNG image to generate a PDF.');
  }

  const targetKB = options?.targetKB;
  if (typeof targetKB !== 'number' || Number.isNaN(targetKB) || targetKB <= 0) {
    throw new RangeError('Target PDF size in KB must be a positive number.');
  }

  const marginPt = options?.marginPt ?? 24;
  const pageSize = options?.pageSize ?? 'a4';
  const encodePage =
    options?.encodePage ??
    ((item, maxSide, q) => renderCertificateJpegBytes(item.previewUrl, maxSide, q, item.rotationDeg || 0));
  const targetMaxBytes = Math.round(targetKB * 1024);

  const resolutionLadder = [1400, 1050, 800, 600, 450];
  let attempts = 0;
  let bestCandidate = null;

  async function tryBuild(maxSidePx, quality) {
    attempts += 1;
    const encodedPages = [];
    for (const item of items) {
      encodedPages.push(await encodePage(item, maxSidePx, quality));
    }
    const { pdfBytes, pageCount } = await assembleA4PdfFromJpegs(encodedPages, { pageSize, marginPt });
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const sizeBytes = blob.size;

    options?.onProgress?.({
      attempt: attempts,
      currentKB: Number((sizeBytes / 1024).toFixed(2)),
    });

    const candidate = {
      blob,
      sizeBytes,
      pageCount,
      maxSidePx,
      quality,
    };

    if (!bestCandidate || sizeBytes < bestCandidate.sizeBytes) {
      bestCandidate = candidate;
    }
    return candidate;
  }

  for (const maxSidePx of resolutionLadder) {
    // First test high quality at this resolution
    const highCandidate = await tryBuild(maxSidePx, 0.86);
    if (highCandidate.sizeBytes <= targetMaxBytes) {
      const actualKB = Number((highCandidate.sizeBytes / 1024).toFixed(2));
      return {
        blob: highCandidate.blob,
        sizeBytes: highCandidate.sizeBytes,
        actualKB,
        targetKB,
        pageCount: highCandidate.pageCount,
        withinTarget: true,
        attempts,
        settingsUsed: { maxSidePx, quality: highCandidate.quality },
        message: `Verified PDF size: ${actualKB} KB (within ${targetKB} KB target, ${highCandidate.pageCount} page${highCandidate.pageCount === 1 ? '' : 's'}).`,
      };
    }

    // Check minimum quality at this resolution before stepping resolution down
    const lowCandidate = await tryBuild(maxSidePx, 0.16);
    if (lowCandidate.sizeBytes <= targetMaxBytes) {
      // Binary search quality inside [0.16, 0.86] to preserve maximum legibility under targetMaxBytes
      let lowQ = 0.16;
      let highQ = 0.86;
      let bestPassing = lowCandidate;

      for (let step = 0; step < 5; step += 1) {
        const midQ = Number(((lowQ + highQ) / 2).toFixed(3));
        const midCandidate = await tryBuild(maxSidePx, midQ);
        if (midCandidate.sizeBytes <= targetMaxBytes) {
          bestPassing = midCandidate;
          lowQ = midQ;
        } else {
          highQ = midQ;
        }
      }

      const actualKB = Number((bestPassing.sizeBytes / 1024).toFixed(2));
      return {
        blob: bestPassing.blob,
        sizeBytes: bestPassing.sizeBytes,
        actualKB,
        targetKB,
        pageCount: bestPassing.pageCount,
        withinTarget: true,
        attempts,
        settingsUsed: { maxSidePx, quality: bestPassing.quality },
        message: `Verified PDF size: ${actualKB} KB (within ${targetKB} KB target, ${bestPassing.pageCount} page${bestPassing.pageCount === 1 ? '' : 's'}).`,
      };
    }
  }

  // Even at lowest ladder profile, actual verified PDF exceeded targetMaxBytes
  const actualKB = Number((bestCandidate.sizeBytes / 1024).toFixed(2));
  return {
    blob: bestCandidate.blob,
    sizeBytes: bestCandidate.sizeBytes,
    actualKB,
    targetKB,
    pageCount: bestCandidate.pageCount,
    withinTarget: false,
    attempts,
    settingsUsed: {
      maxSidePx: bestCandidate.maxSidePx,
      quality: bestCandidate.quality,
    },
    message: `Smallest verified PDF is ${actualKB} KB, which still exceeds the ${targetKB} KB target (${bestCandidate.pageCount} pages). Try fewer pages or a larger target KB.`,
  };
}

/**
 * Inspect and validate a PDF File (header magic bytes + page count) before merging.
 * @param {File} file
 * @returns {Promise<{ pageCount: number, sizeBytes: number }>}
 */
export async function inspectAndValidatePdf(file) {
  const check = validatePdfFile(file);
  if (!check.valid) {
    throw new Error(check.error || 'Invalid PDF file.');
  }

  const bytes = await readBinaryBytes(file);
  if (detectFormatFromBytes(bytes) !== 'pdf') {
    throw new Error(`"${file.name}" does not have a valid %PDF file header.`);
  }

  const { PDFDocument } = await loadPdfLib();
  let pageCount = 0;
  try {
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
    pageCount = doc.getPageCount();
  } catch (err) {
    throw new Error(
      `Unable to open "${file.name}" (${err instanceof Error ? err.message : 'encrypted or corrupted PDF'}).`
    );
  }

  if (pageCount <= 0) {
    throw new Error(`"${file.name}" contains 0 pages.`);
  }

  return { pageCount, sizeBytes: file.size };
}

/**
 * Merge multiple ordered PDF files completely locally using pdf-lib.
 * Verifies the final merged PDF bytes and exact page count before returning.
 *
 * @param {Array<{ file: File } | File>} entries
 * @returns {Promise<{
 *   blob: Blob,
 *   sizeBytes: number,
 *   actualKB: number,
 *   pageCount: number,
 *   verified: boolean,
 * }>}
 */
export async function mergePdfFiles(entries) {
  if (!Array.isArray(entries) || entries.length < 2) {
    throw new Error('Select at least two PDF files to merge.');
  }

  const { PDFDocument } = await loadPdfLib();
  const mergedDoc = await PDFDocument.create();
  let expectedPageCount = 0;

  for (const entry of entries) {
    const file = entry instanceof File ? entry : entry?.file;
    const check = validatePdfFile(file);
    if (!check.valid) {
      throw new Error(check.error || 'Invalid PDF file in merge list.');
    }

    const bytes = await readBinaryBytes(file);
    if (detectFormatFromBytes(bytes) !== 'pdf') {
      throw new Error(`"${file.name}" is not a valid PDF file.`);
    }

    try {
      const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: false });
      const total = srcDoc.getPageCount();
      let indices = srcDoc.getPageIndices();
      if (entry && !(entry instanceof File) && typeof entry.pageRange === 'string' && entry.pageRange.trim()) {
        indices = parsePageRangeSpec(entry.pageRange, total);
        if (indices.length === 0) {
          throw new Error(`Page range "${entry.pageRange}" matched 0 pages in "${file.name}" (${total} pages).`);
        }
      }
      const copiedPages = await mergedDoc.copyPages(srcDoc, indices);
      copiedPages.forEach((page) => mergedDoc.addPage(page));
      expectedPageCount += indices.length;
    } catch (err) {
      throw new Error(
        `Cannot merge "${file.name}": ${err instanceof Error ? err.message : 'encrypted or unreadable PDF'}.`
      );
    }
  }

  const mergedBytes = await mergedDoc.save({ useObjectStreams: true });
  const verifyDoc = await PDFDocument.load(mergedBytes);
  const verifiedPageCount = verifyDoc.getPageCount();
  const blob = new Blob([mergedBytes], { type: 'application/pdf' });

  return {
    blob,
    sizeBytes: blob.size,
    actualKB: Number((blob.size / 1024).toFixed(2)),
    pageCount: verifiedPageCount,
    verified:
      blob.size > 0 &&
      verifiedPageCount === expectedPageCount &&
      detectFormatFromBytes(mergedBytes) === 'pdf',
  };
}

/**
 * Compute grid capacity and geometry for a passport photo print sheet.
 * @param {{
 *   paperSize: 'a4' | '4x6',
 *   orientation?: 'portrait' | 'landscape',
 *   marginMm?: number,
 *   gapMm?: number,
 *   photoWidthMm?: number,
 *   photoHeightMm?: number,
 * }} options
 */
export function calculatePhotoSheetLayout({
  paperSize = 'a4',
  orientation = 'portrait',
  marginMm = 8,
  gapMm = 4,
  photoWidthMm = 35,
  photoHeightMm = 45,
}) {
  let baseW = paperSize === '4x6' ? SHEET_4X6_WIDTH_PT : A4_PAGE_WIDTH_PT;
  let baseH = paperSize === '4x6' ? SHEET_4X6_HEIGHT_PT : A4_PAGE_HEIGHT_PT;

  if (orientation === 'landscape') {
    [baseW, baseH] = [Math.max(baseW, baseH), Math.min(baseW, baseH)];
  } else {
    [baseW, baseH] = [Math.min(baseW, baseH), Math.max(baseW, baseH)];
  }

  const marginPt = Math.max(0, marginMm) * MM_TO_PT;
  const gapPt = Math.max(0, gapMm) * MM_TO_PT;
  const slotW = Math.max(10, photoWidthMm) * MM_TO_PT;
  const slotH = Math.max(10, photoHeightMm) * MM_TO_PT;

  const usableW = Math.max(0, baseW - marginPt * 2);
  const usableH = Math.max(0, baseH - marginPt * 2);

  const cols = Math.max(0, Math.floor((usableW + gapPt) / (slotW + gapPt)));
  const rows = Math.max(0, Math.floor((usableH + gapPt) / (slotH + gapPt)));

  return {
    pageWidthPt: baseW,
    pageHeightPt: baseH,
    marginPt,
    gapPt,
    slotW,
    slotH,
    cols,
    rows,
    perSheetCapacity: cols * rows,
  };
}

/**
 * Build a print-ready A4 or 4x6 inch Passport Photo Sheet PDF with configurable copies,
 * margins, DPI, cut guides, and preserved photo aspect ratio.
 *
 * @param {{
 *   photoUrl?: string,
 *   encodedPhoto?: { jpegBytes: Uint8Array, width: number, height: number },
 *   paperSize?: 'a4' | '4x6',
 *   orientation?: 'portrait' | 'landscape',
 *   copies?: number,
 *   marginMm?: number,
 *   gapMm?: number,
 *   photoWidthMm?: number,
 *   photoHeightMm?: number,
 *   dpi?: number,
 *   cutGuides?: boolean,
 *   preserveAspect?: boolean,
 * }} options
 * @returns {Promise<{
 *   blob: Blob,
 *   sizeBytes: number,
 *   actualKB: number,
 *   pageCount: number,
 *   copiesPlaced: number,
 *   cols: number,
 *   rows: number,
 *   perSheetCapacity: number,
 *   dpi: number,
 *   paperSize: string,
 *   verified: boolean,
 * }>}
 */
export async function buildPhotoSheetPdf({
  photoUrl,
  encodedPhoto = null,
  paperSize = 'a4',
  orientation = 'portrait',
  copies = 8,
  marginMm = 8,
  gapMm = 4,
  photoWidthMm = 35,
  photoHeightMm = 45,
  dpi = 300,
  cutGuides = true,
  preserveAspect = true,
}) {
  if (!encodedPhoto && !photoUrl) {
    throw new Error('Please upload a photograph for the print sheet.');
  }

  const targetCopies = Math.max(1, Math.min(60, Math.round(copies)));
  const safeDpi = Math.max(100, Math.min(600, Math.round(dpi)));

  const layout = calculatePhotoSheetLayout({
    paperSize,
    orientation,
    marginMm,
    gapMm,
    photoWidthMm,
    photoHeightMm,
  });

  if (layout.perSheetCapacity < 1) {
    throw new Error(
      'Margins and photo size exceed the selected sheet dimensions. Reduce margins or photo size.'
    );
  }

  let jpegAsset = encodedPhoto;
  if (!jpegAsset) {
    const targetLongPx = Math.min(
      1800,
      Math.max(300, Math.round((Math.max(photoWidthMm, photoHeightMm) / 25.4) * safeDpi))
    );
    jpegAsset = await renderCertificateJpegBytes(photoUrl, targetLongPx, 0.92);
  }

  const { PDFDocument, rgb } = await loadPdfLib();
  const pdfDoc = await PDFDocument.create();
  const embedded = await pdfDoc.embedJpg(jpegAsset.jpegBytes);

  // Preserve original aspect ratio inside each photo cell
  let drawW = layout.slotW;
  let drawH = layout.slotH;
  if (preserveAspect && embedded.width > 0 && embedded.height > 0) {
    const scale = Math.min(layout.slotW / embedded.width, layout.slotH / embedded.height);
    drawW = embedded.width * scale;
    drawH = embedded.height * scale;
  }

  const totalGridW = layout.cols * layout.slotW + (layout.cols - 1) * layout.gapPt;
  const startX = (layout.pageWidthPt - totalGridW) / 2;
  const topOriginY = layout.pageHeightPt - layout.marginPt;

  let remaining = targetCopies;
  while (remaining > 0) {
    const page = pdfDoc.addPage([layout.pageWidthPt, layout.pageHeightPt]);
    const onThisPage = Math.min(remaining, layout.perSheetCapacity);

    for (let index = 0; index < onThisPage; index += 1) {
      const row = Math.floor(index / layout.cols);
      const col = index % layout.cols;

      const cellX = startX + col * (layout.slotW + layout.gapPt);
      const cellBottomY = topOriginY - (row + 1) * layout.slotH - row * layout.gapPt;

      const imgX = cellX + (layout.slotW - drawW) / 2;
      const imgY = cellBottomY + (layout.slotH - drawH) / 2;

      page.drawImage(embedded, {
        x: imgX,
        y: imgY,
        width: drawW,
        height: drawH,
      });

      if (cutGuides) {
        const markLen = 6;
        const guideColor = rgb(0.45, 0.5, 0.58);
        const left = imgX;
        const right = imgX + drawW;
        const bottom = imgY;
        const top = imgY + drawH;

        // Top-left corner
        page.drawLine({ start: { x: left - markLen, y: top }, end: { x: left, y: top }, thickness: 0.5, color: guideColor });
        page.drawLine({ start: { x: left, y: top }, end: { x: left, y: top + markLen }, thickness: 0.5, color: guideColor });
        // Top-right corner
        page.drawLine({ start: { x: right, y: top }, end: { x: right + markLen, y: top }, thickness: 0.5, color: guideColor });
        page.drawLine({ start: { x: right, y: top }, end: { x: right, y: top + markLen }, thickness: 0.5, color: guideColor });
        // Bottom-left corner
        page.drawLine({ start: { x: left - markLen, y: bottom }, end: { x: left, y: bottom }, thickness: 0.5, color: guideColor });
        page.drawLine({ start: { x: left, y: bottom - markLen }, end: { x: left, y: bottom }, thickness: 0.5, color: guideColor });
        // Bottom-right corner
        page.drawLine({ start: { x: right, y: bottom }, end: { x: right + markLen, y: bottom }, thickness: 0.5, color: guideColor });
        page.drawLine({ start: { x: right, y: bottom - markLen }, end: { x: right, y: bottom }, thickness: 0.5, color: guideColor });
      }
    }

    remaining -= onThisPage;
  }

  const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
  const verifyDoc = await PDFDocument.load(pdfBytes);
  const verifiedPageCount = verifyDoc.getPageCount();
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });

  return {
    blob,
    sizeBytes: blob.size,
    actualKB: Number((blob.size / 1024).toFixed(2)),
    pageCount: verifiedPageCount,
    copiesPlaced: targetCopies,
    cols: layout.cols,
    rows: layout.rows,
    perSheetCapacity: layout.perSheetCapacity,
    dpi: safeDpi,
    paperSize,
    verified: blob.size > 0 && verifiedPageCount >= 1 && detectFormatFromBytes(pdfBytes) === 'pdf',
  };
}

function toWinAnsiSafe(text) {
  return String(text || '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00D7/g, 'x')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function wrapTextLines(text, maxChars = 84) {
  const words = toWinAnsiSafe(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

/**
 * Generate a downloadable A4 Exam Document Checklist PDF using lazy-loaded pdf-lib.
 * Marks unverified requirements explicitly and reflects live checklist completion state.
 *
 * @param {Record<string, any>} preset
 * @param {Array<{ id: string, title: string, detail: string, checked: boolean, unverified?: boolean }>} checklistItems
 * @returns {Promise<{ blob: Blob, sizeBytes: number, actualKB: number, pageCount: number, verified: boolean }>}
 */
export async function buildChecklistPdf(preset, checklistItems) {
  if (!preset || !Array.isArray(checklistItems)) {
    throw new Error('Preset and checklist items are required to generate the checklist PDF.');
  }

  const { PDFDocument, StandardFonts, rgb } = await loadPdfLib();
  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const marginX = 44;
  const topY = A4_PAGE_HEIGHT_PT - 48;
  const bottomY = 48;

  let page = pdfDoc.addPage([A4_PAGE_WIDTH_PT, A4_PAGE_HEIGHT_PT]);
  let cursorY = topY;

  function ensureSpace(neededHeight) {
    if (cursorY - neededHeight < bottomY) {
      page = pdfDoc.addPage([A4_PAGE_WIDTH_PT, A4_PAGE_HEIGHT_PT]);
      cursorY = topY;
    }
  }

  function drawWrapped(text, { font = fontRegular, size = 10, color = rgb(0.15, 0.2, 0.28), indent = 0, maxChars = 86, lineHeight = 14 } = {}) {
    const lines = wrapTextLines(text, maxChars);
    for (const line of lines) {
      ensureSpace(lineHeight);
      page.drawText(line, {
        x: marginX + indent,
        y: cursorY,
        size,
        font,
        color,
      });
      cursorY -= lineHeight;
    }
  }

  // Header
  drawWrapped(`Formzilo Document Checklist: ${preset.fullName || preset.name}`, {
    font: fontBold,
    size: 15,
    color: rgb(0.12, 0.16, 0.26),
    maxChars: 64,
    lineHeight: 20,
  });

  const ruleSummary = getExamRuleSummary(preset.slug, verifiedRulesData);
  const isVerified = ruleSummary.overallStatus === 'verified';
  const statusLabel = isVerified
    ? 'STATUS: OFFICIAL RULE EVIDENCE VERIFIED'
    : 'STATUS: UNVERIFIED - CONFIRM WITH OFFICIAL NOTIFICATION';

  drawWrapped(statusLabel, {
    font: fontBold,
    size: 10,
    color: isVerified ? rgb(0.02, 0.45, 0.28) : rgb(0.7, 0.35, 0.04),
    lineHeight: 16,
  });

  const metaLine = isVerified && ruleSummary.rulesLastVerified
    ? `Category: ${preset.category} | Official Rules Verified: ${ruleSummary.rulesLastVerified}`
    : `Category: ${preset.category} | Official Rules Verified: No (confirm active notification)`;

  drawWrapped(metaLine, {
    size: 9.5,
    color: rgb(0.35, 0.4, 0.48),
    lineHeight: 14,
  });

  drawWrapped(`Official Source URL: ${preset.officialSourceUrl}`, {
    size: 9.5,
    color: rgb(0.25, 0.32, 0.72),
    lineHeight: 16,
  });

  drawWrapped(
    isVerified && preset.verificationNote
      ? `Note: ${preset.verificationNote}`
      : 'Note: Enter exact dimensions, file-size limits, DPI, format, and live-capture instructions from your active official notification. Checking a portal link does not verify current rules.',
    {
      size: 9,
      color: rgb(0.35, 0.4, 0.48),
      lineHeight: 13,
    }
  );

  cursorY -= 8;
  ensureSpace(24);
  drawWrapped('Document & Format Requirements', {
    font: fontBold,
    size: 12,
    color: rgb(0.12, 0.16, 0.26),
    lineHeight: 18,
  });

  for (const slot of preset.slots || []) {
    const safety = getSlotSafeMode(preset.slug, slot, verifiedRulesData);
    const slotVerified = safety.allowAutoPrefill;
    const reqLine = slotVerified
      ? `- ${slot.label} (${slot.documentType}): ${slot.widthPx}x${slot.heightPx} px, ${slot.minKB}-${slot.maxKB} KB, ${slot.dpi} DPI, ${slot.outputFormat}${slot.requiresNameDate ? ', Name & Date Strip recommended' : ''}`
      : `- ${slot.label} (${slot.documentType}): ${formatSafeSlotSummary(preset.slug, slot, verifiedRulesData)} [UNVERIFIED]`;
    drawWrapped(reqLine, { font: fontBold, size: 9.5, indent: 6, maxChars: 84, lineHeight: 13 });
    if (slotVerified && slot.notes) {
      drawWrapped(slot.notes, { size: 9, color: rgb(0.35, 0.4, 0.48), indent: 16, maxChars: 80, lineHeight: 12 });
    }
    cursorY -= 3;
  }

  cursorY -= 8;
  const completedCount = checklistItems.filter((item) => item.checked).length;
  drawWrapped(`Preparation Checklist (${completedCount}/${checklistItems.length} Completed)`, {
    font: fontBold,
    size: 12,
    color: rgb(0.12, 0.16, 0.26),
    lineHeight: 18,
  });

  for (const item of checklistItems) {
    const box = item.checked ? '[x]' : '[ ]';
    const itemUnverified = item.unverified !== false || !isVerified;
    const unverifiedTag = itemUnverified ? ' [UNVERIFIED - Check Official Notice]' : '';
    drawWrapped(`${box} ${item.title}${unverifiedTag}`, {
      font: fontBold,
      size: 10,
      color: item.checked ? rgb(0.02, 0.45, 0.28) : rgb(0.15, 0.2, 0.28),
      indent: 4,
      maxChars: 82,
      lineHeight: 14,
    });
    if (item.detail) {
      drawWrapped(item.detail, {
        size: 9,
        color: rgb(0.35, 0.4, 0.48),
        indent: 22,
        maxChars: 78,
        lineHeight: 12,
      });
    }
    cursorY -= 4;
  }

  const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
  const verifyDoc = await PDFDocument.load(pdfBytes);
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });

  return {
    blob,
    sizeBytes: blob.size,
    actualKB: Number((blob.size / 1024).toFixed(2)),
    pageCount: verifyDoc.getPageCount(),
    verified: blob.size > 0 && verifyDoc.getPageCount() >= 1 && detectFormatFromBytes(pdfBytes) === 'pdf',
  };
}

/**
 * Inspect detailed per-page dimensions and encryption status of a local PDF File.
 * Encrypted documents must be opened through the authorized password workflow.
 */
export async function inspectPdfDetail(file) {
  const check = validatePdfFile(file);
  if (!check.valid) {
    throw new Error(check.error || 'Invalid PDF file.');
  }
  const bytes = await readBinaryBytes(file);
  if (detectFormatFromBytes(bytes) !== 'pdf') {
    throw new Error(`"${file.name}" does not have a valid %PDF file header.`);
  }
  const { PDFDocument } = await loadPdfLib();
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
  const pages = doc.getPages().map((p, index) => {
    const { width, height } = p.getSize();
    return {
      index,
      pageNumber: index + 1,
      width: Math.round(width),
      height: Math.round(height),
      rotation: p.getRotation().angle,
    };
  });
  return {
    pageCount: pages.length,
    sizeBytes: file.size,
    actualKB: Number((file.size / 1024).toFixed(2)),
    pages,
  };
}

/**
 * Parse human range specs like "1-3, 5, 7-8" into 0-based unique sorted indices.
 */
export function parsePageRangeSpec(spec, totalPages) {
  if (!spec || typeof spec !== 'string') {
    throw new Error('Enter page numbers or ranges such as "1-2, 4".');
  }
  const tokens = spec
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (tokens.length === 0) {
    throw new Error('Enter at least one valid page number.');
  }
  const indices = new Set();
  for (const token of tokens) {
    if (/^\d+$/.test(token)) {
      const n = Number(token);
      if (n < 1 || n > totalPages) {
        throw new RangeError(`Page ${n} is out of bounds (1–${totalPages}).`);
      }
      indices.add(n - 1);
    } else if (/^\d+\s*-\s*\d+$/.test(token)) {
      const [start, end] = token.split('-').map((x) => Number(x.trim()));
      if (start < 1 || end > totalPages || start > end) {
        throw new RangeError(`Invalid range "${token}" for a ${totalPages}-page PDF.`);
      }
      for (let p = start; p <= end; p += 1) {
        indices.add(p - 1);
      }
    } else {
      throw new Error(`Unrecognized range token "${token}". Use format like "1-2, 4".`);
    }
  }
  return Array.from(indices).sort((a, b) => a - b);
}

/**
 * Extract / Split selected page indices or range spec from a PDF into a clean PDF Blob.
 */
export async function extractPdfPages(file, rangeSpecOrIndices) {
  const check = validatePdfFile(file);
  if (!check.valid) throw new Error(check.error || 'Invalid PDF file.');
  const bytes = await readBinaryBytes(file);
  if (detectFormatFromBytes(bytes) !== 'pdf') {
    throw new Error(`"${file.name}" is not a valid PDF file.`);
  }
  const { PDFDocument } = await loadPdfLib();
  const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: false });
  const totalPages = srcDoc.getPageCount();
  const indices = Array.isArray(rangeSpecOrIndices)
    ? rangeSpecOrIndices
    : parsePageRangeSpec(rangeSpecOrIndices, totalPages);

  if (indices.length === 0) {
    throw new Error('Select at least one page to extract.');
  }

  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(srcDoc, indices);
  copied.forEach((p) => outDoc.addPage(p));

  const outBytes = await outDoc.save({ useObjectStreams: true });
  await assertPdfCopy(outBytes,outDoc.getPageCount());
  const blob = new Blob([outBytes], { type: 'application/pdf' });
  return {
    blob,
    sizeBytes: blob.size,
    actualKB: Number((blob.size / 1024).toFixed(2)),
    pageCount: outDoc.getPageCount(),
    verified: blob.size > 0 && detectFormatFromBytes(outBytes) === 'pdf',
  };
}

/**
 * Rotate or delete individual pages of a PDF.
 * @param {File} file
 * @param {Array<{ index: number, rotateDeg?: number, deleted?: boolean }>} pageOps
 */
export async function transformPdfPages(file, pageOps) {
  const check = validatePdfFile(file);
  if (!check.valid) throw new Error(check.error || 'Invalid PDF file.');
  const bytes = await readBinaryBytes(file);
  if (detectFormatFromBytes(bytes) !== 'pdf') {
    throw new Error(`"${file.name}" is not a valid PDF file.`);
  }

  const { PDFDocument, degrees } = await loadPdfLib();
  const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: false });
  const totalPages = srcDoc.getPageCount();

  const keptOps = (pageOps || [])
    .filter((op) => !op.deleted && op.index >= 0 && op.index < totalPages);

  if (keptOps.length === 0) {
    throw new Error('At least one page must remain in the PDF.');
  }

  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(
    srcDoc,
    keptOps.map((op) => op.index)
  );
  copied.forEach((page, i) => {
    const extraDeg = keptOps[i].rotateDeg || 0;
    if (extraDeg !== 0) {
      const currentAngle = page.getRotation().angle || 0;
      page.setRotation(degrees((currentAngle + extraDeg + 360) % 360));
    }
    outDoc.addPage(page);
  });

  const outBytes = await outDoc.save({ useObjectStreams: true });
  await assertPdfCopy(outBytes,outDoc.getPageCount());
  const blob = new Blob([outBytes], { type: 'application/pdf' });
  return {
    blob,
    sizeBytes: blob.size,
    actualKB: Number((blob.size / 1024).toFixed(2)),
    pageCount: outDoc.getPageCount(),
    verified: blob.size > 0 && detectFormatFromBytes(outBytes) === 'pdf',
  };
}


/**
 * Re-open a generated PDF Blob or Uint8Array with pdf-lib to confirm structural integrity,
 * exact page count, and first-page dimensions.
 */
export async function verifyPdfOutputIntegrity(blobOrBytes, { expectedPageCount } = {}) {
  try {
    const bytes =
      blobOrBytes instanceof Uint8Array
        ? blobOrBytes
        : blobOrBytes instanceof Blob
          ? new Uint8Array(await blobOrBytes.arrayBuffer())
          : new Uint8Array(blobOrBytes || []);

    if (bytes.byteLength === 0 || detectFormatFromBytes(bytes) !== 'pdf') {
      return { valid: false, error: 'Generated output is not a valid PDF header.' };
    }

    const { PDFDocument } = await loadPdfLib();
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
    const pageCount = doc.getPageCount();
    if (pageCount <= 0) {
      return { valid: false, error: 'Generated PDF contains 0 pages.' };
    }
    if (typeof expectedPageCount === 'number' && expectedPageCount > 0 && pageCount !== expectedPageCount) {
      return {
        valid: false,
        pageCount,
        error: `Page count mismatch: expected ${expectedPageCount}, got ${pageCount}.`,
      };
    }

    const first = doc.getPage(0).getSize();
    return {
      valid: true,
      pageCount,
      sizeBytes: bytes.byteLength,
      firstPageDimensions: {
        widthPt: Math.round(first.width),
        heightPt: Math.round(first.height),
      },
    };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'PDF integrity check failed.',
    };
  }
}

export async function assertPdfCopy(bytes,expectedPageCount) {
  const check=await verifyPdfOutputIntegrity(bytes,{expectedPageCount});
  if(!check.valid) throw new Error(check.error || 'Cannot reopen the exported PDF.');
  return check;
}
