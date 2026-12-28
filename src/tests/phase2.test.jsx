import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import {
  cleanSignatureImageData,
  extractBoundedImageData,
} from '../utils/signatureCleaner.js';
import { patchJpegDpi, readJpegDpiMetadata } from '../utils/jpegDpi.js';
import {
  buildPhotoSheetPdf,
  calculatePhotoSheetLayout,
  loadPdfLib,
  mergePdfFiles,
} from '../utils/pdfProcessor.js';
import { joinPhotoAndSignature } from '../utils/imageProcessor.js';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { PortalDirectory } from '../components/PortalDirectory.jsx';
import { prepare } from '../locales/runtime.js';
import { readBinaryBytes } from '../utils/validation.js';
import presetsData from '../data/presets.json';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// Real minimal 1x1 JPEG binary with JFIF APP0 header
const REAL_JFIF_JPEG = new Uint8Array([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, 0x00,
  0x48, 0x00, 0x48, 0x00, 0x00, 0xff, 0xdb, 0x00, 0x43, 0x00, 0x08, 0x06, 0x06, 0x07, 0x06,
  0x05, 0x08, 0x07, 0x07, 0x07, 0x09, 0x09, 0x08, 0x0a, 0x0c, 0x14, 0x0d, 0x0c, 0x0b, 0x0b,
  0x0c, 0x19, 0x12, 0x13, 0x0f, 0x14, 0x1d, 0x1a, 0x1f, 0x1e, 0x1d, 0x1a, 0x1c, 0x1c, 0x20,
  0x24, 0x2e, 0x27, 0x20, 0x22, 0x2c, 0x23, 0x1c, 0x1c, 0x28, 0x37, 0x29, 0x2c, 0x30, 0x31,
  0x34, 0x34, 0x34, 0x1f, 0x27, 0x39, 0x3d, 0x38, 0x32, 0x3c, 0x2e, 0x33, 0x34, 0x32, 0xff,
  0xc0, 0x00, 0x0b, 0x08, 0x00, 0x01, 0x00, 0x01, 0x01, 0x01, 0x11, 0x00, 0xff, 0xc4, 0x00,
  0x1f, 0x00, 0x00, 0x01, 0x05, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01, 0x00, 0x00, 0x00, 0x00,
  0x00, 0x00, 0x00, 0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08, 0x09, 0x0a, 0x0b,
  0xff, 0xc4, 0x00, 0xb5, 0x10, 0x00, 0x02, 0x01, 0x03, 0x03, 0x02, 0x04, 0x03, 0x05, 0x05,
  0x04, 0x04, 0x00, 0x00, 0x01, 0x7d, 0x01, 0x02, 0x03, 0x00, 0x04, 0x11, 0x05, 0x12, 0x21,
  0x31, 0x41, 0x06, 0x13, 0x51, 0x61, 0x07, 0x22, 0x71, 0x14, 0x32, 0x81, 0x91, 0xa1, 0x08,
  0x23, 0x42, 0xb1, 0xc1, 0x15, 0x52, 0xd1, 0xf0, 0x24, 0x33, 0x62, 0x72, 0x82, 0x09, 0x0a,
  0x16, 0x17, 0x18, 0x19, 0x1a, 0x25, 0x26, 0x27, 0x28, 0x29, 0x2a, 0x34, 0x35, 0x36, 0x37,
  0x38, 0x39, 0x3a, 0x43, 0x44, 0x45, 0x46, 0x47, 0x48, 0x49, 0x4a, 0x53, 0x54, 0x55, 0x56,
  0x57, 0x58, 0x59, 0x5a, 0x63, 0x64, 0x65, 0x66, 0x67, 0x68, 0x69, 0x6a, 0x73, 0x74, 0x75,
  0x76, 0x77, 0x78, 0x79, 0x7a, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89, 0x8a, 0x92, 0x93,
  0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9a, 0xa2, 0xa3, 0xa4, 0xa5, 0xa6, 0xa7, 0xa8, 0xa9,
  0xaa, 0xb2, 0xb3, 0xb4, 0xb5, 0xb6, 0xb7, 0xb8, 0xb9, 0xba, 0xc2, 0xc3, 0xc4, 0xc5, 0xc6,
  0xc7, 0xc8, 0xc9, 0xca, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8, 0xd9, 0xda, 0xe1, 0xe2,
  0xe3, 0xe4, 0xe5, 0xe6, 0xe7, 0xe8, 0xe9, 0xea, 0xf1, 0xf2, 0xf3, 0xf4, 0xf5, 0xf6, 0xf7,
  0xf8, 0xf9, 0xfa, 0xff, 0xda, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3f, 0x00, 0xfb, 0xd2,
  0x8a, 0x28, 0x03, 0xff, 0xd9,
]);

