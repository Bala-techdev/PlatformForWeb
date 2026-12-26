import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { ConsentProvider } from '../context/ConsentContext.jsx';
import { Layout } from '../components/Layout.jsx';
import { PdfPageNumbersTool } from '../components/PdfPageNumbersTool.jsx';
import { PdfMergerTool } from '../components/PdfMergerTool.jsx';
import { PdfWatermarkTool } from '../components/PdfWatermarkTool.jsx';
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
  extractPdfTableRows,
} from '../utils/dataCleaner.js';
import {
  analyzeTextStats,
  cleanExtraSpacesText,
  convertTextCase,
  fixPdfLineBreaksText,
  removeBlankLinesText,
} from '../utils/wordCounter.js';
import {
  buildDocxFromPages,
  clusterTextItemsIntoBlocks,
  extractPdfStructure,
} from '../utils/pdfToWord.js';
import {
  addPageNumbersToPdf,
  addWatermarkToPdf,
  compressPdfLight,
} from '../utils/pdfCompressorEngine.js';
import { formatDocxInPlace, generateFormattedDocxFromText } from '../utils/docxFormatter.js';
import { loadPdfLib } from '../utils/pdfProcessor.js';
import * as pdfProcessor from '../utils/pdfProcessor.js';
import * as pdfJsLoader from '../utils/pdfJsLoader.js';
import { destroyPdfJsDocument, parsePageRangeString } from '../utils/pdfJsLoader.js';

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

  it('validates SEO metadata (title <= 60, description <= 160), lastVerified, and editorial depth for all 21 Document Tools', () => {
    expect(DOCUMENT_TOOLS.length).toBe(21);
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
      '/pdf-compressor',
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
      if (route === '/pdf-compressor') {
        const targetLink = [...rootContainer.querySelectorAll('a')].find((link) =>
          link.textContent.includes('PDF Merger')
        );
        expect(targetLink?.getAttribute('href')).toBe('/pdf-merger');
      }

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

  it('cleans up PDF.js documents across API variants without throwing', async () => {
    const cleanup = vi.fn().mockResolvedValue(undefined);
    await expect(
      destroyPdfJsDocument({ cleanup }, {
        destroy: vi.fn().mockResolvedValue(undefined),
      })
    ).resolves.toBeUndefined();

    await expect(destroyPdfJsDocument({}, null)).resolves.toBeUndefined();

    await expect(
      destroyPdfJsDocument(
        {
          cleanup: vi.fn().mockRejectedValue(new Error('cleanup unavailable')),
          destroy: vi.fn().mockRejectedValue(new Error('destroy unavailable')),
        },
        { destroy: vi.fn().mockRejectedValue(new Error('i.destroy is not a function')) }
      )
    ).resolves.toBeUndefined();
  });

  it('extracts selectable PDF text without relying on a removed document destroy method', async () => {
    const cleanup = vi.fn().mockResolvedValue(undefined);
    const pageCleanup = vi.fn();
    const mockPdfDoc = {
      numPages: 1,
      getPermissions: vi.fn().mockResolvedValue(null),
      getPage: vi.fn().mockResolvedValue({
        getViewport: () => ({width: 595}),
        getTextContent: vi.fn().mockResolvedValue({
          items: [
            {
              str: 'PDF text extraction smoke test',
              transform: [1, 0, 0, 12, 50, 780],
              width: 180,
            },
          ],
        }),
        cleanup: pageCleanup,
      }),
      cleanup,
    };
    vi.spyOn(pdfJsLoader, 'loadPdfJs').mockResolvedValue({
      getDocument: () => ({ promise: Promise.resolve(mockPdfDoc) }),
    });

    const result = await extractPdfStructure(new Uint8Array([1, 2, 3]));
    expect(result.pageCount).toBe(1);
    expect(result.pages[0].plainText).toContain('PDF text extraction smoke test');
    expect(pageCleanup).toHaveBeenCalledOnce();
    expect(cleanup).toHaveBeenCalledOnce();
    const bytes = new Uint8Array([1, 2, 3]);
    expect(await extractPdfTableRows(bytes)).toMatchObject({
      pageCount: 1, rows: [['PDF text extraction smoke test']],
    });
    mockPdfDoc.getPermissions.mockResolvedValue(new Set());
    await expect(extractPdfTableRows(bytes)).rejects.toThrow(/permitted copy/);
    await expect(extractPdfStructure(bytes)).rejects.toThrow(/permitted copy/);
    expect(cleanup).toHaveBeenCalledTimes(4);
  });

  it('shows a numbered PDF preview before offering download and revokes its preview URL', async () => {
    const createObjectUrlDescriptor = Object.getOwnPropertyDescriptor(URL, 'createObjectURL');
    const revokeObjectUrlDescriptor = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL');
    const createObjectURL = vi.fn().mockReturnValue('blob:numbered-pdf-preview');
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: createObjectURL,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: revokeObjectURL,
    });
    const { PDFDocument } = await loadPdfLib();
    const doc = await PDFDocument.create();
    doc.addPage([300,400]);
    const fixture = await doc.save();

    rootContainer = document.createElement('div');
    document.body.appendChild(rootContainer);
    root = createRoot(rootContainer);

    try {
      await act(async () => {
        root.render(
          <MemoryRouter>
            <PdfPageNumbersTool />
          </MemoryRouter>
        );
      });

      const file = new File([fixture], 'sample.pdf', {
        type: 'application/pdf',
      });
      file.arrayBuffer = async () => fixture.slice().buffer;
      const fileInput = rootContainer.querySelector('input[type="file"]');
      Object.defineProperty(fileInput, 'files', { configurable: true, value: [file] });
      await act(async () => {
        fileInput.dispatchEvent(new Event('change', { bubbles: true }));
      });

      const applyButton = Array.from(rootContainer.querySelectorAll('button')).find((button) =>
        button.textContent.includes('Add Page Numbers')
      );
      await act(async () => {
        applyButton.click();
      });

      expect(rootContainer.querySelector('iframe[title="Numbered PDF preview"]')?.getAttribute('src'))
        .toBe('blob:numbered-pdf-preview');
      expect(rootContainer.textContent).toContain('Download Numbered PDF');

      await act(async () => {
        root.unmount();
      });
      root = null;
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:numbered-pdf-preview');
    } finally {
      if (root) {
        await act(async () => root.unmount());
        root = null;
      }
      rootContainer?.remove();
      rootContainer = null;
      if (createObjectUrlDescriptor) {
        Object.defineProperty(URL, 'createObjectURL', createObjectUrlDescriptor);
      } else {
        delete URL.createObjectURL;
      }
      if (revokeObjectUrlDescriptor) {
        Object.defineProperty(URL, 'revokeObjectURL', revokeObjectUrlDescriptor);
      } else {
        delete URL.revokeObjectURL;
      }
    }
  });

  it('shows a watermarked PDF preview before offering download and revokes its preview URL', async () => {
    const createObjectUrlDescriptor = Object.getOwnPropertyDescriptor(URL, 'createObjectURL');
    const revokeObjectUrlDescriptor = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL');
    const createObjectURL = vi.fn().mockReturnValue('blob:watermarked-pdf-preview');
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: createObjectURL,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: revokeObjectURL,
    });
    const { PDFDocument } = await loadPdfLib();
    const doc = await PDFDocument.create();
    doc.addPage([300,400]);
    const fixture = await doc.save();

    rootContainer = document.createElement('div');
    document.body.appendChild(rootContainer);
    root = createRoot(rootContainer);

    try {
      await act(async () => {
        root.render(
          <MemoryRouter>
            <PdfWatermarkTool />
          </MemoryRouter>
        );
      });

      const file = new File([fixture], 'sample.pdf', {
        type: 'application/pdf',
      });
      file.arrayBuffer = async () => fixture.slice().buffer;
      const fileInput = rootContainer.querySelector('input[type="file"]');
      Object.defineProperty(fileInput, 'files', { configurable: true, value: [file] });
      await act(async () => {
        fileInput.dispatchEvent(new Event('change', { bubbles: true }));
      });

      const applyButton = Array.from(rootContainer.querySelectorAll('button')).find((button) =>
        button.textContent.includes('Add Watermark to PDF')
      );
      await act(async () => {
        applyButton.click();
      });

      expect(
        rootContainer
          .querySelector('iframe[title="Watermarked PDF preview"]')
          ?.getAttribute('src')
      ).toBe('blob:watermarked-pdf-preview');
      expect(rootContainer.textContent).toContain('Download Watermarked PDF');

      await act(async () => {
        root.unmount();
      });
      root = null;
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:watermarked-pdf-preview');
    } finally {
      if (root) {
        await act(async () => root.unmount());
        root = null;
      }
      rootContainer?.remove();
      rootContainer = null;
      if (createObjectUrlDescriptor) {
        Object.defineProperty(URL, 'createObjectURL', createObjectUrlDescriptor);
      } else {
        delete URL.createObjectURL;
      }
      if (revokeObjectUrlDescriptor) {
        Object.defineProperty(URL, 'revokeObjectURL', revokeObjectUrlDescriptor);
      } else {
        delete URL.revokeObjectURL;
      }
    }
  });

  it('shows a merged PDF preview before offering download and revokes its preview URL', async () => {
    const createObjectUrlDescriptor = Object.getOwnPropertyDescriptor(URL, 'createObjectURL');
    const revokeObjectUrlDescriptor = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL');
    const createObjectURL = vi.fn().mockReturnValue('blob:merged-pdf-preview');
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: createObjectURL,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: revokeObjectURL,
    });
    vi.spyOn(pdfProcessor, 'inspectAndValidatePdf').mockImplementation(async (file) => ({
      pageCount: 1,
      sizeBytes: file.size,
    }));
    vi.spyOn(pdfProcessor, 'mergePdfFiles').mockResolvedValue({
      blob: new Blob([new Uint8Array([37, 80, 68, 70])], { type: 'application/pdf' }),
      pageCount: 2,
      actualKB: 0.01,
      sizeBytes: 4,
      verified: true,
    });
    vi.spyOn(pdfProcessor, 'verifyPdfOutputIntegrity').mockResolvedValue({
      valid: true,
      firstPageDimensions: { widthPt: 595, heightPt: 842 },
    });

    rootContainer = document.createElement('div');
    document.body.appendChild(rootContainer);
    root = createRoot(rootContainer);

    try {
      await act(async () => {
        root.render(
          <MemoryRouter>
            <PdfMergerTool />
          </MemoryRouter>
        );
      });

      const files = [
        new File([new Uint8Array([37, 80, 68, 70])], 'first.pdf', { type: 'application/pdf' }),
        new File([new Uint8Array([37, 80, 68, 70])], 'second.pdf', { type: 'application/pdf' }),
      ];
      const fileInput = rootContainer.querySelector('input[type="file"]');
      Object.defineProperty(fileInput, 'files', { configurable: true, value: files });
      await act(async () => {
        fileInput.dispatchEvent(new Event('change', { bubbles: true }));
      });

      const mergeButton = Array.from(rootContainer.querySelectorAll('button')).find((button) =>
        button.textContent.includes('Merge 2 PDFs')
      );
      await act(async () => {
        mergeButton.click();
      });

      expect(rootContainer.querySelector('iframe[title="Merged PDF preview"]')?.getAttribute('src'))
        .toBe('blob:merged-pdf-preview');
      expect(rootContainer.textContent).toContain('Download Merged PDF');

      await act(async () => {
        root.unmount();
      });
      root = null;
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:merged-pdf-preview');
    } finally {
      if (root) {
        await act(async () => root.unmount());
        root = null;
      }
      rootContainer?.remove();
      rootContainer = null;
      if (createObjectUrlDescriptor) {
        Object.defineProperty(URL, 'createObjectURL', createObjectUrlDescriptor);
      } else {
        delete URL.createObjectURL;
      }
      if (revokeObjectUrlDescriptor) {
        Object.defineProperty(URL, 'revokeObjectURL', revokeObjectUrlDescriptor);
      } else {
        delete URL.revokeObjectURL;
      }
    }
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
