import { byteRange, qualityCopies } from './imageReview.js';
import { patchPngDpi } from './pngDpi.js';
/**
 * Reusable browser-only image processing engine.
 * Handles decoding (JPEG, PNG, WebP, HEIC/HEIF), rotation, cropping,
 * optional Name & Date stamping, and adaptive binary-search JPEG KB compression.
 * Strictly separated from React UI components.
 */

import {
  isValidDdMmYyyy,
  formatDateToDdMmYyyy,
  readBinaryBytes,
  validateImageFileWithContent,
} from './validation.js';
import { patchJpegDpi } from './jpegDpi.js';

/**
 * Check whether the current browser environment supports 2D Canvas rendering.
 * @returns {boolean}
 */
export function isCanvasSupported() {
  if (typeof document === 'undefined') {
    return false;
  }
  const canvas = document.createElement('canvas');
  return Boolean(canvas && typeof canvas.getContext === 'function' && canvas.getContext('2d'));
}

/**
 * Check whether Web Workers are available for off-main-thread processing.
 * @returns {boolean}
 */
export function isWebWorkerSupported() {
  return typeof Worker !== 'undefined';
}

/**
 * Read natural dimensions and byte size of an image File locally in the browser.
 * @param {File} file
 * @returns {Promise<{ width: number, height: number, sizeBytes: number, mimeType: string }>}
 */
export async function readImageMetadata(file) {
  if (!file) {
    throw new TypeError('A valid image File is required.');
  }

  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file);
    try {
      return {
        width: bitmap.width,
        height: bitmap.height,
        sizeBytes: file.size,
        mimeType: file.type || 'application/octet-stream',
      };
    } finally {
      bitmap.close();
    }
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const dimensions = await loadImageDimensions(objectUrl);
    return {
      ...dimensions,
      sizeBytes: file.size,
      mimeType: file.type || 'application/octet-stream',
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unable to decode image data in this browser.'));
    img.src = src;
  });
}

async function loadImageDimensions(src) {
  const img = await loadImageElement(src);
  return {
    width: img.naturalWidth || img.width,
    height: img.naturalHeight || img.height,
  };
}

/**
 * Validate and decode a local image File (JPEG, PNG, WebP, HEIC/HEIF).
 * HEIC/HEIF decoding lazily loads `heic2any` only when needed.
 * @param {File} file
 * @returns {Promise<{ previewUrl: string, width: number, height: number, detectedFormat: string, revoke: () => void }>}
 */
export async function decodeImageToSource(file) {
  const validation = await validateImageFileWithContent(file, { allowHeic: true });
  if (!validation.valid) {
    throw new Error(validation.error || 'Invalid image file.');
  }

  let workingBlob = file;

  if (validation.detectedFormat === 'heic') {
    try {
      const heicModule = await import('heic2any');
      const heic2any = heicModule.default || heicModule;
      const converted = await heic2any({
        blob: file,
        toType: 'image/jpeg',
        quality: 0.95,
      });
      workingBlob = Array.isArray(converted) ? converted[0] : converted;
      if (!(workingBlob instanceof Blob)) {
        throw new Error('HEIC decoder did not produce a valid image.');
      }
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Unknown decoding failure.';
      throw new Error(
        `Unable to decode HEIC/HEIF image locally in this browser (${detail}). Try exporting as JPG or PNG first.`
      );
    }
  }

  const previewUrl = URL.createObjectURL(workingBlob);
  try {
    const { width, height } = await loadImageDimensions(previewUrl);
    if (!width || !height) {
      throw new Error('Decoded image has invalid zero dimensions.');
    }
    return {
      previewUrl,
      width,
      height,
      detectedFormat: validation.detectedFormat,
      revoke: () => URL.revokeObjectURL(previewUrl),
    };
  } catch (error) {
    URL.revokeObjectURL(previewUrl);
    throw error instanceof Error ? error : new Error('Failed to decode image.');
  }
}

