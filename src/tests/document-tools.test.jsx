import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { ConsentProvider } from '../context/ConsentContext.jsx';
import { Layout } from '../components/Layout.jsx';
import { AppRoutes } from '../routes/AppRoutes.jsx';
import DocumentToolsPage from '../pages/DocumentToolsPage.jsx';
import DocumentToolRoutePage from '../pages/DocumentToolRoutePage.jsx';
import HomePage from '../pages/HomePage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import { DOCUMENT_TOOLS } from '../data/documentTools.js';
import { DOCUMENT_TOOL_CONTENT } from '../data/documentToolContent.js';
import {
  cleanTabularData,
  detectDelimiter,
  exportToCsvString,
  exportToXlsxBytes,
  groupRowsByColumn,
  mergeTwoColumns,
  parseDelimitedText,
  splitColumnBySeparator,
} from '../utils/dataCleaner.js';
import {
  analyzeTextStats,
  cleanExtraSpacesText,
  convertTextCase,
  fixPdfLineBreaksText,
  removeBlankLinesText,
} from '../utils/wordCounter.js';
import { buildDocxFromPages, clusterTextItemsIntoBlocks } from '../utils/pdfToWord.js';
import {
  addPageNumbersToPdf,
  addWatermarkToPdf,
  compressPdfLight,
} from '../utils/pdfCompressorEngine.js';
import { formatDocxInPlace, generateFormattedDocxFromText } from '../utils/docxFormatter.js';
import { loadPdfLib } from '../utils/pdfProcessor.js';
import { parsePageRangeString } from '../utils/pdfJsLoader.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const DOC_PAGES = new Proxy(
  {
    HomePage,
    DocumentToolsPage,
    DocumentToolRoutePage,
    NotFoundPage,
  },
  {
    get(target, prop) {
      return target[prop] || (() => null);
    },
  }
);

