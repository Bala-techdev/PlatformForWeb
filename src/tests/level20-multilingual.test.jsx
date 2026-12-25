import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import translations from '../data/translations.json';
import { LOCALE_INDEXING, LOCALE_INDEX_ALLOWLIST } from '../config/siteConfig.js';
import { extractLangFromPathname, stripLangPrefix, withLangPrefix } from '../context/LanguageContext.jsx';
import {
  LOCALE_ACTION_MESSAGES,
  formatLocaleBytes,
  formatLocaleDate,
  formatLocaleNumber,
  getLocaleMessages,
  getScriptCharRatio,
  isLocaleEligibleForIndexing,
} from '../utils/i18nHelpers.js';

function flattenKeys(obj, prefix = '') {
  return Object.entries(obj || {}).flatMap(([k, v]) =>
    v && typeof v === 'object' ? flattenKeys(v, prefix ? `${prefix}.${k}` : k) : [prefix ? `${prefix}.${k}` : k]
  );
}

describe('Level 20: Multilingual Experience (en / ta / hi)', () => {
  it('maintains 100% translation key parity across English, Tamil, and Hindi with zero replacement chars', () => {
    const enKeys = flattenKeys(translations.en).sort();
    const taKeys = flattenKeys(translations.ta).sort();
    const hiKeys = flattenKeys(translations.hi).sort();

    expect(taKeys).toEqual(enKeys);
    expect(hiKeys).toEqual(enKeys);

    const raw = JSON.stringify(translations);
    expect(raw).not.toContain('\uFFFD');
  });

  it('preserves route paths across language switching helpers', () => {
    expect(extractLangFromPathname('/ta/compress-pdf-to-100kb')).toBe('ta');
    expect(extractLangFromPathname('/hi/exam-kits')).toBe('hi');
    expect(extractLangFromPathname('/pdf-compressor')).toBeNull();

    expect(stripLangPrefix('/ta/compress-pdf-to-100kb')).toBe('/compress-pdf-to-100kb');
    expect(withLangPrefix('/hi/pdf-compressor', 'ta')).toBe('/ta/pdf-compressor');
    expect(withLangPrefix('/ta/pdf-compressor', 'en')).toBe('/pdf-compressor');
  });

  it('formats numbers, dates, and bytes per locale and gates mostly-English localized pages', () => {
    expect(formatLocaleNumber(123456, 'en')).toBe('1,23,456');
    expect(formatLocaleDate('2026-12-25T00:00:00Z', 'en')).toContain('2026');
    expect(formatLocaleBytes(2048, 'ta')).toContain('KB');

    expect(getScriptCharRatio('வணக்கம் தமிழ் உலகம்', 'ta')).toBeGreaterThan(0.8);
    expect(getScriptCharRatio('नमस्ते हिन्दी दुनिया', 'hi')).toBeGreaterThan(0.8);
    expect(getScriptCharRatio('Mostly English body text here', 'ta')).toBe(0);

    // Gating check: mostly English page MUST NOT be eligible for indexing
    expect(LOCALE_INDEXING.hi).toBe(false);
    expect(LOCALE_INDEXING.ta).toBe(false);
    expect(isLocaleEligibleForIndexing('hi', '/hi/pdf-compressor', 'नमस्ते')).toBe(false);
    expect(isLocaleEligibleForIndexing('ta', '/ta/compress-pdf-to-100kb', 'Mostly English text')).toBe(false);
    expect(isLocaleEligibleForIndexing('ta', '/ta/compress-pdf-to-100kb', 'தமிழ் கோப்பு சுருக்கக் கருவி PDF 100 KB')).toBe(true);

    // Human-review marker required for ta and hi official terminology
    expect(LOCALE_ACTION_MESSAGES.ta.reviewRequired).toBe(true);
    expect(LOCALE_ACTION_MESSAGES.hi.reviewRequired).toBe(true);
    expect(getLocaleMessages('ta').downloadReady).toContain('பதிவிறக்கத்');
    expect(getLocaleMessages('hi').downloadReady).toContain('डाउनलोड');
  });

  it('verifies built HTML lang attributes, canonicals, and hreflang on pilot vs gated routes', () => {
    const dist = join(process.cwd(), 'dist');
    if (existsSync(join(dist, 'hi/pdf-compressor/index.html'))) {
      const hiHtml = readFileSync(join(dist, 'hi/pdf-compressor/index.html'), 'utf8');
      expect(hiHtml).toContain('lang="hi"');
      expect(hiHtml).toMatch(/name="robots"[^>]+content="noindex/i);
    }
    if (LOCALE_INDEX_ALLOWLIST.includes('/ta/compress-pdf-to-100kb') && existsSync(join(dist, 'ta/compress-pdf-to-100kb/index.html'))) {
      const taHtml = readFileSync(join(dist, 'ta/compress-pdf-to-100kb/index.html'), 'utf8');
      expect(taHtml).toContain('lang="ta"');
      expect(taHtml).toMatch(/hreflang="ta"/i);
      expect(taHtml).toContain('https://formzilo.in/ta/compress-pdf-to-100kb');
    }
  });
});
