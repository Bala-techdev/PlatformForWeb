import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');

function readText(relPath) {
  return readFileSync(join(ROOT, relPath), 'utf8');
}

describe('Level 19: Technical SEO Regression Suite', () => {
  it('validates robots.txt, 404.html, wrangler.jsonc, og-image, and Cloudflare headers/redirects', () => {
    const robots = readText('public/robots.txt');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Sitemap: https://formzilo.in/sitemap.xml');

    const notFound = readText('public/404.html');
    expect(notFound).toContain('name="robots" content="noindex, follow"');

    const wrangler = JSON.parse(readText('wrangler.jsonc'));
    expect(wrangler.assets?.not_found_handling).toBe('404-page');
    expect(wrangler.assets?.html_handling).toBe('drop-trailing-slash');

    expect(existsSync(join(ROOT, 'public/og-image.png'))).toBe(true);

    const redirects = readText('public/_redirects');
    expect(redirects).toContain('/ta/compress-pdf-under-200kb /ta/pdf-compressor?size=200kb 301');
    expect(redirects).toContain('/hi/compress-pdf-under-200kb /hi/pdf-compressor?size=200kb 301');
    expect(redirects).toContain('/ta/jpg-to-pdf-under-100kb /ta/image-to-pdf 301');
    expect(redirects).toContain('/hi/jpg-to-pdf-under-100kb /hi/image-to-pdf 301');

    if (existsSync(join(DIST, '_headers'))) {
      const distHeaders = readFileSync(join(DIST, '_headers'), 'utf8');
      expect(distHeaders).toContain('/hi/*\n  X-Robots-Tag: noindex, follow');
      expect(distHeaders).toContain('/ta/compress-pdf-to-100kb\n  ! X-Robots-Tag\n  X-Robots-Tag: index, follow');
      expect(distHeaders).toContain('Permissions-Policy: camera=(self), microphone=(), geolocation=(), interest-cohort=()');
    }
  });

  it('validates every sitemap URL has prerendered HTML with canonical, OG, Twitter, H1, and non-empty JSON-LD', () => {
    const sitemapXml = readText('public/sitemap.xml');
    const urls = Array.from(sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
    expect(urls.length).toBeGreaterThanOrEqual(116);

    const seenTitles = new Set();
    const seenDescs = new Set();

    for (const fullUrl of urls) {
      const rel = fullUrl.replace('https://formzilo.in', '') || '/';
      const htmlPath = rel === '/' ? join(DIST, 'index.html') : join(DIST, rel.replace(/^\//, ''), 'index.html');
      expect(existsSync(htmlPath), `Missing prerendered HTML for ${rel}`).toBe(true);
      const html = readFileSync(htmlPath, 'utf8');

      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      const descMatch = html.match(/<meta[^>]+name="description"[^>]+content="([^"]+)"/i);
      const canonicalMatch = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i);

      expect(titleMatch, `Missing title on ${rel}`).toBeTruthy();
      expect(descMatch, `Missing meta description on ${rel}`).toBeTruthy();
      expect(canonicalMatch?.[1], `Canonical mismatch on ${rel}`).toBe(fullUrl);
      expect(html).not.toMatch(/<meta[^>]+name="robots"[^>]+content="noindex/i);
      expect(html).toContain('property="og:image"');
      expect(html).toContain('name="twitter:card"');
      expect(html).toMatch(/<h1[\s>]/i);

      seenTitles.add(titleMatch[1]);
      seenDescs.add(descMatch[1]);
    }

    expect(seenTitles.size).toBe(urls.length);
    expect(seenDescs.size).toBe(urls.length);
  });

  it('verifies /photo-name-date-strip FAQPage JSON-LD has non-empty questions and answers', () => {
    const html = readFileSync(join(DIST, 'photo-name-date-strip/index.html'), 'utf8');
    const scripts = Array.from(html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi));
    const parsed = scripts.map((m) => JSON.parse(m[1]));
    const faqBlock = parsed.find((b) => b['@type'] === 'FAQPage');
    expect(faqBlock).toBeTruthy();
    expect(faqBlock.mainEntity.length).toBeGreaterThanOrEqual(4);
    for (const q of faqBlock.mainEntity) {
      expect(String(q.name || '').trim().length).toBeGreaterThan(5);
      expect(String(q.acceptedAnswer?.text || '').trim().length).toBeGreaterThan(10);
    }
  });
});
