/**
 * Formzilo V3 Level 13 — OCR and Language Productivity utilities.
 * Reuses tamilFontConverter.js and wordCounter.js without weakening CSP or promising perfect OCR.
 */
import { baminiToUnicode, tamToUnicode, unicodeToBamini, unicodeToTam } from './tamilFontConverter.js';
import { countGraphemes } from './wordCounter.js';

export const OCR_BATCH_LIMITS = {
  maxFiles: 10,
  maxPagesPerPdf: 10,
  maxFileBytes: 20 * 1024 * 1024, // 20 MB per file
  defaultPdfScale: 1.8,
  maxCanvasDimension: 3200,
  maxImagePixels: 24_000_000,
};

export const OCR_CONFIDENCE_EXPLANATION =
  'Tesseract confidence (0–100) estimates how closely recognized glyphs match the trained language model. Low-contrast scans, skew, shadows, decorative fonts, and handwriting often reduce confidence. Always verify numbers, names, dates, and official IDs manually — OCR is never 100% accurate.';

export const APPLICATION_TEXT_LIMITS = [
  { id: 'none', label: 'No preset', unit: 'graphemes', max: 0 },
  { id: 'meta-title', label: 'SEO Title (60 chars)', unit: 'graphemes', max: 60 },
  { id: 'meta-desc', label: 'SEO Description (155 chars)', unit: 'graphemes', max: 155 },
  { id: 'sms-ascii', label: 'SMS ASCII (160 chars)', unit: 'graphemes', max: 160 },
  { id: 'sms-unicode', label: 'SMS Unicode (70 chars)', unit: 'graphemes', max: 70 },
  { id: 'exam-bio', label: 'Form Summary (500 chars)', unit: 'graphemes', max: 500 },
  { id: 'utf8-1kb', label: 'Field Cap (1,024 UTF-8 bytes)', unit: 'bytes', max: 1024 },
];

const COMMON_ABBREVIATIONS = [
  'Dr.', 'Mr.', 'Mrs.', 'Ms.', 'Prof.', 'No.', 'Sr.', 'Jr.', 'St.', 'P.O.',
  'e.g.', 'i.e.', 'etc.', 'vs.', 'Rs.', 'Sec.', 'Art.', 'Vol.', 'Fig.', 'Ref.',
];

/**
 * Counts graphemes (user-perceived characters), UTF-16 code units,
 * Unicode code points, and exact UTF-8 byte size.
 */
export function analyzeUnicodeMetrics(text) {
  const raw = String(text || '');
  const graphemes = countGraphemes(raw);
  const utf16Units = raw.length;
  const codePoints = Array.from(raw).length;
  let utf8Bytes = utf16Units;
  if (typeof TextEncoder !== 'undefined') {
    utf8Bytes = new TextEncoder().encode(raw).length;
  } else {
    // Fallback UTF-8 byte calculation
    utf8Bytes = unescape(encodeURIComponent(raw)).length;
  }
  const hasNonAscii = /[^\x00-\x7F]/.test(raw);
  const hasTamil = /[\u0B80-\u0BFF]/.test(raw);
  const hasDevanagari = /[\u0900-\u097F]/.test(raw);

  return {
    graphemes,
    utf16Units,
    codePoints,
    utf8Bytes,
    hasNonAscii,
    hasTamil,
    hasDevanagari,
  };
}

/**
 * Cleans extra spaces and stray mid-sentence PDF line wraps while preserving
 * paragraph breaks (\n\n) and common abbreviations (Dr., e.g., No., etc.).
 */
export function cleanTextWithPreview(text) {
  const before = String(text || '');
  if (!before) {
    return { before: '', after: '', changed: false, charsDelta: 0, linesBefore: 0, linesAfter: 0 };
  }

  let working = before.replace(/\r\n/g, '\n');

  // Protect common abbreviations from accidental line-break splitting
  const tokens = [];
  for (const abbr of COMMON_ABBREVIATIONS) {
    const escaped = abbr.replace(/\./g, '\\.');
    const re = new RegExp(`\\b${escaped}`, 'gi');
    working = working.replace(re, (match) => {
      const idx = tokens.length;
      tokens.push(match);
      return `\u0001ABBR${idx}\u0001`;
    });
  }

  // Preserve paragraph breaks, join wrapped single newlines, collapse repeated horizontal spaces
  working = working
    .replace(/\n{2,}/g, '\u0000PARA\u0000')
    .replace(/[ \t]*\n[ \t]*/g, ' ')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\u0000PARA\u0000/g, '\n\n')
    .split('\n')
    .map((line) => line.trim())
    .join('\n')
    .trim();

  // Restore protected abbreviations
  working = working.replace(/\u0001ABBR(\d+)\u0001/g, (_, idx) => tokens[Number(idx)] || '');

  const linesBefore = before.split(/\r?\n/).length;
  const linesAfter = working ? working.split(/\r?\n/).length : 0;

  return {
    before,
    after: working,
    changed: working !== before,
    charsDelta: working.length - before.length,
    linesBefore,
    linesAfter,
  };
}

/**
 * Classifies Tesseract OCR words into confidence bands for manual review highlighting.
 */
