import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const presetsPath = path.join(rootDir, 'src', 'data', 'presets.json');
const translationsPath = path.join(rootDir, 'src', 'data', 'translations.json');

const SITE_ORIGIN = String(process.env.VITE_SITE_URL || 'https://examsnap.pages.dev').replace(
  /\/+$/,
  ''
);

function escapeHtmlAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildHeadTags({ title, description, routePath, structuredData = null }) {
  const canonicalUrl = `${SITE_ORIGIN}${routePath === '/' ? '/' : routePath}`;
  const safeTitle = escapeHtmlAttr(title);
  const safeDesc = escapeHtmlAttr(description);
  const safeUrl = escapeHtmlAttr(canonicalUrl);

  const ldItems = Array.isArray(structuredData)
    ? structuredData.filter(Boolean)
    : structuredData
      ? [structuredData]
      : [];

  const ldTags = ldItems
    .map(
      (obj) =>
        `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`
    )
    .join('\n    ');

  return [
    `<title>${safeTitle}</title>`,
    `<meta name="description" content="${safeDesc}" />`,
    `<link rel="canonical" href="${safeUrl}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="ExamSnap" />`,
    `<meta property="og:title" content="${safeTitle}" />`,
    `<meta property="og:description" content="${safeDesc}" />`,
    `<meta property="og:url" content="${safeUrl}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${safeTitle}" />`,
    `<meta name="twitter:description" content="${safeDesc}" />`,
    ldTags,
  ]
    .filter(Boolean)
    .join('\n    ');
}

const baseHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
const presetsData = JSON.parse(fs.readFileSync(presetsPath, 'utf8'));
const translations = JSON.parse(fs.readFileSync(translationsPath, 'utf8'));
const enPages = translations.en.pages;

const staticRoutes = [
  { path: '/exam-kits', title: enPages.examKits.seoTitle, description: enPages.examKits.seoDescription },
  {
    path: '/custom-kb-resizer',
    title: enPages.customKbResizer.seoTitle,
    description: enPages.customKbResizer.seoDescription,
  },
  { path: '/image-to-pdf', title: enPages.imageToPdf.seoTitle, description: enPages.imageToPdf.seoDescription },
  { path: '/pdf-tools', title: enPages.pdfTools.seoTitle, description: enPages.pdfTools.seoDescription },
  {
    path: '/signature-cleaner',
    title: 'Signature Background Cleaner — White Paper & Ink Preserver | ExamSnap',
    description:
      'Clean scanned signature backgrounds to pure white while preserving thin dark ink strokes. 100% browser-side Canvas ImageData processing.',
  },
  {
    path: '/dpi-changer',
    title: 'JPEG DPI Changer (200 & 300 DPI) — JFIF APP0 Metadata Tool | ExamSnap',
    description:
      'Update JPEG JFIF APP0 density units to 200 or 300 DPI locally in your browser while preserving pixel dimensions and image data.',
  },
  {
    path: '/pdf-merger',
    title: 'PDF Merger — Combine Exam Certificates Locally | ExamSnap',
    description:
      'Merge multiple PDF files into one verified PDF document directly in your browser using PDF-Lib. Zero server uploads.',
  },
  {
    path: '/photo-signature-joiner',
    title: 'Photo + Signature Joiner — Vertical & Horizontal Merger | ExamSnap',
    description:
      'Combine a passport photograph and signature into a single JPG vertically or horizontally with custom spacing, margins, and dimensions.',
  },
  {
    path: '/passport-photo-sheet',
    title: 'Printable Passport Photo Sheet Maker (A4 & 4x6 PDF) | ExamSnap',
    description:
      'Create printable A4 or 4x6 inch passport photo sheets with cut guides, custom copies, margins, and 200–600 DPI settings locally in your browser.',
  },
  {
    path: '/batch-resizer',
    title: 'Batch Image Resizer & ZIP Export — Local Exam Tool | ExamSnap',
    description:
      'Resize and compress multiple exam photos or certificates to common pixel dimensions and KB limits locally, then download individually or as a ZIP.',
  },
  {
    path: '/photo-background',
    title: 'Photo Background Tools — White & Transparent Passport Backdrop | ExamSnap',
    description:
      'Clean or replace passport photo backgrounds to pure white, light grey, or transparent PNG locally using Canvas ImageData.',
  },
  {
    path: '/exam-checklist',
    title: 'Exam Document Checklist Generator & PDF Export | ExamSnap',
    description:
      'Track required exam photos, signatures, formats, KB limits, official source links, and verification dates, and download your checklist as a PDF.',
  },
  {
    path: '/preset-builder',
    title: 'Custom Preset Builder — Save, Import & Export Rules | ExamSnap',
    description:
      'Build custom photo and signature size presets with width, height, min/max KB, DPI, Name & Date stamping, and JSON import/export.',
  },
  { path: '/about', title: enPages.about.seoTitle, description: enPages.about.seoDescription },
  {
    path: '/contact',
    title: 'Contact Us — Report Exam Spec Updates & Feedback | ExamSnap',
    description:
      'Contact the ExamSnap team to report updated official exam notifications, preset corrections, or browser compatibility issues.',
  },
  {
    path: '/privacy-policy',
    title: 'Privacy Policy — 100% Client-Side File Processing | ExamSnap',
    description:
      "Read ExamSnap's Privacy Policy detailing zero server uploads, local-only browser processing, localStorage preferences, and future advertising disclosures.",
  },
  {
    path: '/disclaimer',
    title: 'Disclaimer & Notification Verification Notice | ExamSnap',
    description:
      'ExamSnap is an independent utility not affiliated with government authorities. Read our official notification verification disclaimer.',
  },
  {
    path: '/terms',
    title: 'Terms and Conditions | ExamSnap',
    description:
      "Terms and Conditions governing the use of ExamSnap's free browser-based exam photo, signature, and PDF tools.",
  },
];

