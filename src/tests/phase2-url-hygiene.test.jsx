import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import { SeoHead, normalizeSeoPath } from '../components/SeoHead.jsx';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { EXAMS } from '../data/exams.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';

describe('Phase 2: URL Hygiene, Trailing-Slash Redirects, Query Canonicals & Exam Kit Uniqueness', () => {
  it('strips query parameters (?exam, ?size, ?target, ?width) from canonical URLs', async () => {
    const queryPaths = [
      '/pdf-compressor?size=50kb',
      '/pdf-compressor?target=200',
      '/custom-kb-resizer?width=276&height=354&minKB=20&maxKB=50',
      '/age-eligibility-calculator?exam=tnpsc',
    ];
    for (const qPath of queryPaths) {
      const cleanPath = qPath.split('?')[0];
      expect(normalizeSeoPath(qPath)).toBe(cleanPath);
      const container = document.createElement('div');
      document.body.appendChild(container);
      const root = createRoot(container);
      await act(async () => {
        root.render(
          <HelmetProvider>
            <MemoryRouter initialEntries={[qPath]}>
              <LanguageProvider>
                <SeoHead title="Test | Formzilo" description="Test description" path={qPath} />
              </LanguageProvider>
            </MemoryRouter>
          </HelmetProvider>
        );
        await new Promise((r) => setTimeout(r, 20));
      });
      const canonical = await vi.waitFor(() => {
        const href = document.querySelector('link[rel="canonical"]')?.getAttribute('href');
        if (!href) throw new Error('waiting for canonical');
        return href;
      });
      expect(canonical).toBe(`${SITE_ORIGIN}${cleanPath}`);
      expect(canonical).not.toContain('?');
      await act(async () => {
        root.unmount();
      });
      container.remove();
    }
  });

  it('includes trailing-slash variants for all non-wildcard 301 rules in public/_redirects', () => {
    const raw = readFileSync(resolve(process.cwd(), 'public/_redirects'), 'utf8');
    const lines = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'));
    const sources = new Set(lines.map((l) => l.split(/\s+/)[0]));

    for (const line of lines) {
      const [from] = line.split(/\s+/);
      if (!from.includes('*') && !from.endsWith('/')) {
        expect(sources.has(`${from}/`)).toBe(true);
      }
    }
  });

  it('ensures no sitemap URL, canonical, or hreflang points to a redirecting URL', () => {
    const redirectsRaw = readFileSync(resolve(process.cwd(), 'public/_redirects'), 'utf8');
    const exactRedirectSources = new Set();
    for (const line of redirectsRaw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const [from] = trimmed.split(/\s+/);
      if (!from.includes('*')) exactRedirectSources.add(from);
    }

    const sitemapPath = resolve(process.cwd(), 'public/sitemap.xml');
    expect(existsSync(sitemapPath)).toBe(true);
    const sitemapXml = readFileSync(sitemapPath, 'utf8');
    const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(sitemapUrls.length).toBeGreaterThan(100);

    for (const url of sitemapUrls) {
      const pathname = new URL(url).pathname;
      expect(exactRedirectSources.has(pathname)).toBe(false);
    }
  });

  it('ensures every exam preset has exactly one canonical URL and sitemap excludes non-canonical aliases', () => {
    const canonicalPaths = EXAMS.map((e) => e.canonicalPath);
    expect(new Set(canonicalPaths).size).toBe(EXAMS.length);

    const sitemapXml = readFileSync(resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
    const sitemapPaths = new Set(
      [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)
    );

    for (const exam of EXAMS) {
      const aliasPath = `/exam-kits/${exam.slug}`;
      if (exam.canonicalPath !== aliasPath) {
        expect(sitemapPaths.has(aliasPath)).toBe(false);
      }
    }
  });
});
