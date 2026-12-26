import { createLocalOcr } from './localOcr.js';
import { destroyPdfJsDocument, loadPdfJs } from './pdfJsLoader.js';

let docxPromise = null;

export async function loadDocxLib() {
  if (!docxPromise) {
    docxPromise = import('docx');
  }
  return docxPromise;
}

function checkAborted(signal) {
  if (signal?.aborted) {
    throw new DOMException('Cancelled by user.', 'AbortError');
  }
}

/**
 * Pure helper: cluster pdf.js text items on one page into lines, headings, lists, and simple tables.
 */
export function clusterTextItemsIntoBlocks(items, pageNumber = 1) {
  const cleanItems = (items || [])
    .map((item) => {
      const str = String(item.str || '').trim();
      const tx = item.transform || [1, 0, 0, 12, 0, 0];
      const x = Number(tx[4]) || 0;
      const y = Number(tx[5]) || 0;
      const fontSize = Math.max(6, Math.abs(Number(tx[3]) || Number(item.height) || 11));
      const width = Number(item.width) || str.length * fontSize * 0.5;
      return { str, x, y, fontSize, width };
    })
    .filter((i) => i.str.length > 0);

  if (cleanItems.length === 0) {
    return { blocks: [], charCount: 0 };
  }

  // Median font size for heading detection
  const sortedSizes = cleanItems.map((i) => i.fontSize).sort((a, b) => a - b);
  const medianSize = sortedSizes[Math.floor(sortedSizes.length / 2)] || 11;

  // Group into lines by Y proximity (within ~0.45 * fontSize)
  const sorted = [...cleanItems].sort((a, b) => b.y - a.y || a.x - b.x);
  const lines = [];
  for (const item of sorted) {
    const tol = Math.max(4, item.fontSize * 0.45);
    const lastLine = lines[lines.length - 1];
    if (lastLine && Math.abs(lastLine.y - item.y) <= tol) {
      lastLine.items.push(item);
    } else {
      lines.push({ y: item.y, items: [item] });
    }
  }

  const blocks = [];
  let pendingTableRows = [];

  const flushTable = () => {
    if (pendingTableRows.length >= 2) {
      blocks.push({ type: 'table', rows: pendingTableRows, pageNumber });
    } else if (pendingTableRows.length === 1) {
      blocks.push({
        type: 'paragraph',
        text: pendingTableRows[0].join('   '),
        pageNumber,
      });
    }
    pendingTableRows = [];
  };

  for (const line of lines) {
    line.items.sort((a, b) => a.x - b.x);
    const maxFont = Math.max(...line.items.map((i) => i.fontSize));

    // Check for multi-column gap (> 28pt gap between adjacent items)
    const cells = [];
    let currentCell = line.items[0].str;
    for (let i = 1; i < line.items.length; i += 1) {
      const prev = line.items[i - 1];
      const curr = line.items[i];
      const gap = curr.x - (prev.x + prev.width);
      if (gap > 28) {
        cells.push(currentCell.trim());
        currentCell = curr.str;
      } else {
        currentCell += (gap > 2 ? ' ' : '') + curr.str;
      }
    }
    cells.push(currentCell.trim());

    if (cells.length >= 2) {
      pendingTableRows.push(cells);
      continue;
    }

    flushTable();
    const text = cells[0];
    if (!text) continue;

    if (/^([•●▪◦\-*]|\d+[.)])\s+/.test(text)) {
      blocks.push({
        type: 'list',
        text: text.replace(/^([•●▪◦\-*]|\d+[.)])\s+/, ''),
        ordered: /^\d+[.)]\s+/.test(text),
        pageNumber,
      });
    } else if (maxFont >= medianSize * 1.24 && text.length <= 120) {
      blocks.push({
        type: maxFont >= medianSize * 1.5 ? 'h1' : 'h2',
        text,
        pageNumber,
      });
    } else {
      blocks.push({ type: 'paragraph', text, pageNumber });
    }
  }
  flushTable();

  const charCount = cleanItems.reduce((sum, i) => sum + i.str.length, 0);
  return { blocks, charCount };
}

/**
 * Extract structured text & detect whether a PDF is scanned (lacks text layer).
 */
export async function extractPdfStructure(pdfBytes, { signal, onProgress } = {}) {
  const pdfjs = await loadPdfJs();
  const loadingTask = pdfjs.getDocument({ data: pdfBytes.slice() });
  let pdfDoc;
  try {
    pdfDoc = await loadingTask.promise;
    if (await pdfDoc.getPermissions()) throw new Error('Open a permitted copy with the current password first.');
    const pageCount = pdfDoc.numPages;
    const pages = [];
    let totalChars = 0;

    for (let p = 1; p <= pageCount; p += 1) {
      checkAborted(signal);
      const page = await pdfDoc.getPage(p);
      try {
        const content = await page.getTextContent();
        const { blocks, charCount } = clusterTextItemsIntoBlocks(content.items, p);
        totalChars += charCount;

        const plainText = blocks
          .map((b) =>
            b.type === 'table'
              ? b.rows.map((r) => r.join(' | ')).join('\n')
              : b.type === 'list'
                ? `- ${b.text}`
                : b.text
          )
          .join('\n\n');

        pages.push({ pageNumber: p, blocks, plainText, charCount });
        onProgress?.(Math.round((p / pageCount) * 100), `Extracted page ${p} of ${pageCount}`);
      } finally {
        page.cleanup?.();
      }
    }

    const isScanned = totalChars < Math.max(15, pageCount * 15);
    return { pageCount, pages, totalChars, isScanned };
  } finally {
    await destroyPdfJsDocument(pdfDoc, loadingTask);
  }
}

