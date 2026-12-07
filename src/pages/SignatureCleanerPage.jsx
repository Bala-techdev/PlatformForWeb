import { ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import { SignatureCleanerTool } from '../components/SignatureCleanerTool.jsx';
import { RelatedToolsBar } from '../components/RelatedToolsBar.jsx';
import { useLanguage } from '../hooks/useLanguage.js';

export default function SignatureCleanerPage() {
  const { t } = useLanguage();

  return (
    <>
      <SeoHead
        title="Signature Background Cleaner — White Paper & Ink Preserver | ExamSnap"
        description="Clean scanned signature backgrounds to pure white while preserving thin dark ink strokes. 100% browser-side Canvas ImageData processing."
        path="/signature-cleaner"
      />
      <div className="space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t.privacy.badge}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Signature Background Cleaner
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Remove grey shadows and uneven paper tones from scanned signatures using local Canvas ImageData filtering while preserving crisp dark ink strokes.
          </p>
        </header>

        <AdSlot label="Signature Cleaner Advertisement (Reserved)" />

        <SignatureCleanerTool />

        <RelatedToolsBar
          links={[
            {
              to: '/custom-kb-resizer',
              label: 'Custom KB Resizer',
              description: 'Compress cleaned signature to 10–20 KB or 30–49 KB JPG',
            },
            {
              to: '/photo-signature-joiner',
              label: 'Photo + Signature Joiner',
              description: 'Combine photo and cleaned signature into one JPEG',
            },
            {
              to: '/dpi-changer',
              label: 'DPI Changer (200 / 300 DPI)',
              description: 'Set JFIF APP0 DPI metadata for exam portals',
            },
          ]}
        />
      </div>
    </>
  );
}
