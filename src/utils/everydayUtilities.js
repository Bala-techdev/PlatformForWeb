/**
 * Formzilo V3 Level 16 — QR Verification, Barcode, File & Offline Everyday Utilities.
 * Zero external uploads, zero credential/payment persistence, never auto-opens decoded links.
 */
import { getQrContrastRatio, isValidUpiId } from './qrGeneratorEngine.js';
import { loadJsPdf } from './wordToPdf.js';

/**
 * Evaluates QR print/scan readability settings without claiming universal camera acceptance.
 */
export function verifyQrSettings({
  darkColor = '#0f172a',
  lightColor = '#ffffff',
  errorCorrectionLevel = 'M',
  margin = 2,
  size = 300,
  hasLogo = false,
} = {}) {
  const contrastRatio = getQrContrastRatio(darkColor, lightColor);
  const warnings = [];
  if (contrastRatio < 3.5) {
    warnings.push(`Low contrast (${contrastRatio}:1). Budget cameras may fail — use darker foreground on lighter background.`);
  }
  if (hasLogo && !['Q', 'H'].includes(String(errorCorrectionLevel).toUpperCase())) {
    warnings.push('Center logo hides QR modules. Switch Error Correction to Q or H for better scan reliability.');
  }
  if (Number(margin) < 2) {
    warnings.push('Quiet zone (margin) is below 2 modules; add margin so scanners isolate the QR border.');
  }
  if (Number(size) < 160) {
    warnings.push('Output size under 160 px may blur when printed; use at least 240–320 px.');
  }
  return {
    contrastRatio,
    ok: warnings.length === 0,
    warnings,
    note: 'Heuristic check only — always test-scan with a phone camera before printing.',
  };
}

/**
 * Inspects decoded QR text safely. Never auto-opens URLs or initiates payments.
 */
export function inspectDecodedQrContent(rawText) {
  const text = String(rawText || '').trim();
  if (!text) return { kind: 'empty', safeToDisplay: true, warning: '', summary: 'No content decoded.' };
  const lower = text.toLowerCase();
  if (/^(javascript|data|vbscript):/.test(lower)) {
    return {
      kind: 'blocked-scheme',
      safeToDisplay: true,
      warning: 'Potentially unsafe executable URI scheme detected. Do not open.',
      summary: text.slice(0, 160),
    };
  }
  if (/^upi:\/\/pay\?/i.test(text)) {
    const params = new URLSearchParams(text.slice(text.indexOf('?') + 1));
    return {
      kind: 'upi',
      safeToDisplay: true,
      warning: 'Verify payee UPI ID, name, and amount manually before making any payment in your UPI app.',
      details: {
        upiId: params.get('pa') || '',
        payeeName: params.get('pn') || '',
        amount: params.get('am') || '',
        currency: params.get('cu') || 'INR',
        note: params.get('tn') || '',
      },
      summary: `UPI to ${params.get('pa') || '(missing ID)'}${params.get('am') ? ` — ${params.get('cu') || 'INR'} ${params.get('am')}` : ''}`,
    };
  }
  if (/^WIFI:/i.test(text)) {
    const ssid = (text.match(/S:([^;]*)/) || [])[1] || '';
    const auth = (text.match(/T:([^;]*)/) || [])[1] || 'WPA';
    return {
      kind: 'wifi',
      safeToDisplay: true,
      warning: 'Contains Wi-Fi credentials. Shown locally only — never saved.',
      details: { ssid, auth },
      summary: `Wi-Fi network: ${ssid || '(hidden)'} (${auth})`,
    };
  }
  if (/^https?:\/\//i.test(text)) {
    return {
      kind: 'url',
      safeToDisplay: true,
      warning: 'Links are never opened automatically. Check the domain before visiting.',
      summary: text,
    };
  }
  return { kind: 'text', safeToDisplay: true, warning: '', summary: text };
}

/**
 * Decodes QR codes from a selected image using native BarcodeDetector when available.
 */
export async function decodeQrFromImageSource(source) {
  if (typeof window === 'undefined' || !('BarcodeDetector' in window)) {
    return {
      ok: false,
      supported: false,
      values: [],
      error: 'Native QR image decoding (BarcodeDetector) is not supported in this browser. Try Chromium/Edge/Android Chrome or scan with your phone camera.',
    };
  }
  try {
    const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
    const bitmap = typeof createImageBitmap === 'function' ? await createImageBitmap(source) : source;
    try {
      const results = await detector.detect(bitmap);
      const values = (results || []).map((r) => String(r.rawValue || '')).filter(Boolean);
      return { ok: values.length > 0, supported: true, values, error: values.length ? '' : 'No QR code detected in the selected image.' };
    } finally {
      bitmap?.close?.();
    }
  } catch (err) {
    return { ok: false, supported: true, values: [], error: err?.message || 'Could not decode QR image.' };
  }
}