/**
 * Run client-side Tesseract.js OCR on a scanned PDF.
 * Supports English (eng), Tamil (tam), Hindi (hin) — language packs are cached by browser.
 */
export async function runPdfOcr(
  pdfBytes,
  { lang = 'eng', accuracyMode = 'fast', signal, onProgress } = {}
) {
  const pdfjs = await loadPdfJs();
  const worker = await createLocalOcr(lang, signal, (status, pct) => {
    if (status !== 'recognizing text') onProgress?.(5, `${status} (${lang}) ${pct}%`);
  });

  try {
    const loadingTask = pdfjs.getDocument({ data: pdfBytes.slice() });
    const stop = () => loadingTask.destroy().catch(() => {});
    signal?.addEventListener('abort', stop, { once: true });
    let pdfDoc;
    try {
      checkAborted(signal);
      pdfDoc = await loadingTask.promise;
      if (await pdfDoc.getPermissions()) throw new Error('Open a permitted copy with the current password first.');
      const pageCount = pdfDoc.numPages;
      const scale = accuracyMode === 'accurate' ? 2.2 : 1.5;
      const pages = [];

      for (let p = 1; p <= pageCount; p += 1) {
        checkAborted(signal);
        onProgress?.(
          Math.round(10 + ((p - 1) / pageCount) * 85),
          `Running OCR on page ${p} of ${pageCount}...`
        );
        const page = await pdfDoc.getPage(p);
        const canvas = document.createElement('canvas');
        try {
          const vp = page.getViewport({ scale });
          canvas.width = Math.max(1, Math.round(vp.width));
          canvas.height = Math.max(1, Math.round(vp.height));
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Unable to prepare a canvas for local OCR.');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;

          const {
            data: { text, confidence },
          } = await worker.recognize(canvas);

          const cleanText = String(text || '').trim();
          const blocks = cleanText
            .split(/\n{2,}/)
            .map((para) => para.trim())
            .filter(Boolean)
            .map((para) => ({ type: 'paragraph', text: para, pageNumber: p }));

          pages.push({
            pageNumber: p,
            blocks,
            plainText: cleanText, ocr: true, confidence,
            charCount: cleanText.length,
          });
        } finally {
          canvas.width = 0;
          canvas.height = 0;
          page.cleanup?.();
        }
      }

      checkAborted(signal);
      if (!pages.some(page => page.plainText.trim())) throw new Error('No text detected. Check the language and scan quality.');
      onProgress?.(100, 'OCR completed');
      return { pageCount, pages, isScanned: true };
    } finally {
      signal?.removeEventListener('abort', stop);
      await destroyPdfJsDocument(pdfDoc, loadingTask);
    }
  } finally {
    await worker.terminate();
  }
}

/**
 * Build an editable .docx Blob from edited page texts or structured blocks using `docx`.
 */
export async function buildDocxFromPages(pages, { title = 'Converted Document' } = {}) {
  const { Document, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } =
    await loadDocxLib();

  const children = [];
  for (let i = 0; i < pages.length; i += 1) {
    const page = pages[i];
    // If user edited plainText directly, parse lines cleanly; otherwise use structured blocks
    const useEditedText = typeof page.editedText === 'string';
    if (useEditedText) {
      const paras = page.editedText
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);
      for (const p of paras) {
        if (p.includes(' | ')) {
          const rows = p.split('\n').map((line) => line.split(' | ').map((c) => c.trim()));
          children.push(
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: rows.map(
                (cells) =>
                  new TableRow({
                    children: cells.map(
                      (cell) =>
                        new TableCell({
                          children: [new Paragraph({ children: [new TextRun(cell)] })],
                        })
                    ),
                  })
              ),
            })
          );
        } else {
          children.push(
            new Paragraph({
              spacing: { after: 140 },
              children: [new TextRun({ text: p, size: 22 })],
            })
          );
        }
      }
    } else {
      for (const b of page.blocks || []) {
        if (b.type === 'h1') {
          children.push(
            new Paragraph({
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 180, after: 100 },
              children: [new TextRun({ text: b.text, bold: true })],
            })
          );
        } else if (b.type === 'h2') {
          children.push(
            new Paragraph({
              heading: HeadingLevel.HEADING_2,
              spacing: { before: 140, after: 80 },
              children: [new TextRun({ text: b.text, bold: true })],
            })
          );
        } else if (b.type === 'list') {
          children.push(
            new Paragraph({
              bullet: b.ordered ? undefined : { level: 0 },
              spacing: { after: 80 },
              children: [new TextRun({ text: b.ordered ? `• ${b.text}` : b.text, size: 22 })],
            })
          );
        } else if (b.type === 'table' && Array.isArray(b.rows)) {
          children.push(
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: b.rows.map(
                (cells) =>
                  new TableRow({
                    children: cells.map(
                      (cell) =>
                        new TableCell({
                          children: [new Paragraph({ children: [new TextRun(String(cell || ''))] })],
                        })
                    ),
                  })
              ),
            })
          );
        } else if (b.text) {
          children.push(
            new Paragraph({
              spacing: { after: 140 },
              children: [new TextRun({ text: b.text, size: 22 })],
            })
          );
        }
      }
    }

    if (i < pages.length - 1) {
      children.push(new Paragraph({ pageBreakBefore: true, children: [] }));
    }
  }

  if (children.length === 0) {
    children.push(new Paragraph({ children: [new TextRun('')] }));
  }

  const doc = new Document({
    title,
    creator: 'Formzilo',
    sections: [{ children }],
  });

  return Packer.toBlob(doc);
}
