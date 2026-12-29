import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { SITE_ORIGIN, LOCALE_INDEX_ALLOWLIST } from '../config/siteConfig.js';

const distDir = path.resolve(process.cwd(), 'dist');

function parseHeadersFile(raw) {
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
  const matches = (pattern, pathname) => {
    const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
    return new RegExp(`^${escaped}$`).test(pathname);
  };
  return (pathname) => {
    const map = new Map();
    for (const rule of rules) {
      if (!matches(rule.pattern, pathname)) continue;
      for (const op of rule.ops) {
        if (op.type === 'detach') map.delete(op.name);
        else {
          const list = map.get(op.name) || [];
          list.push(op.value);
          map.set(op.name, list);
        }
      }
    }
    return map;
  };
}

function readRouteHtml(routePath) {
  const filePath =
    routePath === '/'
      ? path.join(distDir, 'index.html')
      : path.join(distDir, routePath.replace(/^\/+/, ''), 'index.html');
  return fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : null;
}

describe('V3.3.1 SEO indexability, 404, robots, and AdSense verification parity', () => {
  const sitemapXml = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
  const sitemapPaths = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => new URL(m[1]).pathname
  );
  const getHeaders = parseHeadersFile(fs.readFileSync(path.join(distDir, '_headers'), 'utf8'));

  it('keeps every sitemap URL indexable, self-canonical, populated, and free of 404/noindex conflicts', () => {
    expect(sitemapPaths.length).toBeGreaterThanOrEqual(119);
    const failures = [];
    for (const routePath of sitemapPaths) {
      const html = readRouteHtml(routePath);
      if (!html) {
        failures.push(`${routePath}: missing HTML`);
        continue;
      }
      const robots = html.match(/<meta\b[^>]*\bname="robots"[^>]*\bcontent="([^"]+)"/i)?.[1] || '';
      const canon = html.match(/<link\b[^>]*\brel="canonical"[^>]*\bhref="([^"]+)"/i)?.[1] || '';
      const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim() || '';
      const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]?.replace(/<[^>]+>/g, '').trim() || '';
      const desc = html.match(/<meta\b[^>]*\bname="description"[^>]*\bcontent="([^"]*)"/i)?.[1]?.trim() || '';
      const xRobots = (getHeaders(routePath).get('x-robots-tag') || []).join(', ');
      const expectedCanonical = `${SITE_ORIGIN}${routePath === '/' ? '/' : routePath}`;

      if (/noindex/i.test(robots)) failures.push(`${routePath}: meta robots is ${robots}`);
      if (/noindex/i.test(xRobots)) failures.push(`${routePath}: X-Robots-Tag is ${xRobots}`);
      if (/The requested Formzilo page does not exist|<title[^>]*>Page Not Found/i.test(html)) {
        failures.push(`${routePath}: rendered 404 template`);
      }
      if (canon !== expectedCanonical) {
        failures.push(`${routePath}: canonical ${canon} !== ${expectedCanonical}`);
      }
      if (!title || !h1 || !desc) {
        failures.push(`${routePath}: missing title/h1/description`);
      }
    }
    expect(failures).toEqual([]);
  });

  it('keeps genuine 404.html marked noindex, follow with expected Page Not Found markup', () => {
    const html404 = fs.readFileSync(path.join(distDir, '404.html'), 'utf8');
    expect(html404).toMatch(/<meta\s+name="robots"\s+content="noindex,\s*follow"\s*\/?>/i);
    expect(html404).toContain('<title>Page Not Found | Formzilo</title>');
    expect(html404).toContain('<h1>Page Not Found</h1>');
    expect(html404).toContain('href="/"');
  });

  it('keeps bare /ta, bare /hi, and non-allowlisted localized routes noindex in both HTML and X-Robots-Tag', () => {
    for (const routePath of ['/ta', '/hi', '/ta/pdf-compressor', '/hi/pdf-compressor', '/hi/compress-pdf-to-100kb']) {
      const html = readRouteHtml(routePath);
      expect(html, routePath).not.toBeNull();
      expect(html, routePath).toMatch(/<meta\b[^>]*\bname="robots"[^>]*\bcontent="noindex,\s*follow"/i);
      expect(getHeaders(routePath).get('x-robots-tag'), routePath).toEqual(['noindex, follow']);
    }
  });

  it('preserves Tamil pilot allowlist indexability and bidirectional hreflang', () => {
    expect(LOCALE_INDEX_ALLOWLIST).toEqual(['/ta/compress-pdf-to-100kb']);
    const taHtml = readRouteHtml('/ta/compress-pdf-to-100kb');
    expect(taHtml).toContain('index, follow');
    expect(taHtml).not.toMatch(/name="robots"[^>]*noindex/i);
    expect(getHeaders('/ta/compress-pdf-to-100kb').get('x-robots-tag')).toEqual(['index, follow']);
  });

  it('preserves AdSense ownership verification meta tag and verified ads.txt without enabling ads', () => {
    const homeHtml = readRouteHtml('/');
    const exactMeta = '<meta name="google-adsense-account" content="ca-pub-7979282297356581">';
    expect(homeHtml.split(exactMeta).length - 1).toBe(1);
    expect(/adsbygoogle/i.test(homeHtml)).toBe(false);
    const adsTxt = fs.readFileSync(path.join(distDir, 'ads.txt'), 'utf8').trim();
    expect(adsTxt).toBe('google.com, pub-7979282297356581, DIRECT, f08c47fec0942fa0');
  });
});
