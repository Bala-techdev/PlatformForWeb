import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import {
  extractLangFromPathname,
  LanguageProvider,
  stripLangPrefix,
  withLangPrefix,
} from '../context/LanguageContext.jsx';
import { normalizeSeoPath, SeoHead } from '../components/SeoHead.jsx';

function renderSeoHead(routePath, initialLang = extractLangFromPathname(routePath) || 'en') {
  const prevCanUseDOM = HelmetProvider.canUseDOM;
  HelmetProvider.canUseDOM = false;
  try {
    const helmetContext = {};
    renderToStaticMarkup(
      <HelmetProvider context={helmetContext}>
        <LanguageProvider initialLanguage={initialLang}>
          <MemoryRouter initialEntries={[routePath]}>
            <SeoHead
              title="Test Page | Formzilo"
              description="Test description for international SEO checks."
              path={routePath}
            />
          </MemoryRouter>
        </LanguageProvider>
      </HelmetProvider>
    );
    return helmetContext.helmet;
  } finally {
    HelmetProvider.canUseDOM = prevCanUseDOM;
  }
}

describe('International SEO: Language, Canonicals, hreflang & Sitemap', () => {
  it('detects English, Tamil, and Hindi routes accurately without misclassifying similar prefixes', () => {
    expect(extractLangFromPathname('/')).toBeNull();
    expect(extractLangFromPathname('/compress-pdf-to-100kb')).toBeNull();
    expect(extractLangFromPathname('/tamil-guide')).toBeNull();
    expect(extractLangFromPathname('/tamil-font-converter')).toBeNull();
    expect(extractLangFromPathname('/hindi-ocr')).toBeNull();

    expect(extractLangFromPathname('/ta')).toBe('ta');
    expect(extractLangFromPathname('/ta/')).toBe('ta');
    expect(extractLangFromPathname('/ta/compress-pdf-to-100kb')).toBe('ta');

    expect(extractLangFromPathname('/hi')).toBe('hi');
    expect(extractLangFromPathname('/hi/')).toBe('hi');
    expect(extractLangFromPathname('/hi/about')).toBe('hi');

    expect(stripLangPrefix('/ta/about')).toBe('/about');
    expect(stripLangPrefix('/tamil-font-converter')).toBe('/tamil-font-converter');
    expect(withLangPrefix('/about', 'ta')).toBe('/ta/about');
    expect(withLangPrefix('/', 'hi')).toBe('/hi');
  });

  it('normalizes canonical paths by stripping query parameters, hashes, and trailing slashes', () => {
    expect(normalizeSeoPath('/')).toBe('/');
    expect(normalizeSeoPath('/about/')).toBe('/about');
    expect(normalizeSeoPath('/pdf-compressor?utm_source=google&utm_medium=cpc#top')).toBe('/pdf-compressor');
    expect(normalizeSeoPath('/ta/about/?utm_campaign=spring')).toBe('/ta/about');
  });

  it('emits single canonical, accurate <html lang>, and non-conflicting hreflang tags', () => {
    const enHelmet = renderSeoHead('/about?utm_source=test', 'en');
    const taHelmet = renderSeoHead('/ta/about/', 'ta');
    const hiHelmet = renderSeoHead('/hi/about', 'hi');

    expect(enHelmet.htmlAttributes.toString()).toContain('lang="en"');
    expect(taHelmet.htmlAttributes.toString()).toContain('lang="ta"');
    expect(hiHelmet.htmlAttributes.toString()).toContain('lang="hi"');

    const enLinks = enHelmet.link.toString();
    const taLinks = taHelmet.link.toString();

    expect(enLinks.match(/rel="canonical"/g)?.length).toBe(1);
    expect(enLinks).toContain('href="https://formzilo.in/about"');
    expect(enLinks).toContain('hrefLang="en" href="https://formzilo.in/about"');
    expect(enLinks).toContain('hrefLang="x-default" href="https://formzilo.in/about"');

    // Missing full-body Tamil/Hindi translations must not emit conflicting ta/hi hreflang tags
    expect(taLinks.match(/rel="canonical"/g)?.length).toBe(1);
    expect(taLinks).toContain('href="https://formzilo.in/about"');
    expect(taLinks).not.toContain('hrefLang="ta"');
    expect(taLinks).not.toContain('hrefLang="hi"');
  });

  it('handles missing routes cleanly with NotFound fallback path without fake translations', () => {
    const helmet = renderSeoHead('/nonexistent-route-xyz', 'en');
    expect(helmet.htmlAttributes.toString()).toContain('lang="en"');
    expect(helmet.link.toString()).toContain('href="https://formzilo.in/nonexistent-route-xyz"');
  });

  it('validates public/sitemap.xml contains only clean https://formzilo.in canonical URLs', () => {
    const sitemapPath = path.resolve(process.cwd(), 'public/sitemap.xml');
    const xml = fs.readFileSync(sitemapPath, 'utf8');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

    expect(locs.length).toBeGreaterThanOrEqual(87);
    expect(new Set(locs).size).toBe(locs.length);

    for (const loc of locs) {
      expect(loc.startsWith('https://formzilo.in/')).toBe(true);
      expect(loc.includes('?')).toBe(false);
      if (loc !== 'https://formzilo.in/') {
        expect(loc.endsWith('/')).toBe(false);
      }
    }
  });

  it('validates prerendered HTML metadata when dist/ is present', () => {
    const distHome = path.resolve(process.cwd(), 'dist/index.html');
    if (!fs.existsSync(distHome)) return;

    const checks = [
      { file: 'dist/index.html', lang: 'en', canonical: 'https://formzilo.in/' },
      { file: 'dist/ta/index.html', lang: 'ta', canonical: 'https://formzilo.in/' },
      { file: 'dist/hi/index.html', lang: 'hi', canonical: 'https://formzilo.in/' },
      { file: 'dist/compress-pdf-to-100kb/index.html', lang: 'en', canonical: 'https://formzilo.in/pdf-compressor' },
      { file: 'dist/tamil-font-converter/index.html', lang: 'en', canonical: 'https://formzilo.in/tamil-font-converter' },
    ];

    for (const item of checks) {
      const html = fs.readFileSync(path.resolve(process.cwd(), item.file), 'utf8');
      expect(html).toContain(`<html lang="${item.lang}"`);
      expect(html.match(/<title\b[^>]*>/gi)?.length).toBe(1);
      expect(html.match(/<meta\b[^>]*name="description"/gi)?.length).toBe(1);
      expect(html.match(/<link\b[^>]*rel="canonical"/gi)?.length).toBe(1);
      expect(html).toContain(`rel="canonical" href="${item.canonical}"`);
    }
  });
});
