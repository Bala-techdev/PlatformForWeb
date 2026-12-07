import { ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import { PdfMergerTool } from '../components/PdfMergerTool.jsx';
import { RelatedToolsBar } from '../components/RelatedToolsBar.jsx';
import { useLanguage } from '../hooks/useLanguage.js';

export default function PdfMergerPage() {
  const { t } = useLanguage();

  return (
    <>
      <SeoHead
        title="PDF Merger — Combine Exam Certificates Locally | ExamSnap"
        description="Merge multiple PDF files into one verified PDF document directly in your browser using PDF-Lib. Zero server uploads."
        path="/pdf-merger"
      />
      <div className="space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t.privacy.badge}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            PDF Merger
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Upload multiple PDFs, reorder them, verify total page count, and merge into one local PDF file.
          </p>
        </header>

        <AdSlot label="PDF Merger Advertisement (Reserved)" />

        <PdfMergerTool />

        <RelatedToolsBar
          links={[
            {
              to: '/image-to-pdf',
              label: 'Image to PDF & Compressor',
              description: 'Convert JPG/PNG certificates into A4 PDFs under 100–500 KB',
            },
            {
              to: '/pdf-tools',
              label: 'All PDF Tools',
              description: 'Switch between Image-to-PDF compression and PDF merging',
            },
            {
              to: '/passport-photo-sheet',
              label: 'Passport Photo Sheet Maker',
              description: 'Generate printable A4 or 4x6 inch photo sheet PDFs',
            },
          ]}
        />
      </div>
    </>
  );
}
