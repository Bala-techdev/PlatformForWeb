import { ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import { PhotoBackgroundTool } from '../components/PhotoBackgroundTool.jsx';
import { RelatedToolsBar } from '../components/RelatedToolsBar.jsx';
import { useLanguage } from '../hooks/useLanguage.js';

export default function PhotoBackgroundPage() {
  const { t } = useLanguage();

  return (
    <>
      <SeoHead
        title="Photo Background Tools — White & Transparent Passport Backdrop | ExamSnap"
        description="Clean or replace passport photo backgrounds to pure white, light grey, or transparent PNG locally using Canvas ImageData."
        path="/photo-background"
      />
      <div className="space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t.privacy.badge}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Photo Background Tools
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Whiten or replace plain photo backdrops, clean edges, or export transparent PNGs without uploading your photo to any server.
          </p>
        </header>

        <AdSlot label="Photo Background Advertisement (Reserved)" />

        <PhotoBackgroundTool />

        <RelatedToolsBar
          links={[
            {
              to: '/exam-kits',
              label: 'Exam & Visa Kits',
              description: 'Crop and verify exact pixel & KB specs after background cleanup',
            },
            {
              to: '/signature-cleaner',
              label: 'Signature Background Cleaner',
              description: 'Dedicated ink-preserving cleaner for scanned signatures',
            },
            {
              to: '/passport-photo-sheet',
              label: 'Passport Photo Sheet Maker',
              description: 'Print multiple copies on A4 or 4x6 inch sheets',
            },
          ]}
        />
      </div>
    </>
  );
}
