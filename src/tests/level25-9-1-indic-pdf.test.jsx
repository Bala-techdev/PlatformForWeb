import { describe, expect, it, vi, afterEach } from 'vitest';
import { Document, Packer, Paragraph, PageBreak, Table, TableRow, TableCell, TextRun } from 'docx';
import { PDFDocument } from 'pdf-lib';
import {
  analyzeTextScripts,
  convertDocxToPdf,
  convertPlainTextToPdf,
  INDIC_VISUAL_FALLBACK_LIMITATION,
  sanitizeHtmlPreview,
} from '../utils/wordToPdf.js';

async function buildDocxBuffer(children) {
  const doc = new Document({ sections: [{ children }] });
  const buf = await Packer.toBuffer(doc);
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
}

describe('Level 25.9.1 — T066 Indic Word-to-PDF safeguards and routing', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('classifies English, Tamil, Hindi, mixed, rupee, and unsupported scripts accurately', () => {
    expect(analyzeTextScripts('Alpha1 Beta2 smart quotes \u201chello\u201d \u2013 fine.')).toMatchObject({
      hasTamil: false,
      hasDevanagari: false,
      hasRupee: false,
      needsVisualIndicRendering: false,
      hasUnsupportedScript: false,
      detectedScripts: [],
    });

    expect(analyzeTextScripts('தமிழ் மொழி • வணக்கம் உலகம் • தமிழ்நாடு அரசு')).toMatchObject({
      hasTamil: true,
      hasDevanagari: false,
      needsVisualIndicRendering: true,
      hasUnsupportedScript: false,
      detectedScripts: ['Tamil'],
    });

    expect(analyzeTextScripts('हिन्दी भाषा। नमस्ते भारत।')).toMatchObject({
      hasTamil: false,
      hasDevanagari: true,
      needsVisualIndicRendering: true,
      hasUnsupportedScript: false,
      detectedScripts: ['Devanagari (Hindi)'],
    });

    expect(
      analyzeTextScripts([
        { type: 'p', text: 'Alpha1' },
        { type: 'table', rows: [['தமிழ்', 'हिन्दी ₹250']] },
      ])
    ).toMatchObject({
      hasTamil: true,
      hasDevanagari: true,
      hasRupee: true,
      needsVisualIndicRendering: true,
      hasUnsupportedScript: false,
      detectedScripts: ['Tamil', 'Devanagari (Hindi)'],
    });

    expect(analyzeTextScripts('తెలుగు భాష')).toMatchObject({
      hasUnsupportedScript: true,
      unsupportedScripts: ['Telugu'],
    });

    expect(analyzeTextScripts('বাংলা ভাষা')).toMatchObject({
      hasUnsupportedScript: true,
      unsupportedScripts: ['Bengali'],
    });
  });

  it('keeps English-only DOCX on the selectable vector-text PDF path', async () => {
    const ab = await buildDocxBuffer([
      new Paragraph({ text: 'Synthetic English Control' }),
      new Paragraph({ text: 'Alpha1 Beta2 — selectable text check.' }),
      new Paragraph({ children: [new PageBreak(), new TextRun('Second page text.')] }),
    ]);

    const out = await convertDocxToPdf(ab, { pageSize: 'a4', marginPt: 54 });
    expect(out.renderMode).toBe('vector-text');
    expect(out.selectableText).toBe(true);
    expect(out.detectedScripts).toEqual([]);
    expect(out.limitations).toBe('');
    expect(out.htmlPreview).not.toContain('FORMZILO_PAGE_BREAK');
    expect(new TextDecoder('ascii').decode(out.pdfBytes.slice(0, 5))).toBe('%PDF-');
    const parsedPdf = await PDFDocument.load(out.pdfBytes);
    expect(parsedPdf.getPageCount()).toBe(2);

    const plainBytes = await convertPlainTextToPdf('Plain English paragraph.\n\nSecond paragraph.');
    expect(plainBytes).toBeInstanceOf(Uint8Array);
    expect(new TextDecoder('ascii').decode(plainBytes.slice(0, 5))).toBe('%PDF-');
  });

  it('refuses to silently export corrupted Indic bytes when browser FontFace is unavailable', async () => {
    const originalFontFace = globalThis.FontFace;
    vi.stubGlobal('FontFace', undefined);
    try {
      const ab = await buildDocxBuffer([
        new Paragraph({ text: 'Alpha1 தமிழ் हिन्दी' }),
      ]);
      await expect(convertDocxToPdf(ab)).rejects.toMatchObject({
        code: 'INDIC_BROWSER_REQUIRED',
      });
      await expect(convertPlainTextToPdf('தமிழ் மொழி')).rejects.toMatchObject({
        code: 'INDIC_BROWSER_REQUIRED',
      });
    } finally {
      if (originalFontFace !== undefined) {
        vi.stubGlobal('FontFace', originalFontFace);
      }
    }
  });

  it('blocks unsupported non-bundled scripts with an honest error instead of mojibake', async () => {
    const ab = await buildDocxBuffer([
      new Paragraph({ text: 'తెలుగు భాష — నమస్కారం' }),
    ]);
    await expect(convertDocxToPdf(ab)).rejects.toMatchObject({
      code: 'UNSUPPORTED_SCRIPT',
      message: expect.stringContaining('Telugu'),
    });
  });

  it('uses visual-fallback mode with lazy script-specific FontFace loading and disclosure metadata', async () => {
    const requestedUrls = [];
    class MockFontFace {
      constructor(family, source, descriptors) {
        this.family = family;
        this.source = source;
        this.descriptors = descriptors;
        requestedUrls.push(source);
      }
      async load() {
        return this;
      }
    }
    vi.stubGlobal('FontFace', MockFontFace);

    const addedFonts = [];
    Object.defineProperty(document, 'fonts', {
      configurable: true,
      value: {
        add: (f) => addedFonts.push(f),
        ready: Promise.resolve(),
      },
    });

    const drawnTexts = [];
    const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=';
    const mockCtx = {
      font: '',
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      textAlign: 'left',
      textBaseline: 'alphabetic',
      setTransform: vi.fn(),
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      drawImage: vi.fn(),
      measureText: (txt) => ({
        width: Array.from(String(txt || '')).length * 5,
        fontBoundingBoxAscent: 10,
        fontBoundingBoxDescent: 4,
      }),
      fillText: (txt) => {
        drawnTexts.push(String(txt));
      },
    };
    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag, opts) => {
      const el = origCreateElement(tag, opts);
      if (String(tag).toLowerCase() === 'canvas') {
        el.getContext = () => mockCtx;
        el.toDataURL = () => tinyPng;
      }
      return el;
    });

    // Tamil + Hindi mixed doc with table + page break
    const ab = await buildDocxBuffer([
      new Paragraph({ text: 'Alpha1 தமிழ் மொழி' }),
      new Paragraph({ text: 'हिन्दी भाषा — नमस्ते भारत' }),
      new Table({
        rows: [
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph('தமிழ்நாடு அரசு')] }),
              new TableCell({ children: [new Paragraph('₹250')] }),
            ],
          }),
        ],
      }),
      new Paragraph({ children: [new PageBreak(), new TextRun('வணக்கம் உலகம்')] }),
    ]);

    const out = await convertDocxToPdf(ab);
    expect(out.renderMode).toBe('visual-fallback');
    expect(out.selectableText).toBe(false);
    expect(out.detectedScripts).toEqual(['Tamil', 'Devanagari (Hindi)']);
    expect(out.limitations).toBe(INDIC_VISUAL_FALLBACK_LIMITATION);
    expect(out.warnings).toContain(INDIC_VISUAL_FALLBACK_LIMITATION);
    expect(out.htmlPreview).not.toContain('FORMZILO_PAGE_BREAK');
    expect(new TextDecoder('ascii').decode(out.pdfBytes.slice(0, 5))).toBe('%PDF-');
    const parsedIndicPdf = await PDFDocument.load(out.pdfBytes);
    expect(parsedIndicPdf.getPageCount()).toBe(2);

    const joinedDrawn = drawnTexts.join(' | ');
    expect(joinedDrawn).toContain('தமிழ் மொழி');
    expect(joinedDrawn).toContain('हिन्दी भाषा');
    expect(joinedDrawn).toContain('வணக்கம் உலகம்');
    expect(joinedDrawn).toContain('தமிழ்நாடு அரசு');
    expect(joinedDrawn).toContain('₹250');
    expect(requestedUrls.some((u) => u.includes('NotoSansTamil-Regular.ttf'))).toBe(true);
    expect(requestedUrls.some((u) => u.includes('NotoSansDevanagari-Regular.ttf'))).toBe(true);
    expect(addedFonts.length).toBeGreaterThanOrEqual(4);
  });

  it('honors cancellation callback and keeps HTML preview sanitization intact', async () => {
    const ab = await buildDocxBuffer([new Paragraph({ text: 'Cancel check' })]);
    await expect(convertDocxToPdf(ab, { shouldCancel: () => true })).rejects.toMatchObject({
      code: 'CONVERSION_CANCELLED',
    });

    const sanitized = sanitizeHtmlPreview('<p onclick="x()">Safe</p><script>alert(1)</script><hr class="my-3" />');
    expect(sanitized).toContain('Safe');
    expect(sanitized).toContain('<hr');
    expect(sanitized).not.toMatch(/script|onclick/i);
  });
});
