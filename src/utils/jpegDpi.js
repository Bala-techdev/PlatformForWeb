/**
 * Pure binary JPEG JFIF APP0 DPI metadata reader and patcher.
 * Preserves compressed JPEG scan data losslessly when input is already JPEG.
 */

const JFIF_MAGIC = [0x4a, 0x46, 0x49, 0x46, 0x00]; // "JFIF\0"

function isJpegSoi(bytes) {
  return bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8;
}

function matchesJfifHeader(bytes, markerOffset) {
  // Marker FF E0 (2) + Length (2) + "JFIF\0" (5)
  if (markerOffset + 9 >= bytes.length) return false;
  if (bytes[markerOffset] !== 0xff || bytes[markerOffset + 1] !== 0xe0) return false;
  for (let i = 0; i < JFIF_MAGIC.length; i += 1) {
    if (bytes[markerOffset + 4 + i] !== JFIF_MAGIC[i]) return false;
  }
  return true;
}

/**
 * Inspect JFIF APP0 DPI metadata and SOF pixel dimensions from raw JPEG bytes.
 * @param {Uint8Array | ArrayBuffer} input
 * @returns {{
 *   validJpeg: boolean,
 *   hasJfifApp0: boolean,
 *   units: number | null,
 *   unitsLabel: string,
 *   xDensity: number | null,
 *   yDensity: number | null,
 *   pixelWidth: number | null,
 *   pixelHeight: number | null,
 * }}
 */
export function readJpegDpiMetadata(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (!isJpegSoi(bytes)) {
    return {
      validJpeg: false,
      hasJfifApp0: false,
      units: null,
      unitsLabel: 'Invalid JPEG',
      xDensity: null,
      yDensity: null,
      pixelWidth: null,
      pixelHeight: null,
    };
  }

  let hasJfifApp0 = false;
  let units = null;
  let xDensity = null;
  let yDensity = null;
  let pixelWidth = null;
  let pixelHeight = null;

  let offset = 2;
  while (offset + 3 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = bytes[offset + 1];
    // Standalone markers (TEM, RST0..7, SOI, EOI)
    if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
      if (marker === 0xd9) break;
      offset += 2;
      continue;
    }
    // Start of Scan (entropy data begins)
    if (marker === 0xda) {
      break;
    }

    const segmentLength = (bytes[offset + 2] << 8) | bytes[offset + 3];
    if (segmentLength < 2 || offset + 2 + segmentLength > bytes.length) {
      break;
    }

    if (matchesJfifHeader(bytes, offset) && segmentLength >= 16) {
      hasJfifApp0 = true;
      units = bytes[offset + 11];
      xDensity = (bytes[offset + 12] << 8) | bytes[offset + 13];
      yDensity = (bytes[offset + 14] << 8) | bytes[offset + 15];
    }

    // SOF0 / SOF1 / SOF2 markers hold exact pixel dimensions
    if ((marker >= 0xc0 && marker <= 0xc3) && segmentLength >= 7) {
      pixelHeight = (bytes[offset + 5] << 8) | bytes[offset + 6];
      pixelWidth = (bytes[offset + 7] << 8) | bytes[offset + 8];
    }

    offset += 2 + segmentLength;
  }

  let unitsLabel = 'Not set';
  if (units === 1) unitsLabel = 'DPI (pixels/inch)';
  else if (units === 2) unitsLabel = 'DPCM (pixels/cm)';
  else if (units === 0) unitsLabel = 'Aspect ratio only (no units)';

  return {
    validJpeg: true,
    hasJfifApp0,
    units,
    unitsLabel,
    xDensity,
    yDensity,
    pixelWidth,
    pixelHeight,
  };
}

/**
 * Patch or insert a JFIF APP0 segment in raw JPEG bytes with units=1 (DPI)
 * and Xdensity = Ydensity = targetDpi, preserving all compressed image data losslessly.
 *
 * @param {Uint8Array | ArrayBuffer} input
 * @param {number} targetDpi (e.g. 200 or 300)
 * @returns {Uint8Array}
 */
export function patchJpegDpi(input, targetDpi) {
  const dpi = Math.round(targetDpi);
  if (!Number.isInteger(dpi) || dpi < 1 || dpi > 65535) {
    throw new RangeError('DPI must be an integer between 1 and 65535.');
  }

  const src = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (!isJpegSoi(src)) {
    throw new Error('Input bytes do not represent a valid JPEG file.');
  }

  const hi = (dpi >> 8) & 0xff;
  const lo = dpi & 0xff;

  // Locate an existing JFIF APP0 segment before SOS
  let offset = 2;
  let existingJfifOffset = -1;
  while (offset + 3 < src.length) {
    if (src[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = src[offset + 1];
    if (marker === 0xda || marker === 0xd9) break;
    if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
      offset += 2;
      continue;
    }
    const segmentLength = (src[offset + 2] << 8) | src[offset + 3];
    if (segmentLength < 2 || offset + 2 + segmentLength > src.length) break;

    if (matchesJfifHeader(src, offset) && segmentLength >= 16) {
      existingJfifOffset = offset;
      break;
    }
    offset += 2 + segmentLength;
  }

  if (existingJfifOffset !== -1) {
    const patched = new Uint8Array(src);
    patched[existingJfifOffset + 11] = 0x01; // units = dots per inch
    patched[existingJfifOffset + 12] = hi;
    patched[existingJfifOffset + 13] = lo;
    patched[existingJfifOffset + 14] = hi;
    patched[existingJfifOffset + 15] = lo;
    return patched;
  }

  // Insert standard 18-byte JFIF APP0 segment right after FF D8
  const jfifSegment = new Uint8Array([
    0xff, 0xe0,
    0x00, 0x10,
    0x4a, 0x46, 0x49, 0x46, 0x00,
    0x01, 0x01,
    0x01, // units = DPI
    hi, lo,
    hi, lo,
    0x00, 0x00,
  ]);

  const out = new Uint8Array(src.length + jfifSegment.length);
  out.set(src.subarray(0, 2), 0);
  out.set(jfifSegment, 2);
  out.set(src.subarray(2), 2 + jfifSegment.length);
  return out;
}
