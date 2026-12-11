/**
 * Magic-byte file signature inspector for Formzilo Flow.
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

function matchesBytes(bytes, offset, expected) {
  if (bytes.length < offset + expected.length) return false;
  for (let i = 0; i < expected.length; i += 1) {
    if (bytes[offset + i] !== expected[i]) return false;
  }
  return true;
}

function readAscii(bytes, start, length) {
  let out = '';
  for (let i = start; i < start + length && i < bytes.length; i += 1) {
    out += String.fromCharCode(bytes[i]);
  }
  return out;
}

export function detectMagicFormat(uint8) {
  if (!(uint8 instanceof Uint8Array) || uint8.length === 0) return 'empty';
  // JPEG: FF D8 FF
  if (matchesBytes(uint8, 0, [0xff, 0xd8, 0xff])) return 'jpeg';
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (matchesBytes(uint8, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png';
  // GIF: GIF87a / GIF89a
  const head6 = readAscii(uint8, 0, 6);
  if (head6 === 'GIF87a' || head6 === 'GIF89a') return 'gif';
  // WebP: RIFF....WEBP
  if (readAscii(uint8, 0, 4) === 'RIFF' && readAscii(uint8, 8, 4) === 'WEBP') return 'webp';
  // BMP: BM
  if (matchesBytes(uint8, 0, [0x42, 0x4d])) return 'bmp';
  // PDF: %PDF-
  if (readAscii(uint8, 0, 5) === '%PDF-') return 'pdf';
  // ISO BMFF (AVIF / HEIC): ....ftyp<brand>
  if (uint8.length >= 12 && readAscii(uint8, 4, 4) === 'ftyp') {
    const brand = readAscii(uint8, 8, 4).toLowerCase();
    if (brand === 'avif' || brand === 'avis') return 'avif';
    if (['heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1'].includes(brand)) return 'heic';
  }
  return 'unknown';
}

export async function inspectFlowFile(file) {
  if (!file || typeof file.slice !== 'function') {
    return {
      valid: false,
      kind: 'unsupported',
      detectedFormat: 'unknown',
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
      error: `"${name}" is empty (0 bytes).`,
    };
  }

  let headerBytes;
  try {
    const slice = file.slice(0, 32);
    const buf =
      typeof slice.arrayBuffer === 'function'
        ? await slice.arrayBuffer()
        : await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(reader.error || new Error('Read failed'));
            reader.readAsArrayBuffer(slice);
          });
    headerBytes = new Uint8Array(buf);
  } catch {
    return {
      valid: false,
      kind: 'unsupported',
      detectedFormat: 'unknown',
      extension: ext,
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
    kind,
    detectedFormat,
    extension: ext,
    mimeType: file.type || '',
    mismatchWarning,
    isAnimatedGifHint: detectedFormat === 'gif',
    error: '',
  };
}
