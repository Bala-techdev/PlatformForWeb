/**
 * Pure image filter and perspective/crop helpers for Document Scanner.
 */

export function applyScanFilterToImageData(imageData, filterMode = 'enhance') {
  const data = imageData.data;
  if (filterMode === 'original') return imageData;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    if (filterMode === 'grayscale') {
      data[i] = lum;
      data[i + 1] = lum;
      data[i + 2] = lum;
    } else if (filterMode === 'bw') {
      const val = lum >= 138 ? 255 : 0;
      data[i] = val;
      data[i + 1] = val;
      data[i + 2] = val;
    } else if (filterMode === 'enhance') {
      // Stretch contrast and brighten paper whites
      const stretched = Math.min(255, Math.max(0, (lum - 35) * 1.32));
      const out = stretched > 205 ? 255 : stretched;
      data[i] = out;
      data[i + 1] = out;
      data[i + 2] = out;
    } else if (filterMode === 'shadow-removal') {
      // Lift midtone paper shadows while preserving dark ink
      const lifted = lum > 115 ? Math.min(255, lum * 1.25 + 22) : lum * 0.9;
      data[i] = Math.min(255, Math.max(0, lifted));
      data[i + 1] = Math.min(255, Math.max(0, lifted));
      data[i + 2] = Math.min(255, Math.max(0, lifted));
    }
  }
  return imageData;
}

export function getBoundingRectFromCorners(corners, width, height) {
  if (!Array.isArray(corners) || corners.length !== 4) {
    return { x: 0, y: 0, w: width, h: height };
  }
  const xs = corners.map((c) => c.x * width);
  const ys = corners.map((c) => c.y * height);
  const minX = Math.max(0, Math.floor(Math.min(...xs)));
  const maxX = Math.min(width, Math.ceil(Math.max(...xs)));
  const minY = Math.max(0, Math.floor(Math.min(...ys)));
  const maxY = Math.min(height, Math.ceil(Math.max(...ys)));
  return {
    x: minX,
    y: minY,
    w: Math.max(10, maxX - minX),
    h: Math.max(10, maxY - minY),
  };
}
