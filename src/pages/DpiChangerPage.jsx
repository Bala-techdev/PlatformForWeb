import { ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import { DpiChangerTool } from '../components/DpiChangerTool.jsx';
import { RelatedToolsBar } from '../components/RelatedToolsBar.jsx';
import { useLanguage } from '../hooks/useLanguage.js';

export default function DpiChangerPage() {
  const { t } = useLanguage();

  return (
    <>
      <SeoHead
        title="JPEG DPI Changer (200 & 300 DPI) — JFIF APP0 Metadata Tool | ExamSnap"
        description="Update JPEG JFIF APP0 density units to 200 or 300 DPI locally in your browser while preserving pixel dimensions and image data."
        path="/dpi-changer"
      />
      <div className="space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t.privacy.badge}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            JPEG DPI Changer (200 / 300 DPI)
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Patch JPEG JFIF APP0 density units and X/Y DPI metadata locally without re-encoding JPEG pixels.
          </p>
        </header>

        <AdSlot label="DPI Changer Advertisement (Reserved)" />

        <DpiChangerTool />

        <RelatedToolsBar
          links={[
            {
              to: '/exam-kits',
              label: 'Exam & Visa Kits',
              description: 'Apply portal pixel and KB presets (IBPS, PAN, US, UK)',
            },
            {
              to: '/passport-photo-sheet',
              label: 'Passport Photo Sheet Maker',
              description: 'Export print-ready A4 or 4x6 sheets at 200–600 DPI',
            },
            {
              to: '/custom-kb-resizer',
              label: 'Custom KB Resizer',
              description: 'Adjust pixel width/height and exact KB size',
            },
          ]}
        />
      </div>
    </>
  );
}
