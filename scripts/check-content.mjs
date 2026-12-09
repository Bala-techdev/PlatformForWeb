import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

if (!fs.existsSync(distDir)) {
  console.error('dist/ directory not found. Run `npm run build` first.');
  process.exit(1);
}

function collectHtmlFiles(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectHtmlFiles(full, files);
    } else if (entry.isFile() && entry.name === 'index.html') {
      files.push(full);
    }
  }
  return files;
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z0-9#]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const htmlFiles = collectHtmlFiles(distDir);
const titleSeen = new Map();
const errors = [];
const warnings = [];

for (const filePath of htmlFiles) {
  const rel = path.relative(distDir, filePath);
  const routePath =
    rel === 'index.html' ? '/' : `/${rel.replace(/\/index\.html$/, '').replace(/\\/g, '/')}`;

  const html = fs.readFileSync(filePath, 'utf8');

  // Skip noindex pages (like 404 or localized redirects if marked noindex)
  if (/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html)) {
    continue;
  }

  // Skip /ta/* and /hi/* localized routes from English duplicate-title check if needed,
  // or check separately; still enforce H1, meta description, and 300+ words on every page.
  const isLocalized = routePath === '/ta' || routePath === '/hi' || routePath.startsWith('/ta/') || routePath.startsWith('/hi/');

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';

  const descMatch = html.match(/<meta[^>]+name="description"[^>]+content="([^"]*)"/i);
  const description = descMatch ? descMatch[1].trim() : '';

  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const h1Text = h1Match ? stripTags(h1Match[1]) : '';

  // Measure visible text inside <main> if present, else inside <body>
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const visibleSource = mainMatch ? mainMatch[1] : bodyMatch ? bodyMatch[1] : html;
  const wordCount = stripTags(visibleSource).split(/\s+/).filter(Boolean).length;

  if (!title) errors.push(`[${routePath}] Missing <title>`);
  if (!description) errors.push(`[${routePath}] Missing <meta name="description">`);
  if (!h1Text) errors.push(`[${routePath}] Missing <h1>`);
  if (wordCount < 300) {
    errors.push(`[${routePath}] Thin content: ${wordCount} words (< 300 required)`);
  } else if (wordCount < 400 && !routePath.startsWith('/blog') && routePath !== '/about' && routePath !== '/contact') {
    warnings.push(`[${routePath}] Under 400 words (${wordCount} words)`);
  }

  // Check duplicate titles across non-localized, non-alias canonical routes
  const canonicalMatch = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i);
  let canonicalPath = routePath;
  if (canonicalMatch) {
    try {
      canonicalPath = new URL(canonicalMatch[1], 'https://formzilo.in').pathname.replace(/\/$/, '') || '/';
    } catch {
      canonicalPath = routePath;
    }
  }
  const isAlias =
    canonicalPath !== routePath ||
    routePath.startsWith('/guides/') ||
    routePath === '/guides' ||
    routePath === '/privacy' ||
    routePath === '/exam-checklist' ||
    routePath === '/photo-background';
  if (title && !isLocalized && !isAlias) {
    if (titleSeen.has(title)) {
      errors.push(`[${routePath}] Duplicate <title> "${title}" (also on ${titleSeen.get(title)})`);
    } else {
      titleSeen.set(title, routePath);
    }
  }
}

console.log(`Checked ${htmlFiles.length} pre-rendered HTML files.`);
if (warnings.length > 0) {
  console.log(`Warnings (${warnings.length}):`);
  warnings.forEach((w) => console.log(`  WARN  ${w}`));
}
if (errors.length > 0) {
  console.error(`Content check FAILED (${errors.length} issue(s)):`);
  errors.forEach((e) => console.error(`  FAIL  ${e}`));
  process.exit(1);
}
console.log('Content check PASSED with 0 errors.');
