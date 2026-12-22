import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect } from 'vitest';
import { LOCALE_INDEX_ALLOWLIST } from '../config/siteConfig.js';

describe('Phase 5: Guarded Tamil Pilot (LOCALE_INDEX_ALLOWLIST)', () => {
  it('indexes only allowlisted locale routes and emits bidirectional hreflang with English', () => {
    expect(LOCALE_INDEX_ALLOWLIST).toEqual(['/ta/compress-pdf-to-100kb']);

    const taHtml = readFileSync(resolve(process.cwd(), 'dist/ta/compress-pdf-to-100kb/index.html'), 'utf8');
    expect(taHtml).toContain('index, follow');
    expect(taHtml).not.toMatch(/name="robots"[^>]*noindex/);
    expect(taHtml).toContain('rel="canonical" href="https://formzilo.in/ta/compress-pdf-to-100kb"');
    expect(taHtml).toContain('hrefLang="en" href="https://formzilo.in/compress-pdf-to-100kb"');
    expect(taHtml).toContain('hrefLang="ta" href="https://formzilo.in/ta/compress-pdf-to-100kb"');
    expect(taHtml).toContain('hrefLang="x-default" href="https://formzilo.in/compress-pdf-to-100kb"');

    const enHtml = readFileSync(resolve(process.cwd(), 'dist/compress-pdf-to-100kb/index.html'), 'utf8');
    expect(enHtml).toContain('hrefLang="ta" href="https://formzilo.in/ta/compress-pdf-to-100kb"');
    expect(enHtml).toContain('hrefLang="en" href="https://formzilo.in/compress-pdf-to-100kb"');

    const headers = readFileSync(resolve(process.cwd(), 'dist/_headers'), 'utf8');
    expect(headers).toContain('/ta/compress-pdf-to-100kb\n  X-Robots-Tag: index, follow');
  });

  it('keeps all non-allowlisted /ta/* and /hi/* routes noindex and out of sitemap.xml', () => {
    for (const rel of [
      'dist/ta/about/index.html',
      'dist/ta/pdf-compressor/index.html',
      'dist/hi/compress-pdf-to-100kb/index.html',
      'dist/hi/about/index.html',
    ]) {
      const html = readFileSync(resolve(process.cwd(), rel), 'utf8');
      expect(html).toContain('noindex, follow');
    }

    const sitemapXml = readFileSync(resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
    const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    expect(locs).toContain('/ta/compress-pdf-to-100kb');
    const localeLocs = locs.filter((p) => /^\/(ta|hi)(\/|$)/.test(p));
    expect(localeLocs).toEqual(['/ta/compress-pdf-to-100kb']);
  });
});