function makeFileWithArrayBuffer(bytes, name, type) {
  const file = new File([bytes], name, { type });
  if (typeof file.arrayBuffer !== 'function') {
    file.arrayBuffer = async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  }
  return file;
}

describe('Phase 2 Features & Real-File Tests', () => {
  const OriginalImage = globalThis.Image;

  afterEach(() => {
    vi.restoreAllMocks();
    globalThis.Image = OriginalImage;
    document.body.innerHTML = '';
  });

  it('1. Signature Background Cleaner converts shadows to pure white while preserving thin dark ink strokes', () => {
    // Construct 4x2 ImageData:
    // Pixel 0: shadowed grey paper (195, 198, 192)
    // Pixel 1: lighter off-white paper (225, 225, 220)
    // Pixel 2: dark core ink stroke (25, 25, 30)
    // Pixel 3: thin anti-aliased stroke edge (115, 118, 120)
    const width = 4;
    const height = 2;
    const raw = new Uint8ClampedArray([
      195, 198, 192, 255,
      225, 225, 220, 255,
      25, 25, 30, 255,
      115, 118, 120, 255,
      210, 210, 210, 255,
      215, 215, 215, 255,
      35, 35, 40, 255,
      125, 125, 125, 255,
    ]);
    const originalCopy = new Uint8ClampedArray(raw);

    const cleaned = cleanSignatureImageData(
      { width, height, data: raw },
      { strength: 55, contrast: 1.5, inkPreservation: 75 }
    );

    // Original buffer must remain untouched (lossless Undo/Reset)
    expect(raw).toEqual(originalCopy);

    // Paper background pixels must be pure white (#FFFFFF)
    expect(Array.from(cleaned.data.slice(0, 4))).toEqual([255, 255, 255, 255]);
    expect(Array.from(cleaned.data.slice(4, 8))).toEqual([255, 255, 255, 255]);

    // Dark ink stroke core must stay very dark
    expect(cleaned.data[8]).toBeLessThan(50);

    // Thin anti-aliased edge pixel must stay visibly darker than white (not wiped out)
    expect(cleaned.data[12]).toBeLessThan(180);
  });

  it('1b. Signature cleaner caps oversized phone scans in memory via extractBoundedImageData', async () => {
    const allocatedSizes = [];
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function () {
      allocatedSizes.push({ width: this.width, height: this.height });
      return {
        fillStyle: '#FFFFFF',
        fillRect: vi.fn(),
        drawImage: vi.fn(),
        getImageData: (_x, _y, w, h) => ({
          width: w,
          height: h,
          data: new Uint8ClampedArray(w * h * 4),
        }),
      };
    });

    globalThis.Image = class LargePhonePhoto {
      constructor() {
        this.naturalWidth = 4000;
        this.naturalHeight = 3000;
      }
      set src(_v) {
        queueMicrotask(() => this.onload?.());
      }
    };

    const res = await extractBoundedImageData('blob:large-sig', 2000);
    expect(res.width).toBe(2000);
    expect(res.height).toBe(1500);
    expect(allocatedSizes[0]).toEqual({ width: 2000, height: 1500 });
  });

  it('2. DPI Changer patches JPEG JFIF APP0 units and X/Y density losslessly for 200 & 300 DPI', () => {
    const initialMeta = readJpegDpiMetadata(REAL_JFIF_JPEG);
    expect(initialMeta.validJpeg).toBe(true);
    expect(initialMeta.xDensity).toBe(72);
    expect(initialMeta.pixelWidth).toBe(1);
    expect(initialMeta.pixelHeight).toBe(1);

    // Patch existing JFIF APP0 to 300 DPI
    const patched300 = patchJpegDpi(REAL_JFIF_JPEG, 300);
    const meta300 = readJpegDpiMetadata(patched300);
    expect(meta300.hasJfifApp0).toBe(true);
    expect(meta300.units).toBe(1);
    expect(meta300.xDensity).toBe(300);
    expect(meta300.yDensity).toBe(300);
    expect(meta300.pixelWidth).toBe(1);
    expect(meta300.pixelHeight).toBe(1);
    // Compressed JPEG image payload after JFIF segment is preserved byte-for-byte
    expect(patched300.subarray(20)).toEqual(REAL_JFIF_JPEG.subarray(20));

    // Also test inserting a JFIF APP0 header into a JPEG without one (e.g. EXIF-only camera JPEG)
    const noJfifJpeg = new Uint8Array(REAL_JFIF_JPEG.length - 18);
    noJfifJpeg.set(REAL_JFIF_JPEG.subarray(0, 2), 0);
    noJfifJpeg.set(REAL_JFIF_JPEG.subarray(20), 2);
    expect(readJpegDpiMetadata(noJfifJpeg).hasJfifApp0).toBe(false);

    const inserted200 = patchJpegDpi(noJfifJpeg, 200);
    const meta200 = readJpegDpiMetadata(inserted200);
    expect(meta200.hasJfifApp0).toBe(true);
    expect(meta200.units).toBe(1);
    expect(meta200.xDensity).toBe(200);
    expect(meta200.yDensity).toBe(200);
    expect(meta200.pixelWidth).toBe(1);
    expect(meta200.pixelHeight).toBe(1);
  });

  it('3. PDF Merger merges real multi-page PDF files and verifies total page count and bytes', async () => {
    const { PDFDocument } = await loadPdfLib();

    const docA = await PDFDocument.create();
    docA.addPage([595, 842]);
    docA.addPage([595, 842]);
    const bytesA = await docA.save();

    const docB = await PDFDocument.create();
    docB.addPage([595, 842]);
    docB.addPage([595, 842]);
    docB.addPage([595, 842]);
    const bytesB = await docB.save();

    const fileA = makeFileWithArrayBuffer(bytesA, 'marksheet.pdf', 'application/pdf');
    const fileB = makeFileWithArrayBuffer(bytesB, 'certificate.pdf', 'application/pdf');

    const merged = await mergePdfFiles([fileA, fileB]);
    expect(merged.verified).toBe(true);
    expect(merged.pageCount).toBe(5);
    expect(merged.sizeBytes).toBeGreaterThan(0);

    const parsedMerged = await PDFDocument.load(await readBinaryBytes(merged.blob));
    expect(parsedMerged.getPageCount()).toBe(5);

    // Reject spoofed/corrupted PDF
    const badFile = makeFileWithArrayBuffer(new Uint8Array([1, 2, 3, 4]), 'broken.pdf', 'application/pdf');
    await expect(mergePdfFiles([fileA, badFile])).rejects.toThrow(/not a valid PDF/i);
  });

  it('4. Photo + Signature Joiner supports vertical, horizontal, background color, and custom dimensions', async () => {
    const drawLogs = [];
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => ({
      fillStyle: '',
      imageSmoothingEnabled: true,
      imageSmoothingQuality: 'high',
      fillRect: vi.fn(),
      drawImage: (...args) => drawLogs.push(args),
    }));
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((cb) => {
      cb(new Blob([new Uint8Array(4096)], { type: 'image/jpeg' }));
    });

    globalThis.Image = class MockPairImg {
      constructor() {
        this.naturalWidth = 300;
        this.naturalHeight = 360;
      }
      set src(val) {
        if (val.includes('sig')) {
          this.naturalWidth = 300;
          this.naturalHeight = 100;
        }
        queueMicrotask(() => this.onload?.());
      }
    };

    const verticalRes = await joinPhotoAndSignature({
      photoSrc: 'blob:photo',
      signatureSrc: 'blob:sig',
      layout: 'vertical',
      spacingPx: 20,
      marginPx: 16,
      backgroundColor: '#F8FAFC',
    });
    expect(verticalRes.width).toBeGreaterThan(300);
    expect(verticalRes.height).toBeGreaterThan(400);

    const customHoriz = await joinPhotoAndSignature({
      photoSrc: 'blob:photo',
      signatureSrc: 'blob:sig',
      layout: 'horizontal',
      spacingPx: 12,
      marginPx: 10,
      customWidthPx: 600,
      customHeightPx: 300,
    });
    expect(customHoriz.width).toBe(600);
    expect(customHoriz.height).toBe(300);
    expect(customHoriz.sizeBytes).toBe(4096);
    expect(drawLogs.length).toBe(4);
  });

  it('5. Passport Photo Sheet Maker generates real A4 & 4x6 multi-page PDFs with cut guides and DPI', async () => {
    const a4Grid = calculatePhotoSheetLayout({
      paperSize: 'a4',
      orientation: 'portrait',
      marginMm: 8,
      gapMm: 4,
      photoWidthMm: 35,
      photoHeightMm: 45,
    });
    expect(a4Grid.perSheetCapacity).toBeGreaterThanOrEqual(20);

    const sheet4x6Grid = calculatePhotoSheetLayout({
      paperSize: '4x6',
      orientation: 'portrait',
      marginMm: 6,
      gapMm: 3,
      photoWidthMm: 35,
      photoHeightMm: 45,
    });
    expect(sheet4x6Grid.perSheetCapacity).toBe(4);

    // Generate 10 copies on 4x6 -> must paginate cleanly across 3 sheets (4 + 4 + 2)
    const sheetPdf = await buildPhotoSheetPdf({
      encodedPhoto: { jpegBytes: REAL_JFIF_JPEG, width: 413, height: 531 },
      paperSize: '4x6',
      orientation: 'portrait',
      copies: 10,
      marginMm: 6,
      gapMm: 3,
      photoWidthMm: 35,
      photoHeightMm: 45,
      dpi: 300,
      cutGuides: true,
    });

    expect(sheetPdf.verified).toBe(true);
    expect(sheetPdf.copiesPlaced).toBe(10);
    expect(sheetPdf.pageCount).toBe(3);

    const { PDFDocument } = await loadPdfLib();
    const loaded = await PDFDocument.load(await readBinaryBytes(sheetPdf.blob));
    expect(loaded.getPageCount()).toBe(3);
  });

  it('6. International Visa Presets render in PortalDirectory on mobile viewport with official source metadata and F4 safe mode', async () => {
    await prepare('en', false);
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 375 });
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <HelmetProvider>
          <LanguageProvider initialLanguage="en" directory={false}>
            <MemoryRouter>
              <PortalDirectory />
            </MemoryRouter>
          </LanguageProvider>
        </HelmetProvider>
      );
    });

    const intlTab = Array.from(container.querySelectorAll('[role="tab"]')).find(
      (el) => el.textContent === 'International'
    );
    expect(intlTab).toBeTruthy();

    await act(async () => {
      intlTab.click();
    });

    const text = container.textContent;
    expect(text).toContain('US DS-160');
    expect(text).toContain('UK Passport');
    expect(text).toContain('Schengen Visa');
    expect(text).toContain('Canada IRCC');
    expect(text).not.toContain('portal-category:');
    expect(text).not.toContain('document-slot:');
    expect(text).toContain('photo: manual safe mode');
    expect(container.querySelectorAll('[title="Unverified — confirm in active official notification"]'))
      .toHaveLength(6);

    const intlPresets = presetsData.presets.filter((p) => p.category === 'International');
    expect(intlPresets).toHaveLength(6);
    intlPresets.forEach((p) => {
      expect(p.officialSourceUrl).toMatch(/^https:\/\//);
      if (p.lastVerified) {
        expect(p.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    });

    await act(async () => {
      root.unmount();
    });
  });
});
