import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CalendarClock,
  ChevronDown,
  ClipboardCheck,
  Columns2,
  Eraser,
  FileImage,
  FilePlus2,
  Fingerprint,
  Gauge,
  History,
  Layers,
  Lock,
  Printer,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import { PortalDirectory } from '../components/PortalDirectory.jsx';
import { HeroIllustration } from '../components/ui/Illustrations.jsx';
import { EXAMS, POPULAR_EXAM_SLUGS } from '../data/exams.js';
import guidesData from '../data/guides.json';
import { CALCULATOR_GUIDES } from '../data/calculatorGuides.js';
import { CALCULATOR_TOOLS } from '../data/calculators/index.js';
import { DOCUMENT_TOOLS } from '../data/documentTools.js';
import { STUDENT_TOOLS } from '../data/studentTools.js';
import { clearRecentHistory, loadRecentHistory } from '../utils/historyStore.js';
import { useLanguage } from '../hooks/useLanguage.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';

const PILLAR_ICONS = [Lock, ShieldCheck, Smartphone];

const HOME_FAQS = [
  {
    question: 'Are my photos, signatures, or PDFs uploaded to any server?',
    answer:
      'No. Formzilo runs 100% locally inside your browser using HTML5 Canvas, ImageData, PDF-Lib, and JSZip. Your files remain in your device memory and are never transmitted over the network.',
  },
  {
    question: 'Does Formzilo really set 200 or 300 DPI metadata in JPG files?',
    answer:
      'Yes. Both the JPEG DPI Changer and Exam Kits patch the JPEG JFIF APP0 header (units = pixels/inch, X/Y density = 200 or 300) and verify the output bytes directly without changing pixel dimensions.',
  },
  {
    question: 'Why do TNPSC, UPSC, or IBPS forms reject photos below the minimum KB?',
    answer:
      'Examination portals validate both minimum and maximum file size bounds to reject low-detail or corrupted scans. Formzilo uses adaptive binary search and reports honestly if a dimension or photo cannot reach the minimum KB.',
  },
  {
    question: 'Can I use Formzilo on my Android or iPhone mobile browser?',
    answer:
      'Yes. Every workspace is built mobile-first with touch-friendly crop/zoom controls, sequential memory-safe batch processing, PWA offline support, and local HEIC/HEIF decoding for iPhone photos.',
  },
];

const STUDIO_TOOLS = [
  {
    to: '/photo-name-date-strip',
    title: 'Photo + Name & Date Strip',
    description: 'Add crisp uppercase candidate name & DD-MM-YYYY strip.',
    icon: CalendarClock,
  },
  {
    to: '/thumb-impression-cleaner',
    title: 'Thumb Impression Cleaner',
    description: 'Whiten scanned paper & resize IBPS/SBI 240×240 thumb JPGs.',
    icon: Fingerprint,
  },
  {
    to: '/signature-cleaner',
    title: 'Signature Background Cleaner',
    description: 'Whiten scanned paper, auto-crop ink & export JPG/PNG.',
    icon: Sparkles,
  },
  {
    to: '/dpi-changer',
    title: 'DPI Changer (200 / 300 DPI)',
    description: 'Patch JPEG JFIF APP0 DPI headers without losing pixels.',
    icon: Gauge,
  },
  {
    to: '/pdf-merger',
    title: 'PDF Merger',
    description: 'Drag-to-reorder and combine multiple PDFs locally.',
    icon: FilePlus2,
  },
  {
    to: '/photo-signature-joiner',
    title: 'Photo + Signature Joiner',
    description: 'Merge photo and signature vertically or horizontally.',
    icon: Columns2,
  },
  {
    to: '/passport-photo-sheet',
    title: 'Passport Photo Sheet Maker',
    description: 'Export printable A4 or 4x6 PDF sheets with cut guides.',
    icon: Printer,
  },
  {
    to: '/batch-resizer',
    title: 'Batch Image Resizer',
    description: 'Resize multiple photos at once and export a ZIP archive.',
    icon: Layers,
  },
  {
    to: '/photo-background',
    title: 'Photo Background Tools',
    description: 'Replace backdrop to white/blue/grey & manual touch-up brush.',
    icon: Eraser,
  },
  {
    to: '/document-checklist',
    title: 'Exam Document Checklist',
    description: 'Track required files & download a verified checklist PDF.',
    icon: ClipboardCheck,
  },
  {
    to: '/preset-builder',
    title: 'Custom Preset Builder',
    description: 'Save, edit, export JSON & share custom rule URLs.',
    icon: Settings2,
  },
];

const FEATURED_GUIDES = [...CALCULATOR_GUIDES, ...guidesData.guides];

