import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CALCULATOR_TOOLS } from '../src/data/calculators/index.js';
import { CALCULATOR_GUIDES } from '../src/data/calculatorGuides.js';
import { DOCUMENT_TOOLS } from '../src/data/documentTools.js';
import { STUDENT_TOOLS } from '../src/data/studentTools.js';
import { PHASE3_TOOLS } from '../src/data/phase3Tools.js';
import { LOCALE_INDEX_ALLOWLIST, SITE_URL } from '../src/config/siteConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, '.ssr-tmp');

const SITE_ORIGIN = SITE_URL;

const guidesData = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'src', 'data', 'guides.json'), 'utf8')
);

// Locate built SSR entry cleanly (handles standard .ssr-tmp/entry-server.js or hashed assets fallback)
function findSsrEntryFile() {
  const assetsDir = path.join(ssrDir, 'assets');
  if (fs.existsSync(assetsDir)) {
    const match = fs.readdirSync(assetsDir).find((f) => /^entry-server.*\.js$/.test(f));
    if (match) return path.join(assetsDir, match);
  }
  const direct = path.join(ssrDir, 'entry-server.js');
  if (fs.existsSync(direct)) return direct;
  throw new Error(`Unable to locate SSR entry bundle in ${ssrDir}`);
}

const entryServerUrl = pathToFileURL(findSsrEntryFile()).href;
const { prepare, renderRouteHtml, EXAMS, TOP_LEVEL_EXAM_ROUTES } = await import(entryServerUrl);
await Promise.all(['en', 'ta', 'hi'].map(lang => prepare(lang, true)));

const rawBaseHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
// Inline the small compiled Tailwind stylesheet to eliminate render-blocking CSS round-trips on FCP/LCP.
const baseHtml = rawBaseHtml.replace(
  /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["'](\/assets\/[^"']+\.css)["'][^>]*>/gi,
  (tag, href) => {
    const cssPath = path.join(distDir, href.replace(/^\/+/, ''));
    if (fs.existsSync(cssPath)) {
      const cssText = fs.readFileSync(cssPath, 'utf8');
      if (cssText.length <= 80000) {
        return `<style>${cssText}</style>`;
      }
    }
    return tag;
  }
);

