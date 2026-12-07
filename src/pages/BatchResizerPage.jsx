import { ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import { BatchResizerTool } from '../components/BatchResizerTool.jsx';
import { RelatedToolsBar } from '../components/RelatedToolsBar.jsx';
import { useLanguage } from '../hooks/useLanguage.js';

export default function BatchResizerPage() {
  const { t } = useLanguage();

  return (
    <>
      <SeoHead
        title="Batch Image Resizer & ZIP Export — Local Exam Tool | ExamSnap"
        description="Resize and compress multiple exam photos or certificates to common pixel dimensions and KB limits locally, then download individually or as a ZIP."
        path="/batch-resizer"
      />
      <div className="space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t.privacy.badge}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Batch Image Resizer
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Process multiple images with shared dimensions and KB constraints locally in your browser and export everything together as a ZIP archive.
          </p>
        </header>

        <AdSlot label="Batch Resizer Advertisement (Reserved)" />

        <BatchResizerTool />

        <RelatedToolsBar
          links={[
            {
              to: '/custom-kb-resizer',
              label: 'Custom KB Resizer',
              description: 'Crop, rotate, or add Name & Date strip on a single image',
            },
            {
              to: '/image-to-pdf',
              label: 'Image to PDF & Compressor',
              description: 'Combine multiple certificate images into a compressed A4 PDF',
            },
            {
              to: '/preset-builder',
              label: 'Custom Preset Builder',
              description: 'Save reusable custom dimensions and KB rules locally',
            },
          ]}
        />
      </div>
    </>
  );
}
