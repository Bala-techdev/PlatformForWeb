/**
 * Grapheme-aware word, character, sentence, paragraph, reading-time, and keyword-density
 * analytics + text cleaners (supports English, Tamil, Hindi).
 */

const graphemeSegmenter =
  typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null;

export function countGraphemes(str) {
  const s = String(str || '');
  if (!s) return 0;
  if (graphemeSegmenter) {
    let count = 0;
    for (const _ of graphemeSegmenter.segment(s)) {
      count += 1;
    }
    return count;
  }
  return Array.from(s).length;
}

export function analyzeTextStats(text) {
  const raw = String(text || '');
  const trimmed = raw.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const charactersWithSpaces = countGraphemes(raw);
  const charactersNoSpaces = countGraphemes(raw.replace(/\s/g, ''));
  const sentences = trimmed
    ? trimmed
        .split(/[.!?।]+(?:\s|$)/)
        .map((s) => s.trim())
        .filter(Boolean).length
    : 0;
  const paragraphs = trimmed
    ? trimmed
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean).length
    : 0;
  const lines = raw ? raw.split(/\r?\n/).length : 0;
  const readingMinutes = Math.max(0, Math.ceil(words.length / 200));
  const speakingMinutes = Math.max(0, Math.ceil(words.length / 130));

  // Keyword density (top 6 words >= 3 chars)
  const freq = new Map();
  for (const w of words) {
    const clean = w.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
    if (countGraphemes(clean) < 3) continue;
    freq.set(clean, (freq.get(clean) || 0) + 1);
  }
  const topKeywords = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word, count]) => ({
      word,
      count,
      percent: words.length > 0 ? Math.round((count / words.length) * 1000) / 10 : 0,
    }));

  return {
    words: words.length,
    charactersWithSpaces,
    charactersNoSpaces,
    sentences,
    paragraphs,
    lines,
    readingMinutes,
    speakingMinutes,
    topKeywords,
  };
}

export function cleanExtraSpacesText(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/[ \t]{2,}/g, ' '))
    .join('\n');
}

export function removeBlankLinesText(text) {
  return String(text || '')
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0)
    .join('\n');
}

export function removeDuplicateLinesText(text) {
  const seen = new Set();
  const out = [];
  for (const line of String(text || '').split(/\r?\n/)) {
    const key = line.trim();
    if (!key) continue;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(line);
    }
  }
  return out.join('\n');
}

export function sortLinesText(text, descending = false) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0);
  lines.sort((a, b) => (descending ? b.localeCompare(a) : a.localeCompare(b)));
  return lines.join('\n');
}

export function fixPdfLineBreaksText(text) {
  return String(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{2,}/g, '\u0000')
    .replace(/\n/g, ' ')
    .replace(/\u0000/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

export function convertTextCase(text, mode) {
  const s = String(text || '');
  if (mode === 'upper') return s.toUpperCase();
  if (mode === 'lower') return s.toLowerCase();
  if (mode === 'title') {
    return s.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
  }
  if (mode === 'sentence') {
    return s
      .toLowerCase()
      .replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g, (m) => m.toUpperCase());
  }
  return s;
}

export function extractEmailsFromText(text) {
  const matches = String(text || '').match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
  return Array.from(new Set(matches));
}

export function extractNumbersFromText(text) {
  const matches = String(text || '').match(/(?:\+?\d[\d\s-]{7,}\d|\b\d+(?:\.\d+)?\b)/g) || [];
  return Array.from(new Set(matches.map((m) => m.trim())));
}
