import { sanitizeFilename } from '../download.js';

/**
 * Formzilo Flow Image Engine:
 * Resize, crop, rotate, flip, compress, and convert images 100% in browser memory.
 */

export const IMAGE_FLOW_PRESETS = [
  { id: 'original', label: 'Keep Original Dimensions', width: 0, height: 0 },
  { id: 'social', label: 'Social Media (1200 × 630)', width: 1200, height: 630 },
  { id: 'thumbnail', label: 'Website Thumbnail (800 × 450)', width: 800, height: 450 },
  { id: 'profile', label: 'Profile Image (512 × 512)', width: 512, height: 512 },
  { id: 'document', label: 'Document Image (1200 × 1600)', width: 1200, height: 1600 },
  { id: 'custom', label: 'Custom Dimensions', width: 1080, height: 1080 },
];

let avifSupportCache = null;

export async function supportsAvifEncoding() {
  if (avifSupportCache !== null) return avifSupportCache;
  if (
    typeof document === 'undefined' ||
    (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent || ''))
  ) {
    avifSupportCache = false;
    return false;
  }
  try {
    const c = document.createElement('canvas');
    c.width = 2;
    c.height = 2;
    const blob = await new Promise((resolve) => c.toBlob(resolve, 'image/avif', 0.8));
    avifSupportCache = Boolean(blob && blob.type === 'image/avif');
  } catch {
    avifSupportCache = false;
  }
  return avifSupportCache;
}

function loadDecodedImage(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode image in browser. The file may be corrupted.'));
    };
    img.src = url;
  });
}

export function computeTargetDimensions({
  naturalWidth,
  naturalHeight,
  targetWidth = 0,
  targetHeight = 0,
  lockAspectRatio = true,
}) {
  const nw = Math.max(1, Math.round(naturalWidth));
  const nh = Math.max(1, Math.round(naturalHeight));
  const tw = Math.max(0, Math.round(Number(targetWidth) || 0));
  const th = Math.max(0, Math.round(Number(targetHeight) || 0));

  if (tw === 0 && th === 0) return { width: nw, height: nh };
  if (!lockAspectRatio) {
    return {
      width: tw > 0 ? tw : nw,
      height: th > 0 ? th : nh,
    };
  }
  if (tw > 0 && th === 0) {
    return { width: tw, height: Math.max(1, Math.round((tw / nw) * nh)) };
  }
  if (th > 0 && tw === 0) {
    return { width: Math.max(1, Math.round((th / nh) * nw)), height: th };
  }
  // Both provided with lockAspectRatio: fit inside box without distortion
  const scale = Math.min(tw / nw, th / nh);
  return {
    width: Math.max(1, Math.round(nw * scale)),
    height: Math.max(1, Math.round(nh * scale)),
  };
}

export async function processFlowImage(file, options = {}) {
  const {
    detectedFormat = '',
    targetWidth = 0,
    targetHeight = 0,
    lockAspectRatio = true,
    crop = null, // { xPct: 0..100, yPct: 0..100, wPct: 1..100, hPct: 1..100 }
    rotate = 0, // 0 | 90 | 180 | 270
    flipH = false,
    flipV = false,
    targetFormat = 'webp', // 'jpeg' | 'png' | 'webp' | 'avif'
    quality = 0.85,
    backgroundColor = '#ffffff',
    signal,
  } = options;

  if (signal?.aborted) throw new Error('Operation cancelled.');

  let sourceBlob = file;
  const lower = (file.name || '').toLowerCase();
  if (detectedFormat === 'heic' || lower.endsWith('.heic') || lower.endsWith('.heif')) {
    const heicMod = await import('heic2any');
    const heic2any = heicMod.default || heicMod;
    const out = await heic2any({ blob: file, toType: 'image/png', quality: 0.95 });
    sourceBlob = Array.isArray(out) ? out[0] : out;
  }

  if (signal?.aborted) throw new Error('Operation cancelled.');

  const img = await loadDecodedImage(sourceBlob);
  const nw = img.naturalWidth || img.width;
  const nh = img.naturalHeight || img.height;

  // Source crop box
  const sx = crop ? Math.max(0, Math.round((crop.xPct / 100) * nw)) : 0;
  const sy = crop ? Math.max(0, Math.round((crop.yPct / 100) * nh)) : 0;
  const sw = crop ? Math.max(1, Math.min(nw - sx, Math.round((crop.wPct / 100) * nw))) : nw;
  const sh = crop ? Math.max(1, Math.min(nh - sy, Math.round((crop.hPct / 100) * nh))) : nh;

  const rot = ((rotate % 360) + 360) % 360;
  const rotatedBaseW = rot === 90 || rot === 270 ? sh : sw;
  const rotatedBaseH = rot === 90 || rot === 270 ? sw : sh;

  const { width: outW, height: outH } = computeTargetDimensions({
    naturalWidth: rotatedBaseW,
    naturalHeight: rotatedBaseH,
    targetWidth,
    targetHeight,
    lockAspectRatio,
  });

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Browser Canvas 2D context is unavailable.');

  if (targetFormat === 'jpeg') {
    ctx.fillStyle = backgroundColor || '#ffffff';
    ctx.fillRect(0, 0, outW, outH);
  }

  ctx.save();
  ctx.translate(outW / 2, outH / 2);
  if (rot) ctx.rotate((rot * Math.PI) / 180);
  ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
  const drawW = rot === 90 || rot === 270 ? outH : outW;
  const drawH = rot === 90 || rot === 270 ? outW : outH;
  ctx.drawImage(img, sx, sy, sw, sh, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  const mimeMap = {
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    avif: 'image/avif',
  };
  const mime = mimeMap[targetFormat] || 'image/webp';
  const clampedQuality = Math.max(0.1, Math.min(1, Number(quality) || 0.85));

  const outBlob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error(`Browser could not encode ${targetFormat.toUpperCase()}.`))),
      mime,
      targetFormat === 'png' ? undefined : clampedQuality
    );
  });

  canvas.width = 0;
  canvas.height = 0;

  if (signal?.aborted) throw new Error('Operation cancelled.');

  const ext = targetFormat === 'jpeg' ? 'jpg' : targetFormat;
  const baseName = sanitizeFilename((file.name || 'image').replace(/\.[^.]+$/, ''), 'image');
  const reductionPct =
    file.size > 0 ? Math.round(((file.size - outBlob.size) / file.size) * 100) : 0;

  return {
    blob: outBlob,
    filename: `${baseName}.${ext}`,
    width: outW,
    height: outH,
    originalBytes: file.size,
    outputBytes: outBlob.size,
    reductionPct,
    format: targetFormat,
    animatedGifNotice:
      detectedFormat === 'gif'
        ? 'GIF animation is not preserved by HTML5 Canvas; only the first frame was exported.'
        : '',
  };
}
