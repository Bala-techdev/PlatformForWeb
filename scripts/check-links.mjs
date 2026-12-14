import fs from 'node:fs';
import path from 'node:path';
import {
  DIST_DIR,
  loadPrerenderedPages,
  resolveInternalHref,
  SITE_URL,
} from './lib/prerenderedPages.mjs';

const pages = loadPrerenderedPages({
  includeMainText: false,
  includeAllText: false,
  includeEditorialText: false,
});
const routeSet = new Set(pages.map((page) => page.route));
const redirectsPath = path.join(DIST_DIR, '_redirects');
const redirects = new Map();
const missingRedirectAsset = !fs.existsSync(redirectsPath);
if (fs.existsSync(redirectsPath)) {
  for (const line of fs.readFileSync(redirectsPath, 'utf8').split(/\r?\n/)) {
    const [source, target] = line.trim().split(/\s+/);
    if (source?.startsWith('/') && target?.startsWith('/')) redirects.set(source, target);
  }
}

const brokenLinks = [];
const redirectingLinks = [];
const inbound = new Map(pages.map((page) => [page.route, 0]));
for (const page of pages) {
  for (const href of page.internalHrefs) {
    const target = resolveInternalHref(href, page.route);
    if (!target) continue;
    if (redirects.has(target)) {
      redirectingLinks.push(`${page.route} -> ${target} (${href})`);
      continue;
    }
    if (routeSet.has(target)) {
      inbound.set(target, (inbound.get(target) || 0) + 1);
      continue;
    }
    const assetPath = path.resolve(DIST_DIR, `.${target}`);
    if (
      assetPath.startsWith(`${DIST_DIR}${path.sep}`) &&
      fs.existsSync(assetPath) &&
      fs.statSync(assetPath).isFile()
    ) {
      continue;
    }
    brokenLinks.push(`${page.route} -> ${target} (${href})`);
  }
}

const redirectChains = [];
for (const [source, target] of redirects) {
  if (redirects.has(target)) redirectChains.push(`${source} -> ${target} -> ${redirects.get(target)}`);
}

const indexable = pages.filter((page) => page.indexable && page.selfCanonical);
const orphans = indexable
  .filter((page) => page.route !== '/' && !(inbound.get(page.route) > 0))
  .map((page) => page.route);

const adjacency = new Map(pages.map((page) => [page.route, new Set()]));
for (const page of pages) {
  for (const href of page.internalHrefs) {
    const target = resolveInternalHref(href, page.route);
    if (target && routeSet.has(target)) adjacency.get(page.route)?.add(target);
  }
}
const distances = new Map([['/', 0]]);
const queue = ['/'];
while (queue.length) {
  const route = queue.shift();
  const nextDistance = distances.get(route) + 1;
  for (const next of adjacency.get(route) || []) {
    if (distances.has(next)) continue;
    distances.set(next, nextDistance);
    queue.push(next);
  }
}
const deepPages = indexable
  .filter((page) => !distances.has(page.route) || distances.get(page.route) > 3)
  .map((page) => `${page.route} (${distances.has(page.route) ? `${distances.get(page.route)} clicks` : 'unreachable'})`);

const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
const sitemapFailures = [];
if (missingRedirectAsset) {
  sitemapFailures.push('dist/_redirects is missing; Cloudflare redirect rules will not be deployed');
}
if (!fs.existsSync(sitemapPath)) {
  sitemapFailures.push('dist/sitemap.xml is missing');
} else {
  const sitemap = fs.readFileSync(sitemapPath, 'utf8');
  const entries = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
  const seen = new Set();
  for (const entry of entries) {
    let url;
    try {
      url = new URL(entry);
    } catch {
      sitemapFailures.push(`Invalid sitemap URL: ${entry}`);
      continue;
    }
    if (url.origin !== SITE_URL) sitemapFailures.push(`Unexpected sitemap origin: ${entry}`);
    const route = `/${url.pathname.replace(/^\/+|\/+$/g, '')}` || '/';
    const normalizedRoute = route === '/' ? '/' : route;
    if (seen.has(normalizedRoute)) sitemapFailures.push(`Duplicate sitemap route: ${normalizedRoute}`);
    seen.add(normalizedRoute);
    const page = pages.find((candidate) => candidate.route === normalizedRoute);
    if (!page) sitemapFailures.push(`Sitemap route has no prerendered page: ${normalizedRoute}`);
    else if (!page.indexable || !page.selfCanonical) {
      sitemapFailures.push(`Sitemap route is not indexable and self-canonical: ${normalizedRoute}`);
    }
  }
}

console.log(`Checked ${pages.length} prerendered routes in ${DIST_DIR}.`);
console.log(`Broken internal links: ${brokenLinks.length}`);
brokenLinks.forEach((issue) => console.error(`  - ${issue}`));
console.log(`Internal links to redirect sources: ${redirectingLinks.length}`);
redirectingLinks.forEach((issue) => console.error(`  - ${issue}`));
console.log(`Redirect chains: ${redirectChains.length}`);
redirectChains.forEach((issue) => console.error(`  - ${issue}`));
console.log(`Indexable self-canonical orphans: ${orphans.length}`);
orphans.forEach((route) => console.error(`  - ${route}`));
console.log(`Indexable self-canonical pages beyond 3 clicks: ${deepPages.length}`);
deepPages.forEach((route) => console.error(`  - ${route}`));
console.log(`Sitemap validation issues: ${sitemapFailures.length}`);
sitemapFailures.forEach((issue) => console.error(`  - ${issue}`));

if (
  brokenLinks.length ||
  redirectingLinks.length ||
  redirectChains.length ||
  orphans.length ||
  deepPages.length ||
  sitemapFailures.length
) {
  console.error('Internal link check FAILED.');
  process.exitCode = 1;
} else {
  console.log('Internal link check PASSED.');
}
