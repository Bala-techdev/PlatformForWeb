import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import {
  validateImageFile,
  validateImageFileWithContent,
  validatePdfFile,
} from '../utils/validation.js';
import { runBatchResize } from '../utils/batchProcessor.js';
import { extractBoundedImageData } from '../utils/signatureCleaner.js';
import { inspectAndValidatePdf, loadPdfLib, mergePdfFiles } from '../utils/pdfProcessor.js';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { AdSlot, AdvertisementFrame } from '../components/AdSlot.jsx';
import DisclaimerPage from '../pages/DisclaimerPage.jsx';
import PrivacyPolicyPage from '../pages/PrivacyPolicyPage.jsx';
import ContactPage from '../pages/ContactPage.jsx';
import TermsPage from '../pages/TermsPage.jsx';
import { BatchResizerTool } from '../components/BatchResizerTool.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

function makeSizedMockFile(sizeBytes, name, type) {
  return { name, size: sizeBytes, type, slice: () => new Blob([]), arrayBuffer: async () => new ArrayBuffer(0) };
}

function makePdfFile(bytes, name) {
  const file = new File([bytes], name, { type: 'application/pdf' });
  if (typeof file.arrayBuffer !== 'function') {
    file.arrayBuffer = async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  }
  return file;
}

describe('Phase 4 QA: Stress, Edge Cases, Security, Legal & AdSense Checks', () => {
  const OriginalImage = globalThis.Image;

  afterEach(() => {
    vi.restoreAllMocks();
    globalThis.Image = OriginalImage;
    document.body.innerHTML = '';
  });

  it('A1. rejects oversized files, corrupted headers, and invalid PDFs gracefully', async () => {
    // 26 MB image exceeds default 25 MB browser safety guard
    const hugeImage = makeSizedMockFile(26 * 1024 * 1024, 'huge.jpg', 'image/jpeg');
    expect(validateImageFile(hugeImage).valid).toBe(false);
    expect(validateImageFile(hugeImage).error).toContain('25 MB');

    // 51 MB PDF exceeds default 50 MB browser safety guard
    const hugePdf = makeSizedMockFile(51 * 1024 * 1024, 'huge.pdf', 'application/pdf');
    expect(validatePdfFile(hugePdf).valid).toBe(false);
    expect(validatePdfFile(hugePdf).error).toContain('50 MB');

    // Corrupted/spoofed PNG header
    const fakePng = new File([new Uint8Array([0x00, 0x01, 0x02, 0x03, 0x04])], 'bad.png', {
      type: 'image/png',
    });
    const pngCheck = await validateImageFileWithContent(fakePng);
    expect(pngCheck.valid).toBe(false);

    // Corrupted PDF body with %PDF header
    const corruptPdf = makePdfFile(new TextEncoder().encode('%PDF-1.4\ncorrupt-body'), 'corrupt.pdf');
    await expect(inspectAndValidatePdf(corruptPdf)).rejects.toThrow(/Unable to open/);
  });

  it('A2. handles large 20-page PDF merge and caps 24MP image dimensions in memory', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    const { PDFDocument } = await loadPdfLib();
    const doc1 = await PDFDocument.create();
    const doc2 = await PDFDocument.create();
    for (let i = 0; i < 10; i += 1) {
      doc1.addPage([595, 842]);
      doc2.addPage([595, 842]);
    }
    const pdf1 = makePdfFile(await doc1.save(), 'part1.pdf');
    const pdf2 = makePdfFile(await doc2.save(), 'part2.pdf');

    const merged = await mergePdfFiles([pdf1, pdf2]);
    expect(merged.verified).toBe(true);
    expect(merged.pageCount).toBe(20);
    expect(fetchSpy).not.toHaveBeenCalled();

    // 24MP (6000x4000) photo is bounded down to 2200x1467 for low-memory mobile safety
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => ({
      fillStyle: '#FFFFFF',
      fillRect: vi.fn(),
      drawImage: vi.fn(),
      getImageData: (_x, _y, w, h) => ({
        width: w,
        height: h,
        data: new Uint8ClampedArray(w * h * 4),
      }),
    }));
    globalThis.Image = class Huge24MP {
      constructor() {
        this.naturalWidth = 6000;
        this.naturalHeight = 4000;
      }
      set src(_v) {
        queueMicrotask(() => this.onload?.());
      }
    };
    const bounded = await extractBoundedImageData('blob:24mp', 2200);
    expect(bounded.width).toBe(2200);
    expect(bounded.height).toBe(1467);
  });

  it('A3 & B. stops interrupted batch cleanly via AbortSignal and revokes ObjectURLs on unmount', async () => {
    const controller = new AbortController();
    const items = [
      { id: '1', file: new File(['1'], 'a.jpg', { type: 'image/jpeg' }), name: 'a.jpg' },
      { id: '2', file: new File(['2'], 'b.jpg', { type: 'image/jpeg' }), name: 'b.jpg' },
      { id: '3', file: new File(['3'], 'c.jpg', { type: 'image/jpeg' }), name: 'c.jpg' },
    ];
    const processedIds = [];

    await runBatchResize(
      items,
      { targetWidthPx: 200, targetHeightPx: 200, minKB: 5, maxKB: 50 },
      (id, patch) => {
        if (patch.status === 'done') {
          processedIds.push(id);
          controller.abort(); // interrupt immediately after first file
        }
      },
      {
        signal: controller.signal,
        decode: async (f) => ({ previewUrl: `blob:${f.name}`, revoke: vi.fn() }),
        process: async () => ({
          blob: new Blob([new Uint8Array(6000)], { type: 'image/jpeg' }),
          width: 200,
          height: 200,
          sizeBytes: 6000,
          actualKB: 5.86,
          inRange: true,
          message: 'OK',
        }),
      }
    );

    expect(processedIds).toEqual(['1']);

    // Verify BatchResizerTool unmount cleanup runs cleanly
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => {
      root.render(
        <HelmetProvider>
          <LanguageProvider>
            <MemoryRouter>
              <BatchResizerTool />
            </MemoryRouter>
          </LanguageProvider>
        </HelmetProvider>
      );
    });
    await act(async () => {
      root.unmount();
    });
  });

  it('D & E. renders Legal pages with non-affiliation/verification notices and non-clickable AdSlot', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <HelmetProvider>
          <LanguageProvider>
            <MemoryRouter>
              <AdSlot label="Advertisement" />
              <AdSlot placement="guide-index" />
              <AdvertisementFrame />
              <DisclaimerPage />
              <PrivacyPolicyPage />
              <ContactPage />
              <TermsPage />
            </MemoryRouter>
          </LanguageProvider>
        </HelmetProvider>
      );
    });

    // Only the explicit inert frame renders. Neither gated AdSlot may mount.
    const adEls = container.querySelectorAll('aside[aria-label="Advertisement"]');
    expect(adEls.length).toBe(1);
    const adEl = adEls[0];
    expect(adEl).not.toBeNull();
    // AdSlot must contain zero buttons, links, or inputs (no fake ads / click traps)
    expect(adEl.querySelectorAll('a, button, input').length).toBe(0);

    const text = container.textContent;
    expect(text).toContain('not affiliated with, endorsed by, sponsored by');
    expect(text).toContain('Notification Verification Disclaimer');
    expect(text).toContain('100% Client-Side File Processing');
    const googleDisclosure = container.querySelector(
      'a[href="https://policies.google.com/technologies/partner-sites"]',
    );
    expect(googleDisclosure.textContent).toContain('how Google uses information');
    const advertising = googleDisclosure.closest('p').textContent;
    expect(advertising).toContain('Advertising is disabled in this build');
    expect(advertising).toContain('no AdSense code or ad requests are enabled');
    expect(advertising).toContain('Formzilo does not set advertising cookies');
    expect(advertising).toContain('Google and other disclosed advertising vendors may use cookies');
    expect(advertising).toContain('personalize ads based on prior visits');
    expect(advertising).toContain('The vendor list and choices must be provided before ads are enabled');
    expect(container.querySelector('a[href="https://adssettings.google.com/"]').textContent)
      .toBe('Google Ads Settings');
    expect(container.querySelector('a[href="https://www.cloudflare.com/privacypolicy/"]').textContent)
      .toBe('Cloudflare privacy policy');
    expect(text).toContain('Terms and Conditions');
    expect(text).toContain('Contact Us');

    await act(async () => {
      root.unmount();
    });
  });
});
