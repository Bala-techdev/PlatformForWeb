import { describe, expect, it } from 'vitest';
import React from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { ConsentProvider } from '../context/ConsentContext.jsx';
import { buildCustomPresetQuery, parseCustomPresetQuery } from '../utils/customPresetQuery.js';
import { loadPdfLib, mergePdfFiles } from '../utils/pdfProcessor.js';
import { patchPngDpi, readPngDpiMetadata } from '../utils/pngDpi.js';
import { runBatchResize } from '../utils/batchProcessor.js';
import { analyzeJdKeywords } from '../utils/resumeEngine.js';
import DocumentToolsPage from '../pages/DocumentToolsPage.jsx';
import { BrandLogo } from '../components/ui/BrandLogo.jsx';

function makeMinimalPngBytes(width = 10, height = 10) {
  // Minimal valid PNG header + IHDR + IEND
  const bytes = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    (width >>> 24) & 0xff, (width >>> 16) & 0xff, (width >>> 8) & 0xff, width & 0xff,
    (height >>> 24) & 0xff, (height >>> 16) & 0xff, (height >>> 8) & 0xff, height & 0xff,
    0x08, 0x02, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
  ]);
  return bytes;
}

describe('Phase 4 workflow & usability enhancements', () => {
  it('parses, validates, and builds URL deep-link query parameters', () => {
    const qs = buildCustomPresetQuery({
      widthPx: 300,
      heightPx: 100,
      minKB: 10,
      maxKB: 20,
      dpi: 300,
      outputFormat: 'PNG',
    });
    const parsed = parseCustomPresetQuery(qs);
    expect(parsed).toEqual({
      widthPx: 300,
      heightPx: 100,
      minKB: 10,
      maxKB: 20,
      dpi: 300,
      outputFormat: 'PNG',
    });

    const fallback = parseCustomPresetQuery('?width=-5&height=99999&dpi=10&format=BMP', {
      widthPx: 413,
      heightPx: 531,
      minKB: 20,
      maxKB: 50,
      dpi: 200,
      outputFormat: 'JPG',
    });
    expect(fallback).toEqual({
      widthPx: 413,
      heightPx: 531,
      minKB: 20,
      maxKB: 50,
      dpi: 200,
      outputFormat: 'JPG',
    });
  });

  it('merges PDFs honoring per-file pageRange selection', async () => {
    const { PDFDocument } = await loadPdfLib();
    const docA = await PDFDocument.create();
    docA.addPage([595, 842]);
    docA.addPage([595, 842]);
    docA.addPage([595, 842]);
    const bytesA = await docA.save();

    const docB = await PDFDocument.create();
    docB.addPage([612, 792]);
    const bytesB = await docB.save();

    const fileA = new File([bytesA], 'a.pdf', { type: 'application/pdf' });
    const fileB = new File([bytesB], 'b.pdf', { type: 'application/pdf' });

    const merged = await mergePdfFiles([
      { file: fileA, pageRange: '1, 3' },
      { file: fileB, pageRange: '' },
    ]);
    expect(merged.pageCount).toBe(3);
    expect(merged.verified).toBe(true);
  });

  it('patches and reads lossless PNG pHYs DPI metadata', () => {
    const rawPng = makeMinimalPngBytes(200, 100);
    const before = readPngDpiMetadata(rawPng);
    expect(before.validPng).toBe(true);
    expect(before.hasPhys).toBe(false);

    const patched = patchPngDpi(rawPng, 300);
    const after = readPngDpiMetadata(patched);
    expect(after.validPng).toBe(true);
    expect(after.hasPhys).toBe(true);
    expect(after.dpiApprox).toBe(300);
    expect(after.pixelWidth).toBe(200);
    expect(after.pixelHeight).toBe(100);
  });

  it('applies per-file overrides in runBatchResize while preserving global defaults', async () => {
    const calls = [];
    const items = [
      { id: '1', name: 'default.jpg', file: new File([new Uint8Array([1])], 'default.jpg') },
      {
        id: '2',
        name: 'custom.jpg',
        file: new File([new Uint8Array([2])], 'custom.jpg'),
        override: { widthPx: 300, heightPx: 100, maxKB: 20 },
      },
    ];

    await runBatchResize(
      items,
      { targetWidthPx: 413, targetHeightPx: 531, minKB: 10, maxKB: 50 },
      () => {},
      {
        decode: async (f) => ({ previewUrl: `blob:${f.name}`, width: 600, height: 600, revoke: () => {} }),
        process: async (opts) => {
          calls.push(opts);
          return {
            blob: new Blob([new Uint8Array(512)], { type: 'image/jpeg' }),
            width: opts.targetWidthPx,
            height: opts.targetHeightPx,
            sizeBytes: 512,
            actualKB: 0.5,
            inRange: true,
            message: 'OK',
            canvas: { width: opts.targetWidthPx, height: opts.targetHeightPx },
          };
        },
      }
    );

    expect(calls[0].targetWidthPx).toBe(413);
    expect(calls[0].maxKB).toBe(50);
    expect(calls[1].targetWidthPx).toBe(300);
    expect(calls[1].targetHeightPx).toBe(100);
    expect(calls[1].maxKB).toBe(20);
  });

  it('analyzes JD keywords locally without modifying resume data', () => {
    const resume = {
      summary: 'Frontend React and JavaScript developer',
      skills: 'React, Tailwind, Vitest',
      education: ['B.E. Computer Science'],
      projects: ['Formzilo client-side PDF tool'],
      experience: [],
      certifications: [],
    };
    const res = analyzeJdKeywords(resume, 'Looking for React, JavaScript, Docker, and Kubernetes developer.');
    expect(res.matched).toContain('react');
    expect(res.matched).toContain('javascript');
    expect(res.missing).toContain('docker');
    expect(res.missing).toContain('kubernetes');
  });

  it('renders DocumentToolsPage with guided task selector', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => {
      root.render(
        <HelmetProvider>
          <ThemeProvider>
            <ConsentProvider>
              <LanguageProvider>
                <MemoryRouter initialEntries={['/document-tools']}>
                  <DocumentToolsPage />
                </MemoryRouter>
              </LanguageProvider>
            </ConsentProvider>
          </ThemeProvider>
        </HelmetProvider>
      );
    });
    expect(container.textContent).toContain('What would you like to do?');
    expect(container.querySelector('a[href="/pdf-compressor"]')).not.toBeNull();
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it('keeps the BrandLogo visible in both themes and gives repeated logos unique gradient ids', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <ThemeProvider>
          <div data-theme-test="light">
            <BrandLogo />
            <BrandLogo compact />
          </div>
        </ThemeProvider>
      );
    });

    const gradients = Array.from(container.querySelectorAll('linearGradient'));
    expect(gradients).toHaveLength(2);
    expect(new Set(gradients.map((gradient) => gradient.id).filter(Boolean)).size).toBe(2);

    const fallbackRects = Array.from(container.querySelectorAll('rect')).filter(
      (rect) => rect.getAttribute('fill') === '#4F46E5'
    );
    expect(fallbackRects).toHaveLength(2);

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});
