import { clearRecentHistory } from '../utils/historyStore.js';
import { indexFeature, matchScore, normalizeSearch, taskTarget } from './taskSearch.js';
import { EXAMS_META } from './examsMeta.js';
import { DOCUMENT_TOOLS, getDocumentToolHref } from './documentTools.js';
import { STUDENT_TOOLS } from './studentTools.js';
import { PHASE3_TOOLS } from './phase3Tools.js';
import { CALCULATOR_TOOLS } from './calculators/index.js';
import { GUIDES_META, CALCULATOR_GUIDES_META } from './guidesMeta.js';
import { readCompatStorage, removeCompatStorage, writeCompatStorage } from '../utils/localStorageCompat.js';

export const REGISTRY_CATEGORIES = [
  {
    id: 'Exam Photos & Signatures',
    label: 'Exam Photos & Signatures',
    description: 'Resize photos, clean signatures, thumb impressions, name-date strips, and passport sheets.',
    icon: 'Camera',
  },
  {
    id: 'PDF Tools',
    label: 'PDF Tools',
    description: 'Compress to 50/100/200 KB, merge, split, sign, scan, unlock, and watermark PDFs.',
    icon: 'FileText',
  },
  {
    id: 'Document Tools',
    label: 'Document Tools',
    description: 'Word to PDF, PDF to Word, offline OCR, Excel/CSV cleanup, and DOCX formatting.',
    icon: 'FileSpreadsheet',
  },
  {
    id: 'Image Tools',
    label: 'Image Tools',
    description: 'HEIC/WEBP/PNG/BMP converters, DPI changer, background tools, and batch ZIP resizer.',
    icon: 'Image',
  },
  {
    id: 'Calculators',
    label: 'Calculators',
    description: 'Exam age eligibility, CGPA to %, attendance, GPA, salary, EMI, and SIP calculators.',
    icon: 'Calculator',
  },
  {
    id: 'Student Tools',
    label: 'Student Tools',
    description: 'ATS resume maker, typing speed test, Tamil font converter, QR codes, and study planner.',
    icon: 'GraduationCap',
  },
  {
    id: 'Exam Kits & Notifications',
    label: 'Exam Kits & Notifications',
    description: '29 Indian exam & ID presets, notifications, My Exams tracker, and checklists.',
    icon: 'Award',
  },
  {
    id: 'Learn',
    label: 'Learn',
    description: 'Step-by-step guides, verification methodology, rule changelog, and trust docs.',
    icon: 'BookOpen',
  },
];

