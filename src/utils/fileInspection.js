import { detectFormatFromBytes, readLeadingBytes } from './validation.js';

/**
 * Magic-byte file signature inspector for local image/PDF workspaces.
 * Never trusts filename extensions or browser-reported MIME types alone.
 */

export const MAX_IMAGE_BYTES = 50 * 1024 * 1024; // 50 MB realistic browser Canvas limit
export const MAX_PDF_BYTES = 100 * 1024 * 1024; // 100 MB realistic browser PDF memory limit

const FORMAT_TO_KIND = {
  jpeg: 'image',
  png: 'image',
  webp: 'image',
  gif: 'image',
  bmp: 'image',
  heic: 'image',
  avif: 'image',
  pdf: 'pdf',
};

// The general validator also accepts a four-byte PDF prefix. Flow requires the dash.
export function detectMagicFormat(bytes) {
  if (!(bytes instanceof Uint8Array) || !bytes.length) return 'empty';
  const head = String.fromCharCode(...bytes.subarray(0, 12));
  if (head.startsWith('GIF87a') || head.startsWith('GIF89a')) return 'gif';
  if (head.startsWith('BM')) return 'bmp';
  if (head.slice(4, 8) === 'ftyp' && ['avif', 'avis'].includes(head.slice(8).toLowerCase())) return 'avif';
  if (bytes.length === 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpeg';
  const format = detectFormatFromBytes(bytes);
  if (format === 'pdf' && bytes[4] !== 0x2d) return 'unknown';
  return format;
}

export async function inspectWorkspaceFile(file) {
  if (!file || typeof file.slice !== 'function') {
    return {
      valid: false,
      kind: 'unsupported',
      detectedFormat: 'unknown',
      code: 'invalid',
      error: 'Invalid file object.',
    };
  }

  const name = file.name || 'unnamed';
  const extMatch = name.toLowerCase().match(/\.([a-z0-9]+)$/);
  const ext = extMatch ? extMatch[1] : '';

  if (file.size === 0) {
    return {
      valid: false,
      kind: 'unsupported',
      detectedFormat: 'empty',
      extension: ext,
      code: 'empty',
      error: `"${name}" is empty (0 bytes).`,
    };
  }

  let headerBytes;
  try {
    headerBytes = await readLeadingBytes(file);
  } catch {
    return {
      valid: false,
      kind: 'unsupported',
      detectedFormat: 'unknown',
      extension: ext,
      code: 'unreadable',
      error: `Unable to read file header for "${name}".`,
    };
  }

  const detectedFormat = detectMagicFormat(headerBytes);
  const kind = FORMAT_TO_KIND[detectedFormat] || 'unsupported';

  if (kind === 'unsupported') {
    return {
      valid: false,
      kind: 'unsupported',
      detectedFormat,
      extension: ext,
      code: 'unsupported',
      error: `"${name}" does not match a supported JPEG, PNG, WebP, GIF, BMP, HEIC, AVIF, or PDF file signature.`,
    };
  }

  const limit = kind === 'pdf' ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (file.size > limit) {
    const mb = Math.round(limit / (1024 * 1024));
    return {
      valid: false,
      kind,
      detectedFormat,
      extension: ext,
      code: 'oversize',
      error: `"${name}" exceeds the ${mb} MB browser memory safety limit.`,
    };
  }

  const normalizedExt = ext === 'jpg' ? 'jpeg' : ext === 'tif' ? 'tiff' : ext;
  const mismatchWarning =
    normalizedExt && normalizedExt !== detectedFormat
      ? `Extension ".${ext}" differs from detected ${detectedFormat.toUpperCase()} content; using detected format.`
      : '';

  return {
    valid: true,
    code: 'ok',
    kind,
    detectedFormat,
    extension: ext,
    mimeType: file.type || '',
    mismatchWarning,
    isAnimatedGifHint: detectedFormat === 'gif',
    error: '',
  };
}
