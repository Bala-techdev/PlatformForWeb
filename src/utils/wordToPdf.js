let mammothPromise = null;
let jsPdfPromise = null;
const loadedFontPromises = new Map();

const PAGE_BREAK_TOKEN = '\uE000FORMZILO_PAGE_BREAK\uE000';
const INDIC_RENDER_SCALE = 2.5; // 180 DPI on 72 pt/in PDF coordinates

const TAMIL_RE = /[\u0B80-\u0BFF]/;
const DEVANAGARI_RE = /[\u0900-\u097F\u1CD0-\u1CFF\uA8E0-\uA8FF]/;
const RUPEE_RE = /\u20B9/;
const INDIC_CHAR_RE = /[\u0900-\u097F\u0B80-\u0BFF\u1CD0-\u1CFF\uA8E0-\uA8FF]/;

const UNSUPPORTED_SCRIPT_PATTERNS = [
  ['Bengali', /[\u0980-\u09FF]/],
  ['Gurmukhi', /[\u0A00-\u0A7F]/],
  ['Gujarati', /[\u0A80-\u0AFF]/],
  ['Odia', /[\u0B00-\u0B7F]/],
  ['Telugu', /[\u0C00-\u0C7F]/],
  ['Kannada', /[\u0C80-\u0CFF]/],
  ['Malayalam', /[\u0D00-\u0D7F]/],
  ['Sinhala', /[\u0D80-\u0DFF]/],
  ['Arabic', /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/],
  ['Hebrew', /[\u0590-\u05FF]/],
  ['Thai', /[\u0E00-\u0E7F]/],
  ['Lao', /[\u0E80-\u0EFF]/],
  ['Myanmar', /[\u1000-\u109F]/],
  ['Khmer', /[\u1780-\u17FF]/],
  ['Cyrillic', /[\u0400-\u04FF]/],
  ['Greek', /[\u0370-\u03FF]/],
  ['CJK', /[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF]/],
  ['Hangul', /[\uAC00-\uD7AF\u1100-\u11FF]/],
];

const INDIC_FONT_SPECS = {
  tamil: {
    family: 'FormziloNotoTamil',
    unicodeRange: 'U+0B80-0BFF, U+200C-200D, U+20B9, U+25CC',
    faces: [
      { key: 'tamil-400', url: '/fonts/indic/NotoSansTamil-Regular.ttf', weight: '400' },
      { key: 'tamil-700', url: '/fonts/indic/NotoSansTamil-Bold.ttf', weight: '700' },
    ],
  },
  devanagari: {
    family: 'FormziloNotoDevanagari',
    unicodeRange: 'U+0900-097F, U+1CD0-1CFF, U+200C-200D, U+20B9, U+25CC, U+A830-A839, U+A8E0-A8FF',
    faces: [
      { key: 'devanagari-400', url: '/fonts/indic/NotoSansDevanagari-Regular.ttf', weight: '400' },
      { key: 'devanagari-700', url: '/fonts/indic/NotoSansDevanagari-Bold.ttf', weight: '700' },
    ],
  },
};

export const INDIC_VISUAL_FALLBACK_LIMITATION =
  'Indic script pages (Tamil/Hindi) are exported as high-resolution visual page images to preserve accurate shaping, vowel signs, and conjuncts. Text on these pages cannot be selected, copied, searched (Ctrl+F), or read directly by screen readers without OCR. Keep your original .docx for accessible editing.';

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

function loadImageElement(dataUrl) {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') {
      resolve(null);
      return;
    }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

function normalizeWhitespace(str) {
  return String(str || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ');
}

function sanitizePdfText(str) {
  return normalizeWhitespace(str)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\u2013/g, '-')
    .replace(/\u2014/g, '--')
    .replace(/\u2022/g, '*')
    .replace(/\u2026/g, '...')
    .replace(/\u2212/g, '-')
    .replace(/\u2192/g, '->');
}

