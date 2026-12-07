import { ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import { PhotoSignatureJoinerTool } from '../components/PhotoSignatureJoinerTool.jsx';
import { RelatedToolsBar } from '../components/RelatedToolsBar.jsx';
import { useLanguage } from '../hooks/useLanguage.js';

export default function PhotoSignatureJoinerPage() {
  const { t } = useLanguage();

  return (
    <>
      <SeoHead
        title="Photo + Signature Joiner — Vertical & Horizontal Merger | ExamSnap"
        description="Combine a passport photograph and signature into a single JPG vertically or horizontally with custom spacing, margins, and dimensions."
        path="/photo-signature-joiner"
      />
      <div className="space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t.privacy.badge}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Photo + Signature Joiner
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Combine your photograph and signature vertically or horizontally with customizable spacing, margins, background color, and exact dimensions.
          </p>
        </header>

        <AdSlot label="Photo Signature Joiner Advertisement (Reserved)" />

        <PhotoSignatureJoinerTool />

        <RelatedToolsBar
          links={[
            {
              to: '/signature-cleaner',
              label: 'Signature Background Cleaner',
              description: 'Whiten signature paper background before joining',
            },
            {
              to: '/custom-kb-resizer',
              label: 'Custom KB Resizer',
              description: 'Compress your combined JPEG to a target KB limit',
            },
            {
              to: '/exam-kits',
              label: 'Exam & Visa Kits',
              description: 'Prepare individual photo and signature files per portal',
            },
          ]}
        />
      </div>
    </>
  );
}
