import { Link } from 'react-router-dom';
import { History } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { Breadcrumbs } from '../components/ui/index.jsx';

const RELEASE_ENTRIES = [
  {
    date: '2026-12-28',
    title: 'Homepage resilience, dependency security, and expanded Tamil & Hindi tools',
    items: [
      'Isolated failures in the built-in helper panel so the homepage stays usable and accessible even if optional features fail.',
      'Updated routing and spreadsheet dependencies used by browser-local document tools.',
      'Expanded Tamil and Hindi interfaces and guides across shared navigation, hubs, exam application kits, image utilities, and PDF workflows.',
      'Improved privacy disclosures, cookie preference controls, and browser-local file handling explanations.',
    ],
  },
  {
    date: '2026-12-27',
    title: 'Editorial accuracy and checklist safety improvements',
    items: [
      'Aligned exam checklists, portal directories, and preparation guides with manual safe mode so visitors confirm current requirements from official notifications.',
      'Cleaned up inline formatting and clarified illustrative examples across photo, PDF, and calculator guides.',
      'Removed unsupported wording and strengthened troubleshooting guidance across exam kit pages.',
    ],
  },
  {
    date: '2026-12-26',
    title: 'Tamil 100 KB PDF guide, OCR search clarity, and Formzilo 2.0 interface',
    items: [
      'Introduced the refreshed Formzilo interface with dedicated workspaces for image, PDF, student, and developer utilities.',
      'Improved Tamil PDF compression guidance, OCR tool descriptions, and redirect handling for older tool links.',
      'Simplified redirect rules to keep navigation and static hosting reliable.',
    ],
  },
  {
    date: '2026-12-23',
    title: 'Formzilo 2.0 tool workspaces launch',
    items: [
      'Launched unified browser-local workspaces for document conversion, photo preparation, student calculators, and everyday utilities.',
    ],
  },
];

export default function ChangelogPage() {
  return (
    <>
      <SeoHead
        title="Formzilo Changelog | Formzilo"
        description="Dated public release notes summarizing visitor-facing improvements to Formzilo tools, guides, and privacy controls."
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
            Summary of visitor-facing improvements shipped to Formzilo. Dates reflect published updates in the site history.
          </p>
        </header>

        <section aria-label="Release history" className="space-y-4">
          {RELEASE_ENTRIES.map((entry) => (
            <article
              key={entry.date}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <time
                dateTime={entry.date}
                className="text-xs font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300"
              >
                {entry.date}
              </time>
              <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                {entry.title}
              </h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {entry.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <p className="text-sm text-slate-600 dark:text-slate-300">
          Exam-rule review records are maintained separately on the{' '}
          <Link to="/rule-changes" className="font-semibold text-indigo-600 underline dark:text-indigo-400">
            rule changes page
          </Link>
          . For corrections or questions, visit{' '}
          <Link to="/contact" className="font-semibold text-indigo-600 underline dark:text-indigo-400">
            Contact Us
          </Link>
          .
        </p>
      </div>
    </>
  );
}
