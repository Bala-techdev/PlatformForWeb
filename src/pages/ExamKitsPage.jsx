import { ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { PortalDirectory } from '../components/PortalDirectory.jsx';
import { useLanguage } from '../hooks/useLanguage.js';

export default function ExamKitsPage() {
  const { t } = useLanguage();
  const page = t.pages.examKits;

  return (
    <>
      <SeoHead title={page.seoTitle} description={page.seoDescription} path="/exam-kits" />
      <div className="space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t.privacy.badge}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {page.heading}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            One-click Indian exam and government ID presets. Formzilo is independent—the official notification always decides. Check each kit&apos;s verification badge and official source link before submitting.
          </p>
        </header>

        <PortalDirectory />
      </div>
    </>
  );
}
