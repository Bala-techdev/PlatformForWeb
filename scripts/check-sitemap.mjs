import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCALE_INDEX_ALLOWLIST } from '../src/config/siteConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const redirectsPath = path.join(rootDir, 'public', '_redirects');

function parseSitemapUrls(xml) {
  const entries = [];
  const urlBlocks = xml.match(/<url\b[^>]*>[\s\S]*?<\/url>/gi) || [];
  for (const block of urlBlocks) {
    const locMatch = block.match(/<loc>\s*([^<\s]+)\s*<\/loc>/i);
    const lastmodMatch = block.match(/<lastmod>\s*([^<\s]+)\s*<\/lastmod>/i);
    if (locMatch) {
      entries.push({
        loc: locMatch[1].trim(),
        lastmod: lastmodMatch ? lastmodMatch[1].trim() : null,
      });
    }
  }
  return entries;
}

function loadRedirectMatchers() {
  if (!fs.existsSync(redirectsPath)) return [];
  const matchers = [];
  for (const line of fs.readFileSync(redirectsPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const [src] = trimmed.split(/\s+/);
    if (!src) continue;
    if (src.endsWith('/*')) {
      const prefix = src.slice(0, -1);
      matchers.push((p) => p.startsWith(prefix));
    } else {
      const normalized = src.replace(/\/+$/, '') || '/';
      matchers.push((p) => p === normalized);
    }
  }
  return matchers;
}

function normalizePath(urlStr) {
  const u = new URL(urlStr);
  return u.pathname.replace(/\/+$/, '') || '/';
}

function checkRobotsTxt(robotsPath, issues) {
  if (!fs.existsSync(robotsPath)) {
    issues.push(`Missing robots.txt at ${robotsPath}`);
    return;
  }
  const text = fs.readFileSync(robotsPath, 'utf8');
  if (!/Allow:\s*\//i.test(text)) {
    issues.push('robots.txt does not contain Allow: /');
  }
  if (/Disallow:\s*\/(ta|hi)\b/i.test(text)) {
    issues.push('robots.txt must not block /ta or /hi');
  }
  if (!/Sitemap:\s*https?:\/\/[^\s]+\/sitemap\.xml/i.test(text)) {
    issues.push('robots.txt does not reference sitemap.xml');
  }
}

async function runLiveCheck(sitemapUrl) {
  const res = await fetch(sitemapUrl, { redirect: 'manual' });
  if (res.status !== 200) {
    throw new Error(`Sitemap fetch ${sitemapUrl} returned status ${res.status}`);
  }
  const xml = await res.text();
  const entries = parseSitemapUrls(xml);
  const issues = [];

  for (const { loc, lastmod } of entries) {
    if (lastmod && !/^\d{4}-\d{2}-\d{2}$/.test(lastmod)) {
      issues.push(`[${loc}] invalid lastmod "${lastmod}"`);
    }
    const pageRes = await fetch(loc, { redirect: 'manual' });
    if (pageRes.status !== 200) {
      issues.push(`[${loc}] returned HTTP ${pageRes.status} (expected 200, no redirect)`);
      continue;
    }
    const html = await pageRes.text();
    const robotsMatch = html.match(/<meta\b[^>]*\bname=["']robots["'][^>]*\bcontent=["']([^"']+)["']/i);
    if (robotsMatch && /\bnoindex\b/i.test(robotsMatch[1])) {
      issues.push(`[${loc}] has noindex robots meta`);
    }
    const canonicalMatch = html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*\bhref=["']([^"']+)["']/i);
    if (!canonicalMatch) {
      issues.push(`[${loc}] missing rel="canonical"`);
    } else if (normalizePath(canonicalMatch[1]) !== normalizePath(loc)) {
      issues.push(`[${loc}] canonical points elsewhere (${canonicalMatch[1]})`);
    }
  }

  return { count: entries.length, issues };
}

function runLocalDistCheck() {
  const sitemapPath = path.join(distDir, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) {
    throw new Error(`Missing built sitemap at ${sitemapPath}. Run npm run build first.`);
  }
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const entries = parseSitemapUrls(xml);
  const redirectMatchers = loadRedirectMatchers();
  const issues = [];

  checkRobotsTxt(path.join(distDir, 'robots.txt'), issues);

  for (const { loc, lastmod } of entries) {
    const routePath = normalizePath(loc);
    if (/^\/(ta|hi)(\/|$)/.test(routePath) && !LOCALE_INDEX_ALLOWLIST.includes(routePath)) {
      issues.push(`[${loc}] localized URL should not be in English-only sitemap`);
    }
    if (lastmod && !/^\d{4}-\d{2}-\d{2}$/.test(lastmod)) {
      issues.push(`[${loc}] invalid lastmod "${lastmod}"`);
    }
    if (redirectMatchers.some((fn) => fn(routePath))) {
      issues.push(`[${loc}] matches a rule in public/_redirects`);
    }
    const htmlPath =
      routePath === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, routePath.replace(/^\/+/, ''), 'index.html');
    if (!fs.existsSync(htmlPath)) {
      issues.push(`[${loc}] missing pre-rendered HTML (${htmlPath}) -> non-200`);
      continue;
    }
    const html = fs.readFileSync(htmlPath, 'utf8');
    const robotsMatch = html.match(/<meta\b[^>]*\bname=["']robots["'][^>]*\bcontent=["']([^"']+)["']/i);
    if (robotsMatch && /\bnoindex\b/i.test(robotsMatch[1])) {
      issues.push(`[${loc}] has noindex robots meta`);
    }
    const canonicalMatch = html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*\bhref=["']([^"']+)["']/i);
    if (!canonicalMatch) {
      issues.push(`[${loc}] missing rel="canonical"`);
    } else if (normalizePath(canonicalMatch[1]) !== routePath) {
      issues.push(`[${loc}] canonical points elsewhere (${canonicalMatch[1]})`);
    }
  }

  return { count: entries.length, issues };
}

const liveUrl = process.env.SITEMAP_URL || (process.argv.includes('--live') ? 'https://formzilo.in/sitemap.xml' : '');
const { count, issues } = liveUrl ? await runLiveCheck(liveUrl) : runLocalDistCheck();

if (issues.length > 0) {
  console.error(`Sitemap check FAILED (${issues.length} issue(s) across ${count} URL(s)):`);
  for (const issue of issues) console.error(`  - ${issue}`);
  process.exit(1);
}

console.log(`Sitemap check PASSED (${count} indexable, 200, non-redirected, self-canonical URLs).`);
