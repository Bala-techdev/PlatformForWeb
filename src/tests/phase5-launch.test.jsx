import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { Layout } from '../components/Layout.jsx';
import { Navbar } from '../components/Navbar.jsx';
import { processImageToPng, processImageToTargetJpg } from '../utils/imageProcessor.js';
import { readJpegDpiMetadata } from '../utils/jpegDpi.js';
import { readBinaryBytes } from '../utils/validation.js';

import HomePage from '../pages/HomePage.jsx';
import ExamKitsPage from '../pages/ExamKitsPage.jsx';
import PresetPage from '../pages/PresetPage.jsx';
import CustomKbResizerPage from '../pages/CustomKbResizerPage.jsx';
import ImageToPdfPage from '../pages/ImageToPdfPage.jsx';
import PdfToolsPage from '../pages/PdfToolsPage.jsx';
import SignatureCleanerPage from '../pages/SignatureCleanerPage.jsx';
import DpiChangerPage from '../pages/DpiChangerPage.jsx';
import PdfMergerPage from '../pages/PdfMergerPage.jsx';
import PhotoSignatureJoinerPage from '../pages/PhotoSignatureJoinerPage.jsx';
import PhotoSheetMakerPage from '../pages/PhotoSheetMakerPage.jsx';
import BatchResizerPage from '../pages/BatchResizerPage.jsx';
import PhotoBackgroundPage from '../pages/PhotoBackgroundPage.jsx';
import ExamChecklistPage from '../pages/ExamChecklistPage.jsx';
import PresetBuilderPage from '../pages/PresetBuilderPage.jsx';
import AboutPage from '../pages/AboutPage.jsx';
import ContactPage from '../pages/ContactPage.jsx';
import PrivacyPolicyPage from '../pages/PrivacyPolicyPage.jsx';
import DisclaimerPage from '../pages/DisclaimerPage.jsx';
import TermsPage from '../pages/TermsPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const ALL_LAUNCH_ROUTES = [
  '/',
  '/exam-kits',
  '/exam-kits/ibps-po',
  '/exam-kits/us-ds-160',
  '/custom-kb-resizer',
  '/image-to-pdf',
  '/pdf-tools',
  '/signature-cleaner',
  '/dpi-changer',
  '/pdf-merger',
  '/photo-signature-joiner',
  '/passport-photo-sheet',
  '/batch-resizer',
  '/photo-background',
  '/exam-checklist',
  '/preset-builder',
  '/about',
  '/contact',
  '/privacy-policy',
  '/disclaimer',
  '/terms',
];

