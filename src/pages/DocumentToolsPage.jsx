import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileStack, Search, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import {
  DOCUMENT_TOOLS,
  DOCUMENT_TOOLS_LAST_VERIFIED,
  DOCUMENT_TOOL_CATEGORIES,
  getDocumentToolHref,
} from '../data/documentTools.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';

export default function DocumentToolsPage() {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = DOCUMENT_TOOLS.filter((tool) => {
    if (category !== 'all' && tool.category !== category) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      tool.name.toLowerCase().includes(q) ||
      tool.subtitle.toLowerCase().includes(q) ||
      (tool.badge || '').toLowerCase().includes(q)
    );
  });

  const title = 'Document Tools — PDF, Word & Excel | Formzilo';
  const description =
    'Free browser-local Document Tools: PDF Compressor (50/100/200 KB), Word to PDF, PDF to Word with OCR, Messy Data to Excel, DOCX Formatter, and more.';

  return (
    <>
      <SeoHead
        title={title}
        description={description}
        path="/document-tools"
        structuredData={[
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Formzilo Document Tools',
            description,
            url: `${SITE_ORIGIN}/document-tools`,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Document Tools',
                item: `${SITE_ORIGIN}/document-tools`,
              },
            ],
          },
        ]}
      />

      <div className="space-y-8">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
              <FileStack className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{DOCUMENT_TOOLS.length} Browser-Local Utilities</span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Zero Server Uploads • Verified {DOCUMENT_TOOLS_LAST_VERIFIED}</span>
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Document Tools — PDF, Word &amp; Spreadsheet Utilities
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Compress PDFs to exact KB targets, convert Word and PDF files with offline-ready OCR, clean messy text or PDF tables into Excel, format assignments in DOCX, and edit PDFs—all 100% locally inside your browser.
          </p>

          <div className="mt-5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              What would you like to do?
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { to: '/pdf-compressor', label: 'Compress a PDF' },
                { to: '/pdf-merger', label: 'Merge PDFs' },
                { to: '/word-to-pdf', label: 'Convert Word to PDF' },
                { to: '/pdf-to-word', label: 'Convert PDF to Word (OCR)' },
                { to: '/text-to-excel', label: 'Clean Data to Excel' },
                { to: '/word-document-formatter', label: 'Format Assignment DOCX' },
              ].map((task) => (
                <Link
                  key={task.to}
                  to={task.to}
                  className="inline-flex min-h-[38px] items-center rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300"
                >
                  {task.label} &rarr;
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                aria-label="Filter Document Tools"
                placeholder="Filter 22 document tools..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {DOCUMENT_TOOL_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-[42px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    category === cat.id
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            <strong>Accuracy note:</strong> Browser-local OCR (English, Tamil, Hindi via Tesseract.js) and Word-to-PDF conversions are best for standard single-column documents and clear scans; multi-column layouts, handwritten text, or complex DOCX text boxes may require manual review.
          </p>
        </header>

        <AdSlot label="Advertisement" />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => (
            <Link
              key={tool.path}
              to={getDocumentToolHref(tool)}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {tool.badge}
                  </span>
                  <span className="text-[11px] text-slate-400">Local Only</span>
                </div>
                <h2 className="mt-3 text-base font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                  {tool.name}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {tool.subtitle}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <span>Open Tool</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
