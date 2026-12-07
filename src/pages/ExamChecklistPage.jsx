import { ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import { ExamChecklistTool } from '../components/ExamChecklistTool.jsx';
import { RelatedToolsBar } from '../components/RelatedToolsBar.jsx';
import { useLanguage } from '../hooks/useLanguage.js';

export default function ExamChecklistPage() {
  const { t } = useLanguage();

  return (
    <>
      <SeoHead
        title="Exam Document Checklist Generator & PDF Export | ExamSnap"
        description="Track required exam photos, signatures, formats, KB limits, official source links, and verification dates, and download your checklist as a PDF."
        path="/exam-checklist"
      />
      <div className="space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t.privacy.badge}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Exam Document Checklist Generator
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Select an exam or visa portal to review file specifications, verification status, and official source links, track your readiness, and export a PDF checklist.
          </p>
        </header>

        <AdSlot label="Exam Checklist Advertisement (Reserved)" />

        <ExamChecklistTool />

        <RelatedToolsBar
          links={[
            {
              to: '/exam-kits',
              label: 'Exam & Visa Kits',
              description: 'Prepare each required photo, signature, and thumb impression',
            },
            {
              to: '/image-to-pdf',
              label: 'Image to PDF & Compressor',
              description: 'Convert certificates into compressed A4 PDFs',
            },
            {
              to: '/pdf-merger',
              label: 'PDF Merger',
              description: 'Combine multiple supporting PDFs into one file',
            },
          ]}
        />
      </div>
    </>
  );
}