function extractCombinedText(input) {
  if (typeof input === 'string') return input;
  if (!Array.isArray(input)) return '';
  const parts = [];
  for (const block of input) {
    if (!block) continue;
    if (typeof block.text === 'string') parts.push(block.text);
    if (Array.isArray(block.rows)) {
      for (const row of block.rows) {
        if (Array.isArray(row)) {
          for (const cell of row) {
            if (typeof cell === 'string') parts.push(cell);
          }
        }
      }
    }
  }
  return parts.join('\n');
}

/**
 * Inspect text or parsed document blocks for scripts that jsPDF's built-in
 * WinAnsi fonts cannot encode or shape reliably.
 */
export function analyzeTextScripts(input) {
  const text = extractCombinedText(input);
  const hasTamil = TAMIL_RE.test(text);
  const hasDevanagari = DEVANAGARI_RE.test(text);
  const hasRupee = RUPEE_RE.test(text);

  const detectedScripts = [];
  if (hasTamil) detectedScripts.push('Tamil');
  if (hasDevanagari) detectedScripts.push('Devanagari (Hindi)');

  const unsupportedScripts = [];
  for (const [label, regex] of UNSUPPORTED_SCRIPT_PATTERNS) {
    if (regex.test(text)) {
      unsupportedScripts.push(label);
    }
  }

  return {
    hasTamil,
    hasDevanagari,
    hasRupee,
    detectedScripts,
    unsupportedScripts,
    hasUnsupportedScript: unsupportedScripts.length > 0,
    needsVisualIndicRendering: hasTamil || hasDevanagari || hasRupee,
  };
}

