/**
 * Browser-only Signature Background Cleaner operating directly on Canvas ImageData.
 * Preserves thin dark ink strokes while whitening paper shadows/backgrounds.
 */

/**
 * Clean a signature ImageData buffer using grayscale conversion, contrast adjustment,
 * soft threshold filtering, pure white background enhancement, and dark ink preservation.
 *
 * Does not mutate `sourceImageData`. Returns a new `ImageData` (or plain `{ width, height, data }`
 * when global `ImageData` constructor is unavailable in headless environments).
 *
 * @param {ImageData} sourceImageData
 * @param {{
 *   strength?: number,     // 0..100 background cleaning aggressiveness (default 55)
 *   contrast?: number,     // 0.8..2.5 contrast multiplier (default 1.45)
 *   threshold?: number,    // 110..245 optional explicit cutoff; if omitted derived from strength
 *   inkPreservation?: number, // 0..100 protects thin mid-grey anti-aliased strokes (default 70)
 * }} [options]
 * @returns {ImageData}
 */
export function cleanSignatureImageData(sourceImageData, options = {}) {
  if (!sourceImageData || !sourceImageData.data) {
    throw new TypeError('Valid ImageData is required for signature cleaning.');
  }

  const { width, height, data: src } = sourceImageData;
  const out = new Uint8ClampedArray(src.length);

  const strength = Math.max(0, Math.min(100, options.strength ?? 55));
  const contrast = Math.max(0.5, Math.min(3.0, options.contrast ?? 1.45));
  const inkPreservation = Math.max(0, Math.min(100, options.inkPreservation ?? 70));
  const transparentBg = Boolean(options.transparent);

  // Estimate paper background luminance from the 85th percentile of grayscale pixels
  // so uneven mobile lighting doesn't eat thin strokes.
  const histogram = new Uint32Array(256);
  const pixelCount = width * height;
  for (let i = 0; i < src.length; i += 4) {
    const lum = Math.round(0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2]);
    histogram[lum] += 1;
  }

  let cumulative = 0;
  let paperLum = 210;
  const target85 = Math.floor(pixelCount * 0.85);
  for (let v = 0; v < 256; v += 1) {
    cumulative += histogram[v];
    if (cumulative >= target85) {
      paperLum = v;
      break;
    }
  }

  // Higher cleaning strength lowers the cutoff threshold relative to estimated paper luminance
  const autoThreshold = Math.round(
    Math.max(115, Math.min(242, paperLum - 12 - (strength - 50) * 0.65))
  );
  const cutoff =
    typeof options.threshold === 'number'
      ? Math.max(80, Math.min(250, options.threshold))
      : autoThreshold;

  // Softness window preserves thin anti-aliased stroke edges right below cutoff
  const softness = Math.max(8, Math.round(12 + (inkPreservation / 100) * 32));
  const inkFloor = Math.max(0, cutoff - softness);

  for (let i = 0; i < src.length; i += 4) {
    const alpha = src[i + 3];
    if (alpha < 10) {
      // Flatten transparent pixels to pure white (or keep transparent if requested)
      out[i] = 255;
      out[i + 1] = 255;
      out[i + 2] = 255;
      out[i + 3] = transparentBg ? 0 : 255;
      continue;
    }

    // Perceptual grayscale
    let lum = 0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2];

    // Blend against white if semi-transparent
    if (alpha < 255) {
      const aNorm = alpha / 255;
      lum = lum * aNorm + 255 * (1 - aNorm);
    }

    if (lum >= cutoff) {
      // Pure white background enhancement (or alpha transparent)
      out[i] = 255;
      out[i + 1] = 255;
      out[i + 2] = 255;
      out[i + 3] = transparentBg ? 0 : 255;
      continue;
    }

    // Dark ink preservation + contrast enhancement
    // Normalize into [0, 1] relative to cutoff so strokes keep natural anti-aliased gradation
    const normalized = Math.max(0, Math.min(1, lum / cutoff));
    let val;
    if (lum <= inkFloor) {
      // Dark stroke core: deepen with contrast while protecting thin edges
      const contrasted = ((normalized - 0.5) * contrast + 0.5) * cutoff;
      const darkBoost = contrasted * (1 - (inkPreservation / 100) * 0.25);
      val = Math.max(0, Math.min(220, Math.round(darkBoost)));
    } else {
      // Transition band [inkFloor, cutoff]: smooth ramp up to 255 to avoid jagged broken thin strokes
      const t = (lum - inkFloor) / softness;
      const darkBase = Math.max(0, Math.min(200, ((inkFloor / cutoff - 0.5) * contrast + 0.5) * cutoff));
      val = Math.round(darkBase + (255 - darkBase) * Math.pow(t, 1.35));
    }

    out[i] = val;
    out[i + 1] = val;
    out[i + 2] = val;
    out[i + 3] = 255;
  }

  if (typeof ImageData !== 'undefined') {
    return new ImageData(out, width, height);
  }
  return { width, height, data: out };
}

