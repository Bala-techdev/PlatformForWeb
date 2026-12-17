import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const redirectsPath = path.join(rootDir, 'public', '_redirects');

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

function walkDist(dir, rel = '', out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      walkDist(path.join(dir, entry.name), rel ? `${rel}/${entry.name}` : `/${entry.name}`, out);
    } else if (entry.name === 'index.html') {
      out.push(rel || '/');
    }
  }
  return out;
}

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function extractBodyWordCount(html) {
  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  let s = mainMatch ? mainMatch[1] : html;
  s = s
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<nav\b[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<header\b[\s\S]*?<\/header>/gi, ' ')
    .replace(/<footer\b[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  const text = decodeHtml(s).replace(/\s+/g, ' ').trim();
  return text ? text.split(/\s+/).filter(Boolean).length : 0;
}

function normalizeRoute(raw) {
  const clean = String(raw || '/').split('#')[0].split('?')[0].replace(/\/+$/, '');
  return clean || '/';
}

if (!fs.existsSync(distDir)) {
  console.error('Missing dist/ directory. Run `npm run build` first.');
  process.exit(1);
}

const sitemapPath = path.join(distDir, 'sitemap.xml');
const sitemapXml = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf8') : '';
const sitemapRoutes = new Set(
  [...sitemapXml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) =>
    normalizeRoute(new URL(m[1].trim()).pathname)
  )
);

const redirectMatchers = loadRedirectMatchers();
const allDistRoutes = walkDist(distDir);

const indexableRoutes = [];
for (const route of allDistRoutes) {
  const htmlPath = route === '/' ? path.join(distDir, 'index.html') : path.join(distDir, route.slice(1), 'index.html');
  const html = fs.readFileSync(htmlPath, 'utf8');
  const robotsMatch = html.match(/<meta\b[^>]*\bname=["']robots["'][^>]*\bcontent=["']([^"']+)["']/i);
  const isNoindex = Boolean(robotsMatch && /\bnoindex\b/i.test(robotsMatch[1]));
  if (!isNoindex) {
    indexableRoutes.push({ route, html });
  }
}

const titleOwners = new Map();
const descOwners = new Map();

const failures = {
  statusOrRedirect: [],
  h1Count: [],
  duplicateOrMissingTitle: [],
  duplicateOrMissingDesc: [],
  canonicalMismatch: [],
  noindexPresent: [],
  redirectedInternalLinks: [],
  thinBody: [],
  missingFromSitemap: [],
  trustFooterMissing: [],
};

for (const { route, html } of indexableRoutes) {
  if (redirectMatchers.some((fn) => fn(route))) {
    failures.statusOrRedirect.push(`${route} matches public/_redirects`);
  }

  const h1Count = (html.match(/<h1\b[^>]*>/gi) || []).length;
  if (h1Count !== 1) {
    failures.h1Count.push(`${route} (found ${h1Count} H1 tags)`);
  }

  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtml(titleMatch[1]).replace(/\s+/g, ' ').trim() : '';
  if (!title) {
    failures.duplicateOrMissingTitle.push(`${route} (missing title)`);
  } else if (titleOwners.has(title)) {
    failures.duplicateOrMissingTitle.push(`${route} duplicates "${title}" (${titleOwners.get(title)})`);
  } else {
    titleOwners.set(title, route);
  }

  const descMatch = html.match(/<meta\b[^>]*\bname=["']description["'][^>]*\bcontent=["']([^"']*)["']/i);
  const desc = descMatch ? decodeHtml(descMatch[1]).replace(/\s+/g, ' ').trim() : '';
  if (!desc) {
    failures.duplicateOrMissingDesc.push(`${route} (missing description)`);
  } else if (descOwners.has(desc)) {
    failures.duplicateOrMissingDesc.push(`${route} duplicates description of ${descOwners.get(desc)}`);
  } else {
    descOwners.set(desc, route);
  }

  const canonicalMatch = html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*\bhref=["']([^"']+)["']/i);
  const canonicalPath = canonicalMatch ? normalizeRoute(new URL(canonicalMatch[1]).pathname) : null;
  if (!canonicalPath || canonicalPath !== route) {
    failures.canonicalMismatch.push(`${route} -> ${canonicalPath || 'missing'}`);
  }

  const robotsMatch = html.match(/<meta\b[^>]*\bname=["']robots["'][^>]*\bcontent=["']([^"']+)["']/i);
  if (robotsMatch && /\bnoindex\b/i.test(robotsMatch[1])) {
    failures.noindexPresent.push(route);
  }

  const hrefs = [...html.matchAll(/<a\b[^>]*\bhref=["'](\/[^"'#?]+)(?:[?#][^"']*)?["']/gi)].map((m) =>
    normalizeRoute(m[1])
  );
  for (const target of hrefs) {
    if (redirectMatchers.some((fn) => fn(target))) {
      failures.redirectedInternalLinks.push(`${route} -> ${target}`);
    }
  }

  const words = extractBodyWordCount(html);
  if (words < 300) {
    failures.thinBody.push(`${route} (${words} words)`);
  }

  if (!sitemapRoutes.has(route)) {
    failures.missingFromSitemap.push(route);
  }
}

for (const locRoute of sitemapRoutes) {
  const htmlPath =
    locRoute === '/' ? path.join(distDir, 'index.html') : path.join(distDir, locRoute.slice(1), 'index.html');
  if (!fs.existsSync(htmlPath)) {
    failures.statusOrRedirect.push(`sitemap URL missing HTML: ${locRoute}`);
  }
}

// Trust & Legal footer check on homepage
const requiredTrustPages = ['/privacy-policy', '/terms', '/about', '/contact', '/disclaimer'];
const homeHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
const footerMatch = homeHtml.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/i);
const footerHtml = footerMatch ? footerMatch[1] : '';
const indexableSet = new Set(indexableRoutes.map((r) => r.route));

for (const tp of requiredTrustPages) {
  if (!indexableSet.has(tp)) {
    failures.trustFooterMissing.push(`${tp} not indexable in dist/`);
  }
  const hasFooterLink = new RegExp(`href=["']${tp}["']`, 'i').test(footerHtml);
  if (!hasFooterLink) {
    failures.trustFooterMissing.push(`${tp} not linked in <footer>`);
  }
}

const checks = [
  ['Status 200 & non-redirected', failures.statusOrRedirect],
  ['Exactly one H1 per page', failures.h1Count],
  ['Unique non-empty <title>', failures.duplicateOrMissingTitle],
  ['Unique non-empty meta description', failures.duplicateOrMissingDesc],
  ['Self-referencing rel="canonical"', failures.canonicalMismatch],
  ['No noindex on indexable pages', failures.noindexPresent],
  ['No internal links to redirected URLs', failures.redirectedInternalLinks],
  ['>= 300 words of body text', failures.thinBody],
  ['Present in sitemap.xml', failures.missingFromSitemap],
  ['Trust/legal pages exist & in footer', failures.trustFooterMissing],
];

console.log(`\nQA Crawl Summary (${indexableRoutes.length} indexable URLs, ${sitemapRoutes.size} sitemap URLs):\n`);
console.log('| Check | Status | Issues |');
console.log('| --- | --- | ---: |');
let totalIssues = 0;
for (const [label, list] of checks) {
  totalIssues += list.length;
  console.log(`| ${label} | ${list.length === 0 ? 'PASS' : 'FAIL'} | ${list.length} |`);
}

if (totalIssues > 0) {
  console.log('\nFailure details:');
  for (const [label, list] of checks) {
    if (list.length > 0) {
      console.log(`\n[${label}]`);
      for (const item of list.slice(0, 20)) console.log(`  - ${item}`);
    }
  }
  process.exit(1);
}

console.log('\nAll QA crawl checks PASSED.');