function createIndicError(message, code) {
  const err = new Error(message);
  err.code = code;
  return err;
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

function makePageBreakParagraph() {
  return {
    type: 'paragraph',
    alignment: null,
    indent: { start: null, end: null, firstLine: null, hanging: null },
    children: [{ type: 'run', children: [{ type: 'text', value: PAGE_BREAK_TOKEN }] }],
  };
}

function isPageBreakNode(node) {
  return Boolean(node && node.type === 'break' && node.breakType === 'page');
}

function nodeContainsPageBreak(node) {
  if (!node) return false;
  if (isPageBreakNode(node)) return true;
  if (Array.isArray(node.children)) {
    return node.children.some(nodeContainsPageBreak);
  }
  return false;
}

function splitParagraphOnPageBreaks(node) {
  if (!node || !Array.isArray(node.children) || !nodeContainsPageBreak(node)) {
    return [node];
  }

  const out = [];
  let bucket = [];

  const flushBucket = () => {
    if (bucket.length > 0) {
      out.push({ ...node, children: bucket });
      bucket = [];
    }
  };

  for (const child of node.children) {
    if (isPageBreakNode(child)) {
      flushBucket();
      out.push(makePageBreakParagraph());
    } else if (child?.type === 'run' && Array.isArray(child.children) && nodeContainsPageBreak(child)) {
      let runBucket = [];
      const flushRunBucket = () => {
        if (runBucket.length > 0) {
          bucket.push({ ...child, children: runBucket });
          runBucket = [];
        }
      };
      for (const grand of child.children) {
        if (isPageBreakNode(grand)) {
          flushRunBucket();
          flushBucket();
          out.push(makePageBreakParagraph());
        } else {
          runBucket.push(grand);
        }
      }
      flushRunBucket();
    } else {
      bucket.push(child);
    }
  }
  flushBucket();
  return out;
}

function transformDocxPageBreaks(doc) {
  if (!doc || !Array.isArray(doc.children)) return doc;
  const nextChildren = [];
  for (const child of doc.children) {
    if (child?.type === 'paragraph') {
      nextChildren.push(...splitParagraphOnPageBreaks(child));
    } else if (isPageBreakNode(child)) {
      nextChildren.push(makePageBreakParagraph());
    } else if (Array.isArray(child?.children)) {
      nextChildren.push(transformDocxPageBreaks(child));
    } else {
      nextChildren.push(child);
    }
  }
  return { ...doc, children: nextChildren };
}

function parseBlocksFromHtml(htmlString) {
  if (typeof DOMParser === 'undefined') {
    const plain = String(htmlString || '').replace(/<[^>]+>/g, '\n');
    return plain
      .split(/\n+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => (t === PAGE_BREAK_TOKEN ? { type: 'pagebreak' } : { type: 'p', text: t }));
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString || '', 'text/html');
  const blocks = [];

  function walk(node) {
    if (!node) return;
    if (node.nodeType === 3) {
      const txt = normalizeWhitespace(node.textContent).trim();
      if (txt === PAGE_BREAK_TOKEN) {
        blocks.push({ type: 'pagebreak' });
      } else if (txt) {
        blocks.push({ type: 'p', text: txt, bold: false, italic: false });
      }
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
      const text = normalizeWhitespace(node.textContent).trim();
      if (text) blocks.push({ type: tag, text });
      return;
    }

    if (tag === 'ul' || tag === 'ol') {
      const items = Array.from(node.children).filter((c) => c.tagName?.toLowerCase() === 'li');
      items.forEach((li, idx) => {
        const text = normalizeWhitespace(li.textContent).trim();
        if (text) {
          blocks.push({
            type: 'li',
            prefix: tag === 'ol' ? `${idx + 1}. ` : '• ',
            text,
          });
        }
      });
      return;
    }

    if (tag === 'table') {
      const rows = Array.from(node.querySelectorAll('tr')).map((tr) =>
        Array.from(tr.querySelectorAll('th, td')).map((cell) =>
          normalizeWhitespace(cell.textContent).trim()
        )
      );
      if (rows.length > 0) {
        blocks.push({ type: 'table', rows });
      }
      return;
    }

    if (tag === 'p' || tag === 'blockquote') {
      const rawText = normalizeWhitespace(node.textContent).trim();
      if (rawText === PAGE_BREAK_TOKEN) {
        blocks.push({ type: 'pagebreak' });
        return;
      }
      const imgs = node.querySelectorAll('img');
      imgs.forEach((img) => {
        const src = img.getAttribute('src');
        if (src && src.startsWith('data:image/')) {
          blocks.push({ type: 'img', src });
        }
      });
      const text = rawText.replaceAll(PAGE_BREAK_TOKEN, '').trim();
      const hasStrong = Boolean(node.querySelector('strong, b')) && text.length < 140;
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

function getPageDimensionsPt(pageSize, orientation) {
  const isLetter = pageSize === 'letter';
  const baseW = isLetter ? 612 : 595.28;
  const baseH = isLetter ? 792 : 841.89;
  return orientation === 'landscape'
    ? { width: baseH, height: baseW }
    : { width: baseW, height: baseH };
}

function loadFontFaceOnce(family, url, weight, unicodeRange) {
  const cacheKey = `${family}:${weight}:${url}`;
  if (!loadedFontPromises.has(cacheKey)) {
    const p = (async () => {
      const face = new FontFace(family, `url(${url}) format("truetype")`, {
        weight,
        style: 'normal',
        unicodeRange,
      });
      const loaded = await face.load();
      document.fonts.add(loaded);
      return loaded;
    })().catch((err) => {
      loadedFontPromises.delete(cacheKey);
      throw err;
    });
    loadedFontPromises.set(cacheKey, p);
  }
  return loadedFontPromises.get(cacheKey);
}

async function ensureIndicFontsLoaded(scriptInfo) {
  if (typeof document === 'undefined' || typeof FontFace === 'undefined' || !document.fonts) {
    throw createIndicError(
      'This document contains Tamil or Hindi text, which requires browser rendering with local Noto Sans fonts to avoid corrupted output. Please convert in a modern browser or export via Word/LibreOffice Print to PDF.',
      'INDIC_BROWSER_REQUIRED'
    );
  }

  const specs = [];
  if (scriptInfo.hasTamil) specs.push(INDIC_FONT_SPECS.tamil);
  if (scriptInfo.hasDevanagari || (scriptInfo.hasRupee && !scriptInfo.hasTamil)) {
    specs.push(INDIC_FONT_SPECS.devanagari);
  }

  try {
    await Promise.all(
      specs.flatMap((spec) =>
        spec.faces.map((face) => loadFontFaceOnce(spec.family, face.url, face.weight, spec.unicodeRange))
      )
    );
    await document.fonts.ready;
  } catch {
    throw createIndicError(
      'Unable to load local Indic fonts (/fonts/indic/) required to render Tamil or Hindi text accurately. Please retry when online so the fonts can be cached locally, or use Word/LibreOffice Print to PDF.',
      'INDIC_FONT_LOAD_FAILED'
    );
  }
}

function buildCanvasFontStack(fontFamily) {
  if (fontFamily === 'times') {
    return `'FormziloNotoDevanagari', 'FormziloNotoTamil', 'Times New Roman', 'Liberation Serif', Georgia, serif`;
  }
  if (fontFamily === 'courier') {
    return `'FormziloNotoDevanagari', 'FormziloNotoTamil', 'Courier New', 'Liberation Mono', monospace`;
  }
  return `'FormziloNotoDevanagari', 'FormziloNotoTamil', 'Liberation Sans', 'Noto Sans', Arial, Helvetica, sans-serif`;
}

function setCanvasFont(ctx, fontFamily, sizePt, style) {
  const weight = style === 'bold' ? '700' : '400';
  const slant = style === 'italic' ? 'italic' : 'normal';
  ctx.font = `${slant} ${weight} ${sizePt}px ${buildCanvasFontStack(fontFamily)}`;
}

function splitIntoGraphemes(text) {
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(seg.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

function wrapTextForCanvas(ctx, text, maxWidth) {
  const clean = normalizeWhitespace(text).trim();
  if (!clean) return [''];
  const words = clean.split(' ');
  const lines = [];
  let current = '';

  const pushLongWord = (word) => {
    const clusters = splitIntoGraphemes(word);
    let chunk = '';
    for (const cluster of clusters) {
      const candidate = chunk + cluster;
      if (chunk && ctx.measureText(candidate).width > maxWidth) {
        lines.push(chunk);
        chunk = cluster;
      } else {
        chunk = candidate;
      }
    }
    if (chunk) {
      current = chunk;
    }
  };

  for (const word of words) {
    if (!current) {
      if (ctx.measureText(word).width > maxWidth) {
        pushLongWord(word);
      } else {
        current = word;
      }
      continue;
    }
    const candidate = `${current} ${word}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = '';
      if (ctx.measureText(word).width > maxWidth) {
        pushLongWord(word);
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

function drawJustifiedLine(ctx, text, x, y, maxWidth) {
  const words = text.split(' ').filter(Boolean);
  if (words.length < 2) {
    ctx.textAlign = 'left';
    ctx.fillText(text, x, y);
    return;
  }
  const widths = words.map((w) => ctx.measureText(w).width);
  const wordsTotal = widths.reduce((sum, w) => sum + w, 0);
  const gap = (maxWidth - wordsTotal) / (words.length - 1);
  if (!Number.isFinite(gap) || gap < 0 || gap > maxWidth * 0.25) {
    ctx.textAlign = 'left';
    ctx.fillText(text, x, y);
    return;
  }
  ctx.textAlign = 'left';
  let cursorX = x;
  for (let i = 0; i < words.length; i += 1) {
    ctx.fillText(words[i], cursorX, y);
    cursorX += widths[i] + gap;
  }
}

function getBaselineOffset(ctx, sizePt, lineStep) {
  const metrics = ctx.measureText('தமிழ் हिन्दी Ay');
  const rawAscent =
    typeof metrics.fontBoundingBoxAscent === 'number' && metrics.fontBoundingBoxAscent > 0
      ? metrics.fontBoundingBoxAscent
      : sizePt * 0.95;
  const rawDescent =
    typeof metrics.fontBoundingBoxDescent === 'number' && metrics.fontBoundingBoxDescent > 0
      ? metrics.fontBoundingBoxDescent
      : sizePt * 0.35;
  const totalBox = rawAscent + rawDescent;
  const extraLeading = Math.max(0, lineStep - totalBox);
  return extraLeading / 2 + rawAscent;
}

function throwIfCancelled(shouldCancel) {
  if (shouldCancel?.()) {
    throw createIndicError('Conversion cancelled.', 'CONVERSION_CANCELLED');
  }
}

/**
 * Render Tamil, Devanagari (Hindi), or mixed-script blocks using the browser's
 * native HarfBuzz/CoreText shaping engine + bundled SIL OFL Noto Sans fonts onto
 * high-DPI Canvas pages embedded into jsPDF.
 */
async function renderBlocksToVisualIndicPdf(blocks, options, scriptInfo) {
  const {
    pageSize = 'a4',
    orientation = 'portrait',
    marginPt = 54,
    fontFamily = 'helvetica',
    fontSizePt = 11,
    lineHeightRatio = 1.4,
    alignment = 'left',
    embedImages = true,
    onProgress,
    shouldCancel,
  } = options;

  await ensureIndicFontsLoaded(scriptInfo);
  throwIfCancelled(shouldCancel);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw createIndicError(
      'Unable to initialize browser Canvas 2D rendering for Tamil/Hindi text export.',
      'INDIC_CANVAS_UNAVAILABLE'
    );
  }

  const { jsPDF } = await loadJsPdf();
  const pdf = new jsPDF({
    orientation,
    unit: 'pt',
    format: pageSize === 'letter' ? 'letter' : 'a4',
    compress: true,
  });

  const { width: pageWidth, height: pageHeight } = getPageDimensionsPt(pageSize, orientation);
  const usableWidth = Math.max(120, pageWidth - marginPt * 2);
  const effectiveLineRatio = Math.max(lineHeightRatio, 1.55);

  const pixelW = Math.round(pageWidth * INDIC_RENDER_SCALE);
  const pixelH = Math.round(pageHeight * INDIC_RENDER_SCALE);
  canvas.width = pixelW;
  canvas.height = pixelH;

  let pageHasContent = false;
  let pageHasImage = false;
  let pageCount = 0;
  let cursorY = marginPt;

  const beginFreshPage = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, pixelW, pixelH);
    ctx.setTransform(INDIC_RENDER_SCALE, 0, 0, INDIC_RENDER_SCALE, 0, 0);
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#0f172a';
    pageHasContent = false;
    pageHasImage = false;
    cursorY = marginPt;
  };

  const flushPageToPdf = () => {
    if (!pageHasContent && pageCount > 0) return;
    if (pageCount > 0) pdf.addPage();
    if (pageHasImage) {
      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      pdf.addImage(dataUrl, 'JPEG', 0, 0, pageWidth, pageHeight, undefined, 'FAST');
    } else {
      const dataUrl = canvas.toDataURL('image/png');
      pdf.addImage(dataUrl, 'PNG', 0, 0, pageWidth, pageHeight, undefined, 'FAST');
    }
    pageCount += 1;
    beginFreshPage();
  };

  const ensureSpace = (neededPt) => {
    if (pageHasContent && cursorY + neededPt > pageHeight - marginPt) {
      flushPageToPdf();
    }
  };

  try {
    beginFreshPage();

    for (let i = 0; i < blocks.length; i += 1) {
      throwIfCancelled(shouldCancel);
      const block = blocks[i];
      if (i % 4 === 0) {
        onProgress?.(Math.min(95, Math.round(35 + (i / Math.max(1, blocks.length)) * 55)));
      }

      if (block.type === 'pagebreak') {
        if (pageHasContent) flushPageToPdf();
        continue;
      }

      if (block.type === 'img') {
        if (!embedImages) continue;
        const imgEl = await loadImageElement(block.src);
        if (!imgEl) continue;
        const natW = imgEl.naturalWidth || 300;
        const natH = imgEl.naturalHeight || 180;
        const maxImgH = pageHeight - marginPt * 2;
        const ratio = Math.min(1, usableWidth / natW, maxImgH / natH);
        const drawW = Math.max(24, natW * ratio);
        const drawH = Math.max(24, natH * ratio);
        ensureSpace(drawH + 10);
        ctx.drawImage(imgEl, marginPt, cursorY, drawW, drawH);
        cursorY += drawH + 10;
        pageHasContent = true;
        pageHasImage = true;
        continue;
      }

      if (block.type === 'table') {
        const colCount = Math.max(1, ...block.rows.map((r) => r.length));
        const colW = usableWidth / colCount;
        const cellSize = Math.max(9, fontSizePt - 1);
        const cellLineStep = Math.max(14, cellSize * 1.5);
        const cellPadX = 6;
        const cellPadY = 6;

        for (let rIdx = 0; rIdx < block.rows.length; rIdx += 1) {
          throwIfCancelled(shouldCancel);
          const row = block.rows[rIdx];
          const isHeader = rIdx === 0;
          setCanvasFont(ctx, fontFamily, cellSize, isHeader ? 'bold' : 'normal');
          const wrappedCells = Array.from({ length: colCount }, (_, cIdx) =>
            wrapTextForCanvas(ctx, row[cIdx] || '', Math.max(24, colW - cellPadX * 2))
          );
          const maxLines = Math.max(1, ...wrappedCells.map((lines) => lines.length));
          const rowH = maxLines * cellLineStep + cellPadY * 2;
          ensureSpace(rowH);

          if (isHeader) {
            ctx.fillStyle = '#f1f5f9';
            ctx.fillRect(marginPt, cursorY, usableWidth, rowH);
          }

          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 0.75;
          setCanvasFont(ctx, fontFamily, cellSize, isHeader ? 'bold' : 'normal');
          const baselineOffset = getBaselineOffset(ctx, cellSize, cellLineStep);

          for (let c = 0; c < colCount; c += 1) {
            const x = marginPt + c * colW;
            ctx.strokeRect(x, cursorY, colW, rowH);
            ctx.fillStyle = '#0f172a';
            ctx.textAlign = 'left';
            const lines = wrappedCells[c] || [''];
            for (let l = 0; l < lines.length; l += 1) {
              const lineY = cursorY + cellPadY + l * cellLineStep + baselineOffset;
              ctx.fillText(lines[l], x + cellPadX, lineY);
            }
          }
          cursorY += rowH;
          pageHasContent = true;
        }
        cursorY += 10;
        continue;
      }

      let size = fontSizePt;
      let style = 'normal';
      let gapAfter = Math.round(fontSizePt * 0.65);
      let indent = 0;
      let contentText = block.text;

      if (block.type === 'h1') {
        size = fontSizePt + 7;
        style = 'bold';
        gapAfter = 12;
      } else if (block.type === 'h2') {
        size = fontSizePt + 4;
        style = 'bold';
        gapAfter = 10;
      } else if (block.type === 'h3' || block.type === 'h4') {
        size = fontSizePt + 2;
        style = 'bold';
        gapAfter = 8;
      } else if (block.type === 'li') {
        indent = 16;
        contentText = `${block.prefix || '• '}${block.text}`;
        gapAfter = 5;
      } else {
        style = block.bold ? 'bold' : block.italic ? 'italic' : 'normal';
      }

      setCanvasFont(ctx, fontFamily, size, style);
      const hasIndicOnBlock = INDIC_CHAR_RE.test(contentText);
      const lineStep = hasIndicOnBlock ? size * effectiveLineRatio : size * lineHeightRatio;
      const lines = wrapTextForCanvas(ctx, contentText, Math.max(60, usableWidth - indent));
      const baselineOffset = getBaselineOffset(ctx, size, lineStep);

      for (let l = 0; l < lines.length; l += 1) {
        ensureSpace(lineStep + 2);
        const isLastLine = l === lines.length - 1;
        const drawAlign =
          alignment === 'justify' && isLastLine
            ? 'left'
            : alignment === 'justify'
              ? 'justify'
              : alignment;

        ctx.fillStyle = '#0f172a';
        const lineY = cursorY + baselineOffset;

        if (drawAlign === 'justify') {
          drawJustifiedLine(ctx, lines[l], marginPt + indent, lineY, usableWidth - indent);
        } else if (drawAlign === 'center') {
          ctx.textAlign = 'center';
          ctx.fillText(lines[l], pageWidth / 2, lineY);
        } else if (drawAlign === 'right') {
          ctx.textAlign = 'right';
          ctx.fillText(lines[l], pageWidth - marginPt, lineY);
        } else {
          ctx.textAlign = 'left';
          ctx.fillText(lines[l], marginPt + indent, lineY);
        }

        cursorY += lineStep;
        pageHasContent = true;
      }
      cursorY += gapAfter;
    }

    if (pageHasContent || pageCount === 0) {
      flushPageToPdf();
    }

    onProgress?.(100);
    const arrayBuffer = pdf.output('arraybuffer');
    return {
      pdfBytes: new Uint8Array(arrayBuffer),
      renderMode: 'visual-fallback',
      selectableText: false,
      limitations: INDIC_VISUAL_FALLBACK_LIMITATION,
    };
  } finally {
    canvas.width = 1;
    canvas.height = 1;
  }
}

/**
 * Render parsed blocks into a selectable-text vector jsPDF document (WinAnsi/Latin only).
 */
async function renderBlocksToVectorJsPdf(blocks, options = {}) {
  const {
    pageSize = 'a4',
    orientation = 'portrait',
    marginPt = 54,
    fontFamily = 'helvetica',
    fontSizePt = 11,
    lineHeightRatio = 1.4,
    alignment = 'left',
    embedImages = true,
    onProgress,
    shouldCancel,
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
  let pageHasContent = false;

  const ensureSpace = (neededPt) => {
    if (pageHasContent && cursorY + neededPt > pageHeight - marginPt) {
      pdf.addPage();
      cursorY = marginPt;
      pageHasContent = false;
    }
  };

  for (let i = 0; i < blocks.length; i += 1) {
    throwIfCancelled(shouldCancel);
    const block = blocks[i];
    if (i % 8 === 0) {
      onProgress?.(Math.min(95, Math.round(35 + (i / Math.max(1, blocks.length)) * 55)));
    }

    if (block.type === 'pagebreak') {
      if (pageHasContent) {
        pdf.addPage();
        cursorY = marginPt;
        pageHasContent = false;
      }
      continue;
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
        pageHasContent = true;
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
          pdf.splitTextToSize(sanitizePdfText(cell || ''), Math.max(24, colW - 8))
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
        pageHasContent = true;
      }
      cursorY += 8;
      continue;
    }

    let size = fontSizePt;
    let style = 'normal';
    let gapAfter = Math.round(fontSizePt * 0.6);
    let indent = 0;
    let contentText = sanitizePdfText(block.text);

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
      contentText = `${sanitizePdfText(block.prefix || '- ')}${sanitizePdfText(block.text)}`;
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
      pageHasContent = true;
    }
    cursorY += gapAfter;
  }

  onProgress?.(100);
  const arrayBuffer = pdf.output('arraybuffer');
  return {
    pdfBytes: new Uint8Array(arrayBuffer),
    renderMode: 'vector-text',
    selectableText: true,
    limitations: '',
  };
}

async function renderBlocksToPdf(blocks, options = {}) {
  const scriptInfo = analyzeTextScripts(blocks);
  if (scriptInfo.hasUnsupportedScript) {
    throw createIndicError(
      `This document contains script text (${scriptInfo.unsupportedScripts.join(', ')}) that is not yet supported for offline PDF export. To avoid corrupted characters, export was stopped. Bundled offline fonts currently cover English/Latin, Tamil, and Hindi (Devanagari). Please use Word, Google Docs, or LibreOffice Print → Save as PDF for this file.`,
      'UNSUPPORTED_SCRIPT'
    );
  }

  if (scriptInfo.needsVisualIndicRendering) {
    const rendered = await renderBlocksToVisualIndicPdf(blocks, options, scriptInfo);
    return { ...rendered, scriptInfo };
  }

  const rendered = await renderBlocksToVectorJsPdf(blocks, options);
  return { ...rendered, scriptInfo };
}

/**
 * Convert a .docx ArrayBuffer to a PDF via Mammoth + jsPDF (selectable vector
 * text for English/Latin; high-DPI shaped browser Canvas fallback with bundled
 * OFL Noto Sans fonts for Tamil/Hindi).
 * Returns { pdfBytes, htmlPreview, warnings, blockCount, renderMode, selectableText, detectedScripts, limitations }.
 */
export async function convertDocxToPdf(docxArrayBuffer, options = {}) {
  const { onProgress, shouldCancel } = options;
  throwIfCancelled(shouldCancel);
  onProgress?.(15);
  const mammoth = await loadMammoth();
  const mammothInput =
    typeof Buffer !== 'undefined'
      ? { buffer: Buffer.from(docxArrayBuffer), arrayBuffer: docxArrayBuffer }
      : { arrayBuffer: docxArrayBuffer };
  const result = await mammoth.convertToHtml(mammothInput, {
    transformDocument: transformDocxPageBreaks,
  });
  throwIfCancelled(shouldCancel);
  onProgress?.(35);

  const blocks = parseBlocksFromHtml(result.value);
  if (blocks.length === 0) {
    throw new Error('The uploaded .docx file appears to contain no readable text or images.');
  }

  const rendered = await renderBlocksToPdf(blocks, options);
  const previewHtml = result.value.replaceAll(
    `<p>${PAGE_BREAK_TOKEN}</p>`,
    '<hr class="my-3 border-dashed border-slate-300" />'
  ).replaceAll(PAGE_BREAK_TOKEN, '');

  const warnings = (result.messages || []).map((m) => m.message);
  if (rendered.limitations) {
    warnings.push(rendered.limitations);
  }

  return {
    pdfBytes: rendered.pdfBytes,
    htmlPreview: sanitizeHtmlPreview(previewHtml),
    warnings,
    blockCount: blocks.length,
    renderMode: rendered.renderMode,
    selectableText: rendered.selectableText,
    detectedScripts: rendered.scriptInfo.detectedScripts,
    limitations: rendered.limitations,
  };
}

/**
 * Convert plain text paragraphs directly into a clean PDF.
 * Returns Uint8Array PDF bytes (keeping existing callers compatible).
 */
export async function convertPlainTextToPdf(text, options = {}) {
  const paragraphs = String(text || '')
    .split(/\n{2,}/)
    .map((p) => p.replace(/\n/g, ' ').trim())
    .filter(Boolean)
    .map((p) => ({ type: 'p', text: normalizeWhitespace(p) }));

  if (paragraphs.length === 0) {
    throw new Error('Document text is empty.');
  }
  const rendered = await renderBlocksToPdf(paragraphs, options);
  return rendered.pdfBytes;
}
