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
    expect(headers).toContain('/ta/compress-pdf-to-100kb\n  ! X-Robots-Tag\n  X-Robots-Tag: index, follow');
  });

  it('renders the Tamil pilot controls and editorial content without English UI fallback', () => {
    const taHtml = readFileSync(resolve(process.cwd(), 'dist/ta/compress-pdf-to-100kb/index.html'), 'utf8');
    const body = taHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] || taHtml;
    const visible = body
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\s+/g, ' ');

    for (const phrase of [
      'Compress PDF',
      'Drop PDF file(s) here or tap to select',
      'Strong Mode',
      'Light Mode',
      'Target File Size Preset',
      'Custom KB',
      'Compress PDF',
      'Before you upload',
      'Check pages',
      'Share this tool',
    ]) {
      expect(visible).not.toContain(phrase);
    }
    expect(visible).toContain('இந்தக் கருவியைப் பயன்படுத்துவது எப்படி');
    expect(visible).toContain('உங்கள் சாதனத்திலேயே செயலாக்கப்படும்');
    expect(visible).toContain(
      'விண்ணப்பிக்கும் இணையதளத்தில் அனுமதிக்கப்பட்ட கோப்பு அளவைச் சரிபார்க்கவும். PDF கோப்பைச் சுருக்கிய பிறகு எழுத்துகள், புகைப்படங்கள் மற்றும் QR குறியீடுகள் தெளிவாக உள்ளனவா என்பதை உறுதிப்படுத்தவும்.'
    );
    expect(visible).not.toContain('தாய்மொழி மதிப்பாய்விற்காக நிலுவையில் உள்ளது');
    expect(visible).not.toContain('(/compress-pdf-to-50kb)');
    expect(visible).not.toContain('(/pdf-compressor)');
    expect(taHtml).toContain('href="/ta/compress-pdf-to-50kb"');
    expect(taHtml).toContain('href="/ta/pdf-compressor"');
  });

  it('evaluates all matching Cloudflare _headers rules with zero conflicting X-Robots-Tag directives', () => {
    const raw = readFileSync(resolve(process.cwd(), 'dist/_headers'), 'utf8');
    const rules = [];
    let current = null;
    for (const line of raw.split(/\r?\n/)) {
      if (!line.trim() || line.trim().startsWith('#')) continue;
      if (/^\S/.test(line)) {
        current = { pattern: line.trim(), ops: [] };
        rules.push(current);
      } else if (current) {
        const trimmed = line.trim();
        if (trimmed.startsWith('!')) {
          current.ops.push({ type: 'detach', name: trimmed.slice(1).trim().toLowerCase() });
        } else {
          const idx = trimmed.indexOf(':');
          if (idx > 0) {
            current.ops.push({
              type: 'add',
              name: trimmed.slice(0, idx).trim().toLowerCase(),
              value: trimmed.slice(idx + 1).trim(),
            });
          }
        }
      }
    }

    // Stay well within Cloudflare's 100-rule _headers limit.
    expect(rules.length).toBeLessThan(100);

    const matches = (pattern, pathname) => {
      const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
      return new RegExp(`^${escaped}$`).test(pathname);
    };

    const effectiveHeaders = (pathname) => {
      const map = new Map();
      for (const rule of rules) {
        if (!matches(rule.pattern, pathname)) continue;
        for (const op of rule.ops) {
          if (op.type === 'detach') {
            map.delete(op.name);
          } else {
            const list = map.get(op.name) || [];
            list.push(op.value);
            map.set(op.name, list);
          }
        }
      }
      return map;
    };

    // Tamil pilot must emit strictly one index, follow header (no inherited noindex).
    expect(effectiveHeaders('/ta/compress-pdf-to-100kb').get('x-robots-tag')).toEqual(['index, follow']);

    // Incomplete Tamil, all Hindi, and private/utility routes stay strictly noindex, follow.
    for (const p of [
      '/ta/about',
      '/ta/pdf-compressor',
      '/ta/tnpsc-photo-resizer',
      '/hi/about',
      '/hi/compress-pdf-to-100kb',
      '/my-exams',
      '/preset-builder',
      '/sitemap',
    ]) {
      expect(effectiveHeaders(p).get('x-robots-tag'), p).toEqual(['noindex, follow']);
    }

    // Indexable English routes have no noindex header.
    for (const p of ['/', '/compress-pdf-to-100kb', '/tnpsc-photo-resizer']) {
      expect(effectiveHeaders(p).get('x-robots-tag'), p).toBeUndefined();
    }

    // Permissions-Policy allows same-origin camera only; mic/geo/interest-cohort remain denied.
    expect(effectiveHeaders('/').get('permissions-policy')).toEqual([
      'camera=(self), microphone=(), geolocation=(), interest-cohort=()',
    ]);
    expect(effectiveHeaders('/custom-kb-resizer').get('permissions-policy')).toEqual([
      'camera=(self), microphone=(), geolocation=(), interest-cohort=()',
    ]);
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