function injectPreRenderedPage(routePath) {
  const { appHtml, helmet } = renderRouteHtml(routePath);

  const htmlAttrs = helmet?.htmlAttributes?.toString() || 'lang="en"';
  const headAdditions = [
    helmet?.title?.toString() || '',
    helmet?.meta?.toString() || '',
    helmet?.link?.toString() || '',
    helmet?.script?.toString() || '',
  ]
    .filter(Boolean)
    .join('\n    ');

  // Remove base fallback title / description / og tags so Helmet SSR outputs zero duplicates
  let pageHtml = baseHtml
    .replace(/<html\b[^>]*>/i, `<html ${htmlAttrs}>`)
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/>/gi, '')
    .replace(/<meta\s+property="og:(?:type|site_name|title|description|url|image)"[\s\S]*?\/>/gi, '');

  pageHtml = pageHtml
    .replace('</head>', `    ${headAdditions}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

  if (routePath === '/') {
    fs.writeFileSync(path.join(distDir, 'index.html'), pageHtml);
  } else {
    const targetDir = path.join(distDir, routePath.replace(/^\/+/, ''));
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'index.html'), pageHtml);
  }
}

const staticToolAndLegalRoutes = [
  '/',
  '/pdf-health-checker',
  '/smart-fix',
  '/flow',
  '/flow/image-workspace',
  '/flow/pdf-workspace',
  '/flow/batch-processing',
  '/datalab',
  '/all-tools',
  '/exam-kits',
  '/custom-kb-resizer',
  '/photo-name-date-strip',
  '/thumb-impression-cleaner',
  '/image-to-pdf',
  '/pdf-tools',
  '/document-tools',
  ...DOCUMENT_TOOLS.map((tool) => tool.path),
  '/student-tools',
  ...STUDENT_TOOLS.map((tool) => tool.path),
  ...PHASE3_TOOLS.map((tool) => tool.path),
  '/signature-cleaner',
  '/dpi-changer',
  '/pdf-merger',
  '/photo-signature-joiner',
  '/passport-photo-sheet',
  '/batch-resizer',
  '/photo-background',
  '/background-tools',
  '/exam-checklist',
  '/document-checklist',
  '/preset-builder',
  '/exam-notifications',
  '/my-exams',
  '/calculators',
  ...CALCULATOR_TOOLS.map((tool) => tool.path),
  '/blog',
  '/resources',
  '/official-portals',
  '/about',
  '/how-it-works-privacy',
  '/how-we-verify',
  '/rule-changes',
  '/changelog',
  '/sitemap',
  '/contact',
  '/privacy-policy',
  '/disclaimer',
  '/terms',
];

const topLevelExamPaths = Object.keys(TOP_LEVEL_EXAM_ROUTES);
const examKitSlugPaths = EXAMS.map((e) => `/exam-kits/${e.slug}`);
const blogPaths = [...guidesData.guides, ...CALCULATOR_GUIDES].map((g) => `/blog/${g.slug}`);

const basePrerenderRoutes = Array.from(
  new Set([
    ...staticToolAndLegalRoutes,
    ...topLevelExamPaths,
    ...examKitSlugPaths,
    ...blogPaths,
  ])
);

const localizedRoutes = basePrerenderRoutes.flatMap((route) =>
  route === '/' ? ['/ta', '/hi'] : [`/ta${route}`, `/hi${route}`]
);

const allPrerenderRoutes = Array.from(new Set([...basePrerenderRoutes, ...localizedRoutes]));

for (const route of allPrerenderRoutes) {
  injectPreRenderedPage(route);
}

// Generate canonical sitemap.xml (primary non-duplicate canonical paths)
const canonicalSitemapPaths = Array.from(
  new Set([
    '/',
    '/all-tools',
    '/exam-kits',
    ...topLevelExamPaths,
    ...EXAMS.filter((e) => !topLevelExamPaths.includes(e.canonicalPath)).map((e) => e.canonicalPath),
    '/flow',
    '/custom-kb-resizer',
    '/photo-name-date-strip',
    '/thumb-impression-cleaner',
    '/image-to-pdf',
    '/pdf-tools',
    '/document-tools',
    ...DOCUMENT_TOOLS.map((tool) => tool.path),
    '/student-tools',
    ...STUDENT_TOOLS.map((tool) => tool.path),
    ...PHASE3_TOOLS.filter((tool) => tool.path !== '/document-pack').map((tool) => tool.path),
    '/signature-cleaner',
    '/dpi-changer',
    '/pdf-merger',
    '/photo-signature-joiner',
    '/passport-photo-sheet',
    '/batch-resizer',
    '/photo-background',
    '/exam-checklist',
    '/background-tools',
    '/document-checklist',
    '/preset-builder',
    '/exam-notifications',
    '/my-exams',
    '/calculators',
    ...CALCULATOR_TOOLS.map((tool) => tool.path),
    '/blog',
    ...blogPaths,
    '/resources',
    '/official-portals',
    '/about',
    '/how-it-works-privacy',
    '/how-we-verify',
    '/rule-changes',
    '/sitemap',
    '/contact',
    '/privacy-policy',
    '/disclaimer',
    '/terms',
    ...LOCALE_INDEX_ALLOWLIST,
  ])
);

const redirectsFile = path.join(rootDir, 'public', '_redirects');
const redirectedSources = new Set();
if (fs.existsSync(redirectsFile)) {
  for (const line of fs.readFileSync(redirectsFile, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const [src] = trimmed.split(/\s+/);
    if (src && !src.includes('*')) redirectedSources.add(src.replace(/\/+$/, '') || '/');
  }
}

const indexableCanonicalSitemapPaths = canonicalSitemapPaths.filter((routePath) => {
  if (redirectedSources.has(routePath)) return false;
  const htmlPath =
    routePath === '/'
      ? path.join(distDir, 'index.html')
      : path.join(distDir, routePath.replace(/^\/+/, ''), 'index.html');
  if (!fs.existsSync(htmlPath)) return false;

  const html = fs.readFileSync(htmlPath, 'utf8');
  const robotsMatch = html.match(/<meta\b[^>]*\bname=["']robots["'][^>]*\bcontent=["']([^"']+)["']/i);
  if (robotsMatch && /\bnoindex\b/i.test(robotsMatch[1])) return false;

  const canonicalMatch = html.match(/<link\b[^>]*\brel=["']canonical["'][^>]*\bhref=["']([^"']+)["']/i);
  if (!canonicalMatch) return false;

  try {
    const canonicalPath = new URL(canonicalMatch[1], SITE_ORIGIN).pathname.replace(/\/$/, '') || '/';
    return canonicalPath === routePath;
  } catch {
    return false;
  }
});

const guidesJsonRaw = JSON.parse(fs.readFileSync(path.join(rootDir, 'src/data/guides.json'), 'utf8'));
const guideDateByPath = new Map();
for (const g of [...(guidesJsonRaw.guides || []), ...CALCULATOR_GUIDES]) {
  if (g?.slug && g?.publishedAt) {
    guideDateByPath.set(`/blog/${g.slug}`, g.publishedAt);
  }
}

const STATIC_ROUTE_DATES = {
  '/calculators': '2026-12-08',
  '/age-eligibility-calculator': '2026-12-08',
  '/cgpa-to-percentage-calculator': '2026-12-08',
  '/education-loan-emi-calculator': '2026-12-08',
  '/government-salary-calculator': '2026-12-08',
  '/sip-calculator': '2026-12-08',
  '/document-tools': '2026-12-08',
  '/pdf-compressor': '2026-12-08',
  '/compress-aadhaar-pdf': '2026-12-08',
  '/compress-pan-card-pdf': '2026-12-08',
  '/pdf-to-word': '2026-12-08',
  '/watermark-pdf': '2026-12-08',
  '/unlock-pdf': '2026-12-08',
  '/word-to-pdf': '2026-12-08',
  '/upi-qr-code-generator': '2026-12-08',
  '/heic-to-jpg': '2026-12-08',
  '/resume-maker': '2026-12-08',
  '/document-scanner': '2026-12-09',
  '/exam-notifications': '2026-12-09',
  '/privacy-policy': '2026-12-09',
  '/terms': '2026-12-09',
  '/disclaimer': '2026-12-09',
  '/resources': '2026-12-12',
  '/official-portals': '2026-12-12',
};

const ROUTE_SOURCE_FILES = {
  '/': ['src/pages/HomePage.jsx', 'src/data/translations.json'],
  '/all-tools': ['src/pages/AllToolsPage.jsx', 'src/data/featureRegistry.js'],
  '/exam-kits': ['src/pages/ExamKitsPage.jsx', 'src/data/exams.js'],
  '/tnpsc-photo-resizer': ['src/data/pageContent/tnpsc-photo-resizer.js', 'src/data/exams/tnpsc.js'],
  '/ssc-photo-signature': ['src/data/pageContent/ssc-photo-signature.js', 'src/data/exams/ssc-cgl.js'],
  '/ibps-po-clerk-kit': ['src/data/pageContent/ibps-po-clerk-kit.js', 'src/data/exams/ibps-po.js'],
  '/student-tools': ['src/pages/StudentToolsPage.jsx', 'src/data/studentTools.js'],
  '/photo-background': ['src/pages/PhotoBackgroundPage.jsx', 'src/data/toolContent.json'],
  '/exam-checklist': ['src/pages/ExamChecklistPage.jsx', 'src/data/toolContent.json'],
  '/flow': ['src/pages/FlowPage.jsx'],
  '/custom-kb-resizer': ['src/pages/CustomKbResizerPage.jsx', 'src/data/toolContent.json'],
  '/image-to-pdf': ['src/pages/ImageToPdfPage.jsx', 'src/data/toolContent.json'],
  '/pdf-merger': ['src/pages/PdfMergerPage.jsx', 'src/data/toolContent.json'],
  '/signature-cleaner': ['src/pages/SignatureCleanerPage.jsx', 'src/data/toolContent.json'],
  '/dpi-changer': ['src/pages/DpiChangerPage.jsx', 'src/data/toolContent.json'],
  '/passport-photo-sheet': ['src/pages/PhotoSheetMakerPage.jsx', 'src/data/toolContent.json'],
  '/batch-resizer': ['src/pages/BatchResizerPage.jsx', 'src/data/toolContent.json'],
  '/photo-signature-joiner': ['src/pages/PhotoSignatureJoinerPage.jsx', 'src/data/toolContent.json'],
  '/blog': ['src/pages/GuidesPage.jsx', 'src/data/guides.json'],
  '/about': ['src/pages/AboutPage.jsx', 'src/data/site.js'],
  '/how-it-works-privacy': ['src/pages/HowItWorksPrivacyPage.jsx'],
  '/how-we-verify': ['src/pages/HowWeVerifyPage.jsx'],
  '/sitemap': ['src/pages/SitemapPage.jsx'],
  '/contact': ['src/pages/ContactPage.jsx', 'src/data/site.js'],
};

const fileDateCache = new Map();
function getSourceFileDate(relPath) {
  if (fileDateCache.has(relPath)) return fileDateCache.get(relPath);
  let resolved = '';
  try {
    resolved = execFileSync('git', ['log', '-1', '--format=%cs', '--', relPath], {
      cwd: rootDir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    resolved = '';
  }
  fileDateCache.set(relPath, /^\d{4}-\d{2}-\d{2}$/.test(resolved) ? resolved : '');
  return fileDateCache.get(relPath);
}

function resolveRouteLastMod(routePath) {
  if (guideDateByPath.has(routePath)) return guideDateByPath.get(routePath);
  if (STATIC_ROUTE_DATES[routePath]) return STATIC_ROUTE_DATES[routePath];
  const files = ROUTE_SOURCE_FILES[routePath] || [];
  const dates = files.map(getSourceFileDate).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
  if (dates.length > 0) return dates[dates.length - 1];
  return null;
}

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexableCanonicalSitemapPaths
  .map((p) => {
    const lastmod = resolveRouteLastMod(p);
    return `  <url>\n    <loc>${SITE_ORIGIN}${p === '/' ? '/' : p}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}\n  </url>`;
  })
  .join('\n')}
</urlset>
`;

