/**
 * Browser-only Photo Background Replacement & Cleanup engine via Canvas ImageData.
 * Uses border-seeded BFS segmentation + soft edge feathering and honestly reports
 * separation confidence rather than claiming studio AI accuracy on complex scenes.
 */

function parseHexColor(hex) {
  const clean = typeof hex === 'string' ? hex.replace('#', '').trim() : 'FFFFFF';
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return [255, 255, 255];
}

/**
 * Replace or clean a photograph's background using border-connected color-distance
 * flood fill on Canvas ImageData without mutating `sourceImageData`.
 *
 * @param {ImageData} sourceImageData
 * @param {{
 *   tolerance?: number,       // 5..95 color distance threshold (default 34)
 *   featherStrength?: number, // 0..100 edge smoothing / cleanup (default 45)
 *   transparent?: boolean,    // true -> alpha transparent output (PNG)
 *   backgroundColor?: string, // hex color e.g. '#FFFFFF' when transparent is false
 * }} [options]
 * @returns {{
 *   imageData: ImageData,
 *   stats: {
 *     backgroundPixelRatio: number,
 *     backdropStdDev: number,
 *     confidence: 'high' | 'moderate' | 'low',
 *     warningMessage: string,
 *   },
 * }}
 */
export function replacePhotoBackground(sourceImageData, options = {}) {
  if (!sourceImageData || !sourceImageData.data) {
    throw new TypeError('Valid ImageData is required for background processing.');
  }

  const { width, height, data: src } = sourceImageData;
  const totalPixels = width * height;
  const out = new Uint8ClampedArray(src);

  const tolerance = Math.max(5, Math.min(100, options.tolerance ?? 34));
  const featherStrength = Math.max(0, Math.min(100, options.featherStrength ?? 45));
  const transparent = Boolean(options.transparent);
  const [repR, repG, repB] = parseHexColor(options.backgroundColor || '#FFFFFF');

  // 1. Sample outer top + upper-side borders to estimate backdrop color & uniformity
  const samples = [];
  const sampleStep = Math.max(1, Math.floor(Math.min(width, height) / 40));
  for (let x = 0; x < width; x += sampleStep) {
    const idx = x * 4;
    samples.push([src[idx], src[idx + 1], src[idx + 2]]);
  }
  const sideLimit = Math.floor(height * 0.65);
  for (let y = 0; y < sideLimit; y += sampleStep) {
    const leftIdx = y * width * 4;
    const rightIdx = (y * width + (width - 1)) * 4;
    samples.push([src[leftIdx], src[leftIdx + 1], src[leftIdx + 2]]);
    samples.push([src[rightIdx], src[rightIdx + 1], src[rightIdx + 2]]);
  }

  let meanR = 0;
  let meanG = 0;
  let meanB = 0;
  samples.forEach(([r, g, b]) => {
    meanR += r;
    meanG += g;
    meanB += b;
  });
  const sampleCount = Math.max(1, samples.length);
  meanR /= sampleCount;
  meanG /= sampleCount;
  meanB /= sampleCount;

  let varianceSum = 0;
  samples.forEach(([r, g, b]) => {
    const dr = r - meanR;
    const dg = g - meanG;
    const db = b - meanB;
    varianceSum += dr * dr + dg * dg + db * db;
  });
  const backdropStdDev = Number(Math.sqrt(varianceSum / sampleCount).toFixed(1));

  // Weighted perceptual RGB distance normalized roughly to 0..255 scale
  const maxDist = tolerance * 2.1;
  const softMargin = maxDist + (featherStrength / 100) * 45;

  function colorDistanceFromBackdrop(pixelIdx) {
    const o = pixelIdx * 4;
    const dr = src[o] - meanR;
    const dg = src[o + 1] - meanG;
    const db = src[o + 2] - meanB;
    return Math.sqrt(0.3 * dr * dr + 0.59 * dg * dg + 0.11 * db * db);
  }

  // 2. Border-seeded BFS flood fill so interior subject areas (e.g. white shirt/eyes) stay protected
  const visited = new Uint8Array(totalPixels);
  const bgMask = new Uint8Array(totalPixels); // 0 = foreground, 1 = edge-soft, 2 = pure background
  const queue = new Int32Array(totalPixels);
  let head = 0;
  let tail = 0;

  function trySeed(pIdx) {
    if (visited[pIdx]) return;
    const dist = colorDistanceFromBackdrop(pIdx);
    if (dist <= maxDist) {
      visited[pIdx] = 1;
      bgMask[pIdx] = 2;
      queue[tail] = pIdx;
      tail += 1;
    }
  }

  for (let x = 0; x < width; x += 1) {
    trySeed(x); // top edge
  }
  for (let y = 0; y < height; y += 1) {
    trySeed(y * width); // left edge
    trySeed(y * width + (width - 1)); // right edge
  }

  while (head < tail) {
    const pIdx = queue[head];
    head += 1;
    const x = pIdx % width;
    const y = (pIdx - x) / width;

    const neighbors = [];
    if (x > 0) neighbors.push(pIdx - 1);
    if (x < width - 1) neighbors.push(pIdx + 1);
    if (y > 0) neighbors.push(pIdx - width);
    if (y < height - 1) neighbors.push(pIdx + width);

    for (let n = 0; n < neighbors.length; n += 1) {
      const nIdx = neighbors[n];
      if (visited[nIdx]) continue;
      visited[nIdx] = 1;
      const dist = colorDistanceFromBackdrop(nIdx);
      if (dist <= maxDist) {
        bgMask[nIdx] = 2;
        queue[tail] = nIdx;
        tail += 1;
      } else if (dist <= softMargin) {
        bgMask[nIdx] = 1;
      }
    }
  }

  // 3. Apply replacement or transparency cleanly
  let bgPixelCount = 0;
  for (let i = 0; i < totalPixels; i += 1) {
    const o = i * 4;
    if (bgMask[i] === 2) {
      bgPixelCount += 1;
      if (transparent) {
        out[o + 3] = 0;
      } else {
        out[o] = repR;
        out[o + 1] = repG;
        out[o + 2] = repB;
        out[o + 3] = 255;
      }
    } else if (bgMask[i] === 1 && featherStrength > 0) {
      const dist = colorDistanceFromBackdrop(i);
      const blend = Math.max(0, Math.min(1, 1 - (dist - maxDist) / Math.max(1, softMargin - maxDist)));
      const weight = blend * 0.75;
      if (transparent) {
        out[o + 3] = Math.round(src[o + 3] * (1 - weight));
      } else {
        out[o] = Math.round(src[o] * (1 - weight) + repR * weight);
        out[o + 1] = Math.round(src[o + 1] * (1 - weight) + repG * weight);
        out[o + 2] = Math.round(src[o + 2] * (1 - weight) + repB * weight);
        out[o + 3] = 255;
      }
    }
  }

  const backgroundPixelRatio = Number((bgPixelCount / Math.max(1, totalPixels)).toFixed(3));

  let confidence = 'high';
  let warningMessage = '';

  if (backdropStdDev > 38) {
    confidence = 'low';
    warningMessage =
      'Uneven or cluttered background detected. Pixel-based local segmentation cannot accurately isolate subjects from complex scenes — inspect the Before/After preview carefully.';
  } else if (backgroundPixelRatio < 0.05) {
    confidence = 'low';
    warningMessage =
      'Very little background was matched. Increase tolerance slightly, or use a photo taken against a plain single-color wall.';
  } else if (backgroundPixelRatio > 0.85) {
    confidence = 'low';
    warningMessage =
      'Most of the image matched the backdrop color (subject edges may be affected). Lower the tolerance slider.';
  } else if (backdropStdDev > 20) {
    confidence = 'moderate';
    warningMessage =
      'Moderate backdrop lighting variation detected. Review hair and shoulder edges before downloading.';
  }

  const resultImageData =
    typeof ImageData !== 'undefined'
      ? new ImageData(out, width, height)
      : { width, height, data: out };

  return {
    imageData: resultImageData,
    stats: {
      backgroundPixelRatio,
      backdropStdDev,
      confidence,
      warningMessage,
    },
  };
}
