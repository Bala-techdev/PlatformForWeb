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
const WINDOWS_RESERVED_RE = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$/i;

export function sanitizeFilename(filename, fallback = 'formzilo-output') {
  if (typeof filename !== 'string') {
    return fallback;
  }

  const cleaned = filename
    .trim()
    .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '')
    .replace(/[<>:"/\\|?*\x00-\x1F\x7F]/g, '-')
    .replace(/\.{2,}/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[.-]+|[.-]+$/g, '');

  if (cleaned.length === 0) {
    return fallback;
  }

  return WINDOWS_RESERVED_RE.test(cleaned) ? `file-${cleaned}` : cleaned;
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
