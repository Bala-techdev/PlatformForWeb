import { ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import { PdfTool } from '../components/PdfTool.jsx';
import { useLanguage } from '../hooks/useLanguage.js';

export default function ImageToPdfPage() {
  const { t } = useLanguage();
  const page = t.pages.imageToPdf;

  return (
    <>
      <SeoHead title={page.seoTitle} description={page.seoDescription} path="/image-to-pdf" />
      <div className="space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t.privacy.badge}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {page.heading}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Combine multiple JPG and PNG certificate scans into a single A4 PDF and compress adaptively to 100 KB, 200 KB, 500 KB, or a custom target size directly in your browser.
          </p>
        </header>

        <AdSlot label="Image to PDF Advertisement (Reserved)" />

        <PdfTool />
      </div>
    </>
  );
}