const updatePublicSeo = process.env.UPDATE_PUBLIC_SITEMAP === '1';
const publicSitemapPath = path.join(rootDir, 'public', 'sitemap.xml');
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml);
if (updatePublicSeo || !fs.existsSync(publicSitemapPath)) {
  fs.writeFileSync(publicSitemapPath, sitemapXml);
}

const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;
const publicRobotsPath = path.join(rootDir, 'public', 'robots.txt');
fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt);
if (updatePublicSeo || !fs.existsSync(publicRobotsPath)) {
  fs.writeFileSync(publicRobotsPath, robotsTxt);
}

// Ensure dist/_headers appends VITE_CONTACT_API_URL origin to CSP connect-src only when configured
const headersSrcPath = path.join(rootDir, 'public', '_headers');
if (fs.existsSync(headersSrcPath)) {
  let headersText = fs.readFileSync(headersSrcPath, 'utf8');
  const contactApiRaw = process.env.VITE_CONTACT_API_URL || '';
  if (contactApiRaw) {
    try {
      const contactOrigin = new URL(contactApiRaw).origin;
      if (contactOrigin.startsWith('https://') || contactOrigin.startsWith('http://')) {
        headersText = headersText.replace(
          /(connect-src\s+[^;\n]+)/i,
          (match) => (match.includes(contactOrigin) ? match : `${match} ${contactOrigin}`)
        );
      }
    } catch {
      // Ignore malformed optional contact API URL
    }
  }
  if (LOCALE_INDEX_ALLOWLIST.length > 0) {
    headersText +=
      '\n' +
      LOCALE_INDEX_ALLOWLIST.map(
        (p) => `${p}\n  ! X-Robots-Tag\n  X-Robots-Tag: index, follow\n\n${p}/\n  ! X-Robots-Tag`
      ).join('\n\n') +
      '\n';
  }
  fs.writeFileSync(path.join(distDir, '_headers'), headersText);
}

