import { triggerHaptic } from './haptics.js';

/**
 * Client-side file download utilities.
 * Keeps blob URL lifecycle safe without artificial delays.
 */

/**
 * Sanitize a filename for safe cross-platform saving.
 * @param {string} filename
 * @param {string} [fallback]
 * @returns {string}
 */
export function sanitizeFilename(filename, fallback = 'formzilo-output') {
  if (typeof filename !== 'string') {
    return fallback;
  }

  const cleaned = filename
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return cleaned.length > 0 ? cleaned : fallback;
}

/**
 * Trigger a browser download for a locally generated Blob.
 * @param {Blob} blob
 * @param {string} filename
 */
export function triggerBlobDownload(blob, filename) {
  if (!(blob instanceof Blob)) {
    throw new TypeError('triggerBlobDownload requires a valid Blob.');
  }

  const safeName = sanitizeFilename(filename);
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = safeName;
  anchor.rel = 'noopener';
  anchor.style.display = 'none';

  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  triggerHaptic(12);

  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(() => URL.revokeObjectURL(objectUrl));
  } else {
    URL.revokeObjectURL(objectUrl);
  }
}
