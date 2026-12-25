let mammothPromise = null;
let jsPdfPromise = null;

export async function loadMammoth() {
  if (!mammothPromise) {
    mammothPromise = import('mammoth');
  }
  return mammothPromise;
}

export async function loadJsPdf() {
  if (!jsPdfPromise) {
    jsPdfPromise = import('jspdf');
  }
  return jsPdfPromise;
}

function getImageDimensionsFromDataUrl(dataUrl) {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') {
      resolve({ width: 300, height: 180 });
      return;
    }
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth || 300, height: img.naturalHeight || 180 });
    img.onerror = () => resolve({ width: 300, height: 180 });
    img.src = dataUrl;
  });
}

function sanitizePdfText(str) {
  return String(str || '')
    .replace(/\u00a0/g, ' ')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\u2013/g, '-')
    .replace(/\u2014/g, '--')
    .replace(/\u2022/g, '*')
    .replace(/\s+/g, ' ');
}

const DANGEROUS_HTML_TAGS =
  'script, iframe, object, embed, style, link, meta, base, svg, math, form, input, button, textarea, select, template, noscript, applet, audio, video, source, track, marquee';
const DANGEROUS_ATTRS = new Set(['style', 'srcdoc', 'formaction', 'action', 'background', 'poster', 'data', 'xlink:href']);
const SAFE_DATA_IMAGE_RE = /^data:image\/(?:png|jpeg|jpg|gif|webp);base64,/i;
const SAFE_HREF_RE = /^(?:https?:|mailto:|#|\/(?!\/))/i;

function normalizeSchemeCheck(value) {
  return String(value || '').replace(/[\u0000-\u0020]+/g, '').toLowerCase();
}

export function sanitizeHtmlPreview(htmlString) {
  const raw = String(htmlString || '');
  if (typeof DOMParser === 'undefined') {
    return raw
      .replace(/<(script|iframe|object|embed|style|svg|math|form|noscript|template|applet)\b[\s\S]*?<\/\1>/gi, '')
      .replace(/<(?:script|iframe|object|embed|style|link|meta|base|svg|math|form|input|button|textarea|select|template|noscript|applet|audio|video|source|track|marquee)\b[^>]*\/?>/gi, '')
      .replace(/\s(?:on\w+|style|srcdoc|formaction|action|background|poster|xlink:href)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/\s(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi, (match, attr, dq, sq, uq) => {
        const val = dq ?? sq ?? uq ?? '';
        const normalized = normalizeSchemeCheck(val);
        if (attr.toLowerCase() === 'src') {
          return SAFE_DATA_IMAGE_RE.test(normalized) ? match : '';
        }
        return SAFE_HREF_RE.test(normalized) ? match : '';
      });
  }
  const doc = new DOMParser().parseFromString(raw, 'text/html');
  doc.querySelectorAll(DANGEROUS_HTML_TAGS).forEach((el) => el.remove());
  doc.querySelectorAll('*').forEach((el) => {
    for (const attr of [...el.attributes]) {
      const name = attr.name.toLowerCase();
      const normalized = normalizeSchemeCheck(attr.value);
      if (name.startsWith('on') || DANGEROUS_ATTRS.has(name)) {
        el.removeAttribute(attr.name);
      } else if (name === 'src') {
        if (!SAFE_DATA_IMAGE_RE.test(normalized)) {
          el.removeAttribute(attr.name);
        }
      } else if (name === 'href') {
        const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(normalized);
        if (hasScheme && !/^(?:https?:|mailto:)/i.test(normalized)) {
          el.removeAttribute(attr.name);
        } else if (normalized.startsWith('//')) {
          el.removeAttribute(attr.name);
        }
      }
    }
  });
  return doc.body.innerHTML;
}

function parseBlocksFromHtml(htmlString) {
  if (typeof DOMParser === 'undefined') {
    const plain = String(htmlString || '').replace(/<[^>]+>/g, '\n');
    return plain
      .split(/\n+/)
      .map((t) => ({ type: 'p', text: t.trim() }))
      .filter((b) => b.text);
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString || '', 'text/html');
  const blocks = [];

  function walk(node) {
    if (!node) return;
    if (node.nodeType === 3) {
      const txt = sanitizePdfText(node.textContent).trim();
      if (txt) blocks.push({ type: 'p', text: txt, bold: false, italic: false });
      return;
    }
    if (node.nodeType !== 1) return;

    const tag = node.tagName.toLowerCase();
    if (tag === 'img') {
      const src = node.getAttribute('src');
      if (src && src.startsWith('data:image/')) {
        blocks.push({ type: 'img', src });
      }
      return;
    }

    if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4') {
      const text = sanitizePdfText(node.textContent).trim();
      if (text) blocks.push({ type: tag, text });
      return;
    }

    if (tag === 'ul' || tag === 'ol') {
      const items = Array.from(node.children).filter((c) => c.tagName?.toLowerCase() === 'li');
      items.forEach((li, idx) => {
        const text = sanitizePdfText(li.textContent).trim();
        if (text) {
          blocks.push({
            type: 'li',
            prefix: tag === 'ol' ? `${idx + 1}. ` : '- ',
            text,
          });
        }
      });
      return;
    }

    if (tag === 'table') {
      const rows = Array.from(node.querySelectorAll('tr')).map((tr) =>
        Array.from(tr.querySelectorAll('th, td')).map((cell) =>
          sanitizePdfText(cell.textContent).trim()
        )
      );
      if (rows.length > 0) {
        blocks.push({ type: 'table', rows });
      }
      return;
    }

    if (tag === 'p' || tag === 'blockquote') {
      const imgs = node.querySelectorAll('img');
      imgs.forEach((img) => {
        const src = img.getAttribute('src');
        if (src && src.startsWith('data:image/')) {
          blocks.push({ type: 'img', src });
        }
      });
      const text = sanitizePdfText(node.textContent).trim();
      const hasStrong = Boolean(node.querySelector('strong, b')) && node.textContent.trim().length < 140;
      const hasEm = Boolean(node.querySelector('em, i')) && !hasStrong;
      if (text) {
        blocks.push({ type: 'p', text, bold: hasStrong, italic: hasEm });
      }
      return;
    }

    Array.from(node.childNodes).forEach(walk);
  }

  Array.from(doc.body.childNodes).forEach(walk);
  return blocks;
}

/**
 * Render parsed blocks into a selectable-text vector jsPDF document.
 */
async function renderBlocksToJsPdf(blocks, options = {}) {
  const {
    pageSize = 'a4', // 'a4' | 'letter'
    orientation = 'portrait', // 'portrait' | 'landscape'
    marginPt = 54,
    fontFamily = 'helvetica', // 'helvetica' | 'times' | 'courier'
    fontSizePt = 11,
    lineHeightRatio = 1.4,
    alignment = 'left', // 'left' | 'center' | 'right' | 'justify'
    embedImages = true,
    onProgress,
  } = options;

  const { jsPDF } = await loadJsPdf();
  const pdf = new jsPDF({
    orientation,
    unit: 'pt',
    format: pageSize === 'letter' ? 'letter' : 'a4',
    compress: true,
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const usableWidth = Math.max(120, pageWidth - marginPt * 2);
  let cursorY = marginPt;

  const ensureSpace = (neededPt) => {
    if (cursorY + neededPt > pageHeight - marginPt) {
      pdf.addPage();
      cursorY = marginPt;
    }
  };

  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i];
    if (i % 8 === 0) {
      onProgress?.(Math.min(95, Math.round(35 + (i / Math.max(1, blocks.length)) * 55)));
    }

    if (block.type === 'img') {
      if (!embedImages) continue;
      const dims = await getImageDimensionsFromDataUrl(block.src);
      const maxImgH = pageHeight - marginPt * 2;
      const ratio = Math.min(1, usableWidth / dims.width, maxImgH / dims.height);
      const drawW = Math.max(24, dims.width * ratio);
      const drawH = Math.max(24, dims.height * ratio);
      ensureSpace(drawH + 10);
      const fmt = block.src.includes('image/png') ? 'PNG' : 'JPEG';
      try {
        pdf.addImage(block.src, fmt, marginPt, cursorY, drawW, drawH);
        cursorY += drawH + 10;
      } catch {
        // Skip unsupported image payload cleanly
      }
      continue;
    }

    if (block.type === 'table') {
      const colCount = Math.max(1, ...block.rows.map((r) => r.length));
      const colW = usableWidth / colCount;
      pdf.setFont(fontFamily, 'normal');
      pdf.setFontSize(Math.max(9, fontSizePt - 1));
      const lineStep = Math.max(12, (fontSizePt - 1) * 1.3);

      for (let rIdx = 0; rIdx < block.rows.length; rIdx += 1) {
        const row = block.rows[rIdx];
        const wrappedCells = row.map((cell) =>
          pdf.splitTextToSize(cell || '', Math.max(24, colW - 8))
        );
        const maxLines = Math.max(1, ...wrappedCells.map((lines) => lines.length));
        const rowH = maxLines * lineStep + 8;
        ensureSpace(rowH);

        if (rIdx === 0) {
          pdf.setFillColor(241, 245, 249);
          pdf.rect(marginPt, cursorY, usableWidth, rowH, 'F');
        }
        pdf.setDrawColor(203, 213, 225);
        for (let c = 0; c < colCount; c += 1) {
          const x = marginPt + c * colW;
          pdf.rect(x, cursorY, colW, rowH);
          const lines = wrappedCells[c] || [''];
          pdf.setFont(fontFamily, rIdx === 0 ? 'bold' : 'normal');
          pdf.text(lines, x + 4, cursorY + lineStep);
        }
        cursorY += rowH;
      }
      cursorY += 8;
      continue;
    }

    let size = fontSizePt;
    let style = 'normal';
    let gapAfter = Math.round(fontSizePt * 0.6);
    let indent = 0;
    let contentText = block.text;

    if (block.type === 'h1') {
      size = fontSizePt + 7;
      style = 'bold';
      gapAfter = 10;
    } else if (block.type === 'h2') {
      size = fontSizePt + 4;
      style = 'bold';
      gapAfter = 8;
    } else if (block.type === 'h3' || block.type === 'h4') {
      size = fontSizePt + 2;
      style = 'bold';
      gapAfter = 6;
    } else if (block.type === 'li') {
      indent = 14;
      contentText = `${block.prefix || '- '}${block.text}`;
      gapAfter = 4;
    } else {
      style = block.bold ? 'bold' : block.italic ? 'italic' : 'normal';
    }

    pdf.setFont(fontFamily, style);
    pdf.setFontSize(size);
    const lineStep = size * lineHeightRatio;
    const lines = pdf.splitTextToSize(contentText, Math.max(60, usableWidth - indent));

    for (let l = 0; l < lines.length; l += 1) {
      ensureSpace(lineStep);
      const isLastLine = l === lines.length - 1;
      const drawAlign =
        alignment === 'justify' && isLastLine
          ? 'left'
          : alignment === 'justify'
            ? 'justify'
            : alignment;

      let xPos = marginPt + indent;
      if (drawAlign === 'center') xPos = pageWidth / 2;
      else if (drawAlign === 'right') xPos = pageWidth - marginPt;

      if (drawAlign === 'justify') {
        pdf.text(lines[l], marginPt + indent, cursorY + size, {
          maxWidth: usableWidth - indent,
          align: 'justify',
        });
      } else if (drawAlign === 'center' || drawAlign === 'right') {
        pdf.text(lines[l], xPos, cursorY + size, { align: drawAlign });
      } else {
        pdf.text(lines[l], xPos, cursorY + size);
      }
      cursorY += lineStep;
    }
    cursorY += gapAfter;
  }

  onProgress?.(100);
  const arrayBuffer = pdf.output('arraybuffer');
  return new Uint8Array(arrayBuffer);
}

/**
 * Convert a .docx ArrayBuffer to a selectable-text PDF via Mammoth + jsPDF.
 * Returns { pdfBytes, htmlPreview, warnings, blockCount }.
 */
export async function convertDocxToPdf(docxArrayBuffer, options = {}) {
  const { onProgress } = options;
  onProgress?.(15);
  const mammoth = await loadMammoth();
  const mammothInput =
    typeof Buffer !== 'undefined'
      ? { buffer: Buffer.from(docxArrayBuffer), arrayBuffer: docxArrayBuffer }
      : { arrayBuffer: docxArrayBuffer };
  const result = await mammoth.convertToHtml(mammothInput);
  onProgress?.(35);

  const blocks = parseBlocksFromHtml(result.value);
  if (blocks.length === 0) {
    throw new Error('The uploaded .docx file appears to contain no readable text or images.');
  }

  const pdfBytes = await renderBlocksToJsPdf(blocks, options);
  return {
    pdfBytes,
    htmlPreview: sanitizeHtmlPreview(result.value),
    warnings: (result.messages || []).map((m) => m.message),
    blockCount: blocks.length,
  };
}

/**
 * Convert plain text paragraphs directly into a clean selectable-text PDF.
 */
export async function convertPlainTextToPdf(text, options = {}) {
  const paragraphs = String(text || '')
    .split(/\n{2,}/)
    .map((p) => p.replace(/\n/g, ' ').trim())
    .filter(Boolean)
    .map((p) => ({ type: 'p', text: sanitizePdfText(p) }));

  if (paragraphs.length === 0) {
    throw new Error('Document text is empty.');
  }
  return renderBlocksToJsPdf(paragraphs, options);
}