const STANDALONE_TOOLS = [
  {
    id: 'pdf-health-checker',
    title: 'PDF Health Checker',
    route: '/pdf-health-checker',
    popularity: 0,
    capabilities: { inputs: ['pdf'], batch: false, processing: 'browser' },
    category: 'Document Tools',
    tags: ['free','new'],
    searchKeywords: ['check pdf', 'blank pages', 'duplicate pages', 'unreadable PDF','PDF health','PDF signature check'],
    shortDescription: 'Review PDF readability, page orientation, possible duplicates and compression options.',
    icon: 'FileCheck',
    status: 'new',
  },
  {
    id: 'smart-fix',
    popularity: 0,
    title: 'Formzilo Smart Fix',
    route: '/smart-fix',
    capabilities: { inputs: ['image', 'pdf'], batch: false, processing: 'browser' },
    category: 'Document Tools',
    tags: ['free', 'new'],
    searchKeywords: ['smart fix', 'portal requirements', 'file rejected', 'check file size', 'file validation'],
    shortDescription: 'Check a file against editable requirements and preview local corrections.',
    icon: 'FileCheck',
    status: 'new',
  },
  {
    id: 'formzilo-flow',
    capabilities: { inputs: ['image', 'pdf'], batch: true, processing: 'browser' },
    title: 'Formzilo Flow — File Workspace',
    route: '/flow',
    category: 'Image Tools',
    tags: ['free', 'offline', 'popular', 'new'],
    searchKeywords: ['flow', 'batch', 'resize', 'crop', 'pdf', 'zip', 'webp', 'image workspace'],
    shortDescription: 'Drop, process, transform, and batch-export images and PDFs locally in one workspace.',
    icon: 'Layers',
    popularity: 99,
    status: 'new',
  },
  {
    id: 'formzilo-datalab',
    title: 'Formzilo DataLab — Data & Dev Workspace',
    route: '/datalab',
    category: 'Document Tools',
    tags: ['free', 'offline', 'popular', 'new'],
    searchKeywords: ['datalab', 'csv', 'tsv', 'json', 'xml', 'yaml', 'sql', 'regex', 'diff', 'charts'],
    shortDescription: 'Clean CSV/TSV datasets, format/validate JSON, XML, YAML, SQL, test regex, and render local charts.',
    icon: 'FileSpreadsheet',
    popularity: 98,
    status: 'new',
  },
  {
    id: 'all-tools',
    title: 'All Tools Directory',
    route: '/all-tools',
    category: 'Learn',
    tags: ['free', 'offline', 'popular'],
    searchKeywords: ['all tools', 'directory', 'browse tools'],
    shortDescription: 'Search, filter, favourite, and launch every Formzilo tool in one directory.',
    icon: 'LayoutGrid',
    popularity: 95,
    status: 'active',
  },
  {
    id: 'custom-kb-resizer',
    title: 'Custom KB Resizer & JPG Converter',
    route: '/custom-kb-resizer',
    category: 'Exam Photos & Signatures',
    tags: ['free', 'offline', 'popular'],
    searchKeywords: ['custom kb', 'resizer', 'compress jpg', 'exact pixel'],
    shortDescription: 'Resize any photo or signature to exact pixel bounds and target KB range locally.',
    icon: 'SlidersHorizontal',
    popularity: 98,
    status: 'active',
  },
  {
    id: 'photo-name-date-strip',
    title: 'Photo with Name & Date Strip',
    route: '/photo-name-date-strip',
    category: 'Exam Photos & Signatures',
    tags: ['free', 'offline', 'popular'],
    searchKeywords: ['name and date on photo', 'tnpsc photo', 'ssc photo date'],
    shortDescription: 'Add a crisp white name and date-of-photo footer strip for exam uploads.',
    icon: 'Calendar',
    popularity: 92,
    status: 'active',
  },
  {
    id: 'thumb-impression-cleaner',
    title: 'Thumb Impression Cleaner & Resizer',
    route: '/thumb-impression-cleaner',
    category: 'Exam Photos & Signatures',
    tags: ['free', 'offline'],
    searchKeywords: ['thumb impression', 'left thumb', 'ibps thumb'],
    shortDescription: 'Clean ink smudge backgrounds and size thumb impressions for banking & govt exams.',
    icon: 'Fingerprint',
    popularity: 80,
    status: 'active',
  },
  {
    id: 'signature-cleaner',
    title: 'Signature Background Cleaner',
    route: '/signature-cleaner',
    category: 'Exam Photos & Signatures',
    tags: ['free', 'offline', 'popular'],
    searchKeywords: ['signature cleaner', 'white background signature', 'auto crop'],
    shortDescription: 'Whiten grey paper, boost ink contrast, and auto-crop handwritten signatures.',
    icon: 'PenTool',
    popularity: 93,
    status: 'active',
  },
  {
    id: 'photo-signature-joiner',
    title: 'Photo + Signature Joiner',
    route: '/photo-signature-joiner',
    category: 'Exam Photos & Signatures',
    tags: ['free', 'offline'],
    searchKeywords: ['combine photo signature', 'joiner', 'single jpg'],
    shortDescription: 'Merge your passport photograph and signature into a single portal-ready JPG.',
    icon: 'Layers',
    popularity: 78,
    status: 'active',
  },
  {
    id: 'passport-photo-sheet',
    title: 'Passport Photo Sheet Maker (A4 & 4x6)',
    route: '/passport-photo-sheet',
    category: 'Exam Photos & Signatures',
    tags: ['free', 'offline'],
    searchKeywords: ['passport sheet', '4x6 print', 'a4 passport photos'],
    shortDescription: 'Arrange multiple passport copies on 4x6 or A4 sheets with cut guides.',
    icon: 'Grid',
    popularity: 82,
    status: 'active',
  },
  {
    id: 'dpi-changer',
    title: 'JPEG DPI Changer (200 / 300 DPI)',
    route: '/dpi-changer',
    category: 'Image Tools',
    tags: ['free', 'offline'],
    searchKeywords: ['dpi changer', '200 dpi', '300 dpi', 'jfif'],
    shortDescription: 'Patch JFIF/EXIF DPI metadata to 200 or 300 DPI without losing pixel sharpness.',
    icon: 'Gauge',
    popularity: 84,
    status: 'active',
  },
  {
    id: 'background-tools',
    title: 'Photo Background Tools',
    route: '/photo-background',
    category: 'Image Tools',
    tags: ['free', 'offline'],
    searchKeywords: ['background remover', 'white background', 'blue background'],
    shortDescription: 'Switch portrait backgrounds to clean white, light blue, or custom colors locally.',
    icon: 'Sparkles',
    popularity: 86,
    status: 'active',
  },
  {
    id: 'batch-resizer',
    title: 'Batch Image Resizer (ZIP)',
    route: '/batch-resizer',
    category: 'Image Tools',
    tags: ['free', 'offline'],
    searchKeywords: ['batch resize', 'bulk jpg', 'zip download'],
    shortDescription: 'Resize dozens of certificates or photos together and download one ZIP.',
    icon: 'FolderArchive',
    popularity: 79,
    status: 'active',
  },
  {
    id: 'image-to-pdf',
    title: 'Image to PDF & KB Compressor',
    route: '/image-to-pdf',
    category: 'PDF Tools',
    tags: ['free', 'offline', 'popular'],
    searchKeywords: ['image to pdf', 'jpg to pdf', 'a4 pdf'],
    shortDescription: 'Combine JPG/PNG scans into A4 or Letter PDFs with margin and KB controls.',
    icon: 'FilePlus2',
    popularity: 91,
    status: 'active',
  },
  {
    id: 'pdf-tools',
    title: 'PDF Tools (Split, Rotate, Delete, Compress)',
    route: '/pdf-tools',
    category: 'PDF Tools',
    tags: ['free', 'offline', 'popular'],
    searchKeywords: ['pdf tools', 'split pdf', 'rotate pdf', 'compress pdf'],
    shortDescription: 'All-in-one browser PDF workbench for splitting, rotating, deleting, and compressing.',
    icon: 'FileText',
    popularity: 90,
    status: 'active',
  },
  {
    id: 'pdf-merger',
    title: 'PDF Merger (Drag-to-Reorder)',
    route: '/pdf-merger',
    category: 'PDF Tools',
    tags: ['free', 'offline', 'popular'],
    searchKeywords: ['merge pdf', 'combine pdf', 'reorder pages'],
    shortDescription: 'Combine multiple certificates and forms into one PDF with drag-to-reorder.',
    icon: 'Files',
    popularity: 89,
    status: 'active',
  },
  {
    id: 'document-tools',
    title: 'Document Tools Hub',
    route: '/document-tools',
    category: 'Document Tools',
    tags: ['free', 'offline', 'popular'],
    searchKeywords: ['document tools', 'word to pdf', 'pdf to word', 'excel'],
    shortDescription: 'Browse 21 browser-local PDF, Word, Excel, and text formatting utilities.',
    icon: 'FileStack',
    popularity: 87,
    status: 'active',
  },
  {
    id: 'student-tools',
    title: 'Student & Everyday Tools Hub',
    route: '/student-tools',
    category: 'Student Tools',
    tags: ['free', 'offline', 'popular'],
    searchKeywords: ['student tools', 'resume', 'typing', 'qr', 'tamil'],
    shortDescription: 'Browse 35 career, typing, Tamil font, QR, image, and academic student utilities.',
    icon: 'GraduationCap',
    popularity: 88,
    status: 'active',
  },
  {
    id: 'document-checklist',
    title: 'Exam Document Checklist',
    route: '/exam-checklist',
    category: 'Exam Kits & Notifications',
    tags: ['free', 'offline'],
    searchKeywords: ['checklist', 'exam day documents', 'admit card'],
    shortDescription: 'Interactive exam-day and application document checklist with printable PDF view.',
    icon: 'ClipboardCheck',
    popularity: 81,
    status: 'active',
  },
  {
    id: 'preset-builder',
    title: 'Custom Preset Builder',
    route: '/preset-builder',
    category: 'Exam Photos & Signatures',
    tags: ['free', 'offline'],
    searchKeywords: ['custom preset', 'json preset', 'share preset'],
    shortDescription: 'Create, save, import/export JSON, and share custom photo/signature presets.',
    icon: 'Wrench',
    popularity: 74,
    status: 'active',
  },
  {
    id: 'exam-kits',
    title: 'All Exam & Visa Photo Kits',
    route: '/exam-kits',
    category: 'Exam Kits & Notifications',
    tags: ['free', 'offline', 'popular'],
    searchKeywords: ['exam kits', 'tnpsc', 'upsc', 'ssc', 'ibps', 'passport'],
    shortDescription: 'Browse all 29 Indian competitive exam, government ID, and visa photo presets.',
    icon: 'Award',
    popularity: 96,
    status: 'active',
  },
  {
    id: 'exam-notifications',
    title: 'Indian Exam Notifications',
    route: '/exam-notifications',
    category: 'Exam Kits & Notifications',
    tags: ['free', 'popular'],
    searchKeywords: ['exam notifications', 'last date', 'official portal'],
    shortDescription: 'Official portal links, verification status badges, and .ics deadline reminders.',
    icon: 'Bell',
    popularity: 89,
    status: 'active',
  },
  {
    id: 'my-exams',
    title: 'My Exams & Application Tracker',
    route: '/my-exams',
    category: 'Exam Kits & Notifications',
    tags: ['free', 'offline', 'new'],
    searchKeywords: ['my exams', 'application tracker', 'deadlines'],
    shortDescription: 'Track application stages, deadlines, and document readiness locally.',
    icon: 'BookmarkCheck',
    popularity: 85,
    status: 'new',
  },
  {
    id: 'calculators',
    title: 'Student & Exam Calculators Hub',
    route: '/calculators',
    category: 'Calculators',
    tags: ['free', 'offline', 'popular'],
    searchKeywords: ['calculators', 'age eligibility', 'cgpa', 'salary', 'emi'],
    shortDescription: 'All exam eligibility, CGPA, attendance, GPA, salary, and EMI calculators.',
    icon: 'Calculator',
    popularity: 88,
    status: 'active',
  },
  {
    id: 'blog',
    title: 'Formzilo Guides & Blog',
    route: '/blog',
    category: 'Learn',
    tags: ['free', 'popular'],
    searchKeywords: ['blog', 'guides', 'tutorials', 'how to'],
    shortDescription: '39 practical guides on exam photo rules, PDFs, OCR, resumes, and deadlines.',
    icon: 'BookOpen',
    popularity: 85,
    status: 'active',
  },
  {
    id: 'how-we-verify',
    title: 'How We Verify Exam Rules',
    route: '/how-we-verify',
    category: 'Learn',
    tags: ['free'],
    searchKeywords: ['verification', 'official domains', 'how we verify'],
    shortDescription: 'Official domain allowlist, 90-day review cycle, and monitoring methodology.',
    icon: 'ShieldCheck',
    popularity: 76,
    status: 'new',
  },
  {
    id: 'rule-changes',
    title: 'Public Exam Rule Changelog',
    route: '/rule-changes',
    category: 'Learn',
    tags: ['free'],
    searchKeywords: ['changelog', 'rule updates', 'history'],
    shortDescription: 'Public audit log of exam rule verification reviews and updates.',
    icon: 'History',
    popularity: 70,
    status: 'new',
  },
  {
    id: 'how-it-works-privacy',
    title: 'How Browser-Local Privacy Works',
    route: '/how-it-works-privacy',
    category: 'Learn',
    tags: ['free', 'offline'],
    searchKeywords: ['privacy', 'zero upload', 'devtools check'],
    shortDescription: 'Verify zero server uploads using DevTools Network tab or Airplane Mode.',
    icon: 'Lock',
    popularity: 78,
    status: 'active',
  },
  {
    id: 'about',
    title: 'About Formzilo',
    route: '/about',
    category: 'Learn',
    tags: ['free'],
    searchKeywords: ['about', 'team', 'author'],
    shortDescription: 'Why Formzilo was built and how client-side processing protects applicants.',
    icon: 'Info',
    popularity: 65,
    status: 'active',
  },
  {
    id: 'contact',
    title: 'Contact & Rule Corrections',
    route: '/contact',
    category: 'Learn',
    tags: ['free'],
    searchKeywords: ['contact', 'report wrong rule', 'feedback'],
    shortDescription: 'Report outdated exam specifications or send tool feedback.',
    icon: 'Mail',
    popularity: 64,
    status: 'active',
  },
  {
    id: 'sitemap',
    title: 'HTML Sitemap',
    route: '/sitemap',
    category: 'Learn',
    tags: ['free'],
    searchKeywords: ['sitemap', 'all pages'],
    shortDescription: 'Structured index of every page, exam kit, tool, calculator, and guide.',
    icon: 'Map',
    popularity: 60,
    status: 'active',
  },
  {
    id: 'privacy-policy',
    title: 'Privacy Policy',
    route: '/privacy-policy',
    category: 'Learn',
    tags: ['free'],
    searchKeywords: ['privacy policy', 'cookies', 'adsense'],
    shortDescription: 'Local processing guarantee, cookie preferences, and advertising disclosures.',
    icon: 'Shield',
    popularity: 55,
    status: 'active',
  },
  {
    id: 'terms',
    title: 'Terms & Conditions',
    route: '/terms',
    category: 'Learn',
    tags: ['free'],
    searchKeywords: ['terms', 'conditions'],
    shortDescription: 'Terms of use for Formzilo browser utilities.',
    icon: 'FileCheck',
    popularity: 52,
    status: 'active',
  },
  {
    id: 'disclaimer',
    title: 'Disclaimer',
    route: '/disclaimer',
    category: 'Learn',
    tags: ['free'],
    searchKeywords: ['disclaimer', 'official notification'],
    shortDescription: 'Independent utility disclaimer—official notifications always decide.',
    icon: 'AlertCircle',
    popularity: 52,
    status: 'active',
  },
];

