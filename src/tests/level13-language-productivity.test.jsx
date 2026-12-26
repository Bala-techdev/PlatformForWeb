import { describe, it, expect } from 'vitest';
import {
  APPLICATION_TEXT_LIMITS,
  OCR_BATCH_LIMITS,
  OCR_CONFIDENCE_EXPLANATION,
  analyzeTamilConversionQuality,
  analyzeUnicodeMetrics,
  classifyOcrWords,
  cleanTextWithPreview,
  convertTamilPreservingEnglish,
  recoverTamilDocument,
  suggestTamilEncoding,
} from '../utils/languageProductivity.js';
import { unicodeToBamini } from '../utils/tamilFontConverter.js';

describe('Level 13: OCR and Language Productivity', () => {
  it('computes grapheme, UTF-16, code point, and UTF-8 byte counts for Tamil, Hindi, and emoji', () => {
    const tamil = analyzeUnicodeMetrics('தமிழ்');
    expect(tamil.hasTamil).toBe(true);
    expect(tamil.graphemes).toBe(3); // த, மி, ழ்
    expect(tamil.utf8Bytes).toBeGreaterThan(tamil.utf16Units);

    const hindi = analyzeUnicodeMetrics('नमस्ते');
    expect(hindi.hasDevanagari).toBe(true);
    expect(hindi.utf8Bytes).toBeGreaterThan(hindi.graphemes);

    const emoji = analyzeUnicodeMetrics('👨‍👩‍👧‍👦');
    expect(emoji.graphemes).toBe(1);
    expect(emoji.utf16Units).toBeGreaterThan(1);
    expect(APPLICATION_TEXT_LIMITS.some((l) => l.unit === 'bytes')).toBe(true);
  });

  it('cleans text while preserving paragraphs and common abbreviations with before/after preview', () => {
    const raw = 'Dr.   Aarav   submitted\nform  No.  12.\n\nSecond   paragraph   here.';
    const preview = cleanTextWithPreview(raw);
    expect(preview.changed).toBe(true);
    expect(preview.after).toContain('Dr. Aarav');
    expect(preview.after).toContain('No. 12.');
    expect(preview.after).toContain('\n\nSecond paragraph here.');
  });

  it('classifies OCR word confidence buckets and states honesty limitations', () => {
    const report = classifyOcrWords(
      [
        { text: 'TNPSC', confidence: 95 },
        { text: '2026', confidence: 80 },
        { text: 'Otr#', confidence: 54 },
      ],
      75
    );
    expect(report.total).toBe(3);
    expect(report.high.length).toBe(1);
    expect(report.medium.length).toBe(1);
    expect(report.low[0].text).toBe('Otr#');
    expect(OCR_CONFIDENCE_EXPLANATION.toLowerCase()).toContain('never 100%');
    expect(OCR_BATCH_LIMITS.maxFiles).toBe(10);
  });

  it('suggests Tamil encoding, preserves URLs/emails/numbers, warns on unmapped input, and recovers documents', () => {
    expect(suggestTamilEncoding('வணக்கம் தமிழ்').encoding).toBe('unicode');
    const baminiSample = unicodeToBamini('வணக்கம்');
    expect(suggestTamilEncoding(baminiSample).encoding).toBe('bamini');

    const mixed = convertTamilPreservingEnglish(
      `${baminiSample} https://formzilo.in test@example.com 2026`,
      'bamini-to-unicode',
      true
    );
    expect(mixed).toContain('https://formzilo.in');
    expect(mixed).toContain('test@example.com');
    expect(mixed).toContain('2026');

    const bad = analyzeTamilConversionQuality('hello world', 'hello world', 'bamini-to-unicode');
    expect(bad.hasWarnings).toBe(true);

    const recovered = recoverTamilDocument(`${baminiSample}   2026\n\n${baminiSample}`);
    expect(recovered.detectedEncoding).toBe('bamini');
    expect(recovered.recoveredText).toBe('வணக்கம் 2026\n\nவணக்கம்');
  });
});
