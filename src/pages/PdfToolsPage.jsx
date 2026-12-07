import { Link } from 'react-router-dom';
import { FilePlus2, Printer, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import { PdfTool } from '../components/PdfTool.jsx';
import { RelatedToolsBar } from '../components/RelatedToolsBar.jsx';
import { useLanguage } from '../hooks/useLanguage.js';

export default function PdfToolsPage() {
  const { t } = useLanguage();
  const page = t.pages.pdfTools;

  return (
    <>
      <SeoHead title={page.seoTitle} description={page.seoDescription} path="/pdf-tools" />
      <div className="space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {t.privacy.badge}
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {page.heading}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Generate compressed A4 certificate PDFs, merge multiple PDF files, or build printable passport photo sheets locally in your browser.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              to="/pdf-merger"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              Open PDF Merger
            </Link>
            <Link
              to="/passport-photo-sheet"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Printer className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Open Passport Photo Sheet Maker
            </Link>
          </div>
        </header>

        <AdSlot label="PDF Tools Advertisement (Reserved)" />

        <PdfTool />

        <RelatedToolsBar
          links={[
            {
              to: '/pdf-merger',
              label: 'PDF Merger',
              description: 'Reorder and merge multiple existing PDF files locally',
            },
            {
              to: '/passport-photo-sheet',
              label: 'Passport Photo Sheet Maker',
              description: 'Create printable A4 or 4x6 inch photo sheets with cut guides',
            },
            {
              to: '/image-to-pdf',
              label: 'Image to PDF',
              description: 'Dedicated certificate scan to compressed A4 PDF workspace',
            },
          ]}
        />
      </div>
    </>
  );
}
