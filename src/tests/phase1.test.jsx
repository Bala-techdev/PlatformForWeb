import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import {
  applyNameAndDateStamp,
  calculateStampStripHeight,
  compressCanvasToTargetKb,
  getEffectivePhotoAspect,
  renderProcessedCanvas,
} from '../utils/imageProcessor.js';
import {
  assembleA4PdfFromJpegs,
  buildCompressedCertificatePdf,
  loadPdfLib,
} from '../utils/pdfProcessor.js';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { Navbar } from '../components/Navbar.jsx';
import { ExamKitWorkspace } from '../components/ExamKitWorkspace.jsx';
import presetsData from '../data/presets.json';

// Minimal valid 1x1 white JPEG binary (used for genuine pdf-lib embedding & byte verification)
const MINIMAL_VALID_JPEG = new Uint8Array([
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

function makeCanvasRecorder() {
  const calls = {
    drawImage: [],
    fillRect: [],
    fillText: [],
    fillStyles: [],
  };
  const ctx = {
    fillStyle: '#000000',
    font: '',
    textAlign: 'left',
    textBaseline: 'top',
    imageSmoothingEnabled: true,
    imageSmoothingQuality: 'high',
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    measureText: (text) => ({ width: String(text).length * 7 }),
    fillRect: (x, y, w, h) => {
      calls.fillRect.push({ x, y, w, h, fillStyle: ctx.fillStyle });
      calls.fillStyles.push(ctx.fillStyle);
    },
    drawImage: (...args) => calls.drawImage.push(args),
    fillText: (text, x, y, maxW) => calls.fillText.push({ text, x, y, maxW }),
  };
  return { ctx, calls };
}

function createFakeBlobOfSize(bytes) {
  return new Blob([new Uint8Array(bytes)], { type: 'image/jpeg' });
}

describe('Phase 1 Image, Stamp, Compression, PDF & Mobile UI Tests', () => {
  const OriginalImage = globalThis.Image;

  afterEach(() => {
    vi.restoreAllMocks();
    globalThis.Image = OriginalImage;
    document.body.innerHTML = '';
  });

  function setupCanvasAndImageStub(srcW = 1200, srcH = 1600) {
    const recorders = [];
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => {
      const rec = makeCanvasRecorder();
      recorders.push(rec);
      return rec.ctx;
    });

    globalThis.Image = class MockImage {
      constructor() {
        this.naturalWidth = srcW;
        this.naturalHeight = srcH;
        this.width = srcW;
        this.height = srcH;
      }
      set src(_val) {
        queueMicrotask(() => this.onload?.());
      }
    };

    return recorders;
  }

  it('5, 6, 7, 8. renders exact pixel dimensions for Photo, Signature, and Thumb crops', async () => {
    const recorders = setupCanvasAndImageStub(1000, 1000);

    // 5. Photo crop (200x230)
    const photoCanvas = await renderProcessedCanvas({
      imageSrc: 'blob:photo',
      cropAreaPixels: { x: 100, y: 50, width: 400, height: 460 },
      rotationDeg: 0,
      targetWidthPx: 200,
      targetHeightPx: 230,
    });
    expect(photoCanvas.width).toBe(200);
    expect(photoCanvas.height).toBe(230);

    // 6. Signature crop (140x60)
    const signCanvas = await renderProcessedCanvas({
      imageSrc: 'blob:sign',
      cropAreaPixels: { x: 20, y: 20, width: 420, height: 180 },
      rotationDeg: 90,
      targetWidthPx: 140,
      targetHeightPx: 60,
    });
    expect(signCanvas.width).toBe(140);
    expect(signCanvas.height).toBe(60);

    // 7. Thumb crop (240x240)
    const thumbCanvas = await renderProcessedCanvas({
      imageSrc: 'blob:thumb',
      cropAreaPixels: { x: 50, y: 50, width: 300, height: 300 },
      rotationDeg: 0,
      targetWidthPx: 240,
      targetHeightPx: 240,
    });
    expect(thumbCanvas.width).toBe(240);
    expect(thumbCanvas.height).toBe(240);

    // Verify drawImage routed exact cropped destination height into final canvas
    const thumbOutRecorder = recorders[recorders.length - 1];
    const finalDraw = thumbOutRecorder.calls.drawImage[0];
    expect(finalDraw.slice(5)).toEqual([0, 0, 240, 240]);
  });

  it('9. applies uppercase Name + DD-MM-YYYY Date strip and reserves strip height in composition', async () => {
    const recorders = setupCanvasAndImageStub(800, 1000);
    const stamp = {
      enabled: true,
      candidateName: 'arjun kumar',
      dateText: '2026-12-07',
      fontSizePx: 18,
    };

    const stripH = calculateStampStripHeight(354, stamp);
    expect(stripH).toBeGreaterThan(40);
    expect(getEffectivePhotoAspect(276, 354, stamp)).toBeCloseTo(276 / (354 - stripH), 4);

    const stampedCanvas = await renderProcessedCanvas({
      imageSrc: 'blob:tnpsc-photo',
      cropAreaPixels: { x: 0, y: 0, width: 800, height: 900 },
      targetWidthPx: 276,
      targetHeightPx: 354,
      stamp,
    });

    expect(stampedCanvas.width).toBe(276);
    expect(stampedCanvas.height).toBe(354);

    const outRecorder = recorders[recorders.length - 1];
    // Photo drawn strictly into upper photo area (354 - stripH)
    expect(outRecorder.calls.drawImage[0].slice(5)).toEqual([0, 0, 276, 354 - stripH]);
    // White bottom strip & border drawn
    expect(outRecorder.calls.fillRect.some((r) => r.fillStyle === '#FFFFFF' && r.y === 354 - stripH)).toBe(
      true
    );
    // Text stamped in uppercase + DD-MM-YYYY
    expect(outRecorder.calls.fillText.map((t) => t.text)).toEqual(['ARJUN KUMAR', '07-12-2026']);

    // Also test direct applyNameAndDateStamp helper
    const directRec = makeCanvasRecorder();
    applyNameAndDateStamp(directRec.ctx, 200, 260, {
      enabled: true,
      candidateName: 'priya',
      dateText: '07-12-2026',
      fontSizePx: 14,
    });
    expect(directRec.calls.fillText.map((t) => t.text)).toEqual(['PRIYA', '07-12-2026']);
  });

  it('10. compresses within minimum and maximum KB using adaptive binary search', async () => {
    const mockCanvas = { width: 200, height: 230 };
    // Monotonic size curve from ~4 KB at q=0.05 up to ~70 KB at q=0.98
    const encoder = async (_c, _mime, quality) => {
      const byteSize = Math.round(4096 + quality * 66000);
      return createFakeBlobOfSize(byteSize);
    };

    const res = await compressCanvasToTargetKb(mockCanvas, {
      minKB: 20,
      maxKB: 50,
      encoder,
    });

    expect(res.inRange).toBe(true);
    expect(res.status).toBe('in_range');
    expect(res.sizeBytes).toBeGreaterThanOrEqual(20 * 1024);
    expect(res.sizeBytes).toBeLessThanOrEqual(50 * 1024);
    expect(res.actualKB).toBeCloseTo(res.sizeBytes / 1024, 1);
  });

  it('11. reports impossible KB ranges honestly without false verification', async () => {
    const mockCanvas = { width: 200, height: 230 };

    // Case A: Image cannot reach minimum KB even at max quality
    const tinyEncoder = async () => createFakeBlobOfSize(6 * 1024);
    const belowMin = await compressCanvasToTargetKb(mockCanvas, {
      minKB: 20,
      maxKB: 50,
      encoder: tinyEncoder,
    });
    expect(belowMin.inRange).toBe(false);
    expect(belowMin.status).toBe('below_min');

    // Case B: Image cannot compress below maximum KB even at min quality
    const hugeEncoder = async () => createFakeBlobOfSize(80 * 1024);
    const aboveMax = await compressCanvasToTargetKb(mockCanvas, {
      minKB: 20,
      maxKB: 50,
      encoder: hugeEncoder,
    });
    expect(aboveMax.inRange).toBe(false);
    expect(aboveMax.status).toBe('above_max');
  });

  it('12, 13, 14. generates multi-page A4 PDF with pdf-lib and verifies final PDF byte size', async () => {
    const items = [
      { previewUrl: 'blob:cert-1' },
      { previewUrl: 'blob:cert-2' },
      { previewUrl: 'blob:cert-3' },
    ];

    const encodePage = async () => ({
      jpegBytes: MINIMAL_VALID_JPEG,
      width: 800,
      height: 1100,
    });

    // Direct assembly test
    const assembled = await assembleA4PdfFromJpegs([
      await encodePage(),
      await encodePage(),
      await encodePage(),
    ]);
    expect(assembled.pageCount).toBe(3);

    const { PDFDocument } = await loadPdfLib();
    const parsed = await PDFDocument.load(assembled.pdfBytes);
    expect(parsed.getPageCount()).toBe(3);

    // Verified under 100 KB target
    const passRes = await buildCompressedCertificatePdf(items, {
      targetKB: 100,
      encodePage,
    });
    expect(passRes.withinTarget).toBe(true);
    expect(passRes.pageCount).toBe(3);
    expect(passRes.sizeBytes).toBe(passRes.blob.size);
    expect(passRes.sizeBytes).toBeLessThanOrEqual(100 * 1024);

    // Impossible 1 KB PDF target: must report withinTarget: false honestly
    const failRes = await buildCompressedCertificatePdf(items, {
      targetKB: 1,
      encodePage,
    });
    expect(failRes.withinTarget).toBe(false);
    expect(failRes.sizeBytes).toBe(failRes.blob.size);
    expect(failRes.sizeBytes).toBeGreaterThan(1024);
  });

  it('15. renders responsive mobile navigation and ExamKitWorkspace slots cleanly', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    const ibpsPreset = presetsData.presets.find((p) => p.slug === 'ibps-po');
    expect(ibpsPreset).toBeTruthy();

    await act(async () => {
      root.render(
        <HelmetProvider>
          <LanguageProvider>
            <MemoryRouter>
              <Navbar />
              <ExamKitWorkspace preset={ibpsPreset} />
            </MemoryRouter>
          </LanguageProvider>
        </HelmetProvider>
      );
    });

    // Mobile drawer button present and toggles #mobile-navigation
    const menuBtn = container.querySelector('button[aria-controls="mobile-navigation"]');
    expect(menuBtn).not.toBeNull();
    expect(menuBtn.getAttribute('aria-expanded')).toBe('false');

    await act(async () => {
      menuBtn.click();
    });
    expect(menuBtn.getAttribute('aria-expanded')).toBe('true');
    expect(container.querySelector('#mobile-navigation')).not.toBeNull();

    // All 3 modes (Photo, Signature, Left Thumb Impression) rendered in tablist
    const tabs = Array.from(container.querySelectorAll('[role="tab"]')).map((el) => el.textContent);
    expect(tabs).toEqual(['Passport Photograph', 'Signature', 'Left Thumb Impression']);

    await act(async () => {
      root.unmount();
    });
  });
});
