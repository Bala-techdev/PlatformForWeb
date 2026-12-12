import { Link } from 'react-router-dom';
import { History } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { Breadcrumbs } from '../components/ui/index.jsx';

export default function ChangelogPage() {
  return (
    <>
      <SeoHead
        title="Formzilo Changelog | Formzilo"
        description="Public release notes for changes to Formzilo tools and website."
        path="/changelog"
        noindex
      />
      <div className="mx-auto max-w-4xl space-y-6">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Changelog' }]} />
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
            <History className="h-4 w-4" aria-hidden="true" />
            Formzilo site updates
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Changelog
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Dated release notes will appear here after a public release is verified. No dated site release notes are currently recorded.
          </p>
        </header>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Exam-rule verification records are maintained separately on the{' '}
          <Link to="/rule-changes" className="font-semibold text-indigo-600 underline dark:text-indigo-400">
            rule changes page
          </Link>
          .
        </p>
      </div>
    </>
  );
}