/**
 * Decode an image URL onto a bounded canvas (capping longest side for mobile memory safety)
 * and extract its source ImageData.
 * @param {string} imageUrl
 * @param {number} [maxSidePx]
 * @returns {Promise<{ sourceImageData: ImageData, width: number, height: number }>}
 */
export async function extractBoundedImageData(imageUrl, maxSidePx = 2200) {
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Failed to decode signature image.'));
    el.src = imageUrl;
  });

  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  const scale = Math.min(1, maxSidePx / Math.max(srcW, srcH));
  const width = Math.max(1, Math.round(srcW * scale));
  const height = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable.');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const sourceImageData = ctx.getImageData(0, 0, width, height);
  canvas.width = 0;
  canvas.height = 0;

  return { sourceImageData, width, height };
}

/**
 * Convert an ImageData object back into a Blob via an offscreen Canvas.
 * @param {ImageData} imageData
 * @param {'image/png' | 'image/jpeg'} [mimeType]
 * @param {number} [quality]
 * @returns {Promise<Blob>}
 */
export async function imageDataToBlob(imageData, mimeType = 'image/png', quality = 0.95) {
  const canvas = document.createElement('canvas');
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable.');
  }
  ctx.putImageData(imageData, 0, 0);

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to export cleaned signature.'))),
      mimeType,
      quality
    );
  });

  canvas.width = 0;
  canvas.height = 0;
  return blob;
}

/**
 * Automatically crop empty white/transparent margins tightly around detected ink strokes.
 * Preserves configurable border padding so strokes never clip.
 * @param {ImageData} imageData
 * @param {number} [paddingPx]
 * @returns {ImageData}
 */
export function autoCropSignatureImageData(imageData, paddingPx = 12) {
  if (!imageData || !imageData.data) {
    throw new TypeError('Valid ImageData is required for auto-crop.');
  }
  const { width, height, data } = imageData;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4;
      const a = data[i + 3];
      const isInk = a > 20 && (data[i] < 242 || data[i + 1] < 242 || data[i + 2] < 242);
      if (isInk) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // No ink detected — return unchanged copy
  if (maxX < minX || maxY < minY) {
    return imageData;
  }

  const pad = Math.max(0, Math.round(paddingPx));
  const cropX = Math.max(0, minX - pad);
  const cropY = Math.max(0, minY - pad);
  const cropW = Math.min(width - cropX, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(height - cropY, maxY - minY + 1 + pad * 2);

  const cropped = new Uint8ClampedArray(cropW * cropH * 4);
  for (let y = 0; y < cropH; y += 1) {
    const srcStart = ((cropY + y) * width + cropX) * 4;
    const dstStart = y * cropW * 4;
    cropped.set(data.subarray(srcStart, srcStart + cropW * 4), dstStart);
  }

  if (typeof ImageData !== 'undefined') {
    return new ImageData(cropped, cropW, cropH);
  }
  return { width: cropW, height: cropH, data: cropped };
}