export default function HomePage() {
  const { t } = useLanguage();
  const page = t.pages.home;
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [recentItems, setRecentItems] = useState([]);

  useEffect(() => {
    setRecentItems(loadRecentHistory());
  }, []);

  const popularExams = POPULAR_EXAM_SLUGS.map((slug) =>
    EXAMS.find((item) => item.slug === slug)
  ).filter(Boolean);

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Formzilo',
      url: `${SITE_ORIGIN}/`,
      description: page.seoDescription,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Formzilo',
      url: `${SITE_ORIGIN}/`,
      logo: `${SITE_ORIGIN}/icon-512.png`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Formzilo',
      url: `${SITE_ORIGIN}/`,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript and HTML5 Canvas',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
      description: page.seoDescription,
    },
  ];

  return (
    <>
      <SeoHead
        title={page.seoTitle}
        description={page.seoDescription}
        path="/"
        structuredData={structuredData}
      />

      <div className="space-y-10">
        {/* Hero */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8 lg:p-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_290px] lg:items-center">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.privacy.badge}</span>
              </div>

              <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                {page.heroTitle}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                {page.heroSubtitle}
              </p>

              {/* 6 Big Task Shortcuts */}
              <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { to: '/custom-kb-resizer', label: 'Resize photo for an exam', Icon: SlidersHorizontal, primary: true },
                  { to: '/pdf-compressor', label: 'Compress PDF under 200 KB', Icon: FileImage },
                  { to: '/document-scanner', label: 'Scan a document to PDF', Icon: Layers },
                  { to: '/photo-checker', label: 'Check my photo quality', Icon: Sparkles },
                  { to: '/age-eligibility-calculator', label: 'Calculate age eligibility', Icon: Calculator },
                  { to: '/exam-notifications', label: 'Set a deadline reminder', Icon: CalendarClock },
                ].map(({ to, label, Icon, primary }) => (
                  <Link
                    key={to}
                    to={to}
                    className={`flex min-h-[48px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                      primary
                        ? 'border-indigo-300 bg-indigo-50/80 text-indigo-800 hover:bg-indigo-100/70 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200'
                        : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-indigo-300 hover:bg-white dark:border-slate-700 dark:bg-slate-800/70 dark:text-white'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                      <span>{label}</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  </Link>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
                <Link
                  to="/all-tools"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700"
                >
                  <span>Browse All 170+ Tools</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/image-to-pdf"
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  <span>{t.nav.imageToPdf}</span>
                </Link>
              </div>
            </div>

            <div className="hidden justify-center lg:flex">
              <HeroIllustration />
            </div>
          </div>
        </section>

        {/* Recent Local Activity (only if user has processed items) */}
        {recentItems.length > 0 ? (
          <section
            aria-labelledby="recent-history-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="recent-history-heading"
                className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white"
              >
                <History className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <span>Recently Used Settings (Local Only)</span>
              </h2>
              <button
                type="button"
                onClick={() => setRecentItems(clearRecentHistory())}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear History
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {recentItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <span className="font-semibold">{item.label}</span>
                  {item.meta ? <span className="text-slate-500">({item.meta})</span> : null}
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {/* Popular Exams Quick Strip */}
        <section aria-labelledby="popular-exams-heading" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="popular-exams-heading"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              Popular Exam Quick Launch
            </h2>
            <Link
              to="/exam-notifications"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Check Exam Notifications &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {popularExams.map((exam) => (
              <Link
                key={exam.slug}
                to={exam.canonicalPath}
                className="flex min-h-[48px] items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 shadow-xs transition-colors hover:border-indigo-400 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-700"
              >
                <span>{exam.name}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

        {/* Full Searchable Portal Directory */}
        <section aria-labelledby="portals-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="portals-heading" className="text-xl font-semibold text-slate-900 dark:text-white">
                Indian Exam &amp; Government ID Kits
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Select a portal to crop, stamp, compress, and verify exact pixels and KB locally.
              </p>
            </div>
            <Link
              to="/exam-kits"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              View full directory &rarr;
            </Link>
          </div>

          <PortalDirectory />
        </section>

        <AdSlot label="Advertisement" />

        {/* Studio Tools Grid */}
        <section aria-labelledby="studio-tools-heading" className="space-y-4">
          <div>
            <h2 id="studio-tools-heading" className="text-xl font-semibold text-slate-900 dark:text-white">
              Document, Signature &amp; Print Utilities
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Specialized browser-only utilities for cleaning signatures, adding Name &amp; Date strips, updating JPEG DPI, merging PDFs, and printing photo sheets.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STUDIO_TOOLS.map(({ to, title, description, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="group flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-400">
                      {title}
                    </h3>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-indigo-600"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Document Tools Section */}
        <section aria-labelledby="document-tools-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="document-tools-heading" className="text-xl font-semibold text-slate-900 dark:text-white">
                Document Tools (PDF, Word &amp; Excel)
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Compress PDFs to 50/100/200 KB, convert Word &amp; PDF with offline OCR, clean messy text to Excel, and format assignments locally.
              </p>
            </div>
            <Link
              to="/document-tools"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              View all {DOCUMENT_TOOLS.length} Document Tools &rarr;
            </Link>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {DOCUMENT_TOOLS.slice(0, 9).map((tool) => (
              <Link
                key={tool.path}
                to={tool.path}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
              >
                <div>
                  <span className="inline-block rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                    {tool.badge}
                  </span>
                  <h3 className="mt-2 text-sm font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                    {tool.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {tool.subtitle}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  Open tool <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Student & Everyday Tools Popular Strip */}
        <section aria-labelledby="student-tools-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="student-tools-heading" className="text-xl font-semibold text-slate-900 dark:text-white">
                Popular Student &amp; Everyday Tools
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                ATS Resume Maker, HEIC to JPG, UPI &amp; WiFi QR codes, English/Tamil/Hindi typing tests, Bamini converter, attendance calculator, and study planner.
              </p>
            </div>
            <Link
              to="/student-tools"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              View all {STUDENT_TOOLS.length} Student Tools &rarr;
            </Link>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              '/resume-maker',
              '/heic-to-jpg',
              '/upi-qr-code-generator',
              '/typing-test',
              '/bamini-to-unicode',
              '/attendance-calculator',
              '/study-timetable-maker',
              '/compress-aadhaar-pdf',
              '/percentage-calculator',
            ]
              .map((p) => STUDENT_TOOLS.find((t) => t.path === p))
              .filter(Boolean)
              .map((tool) => (
                <Link
                  key={tool.path}
                  to={tool.path}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
                >
                  <div>
                    <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      {tool.badge}
                    </span>
                    <h3 className="mt-2 text-sm font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                      {tool.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {tool.subtitle}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    Open tool <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
          </div>
        </section>

        <section aria-labelledby="student-calculators-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="student-calculators-heading" className="flex items-center gap-2 text-xl font-semibold text-slate-900 dark:text-white">
                <Calculator className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <span>{t.nav.calculators}</span>
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Browser-local tools for exam age limits, grades, education costs, government pay, and savings illustrations.
              </p>
            </div>
            <Link to="/calculators" className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Browse all calculators &rarr;
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CALCULATOR_TOOLS.map((tool) => (
              <Link
                key={tool.id}
                to={tool.path}
                className="group flex min-h-[116px] items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
              >
                <span>
                  <span className="block text-sm font-semibold text-slate-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300">{tool.title}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-slate-600 dark:text-slate-300">{tool.description}</span>
                </span>
                <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 group-hover:text-indigo-600" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

        {/* Featured Blog Guides */}
        <section aria-labelledby="featured-guides-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                id="featured-guides-heading"
                className="flex items-center gap-2 text-xl font-semibold text-slate-900 dark:text-white"
              >
                <BookOpen className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <span>Exam Document Preparation Guides</span>
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {FEATURED_GUIDES.length} practical articles written by the Formzilo Team.
              </p>
            </div>
            <Link
              to="/blog"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Read all {FEATURED_GUIDES.length} guides &rarr;
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {FEATURED_GUIDES.slice(0, 3).map((guide) => (
              <Link
                key={guide.slug}
                to={`/blog/${guide.slug}`}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                    {guide.category} &bull; {guide.readingTime}
                  </span>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                    {guide.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                    {guide.summary}
                  </p>
                </div>
                <span className="mt-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  Read guide &rarr;
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Privacy Band */}
        <section
          aria-labelledby="privacy-band-heading"
          className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-6 dark:border-indigo-900 dark:bg-indigo-950/40 sm:p-8"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-200 bg-white text-indigo-600 shadow-xs dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 id="privacy-band-heading" className="text-lg font-bold text-slate-900 dark:text-white">
                Your Documents Stay Yours.
              </h2>
              <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Every crop, KB compression, Name &amp; Date stamp, JFIF DPI update, and PDF merge runs locally inside your browser using HTML5 Canvas and client-side JavaScript. Zero server uploads, zero file tracking, and instant results even on slow mobile networks.
              </p>
              <div className="flex flex-wrap gap-4 pt-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                <Link to="/blog" className="hover:underline">
                  Read Photo, DPI &amp; PDF Guides &rarr;
                </Link>
                <Link to="/about" className="hover:underline">
                  About Verification &amp; Privacy &rarr;
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Home FAQ */}
        <section aria-labelledby="home-faq-heading" className="mx-auto max-w-3xl space-y-4">
          <h2
            id="home-faq-heading"
            className="text-center text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl"
          >
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {HOME_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.question}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="flex min-h-[40px] w-full items-center justify-between gap-3 text-left text-sm font-semibold text-slate-900 hover:text-indigo-700 dark:text-white dark:hover:text-indigo-400"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen ? (
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {faq.answer}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        {/* Pillars */}
        <section aria-labelledby="pillars-heading" className="space-y-4">
          <h2 id="pillars-heading" className="text-lg font-semibold text-slate-900 dark:text-white">
            {page.pillarsTitle}
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {page.pillars.map((pillar, index) => {
              const Icon = PILLAR_ICONS[index] || ShieldCheck;
              return (
                <article
                  key={pillar.title}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {pillar.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
