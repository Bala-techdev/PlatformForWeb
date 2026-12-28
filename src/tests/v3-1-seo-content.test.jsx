import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { hasCompletePageContent, INDEXABLE_TOOL_ALLOWLIST, PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { TOP_LEVEL_EXAM_ROUTES } from '../data/examRouteSlugs.js';

const ROOT = process.cwd();

describe('Formzilo V3.1 — Tamil PDF localization, OCR indexing, and redirects', () => {
  it('renders /ta/compress-pdf-to-100kb in natural Tamil with intact SEO signals and review notice', () => {
    const html = readFileSync(resolve(ROOT, 'dist/ta/compress-pdf-to-100kb/index.html'), 'utf8');
    expect(html).toContain('lang="ta"');
    expect(html).toContain('rel="canonical" href="https://formzilo.in/ta/compress-pdf-to-100kb"');
    expect(html).toContain('hrefLang="en" href="https://formzilo.in/compress-pdf-to-100kb"');
    expect(html).toContain('hrefLang="ta" href="https://formzilo.in/ta/compress-pdf-to-100kb"');
    expect(html).not.toMatch(/name="robots"[^>]*noindex/);
    expect(html).toContain('100 KB PDF சுருக்கி – இலவசம்');
    expect(html).toContain('விண்ணப்பிக்கும் இணையதளத்தில் அனுமதிக்கப்பட்ட கோப்பு அளவைச் சரிபார்க்கவும்.');
    expect(html).not.toContain('தாய்மொழி மதிப்பாய்விற்காக நிலுவையில் உள்ளது');

    const rootIdx = html.search(/<div\b[^>]*\bid="root"[^>]*>/i);
    const bodyText = html
      .slice(rootIdx)
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const taChars = (bodyText.match(/[\u0B80-\u0BFF]/g) || []).length;
    const enChars = (bodyText.match(/[A-Za-z]/g) || []).length;
    expect(taChars / (taChars + enChars)).toBeGreaterThan(0.5);
  });

  it('indexes /hindi-ocr, /tamil-ocr, and /image-to-text via complete pageContent without expanding allowlist', () => {
    expect(INDEXABLE_TOOL_ALLOWLIST.size).toBe(20);
    const sitemap = readFileSync(resolve(ROOT, 'public/sitemap.xml'), 'utf8');
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);

    for (const [route, asset] of [
      ['/hindi-ocr', 'public/samples/hindi-ocr-sample.png'],
      ['/tamil-ocr', 'public/samples/tamil-ocr-sample.png'],
      ['/image-to-text', 'public/samples/english-ocr-sample.png'],
    ]) {
      expect(INDEXABLE_TOOL_ALLOWLIST.has(route)).toBe(false);
      expect(hasCompletePageContent(PAGE_CONTENT_BY_PATH[route]), route).toBe(true);
      expect(existsSync(resolve(ROOT, asset)), asset).toBe(true);
      expect(existsSync(resolve(ROOT, asset.replace(/^public\//, 'dist/'))), `dist asset ${asset}`).toBe(true);
      expect(locs, `sitemap includes ${route}`).toContain(route);

      const html = readFileSync(resolve(ROOT, `dist${route}/index.html`), 'utf8');
      expect(html).not.toMatch(/name="robots"[^>]*noindex/);
      expect(html).toContain(`rel="canonical" href="https://formzilo.in${route}"`);
      expect(html).toContain(asset.replace(/^public/, ''));
    }
  });

  it('redirects all top-level legacy /document-pack/<slug> routes directly with zero loops', () => {
    const raw = readFileSync(resolve(ROOT, 'public/_redirects'), 'utf8');
    const rules = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'))
      .map((l) => {
        const [from, to, code] = l.split(/\s+/);
        return { from, to, code };
      });

    const wildcardIdx = rules.findIndex((r) => r.from === '/document-pack/*');
    expect(wildcardIdx).toBeGreaterThan(-1);

    for (const [topRoute, slug] of Object.entries(TOP_LEVEL_EXAM_ROUTES)) {
      const ruleIdx = rules.findIndex((r) => r.from === `/document-pack/${slug}` && r.to === topRoute && r.code === '301');
      expect(ruleIdx, `/document-pack/${slug} -> ${topRoute}`).toBeGreaterThan(-1);
      expect(ruleIdx).toBeLessThan(wildcardIdx);
      expect(rules.some((r) => r.from === topRoute)).toBe(false);
    }

    // No self-loops anywhere in static _redirects
    for (const r of rules) {
      expect(r.from).not.toBe(r.to);
    }
  });

  it('keeps all static redirects before dynamic rules within Cloudflare limits', () => {
    const isDynamic = (rule) =>
      /[*:]/.test(rule.from) || /\/:/.test(rule.to) || rule.from.includes(':');

    for (const rel of ['public/_redirects', 'dist/_redirects']) {
      const raw = readFileSync(resolve(ROOT, rel), 'utf8');
      const rules = raw
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith('#'))
        .map((l) => {
          const [from, to, code] = l.split(/\s+/);
          return { from, to, code };
        });

      const firstDynamicIdx = rules.findIndex(isDynamic);
      const staticRules = rules.filter((r) => !isDynamic(r));
      const dynamicRules = rules.filter(isDynamic);

      expect(staticRules.length, `${rel} static count`).toBeLessThanOrEqual(2000);
      expect(dynamicRules.length, `${rel} dynamic count`).toBeLessThanOrEqual(100);
      if (firstDynamicIdx !== -1) {
        for (let i = firstDynamicIdx; i < rules.length; i++) {
          expect(isDynamic(rules[i]), `${rel} rule ${i + 1} (${rules[i].from}) must be dynamic after first dynamic rule`).toBe(true);
        }
      }
      // Every unique rule source appears once (no duplicate shadowed rules).
      expect(new Set(rules.map((r) => r.from)).size, `${rel} duplicate sources`).toBe(rules.length);
    }
  });

  it('detaches X-Robots-Tag on /ta/compress-pdf-to-100kb/ trailing-slash rule', () => {
    const headers = readFileSync(resolve(ROOT, 'dist/_headers'), 'utf8');
    expect(headers).toContain('/ta/compress-pdf-to-100kb/\n  ! X-Robots-Tag');
  });
});
