import { describe, expect, it } from 'vitest';
import React from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { ConsentProvider } from '../context/ConsentContext.jsx';
import { sanitizeFilename } from '../utils/download.js';
import { loadPdfLib, verifyPdfOutputIntegrity } from '../utils/pdfProcessor.js';
import { CustomCompressor } from '../components/CustomCompressor.jsx';
import ExamKitsPage from '../pages/ExamKitsPage.jsx';

describe('Phase 2 fixes: filenames, dark mode, and PDF integrity verification', () => {
  it('uses formzilo-output fallback in sanitizeFilename', () => {
    expect(sanitizeFilename('')).toBe('formzilo-output');
    expect(sanitizeFilename(null)).toBe('formzilo-output');
    expect(sanitizeFilename('  my file.pdf  ')).toBe('my-file.pdf');
  });

  it('verifies valid PDF output integrity and detects corrupt or mismatched page counts', async () => {
    const { PDFDocument } = await loadPdfLib();
    const doc = await PDFDocument.create();
    doc.addPage([595, 842]);
    doc.addPage([595, 842]);
    const pdfBytes = await doc.save();

    const ok = await verifyPdfOutputIntegrity(pdfBytes, { expectedPageCount: 2 });
    expect(ok.valid).toBe(true);
    expect(ok.pageCount).toBe(2);
    expect(ok.firstPageDimensions).toEqual({ widthPt: 595, heightPt: 842 });

    const mismatch = await verifyPdfOutputIntegrity(pdfBytes, { expectedPageCount: 3 });
    expect(mismatch.valid).toBe(false);
    expect(mismatch.error).toContain('Page count mismatch');

    const invalid = await verifyPdfOutputIntegrity(new Uint8Array([1, 2, 3, 4]));
    expect(invalid.valid).toBe(false);
  });

  it('renders CustomCompressor and ExamKitsPage with dark mode classes', async () => {
    for (const [Comp, route] of [
      [CustomCompressor, '/custom-kb-resizer'],
      [ExamKitsPage, '/exam-kits'],
    ]) {
      const container = document.createElement('div');
      document.body.appendChild(container);
      const root = createRoot(container);
      await act(async () => {
        root.render(
          <HelmetProvider>
            <ThemeProvider>
              <ConsentProvider>
                <LanguageProvider>
                  <MemoryRouter initialEntries={[route]}>
                    <Comp />
                  </MemoryRouter>
                </LanguageProvider>
              </ConsentProvider>
            </ThemeProvider>
          </HelmetProvider>
        );
      });
      expect(container.innerHTML).toContain('dark:bg-slate-900');
      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  });
});
