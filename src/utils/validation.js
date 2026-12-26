/**
 * Shared validation utilities for files, magic bytes, and exam preset schemas.
 * Kept strictly pure and independent from React UI components.
 */

export const SUPPORTED_IMAGE_MIME_TYPES = Object.freeze([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

export const SUPPORTED_PDF_MIME_TYPES = Object.freeze(['application/pdf']);
export const SUPPORTED_PDF_IMAGE_MIME_TYPES = Object.freeze(['image/jpeg', 'image/jpg', 'image/png']);

export const VALID_VERIFICATION_STATUSES = Object.freeze(['verified', 'unverified']);
export const VALID_PRESET_MODES = Object.freeze(['photo', 'signature', 'thumb']);
export const VALID_CATEGORIES = Object.freeze(['Exam', 'Government ID', 'International']);

/**
 * Inspect the leading bytes of an ArrayBuffer/Uint8Array to detect real file format.
 * @param {ArrayBuffer | Uint8Array} buffer
 * @returns {'jpeg' | 'png' | 'webp' | 'heic' | 'pdf' | 'unknown'}
 */
export function detectFormatFromBytes(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  if (bytes.length < 4) {
    return 'unknown';
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'png';
  }

  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'webp';
  }

  // PDF: %PDF
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
    return 'pdf';
  }

  // ISO BMFF HEIC/HEIF: ....ftyp<brand>
  if (
    bytes.length >= 12 &&
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]).toLowerCase();
    if (['heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1', 'heif', 'heim', 'heis'].includes(brand)) {
      return 'heic';
    }
  }

  return 'unknown';
}

/**
 * Validate a user-selected image File (sync metadata check).
 * Supports JPEG, JPG, PNG, WebP, and HEIC/HEIF.
 * @param {File | null | undefined} file
 * @param {{ maxInputMb?: number, allowHeic?: boolean }} [options]
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateImageFile(file, options = {}) {
  const maxInputMb = options.maxInputMb ?? 25;
  const allowHeic = options.allowHeic ?? true;

  if (!file || typeof file !== 'object') {
    return { valid: false, error: 'No image file was provided.' };
  }

  const mime = typeof file.type === 'string' ? file.type.toLowerCase() : '';
  const name = typeof file.name === 'string' ? file.name.toLowerCase() : '';
  const isHeic =
    mime === 'image/heic' || mime === 'image/heif' || /\.(heic|heif)$/.test(name);

  if (isHeic && !allowHeic) {
    return {
      valid: false,
      error: 'Only JPG and PNG images are supported for this tool.',
    };
  }

  const allowedExtensions = allowHeic ? /\.(jpe?g|png|webp|heic|heif)$/ : /\.(jpe?g|png)$/;
  const allowedMimes = allowHeic ? SUPPORTED_IMAGE_MIME_TYPES : SUPPORTED_PDF_IMAGE_MIME_TYPES;

  if (!allowedMimes.includes(mime) && !allowedExtensions.test(name)) {
    return {
      valid: false,
      error: allowHeic
        ? 'Unsupported image format. Please choose JPG, JPEG, PNG, WebP, or HEIC/HEIF.'
        : 'Unsupported image format. Please upload JPG or PNG certificate images.',
    };
  }

  if (typeof file.size === 'number' && file.size <= 0) {
    return { valid: false, error: 'The selected image file is empty.' };
  }

  if (typeof file.size === 'number' && file.size > maxInputMb * 1024 * 1024) {
    return {
      valid: false,
      error: `Image exceeds the ${maxInputMb} MB browser safety limit.`,
    };
  }

  return { valid: true };
}

/**
 * Read any Blob or File into a Uint8Array with FileReader fallback for older browsers/jsdom.
 * @param {Blob} blob
 * @returns {Promise<Uint8Array>}
 */