describe('Phase 5 Launch Audit: All Routes, SEO Titles, Landmarks & Console Errors', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('mounts every public route cleanly with zero console.error, unique SEO titles, and accessible landmarks', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const seenTitles = new Set();

    for (const routePath of ALL_LAUNCH_ROUTES) {
      document.title = '';
      document.head.innerHTML = '';
      const container = document.createElement('div');
      document.body.appendChild(container);
      const root = createRoot(container);

      await act(async () => {
        root.render(
          <HelmetProvider>
            <LanguageProvider>
              <MemoryRouter
                initialEntries={[routePath]}
                future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
              >
                <Layout>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/exam-kits" element={<ExamKitsPage />} />
                    <Route path="/exam-kits/:slug" element={<PresetPage />} />
                    <Route path="/custom-kb-resizer" element={<CustomKbResizerPage />} />
                    <Route path="/image-to-pdf" element={<ImageToPdfPage />} />
                    <Route path="/pdf-tools" element={<PdfToolsPage />} />
                    <Route path="/signature-cleaner" element={<SignatureCleanerPage />} />
                    <Route path="/dpi-changer" element={<DpiChangerPage />} />
                    <Route path="/pdf-merger" element={<PdfMergerPage />} />
                    <Route path="/photo-signature-joiner" element={<PhotoSignatureJoinerPage />} />
                    <Route path="/passport-photo-sheet" element={<PhotoSheetMakerPage />} />
                    <Route path="/batch-resizer" element={<BatchResizerPage />} />
                    <Route path="/photo-background" element={<PhotoBackgroundPage />} />
                    <Route path="/exam-checklist" element={<ExamChecklistPage />} />
                    <Route path="/preset-builder" element={<PresetBuilderPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                    <Route path="/disclaimer" element={<DisclaimerPage />} />
                    <Route path="/terms" element={<TermsPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </Layout>
              </MemoryRouter>
            </LanguageProvider>
          </HelmetProvider>
        );
      });

      // Verify landmark structure & visible H1
      expect(container.querySelector('header'), `Missing <header> on ${routePath}`).not.toBeNull();
      expect(container.querySelector('main#main-content'), `Missing <main> on ${routePath}`).not.toBeNull();
      expect(container.querySelector('footer'), `Missing <footer> on ${routePath}`).not.toBeNull();
      const h1 = container.querySelector('h1');
      expect(h1 && h1.textContent.trim().length > 0, `Missing <h1> on ${routePath}`).toBe(true);

      // Flush react-helmet-async deferred requestAnimationFrame head commit
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 25));
      });

      // Verify unique SEO title, meta description & canonical in document.head
      const titleStr = document.title;
      const canonicalHref =
        document.head.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
      const metaDesc =
        document.head.querySelector('meta[name="description"]')?.getAttribute('content') || '';
      expect(titleStr.trim().length, `Empty <title> on ${routePath}`).toBeGreaterThan(0);
      expect(seenTitles.has(titleStr), `Duplicate <title> on ${routePath}: ${titleStr}`).toBe(false);
      seenTitles.add(titleStr);
      expect(metaDesc.trim().length, `Missing meta description on ${routePath}`).toBeGreaterThan(0);
      expect(canonicalHref, `Missing canonical on ${routePath}`).toContain(routePath === '/' ? '/' : routePath);

      await act(async () => {
        root.unmount();
      });
      container.remove();
    }

    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('auto-patches JFIF DPI in processImageToTargetJpg, exports PNG in processImageToPng, and supports Tools dropdown & HomePage FAQ', async () => {
    const OriginalImage = globalThis.Image;
    try {
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => ({
        fillStyle: '#FFFFFF',
        imageSmoothingEnabled: true,
        imageSmoothingQuality: 'high',
        fillRect: vi.fn(),
        translate: vi.fn(),
        rotate: vi.fn(),
        drawImage: vi.fn(),
      }));
      globalThis.Image = class MockImg {
        constructor() {
          this.naturalWidth = 400;
          this.naturalHeight = 500;
        }
        set src(_v) {
          queueMicrotask(() => this.onload?.());
        }
      };

      // Construct a minimal JPEG header + padded payload sized ~25 KB
      const encoder = async (_canvas, _mime, quality) => {
        const len = Math.round(12000 + quality * 30000);
        const bytes = new Uint8Array(len);
        bytes.set([
          0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00,
          0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xff, 0xda,
        ]);
        return new Blob([bytes], { type: 'image/jpeg' });
      };

      const jpgRes = await processImageToTargetJpg({
        imageSrc: 'blob:test',
        targetWidthPx: 200,
        targetHeightPx: 230,
        minKB: 20,
        maxKB: 40,
        dpi: 300,
        encoder,
      });

      expect(jpgRes.inRange).toBe(true);
      expect(jpgRes.dpi).toBe(300);
      const dpiMeta = readJpegDpiMetadata(await readBinaryBytes(jpgRes.blob));
      expect(dpiMeta.units).toBe(1);
      expect(dpiMeta.xDensity).toBe(300);
      expect(dpiMeta.yDensity).toBe(300);

      // PNG preset mode
      vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((cb, mime) => {
        cb(new Blob([new Uint8Array(18 * 1024)], { type: mime }));
      });
      const pngRes = await processImageToPng({
        imageSrc: 'blob:test',
        targetWidthPx: 300,
        targetHeightPx: 400,
        minKB: 10,
        maxKB: 50,
      });
      expect(pngRes.format).toBe('image/png');
      expect(pngRes.width).toBe(300);
      expect(pngRes.height).toBe(400);
      expect(pngRes.inRange).toBe(true);

      // Navbar Tools dropdown + HomePage Privacy Band & FAQ
      const container = document.createElement('div');
      document.body.appendChild(container);
      const root = createRoot(container);

      await act(async () => {
        root.render(
          <HelmetProvider>
            <LanguageProvider>
              <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <Navbar />
                <HomePage />
              </MemoryRouter>
            </LanguageProvider>
          </HelmetProvider>
        );
      });

      const toolsBtn = Array.from(container.querySelectorAll('button')).find((b) =>
        b.textContent.includes('Tools')
      );
      expect(toolsBtn).toBeTruthy();
      await act(async () => {
        toolsBtn.click();
      });
      expect(container.querySelector('[role="menu"]')).not.toBeNull();
      expect(container.textContent).toContain('Signature Background Cleaner');
      expect(container.textContent).toContain('Your Documents Stay Yours.');
      expect(container.textContent).toContain('Frequently Asked Questions');

      await act(async () => {
        root.unmount();
      });
    } finally {
      globalThis.Image = OriginalImage;
    }
  });
});
