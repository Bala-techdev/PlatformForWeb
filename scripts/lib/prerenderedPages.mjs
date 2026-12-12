import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_URL } from '../../src/config/siteConfig.js';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(scriptDir, '../..');
export const DIST_DIR = path.join(ROOT_DIR, 'dist');
export { SITE_URL };

const VOID_ELEMENTS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta',
  'param', 'source', 'track', 'wbr',
]);
const ENTITIES = {
  amp: '&',
  apos: "'",
  bull: '•',
  copy: '©',
  gt: '>',
  hellip: '…',
  ldquo: '"',
  lsquo: "'",
  lt: '<',
  mdash: '—',
  nbsp: ' ',
  ndash: '–',
  quot: '"',
  rdquo: '"',
  rsquo: "'",
  trade: '™',
};

function decodeHtml(value) {
  return String(value || '').replace(/&(#x[\da-f]+|#\d+|[a-z][a-z0-9]+);/gi, (match, entity) => {
    if (entity[0] === '#') {
      const codePoint = entity[1].toLowerCase() === 'x'
        ? Number.parseInt(entity.slice(2), 16)
        : Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(codePoint) && codePoint > 0 && codePoint <= 0x10ffff
        ? String.fromCodePoint(codePoint)
        : match;
    }
    return ENTITIES[entity.toLowerCase()] ?? match;
  });
}

function parseAttributes(tag) {
  const attributes = {};
  const body = tag.replace(/^<[^\s/>]+/, '').replace(/>$/, '');
  const pattern = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  for (const match of body.matchAll(pattern)) {
    attributes[match[1].toLowerCase()] = decodeHtml(match[2] ?? match[3] ?? match[4] ?? '');
  }
  return attributes;
}

function firstTagAttributes(html, tagName, predicate = () => true) {
  const pattern = new RegExp(`<${tagName}\\b[^>]*>`, 'gi');
  for (const match of html.matchAll(pattern)) {
    const attributes = parseAttributes(match[0]);
    if (predicate(attributes)) return attributes;
  }
  return {};
}

