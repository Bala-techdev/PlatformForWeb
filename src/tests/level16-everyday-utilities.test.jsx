import { describe, it, expect } from 'vitest';
import {
  calculateFileSizeConversions,
  convertUnit,
  encodeCode39Bars,
  exportBulkCertificatesPdf,
  exportGuestWifiCardPdf,
  exportPrintableIdSheetPdf,
  generateCode39Svg,
  identifyFileFormatFromBytes,
  inspectDecodedQrContent,
  summarizeUpiDetails,
  verifyQrSettings,
} from '../utils/everydayUtilities.js';
import { buildQrPayload } from '../utils/qrGeneratorEngine.js';

describe('Level 16: QR and Everyday Utilities', () => {
  it('verifies QR readability warnings for low contrast, logos, small margin, and small size', () => {
    const good = verifyQrSettings({ darkColor: '#000000', lightColor: '#ffffff', errorCorrectionLevel: 'Q', margin: 4, size: 320, hasLogo: true });
    expect(good.ok).toBe(true);

    const bad = verifyQrSettings({ darkColor: '#aaaaaa', lightColor: '#ffffff', errorCorrectionLevel: 'L', margin: 0, size: 100, hasLogo: true });
    expect(bad.ok).toBe(false);
    expect(bad.warnings.length).toBeGreaterThanOrEqual(4);
  });

  it('safely inspects decoded QR content, blocks dangerous schemes, and escapes Wi-Fi payloads', () => {
    expect(inspectDecodedQrContent('javascript:alert(1)').kind).toBe('blocked-scheme');
    const urlInfo = inspectDecodedQrContent('https://formzilo.in');
    expect(urlInfo.kind).toBe('url');
    expect(urlInfo.warning.toLowerCase()).toContain('never opened');

    const upi = inspectDecodedQrContent('upi://pay?pa=store@okaxis&pn=BookShop&am=150.00&cu=INR');
    expect(upi.kind).toBe('upi');
    expect(upi.details.amount).toBe('150.00');

    const wifiPayload = buildQrPayload('wifi', { ssid: 'Home;Net', password: 'pw:1\\2', encryption: 'WPA' });
    expect(wifiPayload).toContain('Home\\;Net');
    const wifiInfo = inspectDecodedQrContent(wifiPayload);
    expect(wifiInfo.kind).toBe('wifi');

    const upiConfirm = summarizeUpiDetails({ upiId: 'store@okaxis', payeeName: 'BookShop', amount: '150' });
    expect(upiConfirm.valid).toBe(true);
    expect(upiConfirm.amountText).toBe('₹150.00');
  });

  it('generates valid Code 39 barcodes, rejects unsupported characters, and identifies file formats by magic bytes', () => {
    expect(encodeCode39Bars('BAD@CHAR').ok).toBe(false);
    const svg = generateCode39Svg('FORMZILO-2026');
    expect(svg.ok).toBe(true);
    expect(svg.svg).toContain('<svg');
    expect(svg.svg).toContain('FORMZILO-2026');

    expect(identifyFileFormatFromBytes([0x89, 0x50, 0x4e, 0x47, 0x0d]).format).toBe('PNG');
    expect(identifyFileFormatFromBytes([0xff, 0xd8, 0xff, 0xe0]).format).toBe('JPEG');
    expect(identifyFileFormatFromBytes([0x25, 0x50, 0x44, 0x46, 0x2d]).format).toBe('PDF');
    expect(identifyFileFormatFromBytes([0x50, 0x4b, 0x03, 0x04, 0x14]).format).toBe('ZIP / Office');
  });

  it('converts file sizes (decimal vs binary) and offline units accurately', () => {
    const conv = calculateFileSizeConversions(1, 'MiB');
    expect(conv.bytes).toBe(1048576);
    expect(conv.kibBinary).toBe(1024);

    expect(convertUnit(2.54, 'length', 'cm', 'in')).toBe(1);
    expect(convertUnit(100, 'temperature', 'C', 'F')).toBe(212);
    expect(convertUnit(1, 'weight', 'kg', 'g')).toBe(1000);
  });

  it('exports valid printable Guest Wi-Fi Card, Bulk Certificates, and ID Sheet PDFs locally', async () => {
    const wifiPdf = await exportGuestWifiCardPdf({ ssid: 'GuestNet', password: 'demo-only', encryption: 'WPA' });
    expect(new TextDecoder().decode(wifiPdf.slice(0, 5))).toBe('%PDF-');

    const certsPdf = await exportBulkCertificatesPdf({ names: ['Aarav', 'Priya'] });
    expect(new TextDecoder().decode(certsPdf.slice(0, 5))).toBe('%PDF-');
    expect(certsPdf.byteLength).toBeGreaterThan(800);

    const idPdf = await exportPrintableIdSheetPdf([{ org: 'Club', name: 'Aarav', role: 'Member', idNumber: '001' }]);
    expect(new TextDecoder().decode(idPdf.slice(0, 5))).toBe('%PDF-');
  });
});