function mapDocCategory(tool) {
  if (tool.category === 'pdf' || tool.path.includes('pdf')) return 'PDF Tools';
  return 'Document Tools';
}

function mapStudentCategory(tool) {
  if (tool.category === 'image') {
    if (tool.path.includes('pdf')) return 'PDF Tools';
    if (tool.path.includes('photo') || tool.path.includes('signature')) return 'Exam Photos & Signatures';
    return 'Image Tools';
  }
  if (tool.category === 'calculators') return 'Calculators';
  return 'Student Tools';
}

function mapPhase3Category(tool) {
  if (tool.kind === 'photo-checker') return 'Exam Photos & Signatures';
  if (tool.kind === 'sign-pdf' || tool.kind === 'document-scanner') return 'PDF Tools';
  if (tool.kind === 'ocr') return 'Document Tools';
  return 'Exam Kits & Notifications';
}

export const FEATURE_REGISTRY = [
  ...STANDALONE_TOOLS,
  ...EXAMS_META.map((exam) => ({
    id: `exam-${exam.slug}`,
    title: `${exam.name} Photo & Signature Kit`,
    route: exam.canonicalPath,
    category: 'Exam Kits & Notifications',
    tags: ['free', 'offline', 'popular'],
    searchKeywords: [exam.name, exam.fullName, exam.slug, exam.category, 'photo', 'signature'],
    shortDescription: `${exam.fullName} — preset dimensions, KB targets, and official source link.`,
    icon: 'Award',
    popularity: exam.slug === 'tnpsc' || exam.slug === 'upsc' || exam.slug === 'ssc-cgl' ? 95 : 80,
    status: 'active',
  })),
  ...DOCUMENT_TOOLS.map((tool) => ({
    id: `doc-${tool.id}`,
    title: tool.name,
    route: tool.path,
    href: getDocumentToolHref(tool),
    category: mapDocCategory(tool),
    tags: ['free', 'offline', tool.path === '/pdf-compressor' ? 'popular' : 'document'],
    searchKeywords: [tool.name, ...(tool.keywords || [])],
    shortDescription: tool.subtitle,
    icon: 'FileText',
    popularity: tool.path === '/pdf-compressor' || tool.path === '/word-to-pdf' ? 88 : 75,
    status: 'active',
  })),
  ...STUDENT_TOOLS.map((tool) => ({
    id: `student-${tool.id}`,
    title: tool.name,
    route: tool.path,
    category: mapStudentCategory(tool),
    tags: ['free', 'offline', tool.path === '/resume-maker' || tool.path === '/typing-test' ? 'popular' : 'student'],
    searchKeywords: [tool.name, ...(tool.keywords || [])],
    shortDescription: tool.subtitle,
    icon: tool.category === 'calculators' ? 'Calculator' : 'Sparkles',
    popularity: tool.path === '/resume-maker' || tool.path === '/heic-to-jpg' ? 86 : 72,
    status: 'active',
  })),
  ...PHASE3_TOOLS.map((tool) => ({
    id: `phase3-${tool.id}`,
    title: tool.name,
    route: tool.path,
    category: mapPhase3Category(tool),
    tags: ['free', 'offline', 'new', 'popular'],
    searchKeywords: [tool.name, ...(tool.keywords || [])],
    shortDescription: tool.subtitle,
    icon: 'Sparkles',
    popularity: 90,
    status: 'new',
  })),
  ...CALCULATOR_TOOLS.map((calc) => ({
    id: `calc-${calc.slug || calc.id}`,
    title: calc.title || calc.name,
    route: calc.path,
    category: 'Calculators',
    tags: ['free', 'offline', 'popular'],
    searchKeywords: [calc.title || calc.name, calc.slug || calc.id, 'calculator'],
    shortDescription: calc.description || calc.seoDescription || 'Browser-local academic & exam calculator.',
    icon: 'Calculator',
    popularity: 85,
    status: 'active',
  })),
  ...GUIDES_META.map((g) => ({
    id: `guide-${g.slug}`,
    title: g.title,
    route: `/blog/${g.slug}`,
    category: 'Learn',
    tags: ['free', 'guide'],
    searchKeywords: [g.title, g.category, g.slug],
    shortDescription: g.summary || g.title,
    icon: 'BookOpen',
    popularity: 68,
    status: 'active',
  })),
  ...CALCULATOR_GUIDES_META.map((g) => ({
    id: `calc-guide-${g.slug}`,
    title: g.title,
    route: `/blog/${g.slug}`,
    category: 'Learn',
    tags: ['free', 'guide'],
    searchKeywords: [g.title, g.slug],
    shortDescription: g.summary || g.title,
    icon: 'BookOpen',
    popularity: 65,
    status: 'active',
  })),
];