/**
 * Calculate the reserved bottom white strip height for Name & Date stamping.
 * Accounts for font size and line count while keeping the photo area dominant.
 * @param {number} outputHeight
 * @param {{ enabled?: boolean, candidateName?: string, dateText?: string, fontSizePx?: number }} [stamp]
 * @returns {number}
 */
export function calculateStampStripHeight(outputHeight, stamp = {}) {
  if (!stamp?.enabled) {
    return 0;
  }

  const name = typeof stamp.candidateName === 'string' ? stamp.candidateName.trim() : '';
  const date = typeof stamp.dateText === 'string' ? stamp.dateText.trim() : '';
  if (!name && !date) {
    return 0;
  }

  const lineCount = name && date ? 2 : 1;
  const baseFont =
    typeof stamp.fontSizePx === 'number' && stamp.fontSizePx > 0
      ? stamp.fontSizePx
      : Math.max(10, Math.round(outputHeight * 0.055));

  const lineGap = Math.max(2, Math.round(baseFont * 0.25));
  const verticalPadding = Math.max(6, Math.round(baseFont * 0.65));
  const desired = lineCount * baseFont + (lineCount - 1) * lineGap + verticalPadding;

  const minStrip = Math.round(outputHeight * 0.14);
  const maxStrip = Math.round(outputHeight * 0.34);
  return Math.max(minStrip, Math.min(maxStrip, desired));
}

/**
 * Compute the effective aspect ratio for the photo area above any reserved Name & Date strip.
 * Ensures the cropped image maps cleanly to the photo area without distortion.
 * @param {number} targetWidthPx
 * @param {number} targetHeightPx
 * @param {{ enabled?: boolean, candidateName?: string, dateText?: string, fontSizePx?: number }} [stamp]
 * @returns {number}
 */
export function getEffectivePhotoAspect(targetWidthPx, targetHeightPx, stamp = {}) {
  const stripHeight = calculateStampStripHeight(targetHeightPx, stamp);
  const photoHeight = Math.max(1, targetHeightPx - stripHeight);
  return targetWidthPx / photoHeight;
}

/**
 * Draw the white bottom strip, thin top border, and crisp black uppercase name + DD-MM-YYYY date.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} outputWidth
 * @param {number} outputHeight
 * @param {{ enabled?: boolean, candidateName?: string, dateText?: string, fontSizePx?: number }} stamp
 */
export function applyNameAndDateStamp(ctx, outputWidth, outputHeight, stamp) {
  const stripHeight = calculateStampStripHeight(outputHeight, stamp);
  if (stripHeight <= 0) {
    return;
  }

  const name = typeof stamp.candidateName === 'string' ? stamp.candidateName.trim().toUpperCase() : '';
  const rawDate = typeof stamp.dateText === 'string' ? stamp.dateText.trim() : '';
  const date = formatDateToDdMmYyyy(rawDate);
  if (date && !isValidDdMmYyyy(date)) throw new Error('Enter a valid date in DD-MM-YYYY format.');
  const lines = [name, date].filter(Boolean);
  if (lines.length === 0) {
    return;
  }

  const stripTop = outputHeight - stripHeight;

  // Pure white strip background
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, stripTop, outputWidth, stripHeight);

  // Thin crisp top border
  const borderThickness = Math.max(1, Math.round(outputHeight / 240));
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, stripTop, outputWidth, borderThickness);

  // Crisp black sans-serif text centered inside strip
  ctx.fillStyle = '#000000';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const requestedFont =
    typeof stamp.fontSizePx === 'number' && stamp.fontSizePx > 0
      ? stamp.fontSizePx
      : Math.max(10, Math.round(outputHeight * 0.055));

  const maxLineHeight = Math.floor((stripHeight - borderThickness - 4) / (lines.length * 1.2));
  let fontSize = Math.max(8, Math.min(requestedFont, maxLineHeight || requestedFont));

  const maxTextWidth = Math.max(20, outputWidth - 12);
  lines.forEach((line) => {
    ctx.font = `700 ${fontSize}px Arial, Helvetica, sans-serif`;
    const measured = ctx.measureText(line).width;
    if (measured > maxTextWidth && measured > 0) {
      const scaled = Math.floor(fontSize * (maxTextWidth / measured));
      fontSize = Math.max(7, Math.min(fontSize, scaled));
    }
  });

  ctx.font = `700 ${fontSize}px Arial, Helvetica, sans-serif`;
  if (maxLineHeight < 7 || outputWidth < 24 || lines.some(line => ctx.measureText(line).width > maxTextWidth)) {
    ctx.restore();
    throw new Error('The full name and date cannot fit legibly. Increase the output dimensions or adjust the strip. No text was truncated.');
  }
  const usableTop = stripTop + borderThickness;
  const usableHeight = stripHeight - borderThickness;

  if (lines.length === 1) {
    ctx.fillText(lines[0], outputWidth / 2, usableTop + usableHeight / 2, maxTextWidth);
  } else {
    const firstY = usableTop + usableHeight * 0.34;
    const secondY = usableTop + usableHeight * 0.72;
    ctx.fillText(lines[0], outputWidth / 2, firstY, maxTextWidth);
    ctx.fillText(lines[1], outputWidth / 2, secondY, maxTextWidth);
  }

  ctx.restore();
}

