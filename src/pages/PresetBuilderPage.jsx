import { ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import { PresetBuilderTool } from '../components/PresetBuilderTool.jsx';
import { RelatedToolsBar } from '../components/RelatedToolsBar.jsx';
import { useLanguage } from '../hooks/useLanguage.js';

export default function PresetBuilderPage() {
  const { t } = useLanguage();

  return (
    <>
      <SeoHead
        title="Custom Preset Builder — Save, Import & Export Rules | ExamSnap"
        description="Build custom photo and signature size presets with width, height, min/max KB, DPI, Name & Date stamping, and JSON import/export."
        path="/preset-builder"
      />
      <div className="space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t.privacy.badge}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Custom Preset Builder
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Create, edit, import, and export custom exam dimension and KB rules locally. Uploaded photographs and certificates are never stored in saved presets.
          </p>
        </header>

        <AdSlot label="Preset Builder Advertisement (Reserved)" />

        <PresetBuilderTool />

        <RelatedToolsBar
          links={[
            {
              to: '/custom-kb-resizer',
              label: 'Custom KB Resizer',
              description: 'Quick one-off resizing without saving a preset',
            },
            {
              to: '/batch-resizer',
              label: 'Batch Image Resizer',
              description: 'Resize multiple photos at once and download as ZIP',
            },
            {
              to: '/exam-checklist',
              label: 'Exam Document Checklist',
              description: 'Review official portal checklists and export PDF',
            },
          ]}
        />
      </div>
    </>
  );
}