/**
 * Builds an explicit manual confirmation summary for UPI QR fields.
 */
export function summarizeUpiDetails(fields = {}) {
  const upiId = String(fields.upiId || '').trim();
  const valid = isValidUpiId(upiId);
  const amountNum = Number(fields.amount);
  const amountText = fields.amount && Number.isFinite(amountNum) && amountNum > 0 ? `₹${amountNum.toFixed(2)}` : 'Open (entered by payer)';
  return {
    valid,
    upiId,
    payeeName: String(fields.payeeName || '').trim() || '(not specified)',
    amountText,
    note: String(fields.note || '').trim() || '(none)',
    disclaimer: 'Formzilo never initiates payments. Verify all details visually before sharing or scanning.',
  };
}

/**
 * Generates a printable guest Wi-Fi card PDF locally (zero storage).
 */
export async function exportGuestWifiCardPdf({ ssid = '', password = '', encryption = 'WPA', note = '', qrCanvas = null } = {}) {
  const { jsPDF } = await loadJsPdf();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4', compress: true });
  const pageW = doc.internal.pageSize.getWidth();
  const cardW = 360;
  const cardH = 380;
  const x = (pageW - cardW) / 2;
  const y = 120;

  doc.setDrawColor(79, 70, 229);
  doc.setLineWidth(1.5);
  doc.roundedRect(x, y, cardW, cardH, 12, 12);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text('Guest Wi-Fi Access', pageW / 2, y + 36, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text(`Network: ${String(ssid || '').trim() || '(unnamed)'}`, pageW / 2, y + 66, { align: 'center' });
  doc.text(
    encryption === 'nopass' ? 'Password: None (Open Network)' : `Password: ${String(password || '') || '(not entered)'}`,
    pageW / 2,
    y + 88,
    { align: 'center' }
  );

  if (qrCanvas && typeof qrCanvas.toDataURL === 'function') {
    try {
      const dataUrl = qrCanvas.toDataURL('image/png');
      doc.addImage(dataUrl, 'PNG', pageW / 2 - 90, y + 108, 180, 180);
    } catch {
      // Ignore canvas serialization issues
    }
  }

  if (note) {
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(String(note).slice(0, 80), pageW / 2, y + 322, { align: 'center' });
  }
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('Generated locally in your browser. Credentials were not stored.', pageW / 2, y + 354, { align: 'center' });

  return new Uint8Array(doc.output('arraybuffer'));
}

// --- Pure-JS Standard Code 39 Barcode Generator ---
const CODE39_PATTERNS = {
  '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw',
  '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn',
  A: 'wnnnnwnnw', B: 'nnwnnwnnw', C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn',
  F: 'nnwnwwnnn', G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn',
  K: 'wnnnnnnww', L: 'nnwnnnnww', M: 'wnwnnnnwn', N: 'nnnnwnnww', O: 'wnnnwnnwn',
  P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn', S: 'nnwnnnwwn', T: 'nnnnwnwwn',
  U: 'wwnnnnnnw', V: 'nwwnnnnnw', W: 'wwwnnnnnn', X: 'nwnnwnnnw', Y: 'wwnnwnnnn',
  Z: 'nwwnwnnnn', '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', $: 'nwnwnwnnn',
  '/': 'nwnwnnnwn', '+': 'nwnnnwnwn', '%': 'nnnwnwnwn', '*': 'nwnnwnwnn',
};

export function encodeCode39Bars(rawValue) {
  const clean = String(rawValue || '').toUpperCase().trim();
  if (!clean) return { ok: false, bars: [], value: '', error: 'Enter barcode text.' };
  const invalid = Array.from(clean).filter((ch) => !CODE39_PATTERNS[ch] || ch === '*');
  if (invalid.length > 0) {
    return {
      ok: false,
      bars: [],
      value: clean,
      error: `Unsupported Code 39 character(s): ${Array.from(new Set(invalid)).join(', ')}`,
    };
  }
  const full = `*${clean}*`;
  const bars = [];
  for (let i = 0; i < full.length; i += 1) {
    const pattern = CODE39_PATTERNS[full[i]];
    for (let j = 0; j < pattern.length; j += 1) {
      bars.push({ isBar: j % 2 === 0, width: pattern[j] === 'w' ? 3 : 1 });
    }
    if (i < full.length - 1) bars.push({ isBar: false, width: 1 });
  }
  return { ok: true, bars, value: clean, error: '' };
}

export function generateCode39Svg(rawValue, { height = 72, barColor = '#0f172a', bgColor = '#ffffff' } = {}) {
  const encoded = encodeCode39Bars(rawValue);
  if (!encoded.ok) return { ...encoded, svg: '' };
  const quiet = 10;
  const totalUnits = encoded.bars.reduce((s, b) => s + b.width, 0) + quiet * 2;
  let x = quiet;
  const rects = [];
  for (const b of encoded.bars) {
    if (b.isBar) rects.push(`<rect x="${x}" y="8" width="${b.width}" height="${height}" fill="${barColor}" />`);
    x += b.width;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalUnits} ${height + 30}" role="img" aria-label="Code 39 barcode ${encoded.value}"><rect width="${totalUnits}" height="${height + 30}" fill="${bgColor}" />${rects.join('')}<text x="${totalUnits / 2}" y="${height + 24}" text-anchor="middle" font-family="monospace" font-size="11" fill="${barColor}">${encoded.value}</text></svg>`;
  return { ok: true, svg, value: encoded.value, error: '' };
}

// --- Magic-Byte File Format Identifier ---
export function identifyFileFormatFromBytes(bytesLike) {
  const bytes = bytesLike instanceof Uint8Array ? bytesLike : new Uint8Array(bytesLike || []);
  if (bytes.length < 4) return { format: 'Unknown', mime: 'application/octet-stream', detail: 'Too few bytes to inspect.' };
  const startsWith = (sig) => sig.every((b, idx) => bytes[idx] === b);
  if (startsWith([0x89, 0x50, 0x4e, 0x47])) return { format: 'PNG', mime: 'image/png', detail: 'Portable Network Graphics image' };
  if (startsWith([0xff, 0xd8, 0xff])) return { format: 'JPEG', mime: 'image/jpeg', detail: 'JPEG image' };
  if (startsWith([0x47, 0x49, 0x46, 0x38])) return { format: 'GIF', mime: 'image/gif', detail: 'Graphics Interchange Format image' };
  if (startsWith([0x42, 0x4d])) return { format: 'BMP', mime: 'image/bmp', detail: 'Bitmap image' };
  if (startsWith([0x25, 0x50, 0x44, 0x46])) return { format: 'PDF', mime: 'application/pdf', detail: 'Portable Document Format' };
  if (startsWith([0x50, 0x4b, 0x03, 0x04])) return { format: 'ZIP / Office', mime: 'application/zip', detail: 'ZIP archive (or DOCX/XLSX/PPTX)' };
  if (bytes.length >= 12 && startsWith([0x52, 0x49, 0x46, 0x46]) && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) {
    return { format: 'WebP', mime: 'image/webp', detail: 'WebP image' };
  }
  if (bytes.length >= 12 && bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
    return { format: 'ISO BMFF (HEIC/MP4)', mime: 'application/octet-stream', detail: 'HEIC, AVIF, or MP4 media container' };
  }
  return { format: 'Unknown / Text', mime: 'application/octet-stream', detail: 'Unrecognized binary header (may be plain text/CSV/JSON).' };
}

// --- File Size Calculator ---
export function calculateFileSizeConversions(value, unit = 'KB') {
  const num = Math.max(0, Number(value) || 0);
  const factors = {
    B: 1,
    KB: 1000,
    MB: 1000 ** 2,
    GB: 1000 ** 3,
    KiB: 1024,
    MiB: 1024 ** 2,
    GiB: 1024 ** 3,
  };
  const bytes = num * (factors[unit] || 1);
  return {
    bytes: Math.round(bytes),
    kbDecimal: Number((bytes / 1000).toFixed(4)),
    mbDecimal: Number((bytes / 1000 ** 2).toFixed(6)),
    gbDecimal: Number((bytes / 1000 ** 3).toFixed(6)),
    kibBinary: Number((bytes / 1024).toFixed(4)),
    mibBinary: Number((bytes / 1024 ** 2).toFixed(6)),
    gibBinary: Number((bytes / 1024 ** 3).toFixed(6)),
  };
}

// --- Offline Unit Converter ---
export const UNIT_CATEGORIES = {
  length: { label: 'Length', units: { mm: 0.001, cm: 0.01, m: 1, in: 0.0254, ft: 0.3048 } },
  weight: { label: 'Weight', units: { g: 0.001, kg: 1, lb: 0.45359237 } },
  resolution: { label: 'Resolution', units: { dpi: 1, dpcm: 2.54 } },
};

export function convertUnit(value, category, fromUnit, toUnit) {
  const num = Number(value);
  if (!Number.isFinite(num)) throw new RangeError('Enter a valid numeric value.');
  if (category === 'temperature') {
    let celsius = num;
    if (fromUnit === 'F') celsius = ((num - 32) * 5) / 9;
    else if (fromUnit === 'K') celsius = num - 273.15;
    let out = celsius;
    if (toUnit === 'F') out = (celsius * 9) / 5 + 32;
    else if (toUnit === 'K') out = celsius + 273.15;
    return Number(out.toFixed(4));
  }
  const cat = UNIT_CATEGORIES[category];
  if (!cat || !cat.units[fromUnit] || !cat.units[toUnit]) {
    throw new RangeError('Unsupported unit selection.');
  }
  const baseValue = num * cat.units[fromUnit];
  return Number((baseValue / cat.units[toUnit]).toFixed(6));
}

// --- Bulk Certificate Generator (local A4 PDF) ---
export async function exportBulkCertificatesPdf({ names = [], title = 'Certificate of Participation', subtitle = 'Presented to', issuer = 'Formzilo Local Generator', dateText = new Date().toISOString().slice(0, 10) } = {}) {
  const recipients = (Array.isArray(names) ? names : []).map((n) => String(n || '').trim()).filter(Boolean);
  if (recipients.length === 0) throw new Error('Enter at least one recipient name.');

  const { jsPDF } = await loadJsPdf();
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4', compress: true });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  recipients.forEach((recipient, idx) => {
    if (idx > 0) doc.addPage();
    doc.setDrawColor(79, 70, 229);
    doc.setLineWidth(4);
    doc.rect(28, 28, pageW - 56, pageH - 56);
    doc.setLineWidth(1);
    doc.rect(36, 36, pageW - 72, pageH - 72);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(30);
    doc.setTextColor(15, 23, 42);
    doc.text(String(title).slice(0, 60), pageW / 2, 160, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(14);
    doc.setTextColor(71, 85, 105);
    doc.text(String(subtitle).slice(0, 60), pageW / 2, 220, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(28);
    doc.setTextColor(79, 70, 229);
    doc.text(recipient.slice(0, 60), pageW / 2, 275, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(51, 65, 85);
    doc.text(`${String(issuer).slice(0, 60)}  |  ${String(dateText).slice(0, 30)}`, pageW / 2, 370, { align: 'center' });
  });

  return new Uint8Array(doc.output('arraybuffer'));
}

// --- Printable ID Layout Maker (user-owned content on A4 sheet) ---
export async function exportPrintableIdSheetPdf(entries = []) {
  const list = (Array.isArray(entries) ? entries : []).filter((e) => e && String(e.name || '').trim());
  if (list.length === 0) throw new Error('Add at least one ID card entry.');

  const { jsPDF } = await loadJsPdf();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4', compress: true });
  // CR80-inspired card ~ 243 × 153 pt (85.6 × 54 mm)
  const cardW = 243;
  const cardH = 153;
  const gapX = 24;
  const gapY = 20;
  const startX = 42;
  const startY = 48;

  list.slice(0, 8).forEach((entry, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = startX + col * (cardW + gapX);
    const y = startY + row * (cardH + gapY);

    doc.setDrawColor(100, 116, 139);
    doc.setLineWidth(1);
    doc.roundedRect(x, y, cardW, cardH, 8, 8);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 23, 42);
    doc.text(String(entry.org || 'Organization').slice(0, 32), x + 14, y + 26);

    doc.setFontSize(14);
    doc.setTextColor(79, 70, 229);
    doc.text(String(entry.name).slice(0, 28), x + 14, y + 66);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    if (entry.role) doc.text(String(entry.role).slice(0, 34), x + 14, y + 88);
    if (entry.idNumber) doc.text(`ID: ${String(entry.idNumber).slice(0, 28)}`, x + 14, y + 110);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('User-supplied printable layout (100% scale)', x + 14, y + 138);
  });

  return new Uint8Array(doc.output('arraybuffer'));
}
