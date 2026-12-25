import { verifyImage } from '../utils/imageReview.js';
/**
 * Shared client-side Image Converter Engine (Tool 2):
 * Supports HEIC/HEIF (lazy-loaded heic2any), WebP, PNG, JPG, and BMP -> JPG / PNG / WebP.
 */

let heicPromise = null;

async function loadHeic2Any() {
  if (!heicPromise) {
    heicPromise = import('heic2any').then((m) => m.default || m);
  }
  return heicPromise;
}

function loadImageFromBlob(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to decode image in browser.'));
    };
    img.src = url;
  });
}

export async function convertImageFile(
  file,
  {
    targetFormat = 'jpeg', // 'jpeg' | 'png' | 'webp'
    quality = 0.88,
    maxWidth = 0,
    backgroundColor = '#ffffff',
  } = {}
) {
  let sourceBlob = file;
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.heic') || lower.endsWith('.heif') || file.type === 'image/heic' || file.type === 'image/heif') {
    const heic2any = await loadHeic2Any();
    const converted = await heic2any({ blob: file, toType: 'image/png', quality: 0.95 });
    sourceBlob = Array.isArray(converted) ? converted[0] : converted;
  }

  const img = await loadImageFromBlob(sourceBlob);
  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;

  if (maxWidth > 0 && width > maxWidth) {
    const ratio = maxWidth / width;
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  width = canvas.width;
  height = canvas.height;
  const ctx = canvas.getContext('2d');

  if (targetFormat === 'jpeg') {
    ctx.fillStyle = backgroundColor || '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const mimeType =
    targetFormat === 'png'
      ? 'image/png'
      : targetFormat === 'webp'
        ? 'image/webp'
        : 'image/jpeg';

  let outBlob;
  try {
    outBlob = await new Promise(resolve =>
      canvas.toBlob(resolve, mimeType, targetFormat === 'png' ? undefined : Math.max(0.1, Math.min(1, quality)))
    );
    if (!outBlob?.size || outBlob.type !== mimeType) {
      throw new Error('Browser could not encode the selected image format.');
    }
  } finally {
    canvas.width = canvas.height = 0;
  }

  await verifyImage(outBlob,targetFormat,width,height);
  const ext = targetFormat === 'jpeg' ? 'jpg' : targetFormat;
  const baseName = file.name.replace(/\.[^.]+$/, '');
  return {
    blob: outBlob,
    filename: `${baseName}.${ext}`,
    width,
    height,
    originalBytes: file.size,
    outputBytes: outBlob.size,
  };
}
