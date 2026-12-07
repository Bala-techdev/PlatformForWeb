import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { Layout } from '../components/Layout.jsx';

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
});