function getRotatedBoundingBox(width, height, rotationDeg) {
  const rad = (rotationDeg * Math.PI) / 180;
  return {
    width: Math.abs(Math.cos(rad) * width) + Math.abs(Math.sin(rad) * height),
    height: Math.abs(Math.sin(rad) * width) + Math.abs(Math.cos(rad) * height),
  };
}

/**
 * Render cropped, rotated, resized image onto a Canvas with optional Name & Date strip.
 * @param {{
 *   imageSrc: string,
 *   cropAreaPixels?: { x: number, y: number, width: number, height: number } | null,
 *   rotationDeg?: number,
 *   targetWidthPx: number,
 *   targetHeightPx: number,
 *   stamp?: { enabled?: boolean, candidateName?: string, dateText?: string, fontSizePx?: number },
 *   backgroundColor?: string,
 * }} options
 * @returns {Promise<HTMLCanvasElement>}
 */
export async function renderProcessedCanvas({
  imageSrc,
  cropAreaPixels = null,
  rotationDeg = 0,
  targetWidthPx,
  targetHeightPx,
  stamp = { enabled: false },
  backgroundColor = '#FFFFFF',
  brightnessPct = 100,
  contrastPct = 100,
}) {
  if (!imageSrc) {
    throw new Error('No source image URL provided for rendering.');
  }
  if (!Number.isInteger(targetWidthPx) || targetWidthPx <= 0 || !Number.isInteger(targetHeightPx) || targetHeightPx <= 0) {
    throw new Error('Output pixel dimensions must be positive integers.');
  }

  const image = await loadImageElement(imageSrc);
  const srcWidth = image.naturalWidth || image.width;
  const srcHeight = image.naturalHeight || image.height;
  const normalizedRotation = ((rotationDeg % 360) + 360) % 360;

  // 1. Rotate source image onto an intermediate canvas
  const rotBox = getRotatedBoundingBox(srcWidth, srcHeight, normalizedRotation);
  const rotatedCanvas = document.createElement('canvas');
  rotatedCanvas.width = Math.max(1, Math.round(rotBox.width));
  rotatedCanvas.height = Math.max(1, Math.round(rotBox.height));
  const rotCtx = rotatedCanvas.getContext('2d');
  if (!rotCtx) {
    throw new Error('Unable to acquire 2D canvas context.');
  }

  rotCtx.fillStyle = backgroundColor;
  rotCtx.fillRect(0, 0, rotatedCanvas.width, rotatedCanvas.height);
  rotCtx.translate(rotatedCanvas.width / 2, rotatedCanvas.height / 2);
  rotCtx.rotate((normalizedRotation * Math.PI) / 180);
  rotCtx.drawImage(image, -srcWidth / 2, -srcHeight / 2);

  // 2. Determine crop rectangle
  const crop = cropAreaPixels && cropAreaPixels.width > 0 && cropAreaPixels.height > 0
    ? {
        x: Math.max(0, Math.round(cropAreaPixels.x)),
        y: Math.max(0, Math.round(cropAreaPixels.y)),
        width: Math.max(1, Math.round(cropAreaPixels.width)),
        height: Math.max(1, Math.round(cropAreaPixels.height)),
      }
    : {
        x: 0,
        y: 0,
        width: rotatedCanvas.width,
        height: rotatedCanvas.height,
      };

  // 3. Draw onto exact target dimensions, reserving strip height for Name & Date if enabled
  const stripHeight = calculateStampStripHeight(targetHeightPx, stamp);
  const photoAreaHeight = Math.max(1, targetHeightPx - stripHeight);

  const outputCanvas = document.createElement('canvas');
  outputCanvas.width = targetWidthPx;
  outputCanvas.height = targetHeightPx;
  const outCtx = outputCanvas.getContext('2d');
  if (!outCtx) {
    throw new Error('Unable to acquire output 2D canvas context.');
  }

  outCtx.fillStyle = backgroundColor;
  outCtx.fillRect(0, 0, targetWidthPx, targetHeightPx);
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';
  if (brightnessPct !== 100 || contrastPct !== 100) {
    outCtx.filter = `brightness(${brightnessPct}%) contrast(${contrastPct}%)`;
  }

  outCtx.drawImage(
    rotatedCanvas,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    targetWidthPx,
    photoAreaHeight
  );
  outCtx.filter = 'none';

  // Release intermediate rotated canvas buffer immediately to bound mobile RAM
  rotatedCanvas.width = 0;
  rotatedCanvas.height = 0;

  if (stripHeight > 0) {
    applyNameAndDateStamp(outCtx, targetWidthPx, targetHeightPx, stamp);
  }

  return outputCanvas;
}

