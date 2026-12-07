import { ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import { CustomCompressor } from '../components/CustomCompressor.jsx';
import { RelatedToolsBar } from '../components/RelatedToolsBar.jsx';
import { useLanguage } from '../hooks/useLanguage.js';

export default function CustomKbResizerPage() {
  const { t } = useLanguage();
  const page = t.pages.customKbResizer;

  return (
    <>
      <SeoHead
        title={page.seoTitle}
        description={page.seoDescription}
        path="/custom-kb-resizer"
      />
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
            Convert JPG, PNG, WebP, or HEIC/HEIF photos locally into standard .jpg files with custom pixel dimensions, Name &amp; Date stamping, and exact min/max KB verification.
          </p>
        </header>

        <AdSlot label="Custom Resizer Advertisement (Reserved)" />

        <CustomCompressor />

        <RelatedToolsBar
          links={[
            {
              to: '/batch-resizer',
              label: 'Batch Image Resizer',
              description: 'Apply shared dimensions & KB limits across multiple images',
            },
            {
              to: '/preset-builder',
              label: 'Custom Preset Builder',
              description: 'Save reusable custom configurations locally',
            },
            {
              to: '/photo-background',
              label: 'Photo Background Tools',
              description: 'Whiten or clean plain photo backgrounds before resizing',
            },
          ]}
        />
      </div>
    </>
  );
}