export async function readBinaryBytes(blob) {
  if (typeof blob.arrayBuffer === 'function') {
    return new Uint8Array(await blob.arrayBuffer());
  }
  if (typeof FileReader !== 'undefined') {
    const buffer = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('FileReader failed to read file bytes.'));
      reader.readAsArrayBuffer(blob);
    });
    return new Uint8Array(buffer);
  }
  throw new Error('Browser does not support reading binary file bytes.');
}

export async function readLeadingBytes(file, byteCount = 32) {
  const headerSlice = typeof file.slice === 'function' ? file.slice(0, byteCount) : file;
  return readBinaryBytes(headerSlice);
}

/**
 * Validate both MIME/size and actual magic-byte contents of an image File.
 * Rejects spoofed extensions (e.g. a text or PDF file renamed to .jpg).
 * @param {File} file
 * @param {{ maxInputMb?: number, allowHeic?: boolean, allowedFormats?: string[] }} [options]
 * @returns {Promise<{ valid: boolean, detectedFormat?: string, error?: string }>}
 */
export async function validateImageFileWithContent(file, options = {}) {
  const metaCheck = validateImageFile(file, options);
  if (!metaCheck.valid) {
    return metaCheck;
  }

  try {
    const buffer = await readLeadingBytes(file, 32);
    const detectedFormat = detectFormatFromBytes(buffer);
    const allowedFormats =
      options.allowedFormats ??
      (options.allowHeic === false ? ['jpeg', 'png'] : ['jpeg', 'png', 'webp', 'heic']);

    if (!allowedFormats.includes(detectedFormat)) {
      return {
        valid: false,
        detectedFormat,
        error:
          detectedFormat === 'unknown'
            ? 'File content does not match a valid supported image header.'
            : `Detected ${detectedFormat.toUpperCase()} content, which is not supported here.`,
      };
    }

    return { valid: true, detectedFormat };
  } catch {
    return { valid: false, error: 'Unable to read file contents for validation.' };
  }
}

/**
 * Validate a user-selected PDF File before local PDF-Lib processing.
 * @param {File | null | undefined} file
 * @param {{ maxInputMb?: number }} [options]
 * @returns {{ valid: boolean, error?: string }}
 */
export function validatePdfFile(file, options = {}) {
  const maxInputMb = options.maxInputMb ?? 50;

  if (!file || typeof file !== 'object') {
    return { valid: false, error: 'No PDF file was provided.' };
  }

  const mime = typeof file.type === 'string' ? file.type.toLowerCase() : '';
  const name = typeof file.name === 'string' ? file.name.toLowerCase() : '';

  if (!SUPPORTED_PDF_MIME_TYPES.includes(mime) && !name.endsWith('.pdf')) {
    return { valid: false, error: 'Unsupported file format. Please choose a PDF file.' };
  }

  if (typeof file.size === 'number' && file.size <= 0) {
    return { valid: false, error: 'The selected PDF file is empty.' };
  }

  if (typeof file.size === 'number' && file.size > maxInputMb * 1024 * 1024) {
    return {
      valid: false,
      error: `PDF exceeds the ${maxInputMb} MB browser safety limit.`,
    };
  }

  return { valid: true };
}

/**
 * Validate a single exam preset slot.
 * @param {Record<string, unknown>} slot
 * @returns {string[]}
 */
export function validatePresetSlot(slot) {
  const errors = [];
  if (!slot || typeof slot !== 'object') {
    return ['Slot must be an object.'];
  }

  if (!VALID_PRESET_MODES.includes(slot.documentType)) {
    errors.push('Slot documentType must be photo, signature, or thumb.');
  }
  if (!Number.isInteger(slot.widthPx) || slot.widthPx <= 0) {
    errors.push('Slot widthPx must be a positive integer.');
  }
  if (!Number.isInteger(slot.heightPx) || slot.heightPx <= 0) {
    errors.push('Slot heightPx must be a positive integer.');
  }
  if (typeof slot.minKB !== 'number' || slot.minKB < 0) {
    errors.push('Slot minKB must be a non-negative number.');
  }
  if (typeof slot.maxKB !== 'number' || slot.maxKB < slot.minKB) {
    errors.push('Slot maxKB must be >= minKB.');
  }
  if (typeof slot.dpi !== 'number' || slot.dpi <= 0) {
    errors.push('Slot dpi must be a positive number.');
  }
  if (typeof slot.requiresNameDate !== 'boolean') {
    errors.push('Slot requiresNameDate must be a boolean.');
  }
  if (typeof slot.outputFormat !== 'string' || slot.outputFormat.trim().length === 0) {
    errors.push('Slot outputFormat is required.');
  }

  return errors;
}