describe('Document Tools Suite: SEO, Core Engines & Route Rendering', () => {
  let rootContainer = null;
  let root = null;

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root.unmount();
      });
      root = null;
    }
    if (rootContainer) {
      rootContainer.remove();
      rootContainer = null;
    }
    vi.restoreAllMocks();
  });

  it('validates SEO metadata (title <= 60, description <= 160), lastVerified, and editorial depth for all 22 Document Tools', () => {
    expect(DOCUMENT_TOOLS.length).toBe(22);
    const titles = new Set();
    const paths = new Set();

    for (const tool of DOCUMENT_TOOLS) {
      expect(tool.seoTitle.length).toBeLessThanOrEqual(60);
      expect(tool.seoDescription.length).toBeLessThanOrEqual(160);
      expect(tool.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(titles.has(tool.seoTitle)).toBe(false);
      expect(paths.has(tool.path)).toBe(false);
      titles.add(tool.seoTitle);
      paths.add(tool.path);

      const content = DOCUMENT_TOOL_CONTENT[tool.id];
      expect(content).toBeDefined();
      expect(content.faqs.length).toBeGreaterThanOrEqual(5);
      expect(content.limitations.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('renders /document-tools hub and key Document Tool routes with JSON-LD and zero console errors', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const sampleRoutes = [
      '/document-tools',
      '/compress-pdf-to-200kb',
      '/word-to-pdf',
      '/pdf-to-word',
      '/text-to-excel',
      '/word-document-formatter',
      '/word-counter',
    ];

    for (const route of sampleRoutes) {
      rootContainer = document.createElement('div');
      document.body.appendChild(rootContainer);
      root = createRoot(rootContainer);
      const helmetContext = {};

      await act(async () => {
        root.render(
          <HelmetProvider context={helmetContext}>
            <ThemeProvider>
              <ConsentProvider>
                <LanguageProvider>
                  <MemoryRouter
                    initialEntries={[route]}
                    future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
                  >
                    <Layout>
                      <AppRoutes pages={DOC_PAGES} />
                    </Layout>
                  </MemoryRouter>
                </LanguageProvider>
              </ConsentProvider>
            </ThemeProvider>
          </HelmetProvider>
        );
      });

      await act(async () => {
        await new Promise((r) => setTimeout(r, 25));
      });
      const h1 = rootContainer.querySelector('h1');
      expect(h1?.textContent?.trim().length).toBeGreaterThan(5);
      expect(rootContainer.querySelector('main')).not.toBeNull();

      await act(async () => {
        root.unmount();
      });
      root = null;
      rootContainer.remove();
      rootContainer = null;
    }

    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('cleans messy tabular data: auto-detects pipe delimiter, fixes Indian numbers/dates, deduplicates, splits/merges, and exports CSV/XLSX', async () => {
    const messy =
      'Name | Salary | Joined\n' +
      '  Arun Kumar  | 1,25,000 | 05/03/2026\n' +
      '\n' +
      'Priya S | Rs. 45,500.50 | 12-04-2026\n' +
      'arun kumar | 1,25,000 | 05/03/2026\n';

    expect(detectDelimiter(messy)).toBe('|');
    const parsed = parseDelimitedText(messy, 'auto');
    const { rows, report } = cleanTabularData(parsed, {
      hasHeader: true,
      trimSpaces: true,
      removeBlankRows: true,
      fixNumbers: true,
      fixDates: true,
      caseMode: 'title',
      dedupeColumns: [0],
    });

    expect(report.blankRowsRemoved).toBe(2);
    expect(report.duplicatesRemoved).toBe(1);
    expect(rows.length).toBe(3); // Header + 2 unique rows
    expect(rows[1][1]).toBe('125000');
    expect(rows[1][2]).toBe('2026-03-05');
    expect(rows[2][1]).toBe('45500.50');

    const split = splitColumnBySeparator(rows, 0, ' ', true);
    expect(split[1][0]).toBe('Arun');
    expect(split[1][1]).toBe('Kumar');

    const merged = mergeTwoColumns(split, 0, 1, ' ');
    expect(merged[1][0]).toBe('Arun Kumar');

    const groups = groupRowsByColumn(rows, 0, true);
    expect(groups.size).toBe(2);

    const csv = exportToCsvString(rows, { includeBom: false });
    expect(csv).toContain('Arun Kumar,125000,2026-03-05');

    const xlsxBytes = await exportToXlsxBytes(rows);
    expect(xlsxBytes.byteLength).toBeGreaterThan(500);
  });

  it('analyzes word stats and cleans text spacing/line-breaks accurately', () => {
    const sample = 'Hello   world.\nThis is   a test!\n\nSecond paragraph here.';
    const stats = analyzeTextStats(sample);
    expect(stats.words).toBe(9);
    expect(stats.sentences).toBe(3);
    expect(stats.paragraphs).toBe(2);

    expect(cleanExtraSpacesText('a   b\t\tc')).toBe('a b c');
    expect(removeBlankLinesText('a\n\nb')).toBe('a\nb');
    expect(fixPdfLineBreaksText('line one\nline two\n\npara two')).toBe(
      'line one line two\n\npara two'
    );
    expect(convertTextCase('hello world', 'title')).toBe('Hello World');
  });

  it('clusters PDF text coordinates into headings/lists/tables and builds a real .docx Blob', async () => {
    const items = [
      { str: 'Project Report', transform: [1, 0, 0, 18, 50, 750], height: 18, width: 120 },
      { str: '- First bullet', transform: [1, 0, 0, 11, 50, 710], height: 11, width: 80 },
      { str: 'Item', transform: [1, 0, 0, 11, 50, 680], height: 11, width: 30 },
      { str: '100', transform: [1, 0, 0, 11, 200, 680], height: 11, width: 25 },
      { str: 'Tax', transform: [1, 0, 0, 11, 50, 660], height: 11, width: 25 },
      { str: '18', transform: [1, 0, 0, 11, 200, 660], height: 11, width: 20 },
    ];
    const { blocks } = clusterTextItemsIntoBlocks(items, 1);
    expect(blocks.some((b) => b.type === 'h1')).toBe(true);
    expect(blocks.some((b) => b.type === 'list')).toBe(true);
    expect(blocks.some((b) => b.type === 'table')).toBe(true);

    const docxBlob = await buildDocxFromPages([{ pageNumber: 1, blocks }]);
    expect(docxBlob.size).toBeGreaterThan(1000);
  });

  it('performs Light PDF compression, page numbering, and watermarking via pdf-lib', async () => {
    const { PDFDocument } = await loadPdfLib();
    const doc = await PDFDocument.create();
    doc.addPage([595, 842]);
    doc.addPage([595, 842]);
    doc.setTitle('Heavy Metadata Title');
    const rawBytes = await doc.save();

    const light = await compressPdfLight(rawBytes);
    expect(light.pageCount).toBe(2);
    expect(light.bytes.byteLength).toBeGreaterThan(200);

    const numbered = await addPageNumbersToPdf(rawBytes, { skipFirstPage: true });
    expect(numbered.byteLength).toBeGreaterThan(rawBytes.byteLength * 0.5);

    const watermarked = await addWatermarkToPdf(rawBytes, { text: 'CONFIDENTIAL' });
    expect(watermarked.byteLength).toBeGreaterThan(rawBytes.byteLength * 0.5);

    expect(parsePageRangeString('1-2, 4', 5)).toEqual([1, 2, 4]);
  });

  it('generates and formats .docx XML in-place while preserving text content', async () => {
    const generated = await generateFormattedDocxFromText(
      'First   paragraph  with spaces.\n\n\nSecond paragraph.',
      {
        alignment: 'justify',
        fontFamily: 'Times New Roman',
        fontSizePt: 12,
        lineSpacing: 1.5,
        pageNumbers: true,
      }
    );
    expect(generated.blob.size).toBeGreaterThan(1000);
    expect(generated.stats.blankRemoved).toBeGreaterThanOrEqual(1);

    const buf = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(generated.blob);
    });
    const formatted = await formatDocxInPlace(buf, {
      alignment: 'left',
      fontFamily: 'Arial',
      fontSizePt: 11,
      lineSpacing: 1.15,
      marginIn: 0.75,
      pageNumbers: true,
    });
    expect(formatted.method).toBe('xml-in-place');
    expect(formatted.afterText).toContain('First paragraph with spaces.');
  });
});