export function classifyOcrWords(words = [], lowThreshold = 75) {
  const list = Array.isArray(words) ? words : [];
  const high = [];
  const medium = [];
  const low = [];
  let sum = 0;
  let counted = 0;

  for (const w of list) {
    const text = String(w?.text || '').trim();
    if (!text) continue;
    const conf = Number(w?.confidence);
    if (!Number.isFinite(conf)) continue;
    sum += conf;
    counted += 1;
    const entry = { text, confidence: Math.round(conf) };
    if (conf < lowThreshold) low.push(entry);
    else if (conf < 88) medium.push(entry);
    else high.push(entry);
  }

  return {
    total: counted,
    averageConfidence: counted > 0 ? Math.round(sum / counted) : null,
    high,
    medium,
    low,
  };
}

/**
 * Heuristic encoding detection for Tamil legacy vs Unicode text.
 */
export function suggestTamilEncoding(input) {
  const text = String(input || '').trim();
  if (!text) {
    return { encoding: 'empty', confidence: 'low', reason: 'No input text provided.' };
  }
  const tamilUnicodeMatches = (text.match(/[\u0B80-\u0BFF]/g) || []).length;
  const highByteMatches = (text.match(/[\u00A1-\u00FF]/g) || []).length;
  const baminiSignalMatches = (text.match(/[;fthbnipP]/g) || []).length;

  if (tamilUnicodeMatches >= 2) {
    return {
      encoding: 'unicode',
      confidence: 'high',
      reason: `Detected ${tamilUnicodeMatches} Tamil Unicode code point(s) (U+0B80–U+0BFF).`,
    };
  }
  if (highByteMatches >= 2) {
    return {
      encoding: 'tam-tab',
      confidence: 'medium',
      reason: `Detected ${highByteMatches} high-byte legacy character(s); try TAM / TAB -> Unicode (verify output visually).`,
    };
  }
  if (text.includes(';') || (baminiSignalMatches >= 4 && !/https?:\/\//i.test(text))) {
    return {
      encoding: 'bamini',
      confidence: 'medium',
      reason: 'Detected Bamini-style ASCII pulli/glyph tokens (e.g. ";"); try Bamini -> Unicode and review carefully.',
    };
  }
  return {
    encoding: 'english-mixed',
    confidence: 'low',
    reason: 'Looks like plain Latin/English or unsupported legacy font encoding.',
  };
}

/**
 * Flags unsupported or unusual characters after conversion so users spot mapping gaps.
 */
export function analyzeTamilConversionQuality(sourceText, outputText, mode) {
  const warnings = [];
  const src = String(sourceText || '');
  const out = String(outputText || '');
  if (!src.trim()) return { warnings, hasWarnings: false };

  if (mode === 'bamini-to-unicode' || mode === 'tam-to-unicode') {
    const replacementChars = (out.match(/\uFFFD/g) || []).length;
    if (replacementChars > 0) {
      warnings.push(`Found ${replacementChars} replacement character(s) (); inspect source font encoding.`);
    }
    const leftoverHighBytes = (out.match(/[\u00A1-\u00FF]/g) || []).length;
    if (leftoverHighBytes > 0) {
      warnings.push(`${leftoverHighBytes} unmapped high-byte character(s) remained unchanged.`);
    }
    if (!/[\u0B80-\u0BFF]/.test(out)) {
      warnings.push('No Tamil Unicode characters produced. Confirm the source uses Bamini or TAM/TAB.');
    }
  }
  return { warnings, hasWarnings: warnings.length > 0 };
}

/**
 * Converts Tamil text while preserving URLs, email addresses, and standalone numbers.
 */
export function convertTamilPreservingEnglish(input, mode = 'bamini-to-unicode', preservePatterns = true) {
  const raw = String(input || '');
  const convertFn =
    mode === 'bamini-to-unicode'
      ? baminiToUnicode
      : mode === 'unicode-to-bamini'
        ? unicodeToBamini
        : mode === 'tam-to-unicode'
          ? tamToUnicode
          : mode === 'unicode-to-tam'
            ? unicodeToTam
            : (s) => s;

  if (!preservePatterns) return convertFn(raw);

  // Split around URLs, emails, and standalone numbers so converter tables never touch their characters.
  const pattern = /(https?:\/\/\S+|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|\b\d+(?:[.,:/-]\d+)*\b)/gi;
  let result = '';
  let lastIndex = 0;
  for (const match of raw.matchAll(pattern)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      result += convertFn(raw.slice(lastIndex, idx));
    }
    result += match[0];
    lastIndex = idx + match[0].length;
  }
  if (lastIndex < raw.length) {
    result += convertFn(raw.slice(lastIndex));
  }
  return result;
}

/**
 * Single-pass Tamil Document Recovery workflow:
 * detect encoding -> convert to Unicode -> clean spacing/wraps -> compute warnings & metrics.
 */
export function recoverTamilDocument(rawText, options = {}) {
  const { preservePatterns = true } = options;
  const suggestion = suggestTamilEncoding(rawText);
  const mode =
    suggestion.encoding === 'bamini'
      ? 'bamini-to-unicode'
      : suggestion.encoding === 'tam-tab'
        ? 'tam-to-unicode'
        : 'unicode';

  const converted =
    mode === 'unicode' ? String(rawText || '') : convertTamilPreservingEnglish(rawText, mode, preservePatterns);
  const preview = cleanTextWithPreview(converted);
  const quality = analyzeTamilConversionQuality(rawText, preview.after, mode);
  const metrics = analyzeUnicodeMetrics(preview.after);

  return {
    detectedEncoding: suggestion.encoding,
    detectionReason: suggestion.reason,
    appliedMode: mode,
    recoveredText: preview.after,
    preview,
    warnings: quality.warnings,
    metrics,
  };
}