const presetRoutes = presetsData.presets.map((preset) => ({
  path: `/exam-kits/${preset.slug}`,
  title: `${preset.name} Photo, Signature & Document Resizer | ExamSnap`,
  description: `Resize and verify ${preset.fullName} photos, signatures, and documents 100% locally in your browser with exact pixel and KB checks.`,
  structuredData: [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Exam Kits', item: `${SITE_ORIGIN}/exam-kits` },
        {
          '@type': 'ListItem',
          position: 3,
          name: preset.name,
          item: `${SITE_ORIGIN}/exam-kits/${preset.slug}`,
        },
      ],
    },
    ...(Array.isArray(preset.FAQs) && preset.FAQs.length > 0
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: preset.FAQs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: { '@type': 'Answer', text: faq.answer },
            })),
          },
        ]
      : []),
  ],
}));

// Also enhance root dist/index.html with canonical/OG/WebApplication metadata
const homeTags = buildHeadTags({
  title: enPages.home.seoTitle,
  description: enPages.home.seoDescription,
  routePath: '/',
  structuredData: {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'ExamSnap',
    url: `${SITE_ORIGIN}/`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    description: enPages.home.seoDescription,
  },
});

const titleRegex = /<title>[\s\S]*?<\/title>/i;
fs.writeFileSync(path.join(distDir, 'index.html'), baseHtml.replace(titleRegex, homeTags));

const allRoutes = [...staticRoutes, ...presetRoutes];
for (const route of allRoutes) {
  const tags = buildHeadTags({
    title: route.title,
    description: route.description,
    routePath: route.path,
    structuredData: route.structuredData || null,
  });
  const html = baseHtml.replace(titleRegex, tags);
  const targetDir = path.join(distDir, route.path.replace(/^\/+/, ''));
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html);
}

// Keep dist/sitemap.xml and dist/robots.txt aligned with configured SITE_ORIGIN
const distSitemapPath = path.join(distDir, 'sitemap.xml');
if (fs.existsSync(distSitemapPath)) {
  const sitemapXml = fs.readFileSync(distSitemapPath, 'utf8');
  fs.writeFileSync(
    distSitemapPath,
    sitemapXml.replace(/https:\/\/examsnap\.pages\.dev/g, SITE_ORIGIN)
  );
}

const distRobotsPath = path.join(distDir, 'robots.txt');
if (fs.existsSync(distRobotsPath)) {
  const robotsTxt = fs.readFileSync(distRobotsPath, 'utf8');
  fs.writeFileSync(
    distRobotsPath,
    robotsTxt.replace(/https:\/\/examsnap\.pages\.dev/g, SITE_ORIGIN)
  );
}

console.log(`Generated static SEO HTML shells for ${allRoutes.length + 1} routes in dist/ (${SITE_ORIGIN}).`);