export const TOOL_COUNT = FEATURE_REGISTRY.filter((item) => item.category !== 'Learn').length;

// IDs remain stable across title, locale and URL changes. Missing capabilities are unknown.
export const FEATURE_BY_ID = new Map(FEATURE_REGISTRY.map((item) => [item.id, item]));
export const FEATURE_BY_ROUTE = new Map(FEATURE_REGISTRY.map((item) => [item.route, item]));

export function getSiblingFeatures(route, limit = 10) {
  const clean = (route || '/').replace(/^\/(ta|hi)(?=\/|$)/, '') || '/';
  const current = FEATURE_BY_ROUTE.get(clean);
  if (!current) return FEATURE_REGISTRY.slice(0, limit);
  return FEATURE_REGISTRY.filter(
    (item) => item.category === current.category && item.route !== clean
  ).slice(0, limit);
}

// Surface size-specific presets even for short queries such as “PDF 50 KB”.
export function pdfPresetForQuery(query) {
  if (!/pdf/i.test(query)) return undefined;
  const size = query.match(/\b(\d+)\s*kb\b/i);
  return size ? FEATURE_BY_ROUTE.get(`/compress-pdf-to-${size[1]}kb`) : undefined;
}

export function searchRegistry(query = '', { category = 'all', tag = 'all', sort = 'popular', tr } = {}) {
  const q = normalizeSearch(query);
  if (query.trim() && !q) return [];
  const [route, preset] = taskTarget(q);
  const tokens = q.split(' ').filter(t => !['to', 'a', 'the', 'my', 'please', 'convert', 'below', 'under', 'how'].includes(t));
  const matches = [];
  for (const item of FEATURE_REGISTRY) {
    if (category !== 'all' && item.category !== category) continue;
    if (tag !== 'all' && !item.tags?.includes(tag)) continue;
    const localizedTitle = tr && q ? normalizeSearch(tr.route(item.route, item.title)) : '';
    const score = !q ? 1 : item.route === route ? 100 : localizedTitle.includes(q) ? 90 : matchScore(searchIndex.get(item), q, tokens);
    if (!score) continue;
    const result = item.route === route && preset ? { ...item, href: route + preset } : item;
    matches.push({ result, score });
  }
  return matches.sort((a, b) => sort === 'az'
    ? a.result.title.localeCompare(b.result.title)
    : b.score - a.score || (b.result.popularity || 0) - (a.result.popularity || 0)
  ).map(match => match.result);
}

