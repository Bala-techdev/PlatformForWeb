import { loadJsPdf } from './wordToPdf.js';

let qrCodePromise = null;

export async function loadQrCodeLib() {
  if (!qrCodePromise) {
    qrCodePromise = import('qrcode').then((m) => m.default || m);
  }
  return qrCodePromise;
}

export function isValidUpiId(vpa) {
  return /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/.test(String(vpa || '').trim());
}

// Preserve the entered decimal exactly. Empty means payer-selected, null means invalid.
export function upiAmount(value) {
  const text = String(value ?? '').trim();
  if (!text) return '';
  if (!/^\d+(?:\.\d{1,2})?$/.test(text) || !/[1-9]/.test(text)) return null;
  const [whole, fraction = ''] = text.split('.');
  return whole.replace(/^0+(?=\d)/, '') + '.' + fraction.padEnd(2, '0');
}

export function buildQrPayload(type, fields = {}) {
  switch (type) {
    case 'upi': {
      const pa = String(fields.upiId || '').trim();
      const pn = String(fields.payeeName || '').trim();
      const am = upiAmount(fields.amount);
      if (am === null || !isValidUpiId(pa)) return '';
      const tn = String(fields.note || '').trim();
      const params = new URLSearchParams();
      params.set('pa', pa);
      if (pn) params.set('pn', pn);
      if (am) params.set('am', am);
      params.set('cu', 'INR');
      if (tn) params.set('tn', tn);
      return `upi://pay?${params.toString()}`;
    }
    case 'wifi': {
      const ssid = String(fields.ssid || '').replace(/([\\;,:"])/g, '\\$1');
      const pass = String(fields.password || '').replace(/([\\;,:"])/g, '\\$1');
      const auth = fields.encryption || 'WPA';
      const hidden = fields.hidden ? 'H:true;' : '';
      return `WIFI:T:${auth};S:${ssid};${auth !== 'nopass' ? `P:${pass};` : ''}${hidden};`;
    }
    case 'tel':
      return `tel:${String(fields.phone || '').trim()}`;
    case 'sms':
      return `SMSTO:${String(fields.phone || '').trim()}:${String(fields.message || '').trim()}`;
    case 'mailto': {
      const sub = encodeURIComponent(fields.subject || '');
      const body = encodeURIComponent(fields.body || '');
      return `mailto:${String(fields.email || '').trim()}?subject=${sub}&body=${body}`;
    }
    case 'whatsapp': {
      const num = String(fields.phone || '').replace(/[^\d]/g, '');
      const text = encodeURIComponent(fields.message || '');
      return `https://wa.me/${num}${text ? `?text=${text}` : ''}`;
    }
    case 'vcard':
      return [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `FN:${fields.fullName || ''}`,
        fields.org ? `ORG:${fields.org}` : '',
        fields.phone ? `TEL:${fields.phone}` : '',
        fields.email ? `EMAIL:${fields.email}` : '',
        fields.url ? `URL:${fields.url}` : '',
        'END:VCARD',
      ]
        .filter(Boolean)
        .join('\n');
    case 'url':
    default:
      return String(fields.text || '').trim();
  }
}

function hexToRgb(hex) {
  const clean = String(hex || '#000000').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  return {
    r: Number.parseInt(full.slice(0, 2), 16) || 0,
    g: Number.parseInt(full.slice(2, 4), 16) || 0,
    b: Number.parseInt(full.slice(4, 6), 16) || 0,
  };
}

function relativeLuminance({ r, g, b }) {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Computes WCAG contrast ratio between QR foreground and background.
 * Below 3.5 often fails to scan on budget phone cameras.
 */
export function getQrContrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(hexToRgb(fgHex));
  const l2 = relativeLuminance(hexToRgb(bgHex));
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export async function generateQrSvgString(payload, { darkColor = '#0f172a', lightColor = '#ffffff', errorCorrectionLevel = 'M', margin = 2, size = 320 } = {}) {
  const QRCode = await loadQrCodeLib();
  return QRCode.toString(payload, {
    type: 'svg',
    width: size,
    margin,
    errorCorrectionLevel,
    color: { dark: darkColor, light: lightColor },
  });
}

export async function renderQrToCanvas(
  canvas,
  payload,
  {
    darkColor = '#0f172a',
    lightColor = '#ffffff',
    errorCorrectionLevel = 'M',
    margin = 2,
    size = 320,
    logoDataUrl = '',
  } = {}
) {
  if (
    !canvas ||
    typeof canvas.getContext !== 'function' ||
    (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent))
  ) {
    return;
  }
  const QRCode = await loadQrCodeLib();
  await QRCode.toCanvas(canvas, payload, {
    width: size,
    margin,
    errorCorrectionLevel,
    color: { dark: darkColor, light: lightColor },
  });

  if (logoDataUrl) {
    const img = await new Promise((resolve) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = logoDataUrl;
    });
    if (img) {
      const ctx = canvas.getContext('2d');
      const box = Math.round(canvas.width * 0.2);
      const x = Math.round((canvas.width - box) / 2);
      const y = Math.round((canvas.height - box) / 2);
      ctx.fillStyle = lightColor;
      ctx.fillRect(x - 4, y - 4, box + 8, box + 8);
      ctx.drawImage(img, x, y, box, box);
    }
  }
  return canvas;
}

export async function exportQrPdf(canvas, label = 'Formzilo QR Code') {
  const { jsPDF } = await loadJsPdf();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const dataUrl = canvas.toDataURL('image/png');
  const pageW = doc.internal.pageSize.getWidth();
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(label, pageW / 2, 90, { align: 'center' });
  doc.addImage(dataUrl, 'PNG', (pageW - 240) / 2, 120, 240, 240);
  return new Uint8Array(doc.output('arraybuffer'));
}
