import { ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import { PhotoSheetMakerTool } from '../components/PhotoSheetMakerTool.jsx';
import { RelatedToolsBar } from '../components/RelatedToolsBar.jsx';
import { useLanguage } from '../hooks/useLanguage.js';

export default function PhotoSheetMakerPage() {
  const { t } = useLanguage();

  return (
    <>
      <SeoHead
        title="Printable Passport Photo Sheet Maker (A4 & 4x6 PDF) | ExamSnap"
        description="Create printable A4 or 4x6 inch passport photo sheets with cut guides, custom copies, margins, and 200–600 DPI settings locally in your browser."
        path="/passport-photo-sheet"
      />
      <div className="space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t.privacy.badge}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Printable Passport Photo Sheet Maker
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Arrange multiple copies of your passport or visa photograph on A4 or 4x6 inch sheets with corner cut guides, custom margins, and selectable DPI.
          </p>
        </header>

        <AdSlot label="Photo Sheet Maker Advertisement (Reserved)" />

        <PhotoSheetMakerTool />

        <RelatedToolsBar
          links={[
            {
              to: '/exam-kits/us-ds-160',
              label: 'International Visa Presets',
              description: 'Crop US DS-160, UK, Schengen, or Canada visa photos first',
            },
            {
              to: '/dpi-changer',
              label: 'DPI Changer',
              description: 'Update standalone JPEG DPI headers to 200 or 300 DPI',
            },
            {
              to: '/image-to-pdf',
              label: 'Image to PDF & Compressor',
              description: 'Convert supporting certificate scans into compressed A4 PDFs',
            },
          ]}
        />
      </div>
    </>
  );
}
