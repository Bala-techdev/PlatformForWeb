import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CALCULATOR_TOOLS } from '../src/data/calculators/index.js';
import { CALCULATOR_GUIDES } from '../src/data/calculatorGuides.js';
import { DOCUMENT_TOOLS } from '../src/data/documentTools.js';
import { STUDENT_TOOLS } from '../src/data/studentTools.js';
import { PHASE3_TOOLS } from '../src/data/phase3Tools.js';
import { SITE_URL } from '../src/config/siteConfig.js';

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
const { renderRouteHtml, EXAMS, TOP_LEVEL_EXAM_ROUTES } = await import(entryServerUrl);

const baseHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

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
  ...EXAMS.map((exam) => `/document-pack/${exam.slug}`),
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
  '/guides',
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
  '/privacy',
  '/disclaimer',
  '/terms',
];

const topLevelExamPaths = Object.keys(TOP_LEVEL_EXAM_ROUTES);
const examKitSlugPaths = EXAMS.map((e) => `/exam-kits/${e.slug}`);
const documentPackSlugPaths = EXAMS.map((e) => `/document-pack/${e.slug}`);
const blogPaths = [...guidesData.guides, ...CALCULATOR_GUIDES].map((g) => `/blog/${g.slug}`);
const guideAliasPaths = guidesData.guides.flatMap((g) => [
  `/guides/${g.slug}`,
  ...(Array.isArray(g.aliases) ? g.aliases.map((a) => `/guides/${a}`) : []),
]);

const basePrerenderRoutes = Array.from(
  new Set([
    ...staticToolAndLegalRoutes,
    ...topLevelExamPaths,
    ...examKitSlugPaths,
    ...documentPackSlugPaths,
    ...blogPaths,
    ...guideAliasPaths,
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
  ])
);

const indexableCanonicalSitemapPaths = canonicalSitemapPaths.filter((routePath) => {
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

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexableCanonicalSitemapPaths
  .map(
    (p) => `  <url>
    <loc>${SITE_ORIGIN}${p === '/' ? '/' : p}</loc>
  </url>`
  )
  .join('\n')}
</urlset>
`;

fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml);
fs.writeFileSync(path.join(rootDir, 'public', 'sitemap.xml'), sitemapXml);

const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;
fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt);
fs.writeFileSync(path.join(rootDir, 'public', 'robots.txt'), robotsTxt);

const redirectsFile = path.join(distDir, '_redirects');
if (process.env.CF_PAGES !== '1' && fs.existsSync(redirectsFile)) {
  fs.rmSync(redirectsFile);
}

// Clean temporary SSR bundle directory
if (fs.existsSync(ssrDir)) {
  fs.rmSync(ssrDir, { recursive: true, force: true });
}

console.log(
  `Pre-rendered static HTML for ${allPrerenderRoutes.length} routes and wrote ${indexableCanonicalSitemapPaths.length} indexable canonical URLs to sitemap.xml (${SITE_ORIGIN}).`
);
