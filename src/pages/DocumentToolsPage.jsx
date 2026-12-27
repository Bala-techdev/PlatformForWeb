import { FEATURE_BY_ID, searchRegistry } from '../data/featureRegistry.js';
import { useState } from 'react';
import { DiscoveryLink as Link } from '../components/DiscoveryLink.jsx';
import { ArrowRight, FileStack, Search, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import {
  DOCUMENT_TOOLS,
  DOCUMENT_TOOLS_LAST_VERIFIED,
  DOCUMENT_TOOL_CATEGORIES,
  getDocumentToolHref,
} from '../data/documentTools.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';
import { useCopy } from '../locales/useCopy.js';

const health=FEATURE_BY_ID.get('pdf-health-checker');
const directory=[...DOCUMENT_TOOLS,{
  path:health.route, name:health.title, subtitle:health.shortDescription,
  category:'pdf', badge:'PDF review',
}];

const DOC_HUB_FAQS = [
  {
    question: 'Are all Formzilo Document Tools completely free to use?',
    answer:
      'Yes. Every PDF, Word, OCR, and spreadsheet utility in this directory runs free in your browser with no sign-up, watermarks, or daily page paywalls.',
  },
  {
    question: 'Are my Aadhaar, marksheets, or Word files uploaded to a server?',
    answer:
      'No. All PDF compression, merging, unlocking, watermarking, DOCX conversion, and spreadsheet cleaning execute locally inside your device browser memory. Only first-time OCR language packs (when you run OCR) are fetched from this site.',
  },
  {
    question: 'Which tool should I use for a 200 KB PDF limit?',
    answer:
      'If you already have a PDF, open PDF Compressor (/pdf-compressor) and pick 200 KB. If you are starting from JPG or PNG phone photos of certificates, use Image to PDF first and then fine-tune the size.',
  },
  {
    question: 'When should I use Word to PDF vs. PDF to Word?',
    answer:
      'Use Word to PDF when converting a finished DOCX assignment, bio-data, or resume into a locked printable A4 PDF. Use PDF to Word (with built-in OCR) when extracting editable text from an existing PDF or scanned certificate.',
  },
];

export default function DocumentToolsPage() {
  const tr = useCopy();
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');

  const matches = query.trim() ? searchRegistry(query) : directory.map(tool => ({ route: tool.path }));
  const filtered = matches.map(item => {
    const tool = directory.find(entry => entry.path === item.route);
    return tool && { ...tool, target: item.href || getDocumentToolHref(tool) };
  }).filter(tool => tool && (category === 'all' || tool.category === category));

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
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: DOC_HUB_FAQS.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: { '@type': 'Answer', text: faq.answer },
            })),
          },
        ]}
      />

      <div className="space-y-8">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
              <FileStack className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{directory.length} Browser-Local Utilities</span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Zero Server Uploads • Verified {DOCUMENT_TOOLS_LAST_VERIFIED}</span>
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {tr('Document Tools — PDF, Word & Spreadsheet Utilities')}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {tr('Compress PDFs to exact KB targets, convert Word and PDF files with offline-ready OCR, clean messy text or PDF tables into Excel, format assignments in DOCX, and edit PDFs—all 100% locally inside your browser.')}
          </p>

          <div className="mt-5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {tr('What would you like to do?')}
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
                aria-label={tr('Filter Document Tools')}
                placeholder={tr('Filter {count} document tools', { count: directory.length })}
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
                  aria-pressed={category === cat.id} onClick={() => setCategory(cat.id)}
                  className={`min-h-[42px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    category === cat.id
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  {tr(cat.label)}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            <strong>{tr('Accuracy note:')}</strong> {tr('Browser-local OCR (English, Tamil, Hindi via Tesseract.js) and Word-to-PDF conversions are best for standard single-column documents and clear scans; multi-column layouts, handwritten text, or complex DOCX text boxes may require manual review.')}
          </p>
        </header>


        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => (
            <Link
              key={tool.path}
              to={tool.target}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {tr(tool.badge)}
                  </span>
                  <span className="text-[11px] text-slate-400">{tr('Local Only')}</span>
                </div>
                <h2 className="mt-3 text-base font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                  {tr.route(tool.path, tool.name)}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {tr.hint({ route: tool.path, shortDescription: tool.subtitle })}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <span>{tr('Open Tool')}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>

        <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {tr('How Formzilo’s Document Toolkit Fits Indian Exam, College & KYC Workflows')}
            </h2>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {tr('Indian competitive examination portals, university counselling systems, and bank KYC forms rarely accept raw 5 MB phone scans or unformatted Word documents. Instead, they enforce strict upload ceilings—commonly 50 KB, 100 KB, or 200 KB for PDFs—alongside password-free files and self-attestation stamps. Formzilo’s Document Tools bring these everyday tasks into one private browser workspace so students, job applicants, and office staff never have to upload sensitive Aadhaar cards, PAN copies, or semester marksheets to remote servers.')}
            </p>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {tr('Each utility focuses on a distinct step in the document lifecycle: converting phone images into ordered A4 PDFs, shrinking oversized scans without blurring roll numbers or QR codes, unlocking password-protected e-Aadhaar or bank statements you own, stamping purpose-limited watermarks, and cleaning messy CSV/Excel sheets or formatting college assignments in DOCX.')}
            </p>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {tr('To pick the right tool quickly, start from your current file format. If you are holding camera photos or screenshots of certificates, begin with')} <Link to="/image-to-pdf" className="font-semibold text-indigo-600 underline dark:text-indigo-400">{tr.route('/image-to-pdf', 'Image to PDF')}</Link> {tr('or')} <Link to="/document-scanner" className="font-semibold text-indigo-600 underline dark:text-indigo-400">{tr.route('/document-scanner', 'Document Scanner')}</Link>. {tr('If you already have an oversized PDF, open')} <Link to="/pdf-compressor" className="font-semibold text-indigo-600 underline dark:text-indigo-400">{tr.route('/pdf-compressor', 'PDF Compressor')}</Link> {tr('and choose a 50 KB, 100 KB, or 200 KB preset (using Light mode for digital Word/DigiLocker PDFs and Strong mode for scanned images). When multiple marksheets need to be combined in order, use')} <Link to="/pdf-merger" className="font-semibold text-indigo-600 underline dark:text-indigo-400">{tr.route('/pdf-merger', 'PDF Merger')}</Link> {tr('before compressing. For spreadsheets and reports, use')} <Link to="/csv-cleaner" className="font-semibold text-indigo-600 underline dark:text-indigo-400">{tr.route('/csv-cleaner', 'CSV Cleaner')}</Link> {tr('or')} <Link to="/remove-duplicates-excel" className="font-semibold text-indigo-600 underline dark:text-indigo-400">{tr.route('/remove-duplicates-excel', 'Excel Duplicate Remover')}</Link> {tr('to sanitize rows, or')} <Link to="/word-document-formatter" className="font-semibold text-indigo-600 underline dark:text-indigo-400">{tr.route('/word-document-formatter', 'Word Document Formatter')}</Link> {tr('to generate clean A4 DOCX assignments locally.')}
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {tr('Best Document Preparation Guides')}
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  to: '/blog/how-to-compress-pdf-to-specific-size',
                  title: 'Compress PDF to 50 KB, 100 KB, or 200 KB',
                  desc: 'Learn when to use Light vs. Strong compression without blurring roll numbers or QR codes.',
                },
                {
                  to: '/blog/convert-word-to-pdf-without-losing-formatting',
                  title: 'Convert Word to PDF Without Formatting Shifts',
                  desc: 'Lock margins, headings, and tables cleanly before submitting resumes or assignments.',
                },
                {
                  to: '/blog/clean-messy-data-before-importing-to-excel',
                  title: 'Clean Messy Data Before Importing to Excel',
                  desc: 'Split pasted text, trim whitespace, and remove duplicate rows before exporting XLSX.',
                },
              ].map((g) => (
                <Link
                  key={g.to}
                  to={g.to}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">{tr(g.title)}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{tr(g.desc)}</p>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {tr('Recommended Step-by-Step Workflows')}
            </h3>
            <div className="mt-3 grid gap-4 md:grid-cols-3">
              {[
                {
                  title: '1. Exam Application Workflow',
                  desc: 'Turn certificate photos into a single ordered PDF, shrink it under the portal’s KB cap, and add a self-attestation stamp if required.',
                  links: [
                    { to: '/image-to-pdf', label: '1. Image to PDF' },
                    { to: '/pdf-compressor', label: '2. PDF Compressor' },
                    { to: '/watermark-pdf', label: '3. Watermark PDF' },
                  ],
                },
                {
                  title: '2. College Admission & Assignment Workflow',
                  desc: 'Format college assignments or bio-data in DOCX, convert to fixed-layout A4 PDF, or merge multiple semester marksheets in sequence.',
                  links: [
                    { to: '/word-to-pdf', label: '1. Word to PDF' },
                    { to: '/pdf-merger', label: '2. PDF Merger' },
                    { to: '/pdf-compressor', label: '3. Compress Under Cap' },
                  ],
                },
                {
                  title: '3. Safe KYC Document Workflow',
                  desc: 'Remove the known password from your e-Aadhaar or e-PAN PDF, shrink it under 200 KB, and stamp “FOR KYC ONLY” without hiding the QR code.',
                  links: [
                    { to: '/unlock-pdf', label: '1. Unlock PDF' },
                    { to: '/compress-aadhaar-pdf', label: '2. Compress Aadhaar PDF' },
                    { to: '/watermark-pdf', label: '3. Stamp Purpose Watermark' },
                  ],
                },
              ].map((wf) => (
                <div key={wf.title} className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{tr(wf.title)}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{tr(wf.desc)}</p>
                  <div className="mt-3 flex flex-col gap-1.5">
                    {wf.links.map((l) => (
                      <Link key={l.to} to={l.to} className="text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
                        {l.label} &rarr;
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Word to PDF vs. PDF to Word</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Choose <Link to="/word-to-pdf" className="font-semibold text-indigo-600 underline dark:text-indigo-400">Word to PDF</Link> when finalizing a resume or assignment so margins stay locked across devices. Choose <Link to="/pdf-to-word" className="font-semibold text-indigo-600 underline dark:text-indigo-400">PDF to Word (OCR)</Link> when you need to edit text trapped inside a digital or scanned PDF.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">PDF Compressor vs. Image to PDF</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Use <Link to="/pdf-compressor" className="font-semibold text-indigo-600 underline dark:text-indigo-400">PDF Compressor</Link> when you already have an oversized PDF file. Use <Link to="/image-to-pdf" className="font-semibold text-indigo-600 underline dark:text-indigo-400">Image to PDF</Link> when combining fresh JPG, PNG, or HEIC camera photos into a compact PDF.
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Document Tools FAQ</h3>
            <div className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
              {DOC_HUB_FAQS.map((faq) => (
                <details key={faq.question} className="py-3">
                  <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
                    {tr(faq.question)}
                  </summary>
                  <p className="pt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{tr(faq.answer)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