// A first visit loads scripts before the worker controls the page. Precache
// the shell's static imports, keeping processing engines on demand.
const manifestPath = path.join(distDir, '.vite/manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const shellAssets = new Set();
function includeChunk(key) {
  const chunk = manifest[key];
  if (shellAssets.has(chunk.file)) return;
  shellAssets.add(chunk.file);
  for (const dependency of chunk.imports || []) includeChunk(dependency);
}
for (const [key, chunk] of Object.entries(manifest)) {
  if (chunk.isEntry || /\/(FormziloAssistant|GlobalSearchModal|DocumentToolsPage|StudentToolsPage)\.jsx$/.test(key)) {
    includeChunk(key);
  }
}
const workerPath = path.join(distDir, 'sw.js');
// Bind the on-demand OCR cache to the exact files emitted for this release.
const ocrDir = 'ocr/v7-1';
const integrity = {};
for (const name of fs.readdirSync(path.join(distDir, ocrDir))) {
  if (!/\.(js|traineddata\.gz)$/.test(name)) continue;
  const bytes = fs.readFileSync(path.join(distDir, ocrDir, name));
  integrity['/' + ocrDir + '/' + name] = 'sha256-' + createHash('sha256').update(bytes).digest('base64');
}
const worker = fs.readFileSync(workerPath, 'utf8')
  .replace('/* OCR_INTEGRITY */ null', JSON.stringify(integrity));
const version = createHash('sha256').update(worker).update(baseHtml)
  .update(JSON.stringify([...shellAssets])).digest('hex').slice(0, 16);
fs.writeFileSync(workerPath, worker
  .replace('formzilo-offline-dev', `formzilo-offline-${version}`)
  .replace('/* SHELL_CHUNKS */', [...shellAssets].map(file => JSON.stringify('/' + file)).join(', ')));
fs.unlinkSync(manifestPath);

// Clean temporary SSR bundle directory
if (fs.existsSync(ssrDir)) {
  fs.rmSync(ssrDir, { recursive: true, force: true });
}

console.log(
  `Pre-rendered static HTML for ${allPrerenderRoutes.length} routes and wrote ${indexableCanonicalSitemapPaths.length} indexable canonical URLs to sitemap.xml (${SITE_ORIGIN}).`
);