/**
 * Convert an HTMLCanvasElement to a Blob via Canvas.toBlob.
 * @param {HTMLCanvasElement} canvas
 * @param {string} [mimeType]
 * @param {number} [quality]
 * @returns {Promise<Blob>}
 */
export function canvasToBlob(canvas, mimeType = 'image/jpeg', quality = 0.92) {
  return new Promise((resolve, reject) => {
    if (!canvas || typeof canvas.toBlob !== 'function') {
      reject(new Error('Canvas.toBlob is unavailable in this environment.'));
      return;
    }
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Browser failed to encode JPEG image blob.'));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

/**
 * Compress a Canvas to standard JPEG within [minKB, maxKB] using adaptive binary search.
 * Always verifies actual Blob.size in bytes and reports impossible ranges honestly.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {{
 *   minKB?: number,
 *   maxKB: number,
 *   maxIterations?: number,
 *   minQuality?: number,
 *   maxQuality?: number,
 *   encoder?: (canvas: HTMLCanvasElement, mimeType: string, quality: number) => Promise<Blob>,
 * }} options
 * @returns {Promise<{
 *   blob: Blob,
 *   sizeBytes: number,
 *   actualKB: number,
 *   minKB: number,
 *   maxKB: number,
 *   inRange: boolean,
 *   status: 'in_range' | 'below_min' | 'above_max' | 'invalid_range',
 *   qualityUsed: number,
 *   iterations: number,
 *   message: string,
 * }>}
 */
export async function compressCanvasToTargetKb(canvas, options) {
  const minKB = options?.minKB ?? 0;
  const maxKB = options?.maxKB;
  const maxIterations = options?.maxIterations ?? 14;
  const minQuality = options?.minQuality ?? 0.05;
  const maxQuality = options?.maxQuality ?? 0.98;
  const encode = options?.encoder ?? ((c, mime, q) => canvasToBlob(c, mime, q));

  if (typeof minKB !== 'number' || typeof maxKB !== 'number' || minKB < 0 || maxKB <= 0 || minKB > maxKB) {
    throw new RangeError(`Invalid target KB range (${minKB} KB – ${maxKB} KB).`);
  }

  const [minBytes,maxBytes] = byteRange(minKB,maxKB);

  let iterations = 0;

  // Probe highest quality first
  iterations += 1;
  const maxQBlob = await encode(canvas, 'image/jpeg', maxQuality);
  if (maxQBlob.size < minBytes) {
    const actualKB = Number((maxQBlob.size / 1024).toFixed(2));
    return {
      blob: maxQBlob,
      sizeBytes: maxQBlob.size,
      actualKB,
      minKB,
      maxKB,
      inRange: false,
      status: 'below_min',
      qualityUsed: maxQuality,
      iterations,
      message: `Even at maximum JPEG quality, output is ${actualKB} KB (below the ${minKB} KB minimum). Increase dimensions or photo detail.`,
    };
  }

  if (maxQBlob.size >= minBytes && maxQBlob.size <= maxBytes) {
    const actualKB = Number((maxQBlob.size / 1024).toFixed(2));
    return {
      blob: maxQBlob,
      sizeBytes: maxQBlob.size,
      actualKB,
      minKB,
      maxKB,
      inRange: true,
      status: 'in_range',
      qualityUsed: maxQuality,
      iterations,
      message: `Verified at ${actualKB} KB (within ${minKB}–${maxKB} KB).`,
    };
  }

  // Probe lowest quality to detect impossible upper bound early
  iterations += 1;
  const minQBlob = await encode(canvas, 'image/jpeg', minQuality);
  if (minQBlob.size > maxBytes) {
    const actualKB = Number((minQBlob.size / 1024).toFixed(2));
    return {
      blob: minQBlob,
      sizeBytes: minQBlob.size,
      actualKB,
      minKB,
      maxKB,
      inRange: false,
      status: 'above_max',
      qualityUsed: minQuality,
      iterations,
      message: `Even at lowest JPEG quality, output is ${actualKB} KB (exceeds the ${maxKB} KB limit). Reduce pixel dimensions.`,
    };
  }

  if (minQBlob.size >= minBytes && minQBlob.size <= maxBytes) {
    // Continue searching upward for higher visual quality inside [minBytes, maxBytes]
  }

  let low = minQuality;
  let high = maxQuality;
  let bestInRange =
    minQBlob.size >= minBytes && minQBlob.size <= maxBytes
      ? { blob: minQBlob, quality: minQuality }
      : null;
  let closestCandidate = {
    blob: minQBlob,
    quality: minQuality,
    distance: Math.abs(minQBlob.size - (minBytes + maxBytes) / 2),
  };

  for (let i = 0; i < maxIterations; i += 1) {
    if (high - low < 0.005) {
      break;
    }
    const mid = Number(((low + high) / 2).toFixed(4));
    iterations += 1;
    const candidate = await encode(canvas, 'image/jpeg', mid);
    const size = candidate.size;

    const midTarget = (minBytes + maxBytes) / 2;
    const distance = Math.abs(size - midTarget);
    if (distance < closestCandidate.distance) {
      closestCandidate = { blob: candidate, quality: mid, distance };
    }

    if (size >= minBytes && size <= maxBytes) {
      if (!bestInRange || mid > bestInRange.quality) {
        bestInRange = { blob: candidate, quality: mid };
      }
      // Try slightly higher quality while staying below maxBytes
      low = mid;
    } else if (size > maxBytes) {
      high = mid;
    } else {
      low = mid;
    }
  }

  const chosen = bestInRange || closestCandidate;
  const finalBlob = chosen.blob;
  const inRange = finalBlob.size >= minBytes && finalBlob.size <= maxBytes;
  const actualKB = Number((finalBlob.size / 1024).toFixed(2));

  let status = 'in_range';
  let message = `Verified at ${actualKB} KB (within ${minKB}–${maxKB} KB).`;

  if (!inRange) {
    status = finalBlob.size < minBytes ? 'below_min' : 'above_max';
    message = `Output is ${actualKB} KB, outside the ${minKB}–${maxKB} KB range.`;
  }

  return {
    blob: finalBlob,
    sizeBytes: finalBlob.size,
    actualKB,
    minKB,
    maxKB,
    inRange,
    status,
    qualityUsed: chosen.quality,
    iterations,
    message,
  };
}

/**
 * End-to-end reusable processing engine for ExamKitWorkspace and CustomCompressor.
 * Renders exact pixels + optional Name & Date stamp, then runs target-KB JPEG compression.
 */
export async function processImageToTargetJpg({
  imageSrc,
  cropAreaPixels = null,
  rotationDeg = 0,
  targetWidthPx,
  targetHeightPx,
  minKB = 0,
  maxKB,
  dpi = null,
  stamp = { enabled: false },
  brightnessPct = 100,
  contrastPct = 100,
  alternatives = false,
  manualQuality = null,
  encoder = null,
}) {
  const canvas = await renderProcessedCanvas({
    imageSrc,
    cropAreaPixels,
    rotationDeg,
    targetWidthPx,
    targetHeightPx,
    stamp,
    brightnessPct,
    contrastPct,
  });

  const baseEncode = encoder ?? ((c, mime, q) => canvasToBlob(c, mime, q));
  const validDpi = typeof dpi === 'number' && Number.isInteger(dpi) && dpi >= 72 && dpi <= 1200;

  const dpiAwareEncoder = validDpi
    ? async (c, mime, q) => {
        const rawBlob = await baseEncode(c, mime, q);
        const bytes = await readBinaryBytes(rawBlob);
        // Only patch if header is a valid JPEG (passes through synthetic test blobs safely)
        if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
          const patched = patchJpegDpi(bytes, dpi);
          return new Blob([patched], { type: 'image/jpeg' });
        }
        return rawBlob;
      }
    : baseEncode;

  const compression =
    typeof manualQuality === 'number' && manualQuality >= 0.1 && manualQuality <= 1
      ? await (async () => {
          const blob = await dpiAwareEncoder(canvas, 'image/jpeg', manualQuality);
          const actualKB = Number((blob.size / 1024).toFixed(2));
          const [minBytes,maxBytes] = byteRange(minKB,maxKB);
          const inRange = blob.size >= minBytes && blob.size <= maxBytes;
          return {
            blob,
            sizeBytes: blob.size,
            actualKB,
            minKB,
            maxKB,
            inRange,
            status: inRange ? 'in_range' : blob.size < minBytes ? 'below_min' : 'above_max',
            qualityUsed: manualQuality,
            iterations: 1,
            message: inRange
              ? `Manual ${Math.round(manualQuality * 100)}% quality verified at ${actualKB} KB.`
              : `Manual ${Math.round(manualQuality * 100)}% quality produced ${actualKB} KB (outside ${minKB}–${maxKB} KB).`,
          };
        })()
      : await compressCanvasToTargetKb(canvas, {
          minKB,
          maxKB,
          encoder: dpiAwareEncoder,
        });

  const copies = alternatives && compression.inRange && manualQuality == null
    ? await qualityCopies(canvas,dpiAwareEncoder,compression,minKB,maxKB) : [];
  return {
    alternatives: copies,
    ...compression,
    width: canvas.width,
    height: canvas.height,
    dpi: validDpi ? dpi : null,
    format: 'image/jpeg',
    canvas,
  };
}

/**
 * Render exact pixels + optional Name & Date stamp as lossless PNG
 * and measure actual output KB against optional [minKB, maxKB] bounds.
 */
export async function processImageToPng({
  imageSrc,
  cropAreaPixels = null,
  rotationDeg = 0,
  targetWidthPx,
  targetHeightPx,
  minKB = 0,
  maxKB = 10000,
  brightnessPct = 100, contrastPct = 100, dpi = null,
  stamp = { enabled: false },
}) {
  const canvas = await renderProcessedCanvas({
    imageSrc,
    cropAreaPixels,
    rotationDeg,
    targetWidthPx,
    targetHeightPx,
    stamp, brightnessPct, contrastPct,
  });

  let blob = await canvasToBlob(canvas, 'image/png', 1);
  const validDpi = Number.isInteger(dpi) && dpi >= 72 && dpi <= 1200;
  if (validDpi) blob = new Blob([patchPngDpi(await readBinaryBytes(blob),dpi)],{type:'image/png'});
  const actualKB = Number((blob.size / 1024).toFixed(2));
  const [minBytes,maxBytes] = byteRange(minKB,maxKB);
  const inRange = blob.size >= minBytes && blob.size <= maxBytes;

  let status = 'in_range';
  let message = `Verified PNG at ${actualKB} KB (within ${minKB}–${maxKB} KB).`;
  if (!inRange) {
    status = blob.size < minBytes ? 'below_min' : 'above_max';
    message = `Lossless PNG is ${actualKB} KB, outside the ${minKB}–${maxKB} KB range (PNG does not support JPEG quality compression).`;
  }

  return {
    blob,
    sizeBytes: blob.size,
    actualKB,
    minKB,
    maxKB,
    inRange,
    status,
    qualityUsed: 1,
    iterations: 1,
    message,
    width: canvas.width,
    height: canvas.height,
    dpi: validDpi ? dpi : null,
    format: 'image/png',
    canvas,
  };
}

function fitRectInsideBox(srcW, srcH, boxW, boxH) {
  const scale = Math.min(boxW / Math.max(1, srcW), boxH / Math.max(1, srcH));
  const width = Math.max(1, Math.round(srcW * scale));
  const height = Math.max(1, Math.round(srcH * scale));
  return { width, height };
}

/**
 * Combine a separate photograph and signature onto a single JPEG canvas.
 * Supports vertical/horizontal layouts, spacing, margins, custom background color,
 * and optional custom output dimensions while preserving aspect ratios.
 *
 * @param {{
 *   photoSrc: string,
 *   signatureSrc: string,
 *   layout?: 'vertical' | 'horizontal',
 *   spacingPx?: number,
 *   marginPx?: number,
 *   backgroundColor?: string,
 *   customWidthPx?: number | null,
 *   customHeightPx?: number | null,
 *   jpegQuality?: number,
 * }} options
 * @returns {Promise<{ blob: Blob, width: number, height: number, sizeBytes: number, actualKB: number }>}
 */
export async function joinPhotoAndSignature({
  photoSrc,
  signatureSrc,
  layout = 'vertical',
  spacingPx = 16,
  marginPx = 20,
  backgroundColor = '#FFFFFF',
  customWidthPx = null,
  customHeightPx = null,
  jpegQuality = 0.92,
}) {
  if (!photoSrc || !signatureSrc) {
    throw new Error('Both a photograph and a signature image are required.');
  }

  const [photoImg, sigImg] = await Promise.all([
    loadImageElement(photoSrc),
    loadImageElement(signatureSrc),
  ]);

  const pNatW = photoImg.naturalWidth || photoImg.width;
  const pNatH = photoImg.naturalHeight || photoImg.height;
  const sNatW = sigImg.naturalWidth || sigImg.width;
  const sNatH = sigImg.naturalHeight || sigImg.height;

  const spacing = Math.max(0, Math.round(spacingPx));
  const margin = Math.max(0, Math.round(marginPx));
  const hasCustomSize =
    Number.isInteger(customWidthPx) &&
    customWidthPx > 0 &&
    Number.isInteger(customHeightPx) &&
    customHeightPx > 0;

  let outW;
  let outH;
  let photoRect;
  let sigRect;

  if (hasCustomSize) {
    outW = customWidthPx;
    outH = customHeightPx;
    const innerW = Math.max(16, outW - margin * 2);
    const innerH = Math.max(16, outH - margin * 2);

    if (layout === 'horizontal') {
      const availW = Math.max(10, innerW - spacing);
      const photoBoxW = Math.round(availW * 0.54);
      const sigBoxW = Math.max(5, availW - photoBoxW);
      const pFitted = fitRectInsideBox(pNatW, pNatH, photoBoxW, innerH);
      const sFitted = fitRectInsideBox(sNatW, sNatH, sigBoxW, innerH);

      photoRect = {
        x: margin + Math.round((photoBoxW - pFitted.width) / 2),
        y: margin + Math.round((innerH - pFitted.height) / 2),
        width: pFitted.width,
        height: pFitted.height,
      };
      sigRect = {
        x: margin + photoBoxW + spacing + Math.round((sigBoxW - sFitted.width) / 2),
        y: margin + Math.round((innerH - sFitted.height) / 2),
        width: sFitted.width,
        height: sFitted.height,
      };
    } else {
      const availH = Math.max(10, innerH - spacing);
      const photoBoxH = Math.round(availH * 0.72);
      const sigBoxH = Math.max(5, availH - photoBoxH);
      const pFitted = fitRectInsideBox(pNatW, pNatH, innerW, photoBoxH);
      const sFitted = fitRectInsideBox(sNatW, sNatH, innerW, sigBoxH);

      photoRect = {
        x: margin + Math.round((innerW - pFitted.width) / 2),
        y: margin + Math.round((photoBoxH - pFitted.height) / 2),
        width: pFitted.width,
        height: pFitted.height,
      };
      sigRect = {
        x: margin + Math.round((innerW - sFitted.width) / 2),
        y: margin + photoBoxH + spacing + Math.round((sigBoxH - sFitted.height) / 2),
        width: sFitted.width,
        height: sFitted.height,
      };
    }
  } else if (layout === 'horizontal') {
    const pTargetH = Math.min(480, Math.max(200, pNatH));
    const pFitted = fitRectInsideBox(pNatW, pNatH, 600, pTargetH);
    const sFitted = fitRectInsideBox(sNatW, sNatH, pFitted.width, Math.round(pFitted.height * 0.65));

    const contentH = Math.max(pFitted.height, sFitted.height);
    outW = pFitted.width + spacing + sFitted.width + margin * 2;
    outH = contentH + margin * 2;

    photoRect = {
      x: margin,
      y: margin + Math.round((contentH - pFitted.height) / 2),
      width: pFitted.width,
      height: pFitted.height,
    };
    sigRect = {
      x: margin + pFitted.width + spacing,
      y: margin + Math.round((contentH - sFitted.height) / 2),
      width: sFitted.width,
      height: sFitted.height,
    };
  } else {
    // Default vertical: photo on top, signature below matching photo width
    const pFitted = fitRectInsideBox(pNatW, pNatH, 420, 560);
    const sFitted = fitRectInsideBox(sNatW, sNatH, pFitted.width, Math.round(pFitted.width * 0.45));
    const contentW = Math.max(pFitted.width, sFitted.width);

    outW = contentW + margin * 2;
    outH = pFitted.height + spacing + sFitted.height + margin * 2;

    photoRect = {
      x: margin + Math.round((contentW - pFitted.width) / 2),
      y: margin,
      width: pFitted.width,
      height: pFitted.height,
    };
    sigRect = {
      x: margin + Math.round((contentW - sFitted.width) / 2),
      y: margin + pFitted.height + spacing,
      width: sFitted.width,
      height: sFitted.height,
    };
  }

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to acquire 2D canvas context for joining images.');
  }

  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, outW, outH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.drawImage(photoImg, photoRect.x, photoRect.y, photoRect.width, photoRect.height);
  ctx.drawImage(sigImg, sigRect.x, sigRect.y, sigRect.width, sigRect.height);

  const blob = await canvasToBlob(canvas, 'image/jpeg', jpegQuality);
  canvas.width = 0;
  canvas.height = 0;

  return {
    blob,
    width: outW,
    height: outH,
    sizeBytes: blob.size,
    actualKB: Number((blob.size / 1024).toFixed(2)),
  };
}
