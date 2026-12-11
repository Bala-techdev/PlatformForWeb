/**
 * Pure binary PNG pHYs chunk reader & patcher.
 * Preserves lossless PNG pixel data and transparency while writing physical pixel density (pixels/meter).
 * Note: Not all image viewers or portals read PNG pHYs equally; JPEG JFIF APP0 remains the most universally read DPI header.
 */

const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function readU32BE(bytes, offset) {
  return (
    ((bytes[offset] << 24) |
      (bytes[offset + 1] << 16) |
      (bytes[offset + 2] << 8) |
      bytes[offset + 3]) >>>
    0
  );
}

function writeU32BE(arr, offset, val) {
  arr[offset] = (val >>> 24) & 0xff;
  arr[offset + 1] = (val >>> 16) & 0xff;
  arr[offset + 2] = (val >>> 8) & 0xff;
  arr[offset + 3] = val & 0xff;
}

export function isPngBytes(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 24) return false;
  return PNG_SIG.every((b, idx) => bytes[idx] === b);
}

export function readPngDpiMetadata(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input || []);
  if (!isPngBytes(bytes)) {
    return { validPng: false, hasPhys: false, dpiApprox: null, pixelWidth: null, pixelHeight: null };
  }

  let hasPhys = false;
  let xPpm = null;
  let yPpm = null;
  let unit = null;
  let pixelWidth = null;
  let pixelHeight = null;

  let offset = 8;
  while (offset + 12 <= bytes.length) {
    const len = readU32BE(bytes, offset);
    const type = String.fromCharCode(
      bytes[offset + 4],
      bytes[offset + 5],
      bytes[offset + 6],
      bytes[offset + 7]
    );
    const dataStart = offset + 8;
    if (dataStart + len + 4 > bytes.length) break;

    if (type === 'IHDR' && len >= 8) {
      pixelWidth = readU32BE(bytes, dataStart);
      pixelHeight = readU32BE(bytes, dataStart + 4);
    } else if (type === 'pHYs' && len === 9) {
      hasPhys = true;
      xPpm = readU32BE(bytes, dataStart);
      yPpm = readU32BE(bytes, dataStart + 4);
      unit = bytes[dataStart + 8];
    } else if (type === 'IEND') {
      break;
    }
    offset = dataStart + len + 4;
  }

  const dpiApprox =
    hasPhys && unit === 1 && xPpm > 0 ? Math.round(xPpm * 0.0254) : null;

  return {
    validPng: true,
    hasPhys,
    xPpm,
    yPpm,
    unit,
    dpiApprox,
    pixelWidth,
    pixelHeight,
  };
}

export function patchPngDpi(input, targetDpi) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input || []);
  if (!isPngBytes(bytes)) {
    throw new Error('Input is not a valid PNG file.');
  }
  const dpi = Math.round(Number(targetDpi));
  if (!Number.isFinite(dpi) || dpi < 72 || dpi > 1200) {
    throw new RangeError('Target DPI must be between 72 and 1200.');
  }

  const ppm = Math.round(dpi / 0.0254);
  const physChunk = new Uint8Array(4 + 4 + 9 + 4);
  writeU32BE(physChunk, 0, 9);
  physChunk[4] = 0x70; // p
  physChunk[5] = 0x48; // H
  physChunk[6] = 0x59; // Y
  physChunk[7] = 0x73; // s
  writeU32BE(physChunk, 8, ppm);
  writeU32BE(physChunk, 12, ppm);
  physChunk[16] = 1; // meter unit
  const crc = crc32(physChunk.subarray(4, 17));
  writeU32BE(physChunk, 17, crc);

  const chunks = [bytes.subarray(0, 8)];
  let inserted = false;
  let offset = 8;

  while (offset + 12 <= bytes.length) {
    const len = readU32BE(bytes, offset);
    const totalLen = 12 + len;
    if (offset + totalLen > bytes.length) break;
    const type = String.fromCharCode(
      bytes[offset + 4],
      bytes[offset + 5],
      bytes[offset + 6],
      bytes[offset + 7]
    );
    if (type === 'pHYs') {
      if (!inserted) {
        chunks.push(physChunk);
        inserted = true;
      }
      offset += totalLen;
      continue;
    }
    if (!inserted && (type === 'IDAT' || type === 'IEND')) {
      chunks.push(physChunk);
      inserted = true;
    }
    chunks.push(bytes.subarray(offset, offset + totalLen));
    offset += totalLen;
    if (type === 'IEND') break;
  }

  if (!inserted) {
    chunks.push(physChunk);
  }

  const totalOut = chunks.reduce((s, c) => s + c.length, 0);
  const out = new Uint8Array(totalOut);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return out;
}
