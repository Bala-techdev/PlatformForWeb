import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  ClipboardCheck,
  Columns2,
  Eraser,
  FileImage,
  FilePlus2,
  Gauge,
  Layers,
  Lock,
  Printer,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { PortalDirectory } from '../components/PortalDirectory.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';

const PILLAR_ICONS = [Lock, ShieldCheck, Smartphone];

const HOME_FAQS = [
  {
    question: 'Are my photos, signatures, or PDFs uploaded to any server?',
    answer:
      'No. ExamSnap runs 100% locally inside your browser using HTML5 Canvas, ImageData, PDF-Lib, and JSZip. Your files remain in your device memory and are never transmitted over the network.',
  },
  {
    question: 'Does ExamSnap really set 200 or 300 DPI metadata in JPG files?',
    answer:
      'Yes. Both the JPEG DPI Changer and Exam Kits patch the JPEG JFIF APP0 header (units = pixels/inch, X/Y density = 200 or 300) and verify the output bytes directly without changing pixel dimensions.',
  },
  {
    question: 'Why do TNPSC, UPSC, or IBPS forms reject photos below the minimum KB?',
    answer:
      'Examination portals validate both minimum and maximum file size bounds to reject low-detail or corrupted scans. ExamSnap uses adaptive binary search and reports honestly if a dimension or photo cannot reach the minimum KB.',
  },
  {
    question: 'Can I use ExamSnap on my Android or iPhone mobile browser?',
    answer:
      'Yes. Every workspace is built mobile-first with touch-friendly crop/zoom controls, sequential memory-safe batch processing, and local HEIC/HEIF decoding for iPhone photos.',
  },
];

const STUDIO_TOOLS = [
  {
    to: '/signature-cleaner',
    title: 'Signature Background Cleaner',
    description: 'Whiten scanned paper & preserve thin dark ink strokes.',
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
    description: 'Reorder and combine multiple PDF documents locally.',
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
    description: 'Whiten or clean plain photo backdrops & export transparent PNG.',
    icon: Eraser,
  },
  {
    to: '/exam-checklist',
    title: 'Exam Document Checklist',
    description: 'Track required files & download a verified checklist PDF.',
    icon: ClipboardCheck,
  },
  {
    to: '/preset-builder',
    title: 'Custom Preset Builder',
    description: 'Save, edit, import, and export custom dimension & KB rules.',
    icon: Settings2,
  },
];

export default function HomePage() {
  const { t } = useLanguage();
  const page = t.pages.home;
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'ExamSnap',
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
  };

  return (
    <>
      <SeoHead
        title={page.seoTitle}
        description={page.seoDescription}
        path="/"
        structuredData={structuredData}
      />

      <div className="space-y-10">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.privacy.badge}</span>
          </div>

          <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {page.heroTitle}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            {page.heroSubtitle}
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:max-w-2xl">
            <Link
              to="/custom-kb-resizer"
              className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/60 px-4 py-3 text-sm font-semibold text-indigo-800 transition-colors hover:bg-indigo-50"
            >
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                {t.nav.customKbResizer}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              to="/image-to-pdf"
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              <span className="inline-flex items-center gap-2">
                <FileImage className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                {t.nav.imageToPdf}
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section aria-labelledby="portals-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="portals-heading" className="text-xl font-semibold text-slate-900">
                Indian Exam &amp; Government ID Kits
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Select a portal to crop, stamp, compress, and verify exact pixels and KB locally.
              </p>
            </div>
            <Link
              to="/exam-kits"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              View full directory &rarr;
            </Link>
          </div>

          <PortalDirectory />
        </section>

        <section aria-labelledby="studio-tools-heading" className="space-y-4">
          <div>
            <h2 id="studio-tools-heading" className="text-xl font-semibold text-slate-900">
              Document, Signature &amp; Print Utilities
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Specialized browser-only utilities for cleaning signatures, updating JPEG DPI, merging PDFs, joining images, and printing photo sheets.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STUDIO_TOOLS.map(({ to, title, description, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="group flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-indigo-300"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
                      {title}
                    </h3>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-indigo-600"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="privacy-band-heading"
          className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-6 sm:p-8"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-200 bg-white text-indigo-600 shadow-xs">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 id="privacy-band-heading" className="text-lg font-bold text-slate-900">
                Your Documents Stay Yours.
              </h2>
              <p className="max-w-3xl text-sm leading-relaxed text-slate-600">
                Every crop, KB compression, Name &amp; Date stamp, JFIF DPI update, and PDF merge runs locally inside your browser using HTML5 Canvas and client-side JavaScript. Zero server uploads, zero file tracking, and instant results even on slow mobile networks.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="home-faq-heading" className="mx-auto max-w-3xl space-y-4">
          <h2
            id="home-faq-heading"
            className="text-center text-xl font-bold tracking-tight text-slate-900 sm:text-2xl"
          >
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {HOME_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={faq.question}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-xs"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-3 text-left text-sm font-semibold text-slate-900 hover:text-indigo-700"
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
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{faq.answer}</p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="pillars-heading" className="space-y-4">
          <h2 id="pillars-heading" className="text-lg font-semibold text-slate-900">
            {page.pillarsTitle}
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {page.pillars.map((pillar, index) => {
              const Icon = PILLAR_ICONS[index] || ShieldCheck;
              return (
                <article
                  key={pillar.title}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{pillar.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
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