const searchIndex = new Map(FEATURE_REGISTRY.map(item => [item, indexFeature(item)]));
const collections = new Set(['/all-tools', '/document-tools', '/pdf-tools', '/student-tools', '/exam-kits', '/calculators', '/blog']);

export function featureKind(item) {
  if (collections.has(item.route)) return 'Collection';
  if (item.route.startsWith('/blog/')) return 'Guide';
  if (item.id.startsWith('exam-') && item.category === 'Exam Kits & Notifications' && item.route !== '/exam-notifications') return 'Exam kit';
  return item.category === 'Learn' ? 'Page' : 'Tool';
}

const USAGE_KEY = 'formzilo.featureUsage.v1';
const LEGACY_USAGE_KEY = 'examsnap.featureUsage.v1';
const FAV_KEY = 'formzilo.featureFavs.v1';
const LEGACY_FAV_KEY = 'examsnap.featureFavs.v1';
const RECENT_KEY = 'formzilo.featureRecents.v1';
const LEGACY_RECENT_KEY = 'examsnap.featureRecents.v1';

export function recordFeatureUsage(route) {
  if (typeof window === 'undefined' || !route) return;
  try {
    const clean = route.split(/[?#]/)[0].replace(/^\/(ta|hi)(?=\/|$)/, '').replace(/\/$/, '') || '/';
    if (!FEATURE_BY_ROUTE.has(clean) || FEATURE_BY_ROUTE.get(clean).category === 'Learn') return;

    const usage = JSON.parse(readCompatStorage(USAGE_KEY, LEGACY_USAGE_KEY) || '{}');
    usage[clean] = (usage[clean] || 0) + 1;
    writeCompatStorage(USAGE_KEY, JSON.stringify(usage), LEGACY_USAGE_KEY);

    const recents = getRecentRoutes();
    const nextRecents = [clean, ...recents.filter((r) => r !== clean)].slice(0, 12);
    writeCompatStorage(RECENT_KEY, JSON.stringify(nextRecents), LEGACY_RECENT_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getSuggestedTools(limit = 6) {
  if (typeof window === 'undefined') {
    return FEATURE_REGISTRY.filter((f) => f.category !== 'Learn').slice(0, limit);
  }
  try {
    const usage = JSON.parse(readCompatStorage(USAGE_KEY, LEGACY_USAGE_KEY) || '{}');
    return [...FEATURE_REGISTRY]
      .filter((f) => f.category !== 'Learn')
      .sort((a, b) => (usage[b.route] || 0) * 100 + b.popularity - ((usage[a.route] || 0) * 100 + a.popularity))
      .slice(0, limit);
  } catch {
    return FEATURE_REGISTRY.slice(0, limit);
  }
}

export function getFavouriteRoutes() {
  if (typeof window === 'undefined') return [];
  try {
    const favs = JSON.parse(readCompatStorage(FAV_KEY, LEGACY_FAV_KEY) || '[]');
    return Array.isArray(favs) ? favs.filter(path => FEATURE_BY_ROUTE.has(path)) : [];
  } catch {
    return [];
  }
}

export function toggleFavouriteRoute(route) {
  if (typeof window === 'undefined') return [];
  const current = getFavouriteRoutes();
  const next = current.includes(route) ? current.filter((r) => r !== route) : [route, ...current];
  writeCompatStorage(FAV_KEY, JSON.stringify(next), LEGACY_FAV_KEY);
  return next;
}

export function getRecentRoutes() {
  if (typeof window === 'undefined') return [];
  try {
    const recents = JSON.parse(readCompatStorage(RECENT_KEY, LEGACY_RECENT_KEY) || '[]');
    return Array.isArray(recents) ? recents.filter(path => FEATURE_BY_ROUTE.has(path)) : [];
  } catch {
    return [];
  }
}

export function clearToolHistory() {
  if (typeof window === 'undefined') return;
  removeCompatStorage(USAGE_KEY, LEGACY_USAGE_KEY);
  removeCompatStorage(RECENT_KEY, LEGACY_RECENT_KEY);
  clearRecentHistory();
}

export function clearFeatureActivity() {
  clearToolHistory();
  removeCompatStorage(FAV_KEY, LEGACY_FAV_KEY);
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('formzilo:activity-cleared'));
}