/**
 * Validate a Phase 1 exam preset object against required metadata and slot schema.
 * @param {Record<string, unknown>} preset
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateExamPreset(preset) {
  const errors = [];

  if (!preset || typeof preset !== 'object') {
    return { valid: false, errors: ['Preset must be a valid object.'] };
  }

  if (typeof preset.slug !== 'string' || preset.slug.trim().length === 0) {
    errors.push('Preset requires a non-empty slug.');
  }

  if (typeof preset.name !== 'string' || preset.name.trim().length === 0) {
    errors.push('Preset requires a non-empty name.');
  }

  if (!VALID_CATEGORIES.includes(preset.category)) {
    errors.push('Preset category must be Exam, Government ID, or International.');
  }

  if (!Array.isArray(preset.slots) || preset.slots.length === 0) {
    errors.push('Preset requires at least one document slot.');
  } else {
    preset.slots.forEach((slot, idx) => {
      validatePresetSlot(slot).forEach((msg) => errors.push(`Slot ${idx}: ${msg}`));
    });
  }

  if (!Array.isArray(preset.guideSteps) || preset.guideSteps.length === 0) {
    errors.push('Preset requires guideSteps.');
  }

  if (!Array.isArray(preset.FAQs) || preset.FAQs.length === 0) {
    errors.push('Preset requires FAQs.');
  }

  if (
    typeof preset.officialSourceUrl !== 'string' ||
    !/^https?:\/\/.+/.test(preset.officialSourceUrl)
  ) {
    errors.push('Preset requires a valid http(s) officialSourceUrl.');
  }

  if (
    typeof preset.notificationYear !== 'number' ||
    !Number.isInteger(preset.notificationYear) ||
    preset.notificationYear < 2000 ||
    preset.notificationYear > 2100
  ) {
    errors.push('Preset requires a valid integer notificationYear.');
  }

  if (
    typeof preset.lastVerified !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(preset.lastVerified)
  ) {
    errors.push('Preset requires lastVerified in YYYY-MM-DD format.');
  }

  if (!VALID_VERIFICATION_STATUSES.includes(preset.verificationStatus)) {
    errors.push('Preset verificationStatus must be "verified" or "unverified".');
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Format byte count into a human-readable KB string.
 * @param {number} bytes
 * @returns {string}
 */
export function formatBytesToKb(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes) || bytes < 0) {
    return '0 KB';
  }
  const kb = bytes / 1024;
  return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
}

/**
 * Format an ISO date string (YYYY-MM-DD) into DD-MM-YYYY.
 * Passes through valid DD-MM-YYYY strings unchanged.
 * @param {string} input
 * @returns {string}
 */
export function formatDateToDdMmYyyy(input) {
  if (typeof input !== 'string') {
    return '';
  }
  const trimmed = input.trim();
  if (/^\d{2}-\d{2}-\d{4}$/.test(trimmed)) {
    return trimmed;
  }
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    return `${isoMatch[3]}-${isoMatch[2]}-${isoMatch[1]}`;
  }
  return trimmed;
}

/**
 * Validate whether a date string strictly follows DD-MM-YYYY calendar format.
 * @param {string} value
 * @returns {boolean}
 */
export function isValidDdMmYyyy(value) {
  if (typeof value !== 'string') {
    return false;
  }
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value.trim());
  if (!match) {
    return false;
  }
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}