function extractTagContents(html, tagName) {
  const pattern = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}\\s*>`, 'gi');
  return [...html.matchAll(pattern)].map((match) => match[1]);
}

function extractAttributeBlocks(html, attributeName) {
  const openingPattern = /<([a-z][\w:-]*)\b[^>]*>/gi;
  const blocks = [];
  let opening;
  while ((opening = openingPattern.exec(html))) {
    const attributes = parseAttributes(opening[0]);
    if (!(attributeName in attributes)) continue;
    const tagName = opening[1];
    if (VOID_ELEMENTS.has(tagName.toLowerCase()) || /\/\s*>$/.test(opening[0])) continue;
    const tagPattern = new RegExp(`<\\/?${tagName}\\b[^>]*>`, 'gi');
    tagPattern.lastIndex = openingPattern.lastIndex;
    let depth = 1;
    let token;
    while ((token = tagPattern.exec(html))) {
      if (/^<\//.test(token[0])) depth -= 1;
      else if (!VOID_ELEMENTS.has(tagName.toLowerCase()) && !/\/\s*>$/.test(token[0])) depth += 1;
      if (depth === 0) {
        blocks.push(html.slice(opening.index, tagPattern.lastIndex));
        openingPattern.lastIndex = tagPattern.lastIndex;
        break;
      }
    }
    if (depth !== 0) break;
  }
  return blocks;
}

function visibleText(html, { removeControls = false, removeChrome = true } = {}) {
  let content = String(html || '')
    .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ');
  if (removeChrome) {
    content = content.replace(/<(nav|footer)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ');
  }
  content = content
    .replace(/<([a-z][\w:-]*)\b(?=[^>]*\baria-hidden\s*=\s*["']true["'])[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<([a-z][\w:-]*)\b(?=[^>]*\bclass\s*=\s*["'][^"']*\bsr-only\b)[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ');
  if (removeControls) {
    content = content
      .replace(/<(button|select|textarea)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
      .replace(/<input\b[^>]*>/gi, ' ');
  }
  return decodeHtml(content.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function collectSchemaTypes(value, output = new Set()) {
  if (Array.isArray(value)) value.forEach((item) => collectSchemaTypes(item, output));
  else if (value && typeof value === 'object') {
    if (typeof value['@type'] === 'string') output.add(value['@type']);
    if (Array.isArray(value['@type'])) value['@type'].forEach((type) => output.add(String(type)));
    Object.values(value).forEach((item) => collectSchemaTypes(item, output));
  }
  return output;
}

function collectSchema(html) {
  const schemas = [];
  const scriptPattern = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  for (const match of html.matchAll(scriptPattern)) {
    const attributes = parseAttributes(`<script ${match[1]}>`);
    if (attributes.type?.toLowerCase() !== 'application/ld+json') continue;
    try {
      schemas.push(JSON.parse(match[2]));
    } catch (error) {
      schemas.push({ __parseError: error instanceof Error ? error.message : 'Invalid JSON-LD' });
    }
  }
  return schemas;
}

export function normalizePath(value) {
  const clean = `/${String(value || '/').replace(/^\/+|\/+$/g, '')}`;
  return clean === '/' ? '/' : clean;
}

export function collectHtmlFiles(dir = DIST_DIR, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) collectHtmlFiles(fullPath, files);
    else if (entry.isFile() && entry.name === 'index.html') files.push(fullPath);
  }
  return files;
}

export function routeForHtmlFile(filePath) {
  const relative = path.relative(DIST_DIR, filePath).replace(/\\/g, '/');
  return normalizePath(relative === 'index.html' ? '/' : relative.replace(/\/index\.html$/, ''));
}

export function parsePrerenderedPage(
  filePath,
  {
    includeMainText = true,
    includeAllText = true,
    includeEditorialText = true,
    contentFilter = () => true,
  } = {}
) {
  const html = fs.readFileSync(filePath, 'utf8');
  const route = routeForHtmlFile(filePath);
  const mainHtml = extractTagContents(html, 'main')[0] || html;
  const canonicalHref = firstTagAttributes(
    html,
    'link',
    (attributes) => attributes.rel?.toLowerCase() === 'canonical'
  ).href || '';
  let canonicalPath = '';
  try {
    canonicalPath = normalizePath(new URL(canonicalHref, SITE_URL).pathname);
  } catch {
    canonicalPath = '';
  }
  const robots = firstTagAttributes(
    html,
    'meta',
    (attributes) => attributes.name?.toLowerCase() === 'robots'
  ).content || '';
  const description = firstTagAttributes(
    html,
    'meta',
    (attributes) => attributes.name?.toLowerCase() === 'description'
  ).content || '';
  const page = {
    route,
    filePath,
    title: visibleText(extractTagContents(html, 'title')[0] || ''),
    description,
    robots,
    canonicalHref,
    canonicalPath,
    h1: extractTagContents(mainHtml, 'h1').map((content) => visibleText(content)).filter(Boolean).join(' / '),
    internalHrefs: [...html.matchAll(/<a\b[^>]*>/gi)]
      .map((match) => parseAttributes(match[0]).href)
      .filter(Boolean),
    schemas: collectSchema(html),
  };
  page.indexable = !/\bnoindex\b/i.test(page.robots);
  page.selfCanonical = page.canonicalPath === page.route;
  if (contentFilter(page)) {
    if (includeMainText) page.text = visibleText(mainHtml, { removeControls: true });
    if (includeAllText) page.allText = visibleText(html, { removeChrome: false });
    if (includeEditorialText) {
      page.editorialText = extractAttributeBlocks(mainHtml, 'data-seo-content')
        .map((block) => visibleText(block, { removeControls: true }))
        .join(' ');
    }
  } else {
    page.text = '';
    page.allText = '';
    page.editorialText = '';
  }
  return page;
}

export function loadPrerenderedPages(options) {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('dist/ directory not found. Run `npm run build` first.');
  }
  const pages = [];
  for (const [index, filePath] of collectHtmlFiles().entries()) {
    pages.push(parsePrerenderedPage(filePath, options));
    if ((index + 1) % 20 === 0) globalThis.gc?.();
  }
  return pages.sort((a, b) => a.route.localeCompare(b.route));
}

export function forEachPrerenderedPage(callback, options) {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('dist/ directory not found. Run `npm run build` first.');
  }
  for (const [index, filePath] of collectHtmlFiles().entries()) {
    callback(parsePrerenderedPage(filePath, options));
    if ((index + 1) % 20 === 0) globalThis.gc?.();
  }
}

export function normalizeText(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function wordCount(value) {
  return normalizeText(value).split(/\s+/).filter(Boolean).length;
}

export function getSchemaTypes(value, output = new Set()) {
  return collectSchemaTypes(value, output);
}

export function resolveInternalHref(href, baseRoute) {
  if (!href || href.startsWith('#') || /^(mailto:|tel:|javascript:|data:)/i.test(href)) return null;
  try {
    const url = new URL(href, `${SITE_URL}${baseRoute}`);
    if (!['formzilo.in', 'www.formzilo.in'].includes(url.hostname.toLowerCase())) return null;
    return normalizePath(url.pathname);
  } catch {
    return null;
  }
}
