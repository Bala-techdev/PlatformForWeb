import { Link } from 'react-router-dom';
import { History, ExternalLink } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { SITE_ORIGIN } from '../config/siteConfig.js';
import ruleChangesData from '../data/ruleChanges.json';

export default function RuleChangesPage() {
  const changes = Array.isArray(ruleChangesData?.changes) ? ruleChangesData.changes : [];

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Rule Changelog', item: `${SITE_ORIGIN}/rule-changes` },
      ],
    },
  ];

  return (
    <>
      <SeoHead
        title="Exam Rule Changelog & Verification Log | Formzilo"
        description="Public changelog of every exam photo, signature, and document specification verification or update on Formzilo, with dates and official source links."
        path="/rule-changes"
        noindex={changes.length === 0}
        structuredData={structuredData}
      />

      <div className="mx-auto max-w-4xl space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200">
            <History className="h-3.5 w-3.5" aria-hidden="true" />
            Transparency Log
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Public Exam Rule Changelog
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Confirmed rule changes are recorded here with their review date and official source citation. No verified rule changes are currently recorded. Formzilo is independent; the active official notification always decides.
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {ruleChangesData?.lastUpdated ? `Last updated: ${ruleChangesData.lastUpdated} · ` : 'No verified rule changes are recorded yet · '}
            <Link to="/how-we-verify" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Read verification methodology &rarr;
            </Link>
          </p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Recorded Rule Updates ({changes.length})
          </h2>

          <div className="space-y-3">
            {changes.map((entry) => (
              <article
                key={entry.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {entry.examName} &bull; <code>{entry.ruleKey}</code>
                  </span>
                  <span className="rounded-full bg-slate-200/80 px-2.5 py-0.5 font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                    {entry.date}
                  </span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200">{entry.summary}</p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    Transition: <strong>{entry.previousStatus}</strong> &rarr; <strong>{entry.newStatus}</strong>
                  </span>
                  <span>Reviewer: {entry.verifiedBy || 'Maintainer'}</span>
                  {entry.sourceUrl ? (
                    <a
                      href={entry.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Official Source
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            How Changes Enter This Log
          </h2>
          <p>
            Rule updates are recorded through our interactive CLI verification workflow (`npm run verify:rule`) after a human reviewer inspects an official notification PDF or government portal page on an allowlisted domain. Automated monitor alerts never publish rule edits directly; they only mark affected entries for re-check until a reviewer confirms the new specification.
          </p>
          <h3 className="pt-2 text-base font-semibold text-slate-900 dark:text-white">
            Understanding Status Transitions
          </h3>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>unverified &rarr; verified:</strong> A reviewer checked the live official notification PDF or official portal page, recorded the notification number, section or page reference, and SHA-256 content hash, and set a 90-day review window.
            </li>
            <li>
              <strong>verified &rarr; needs-recheck:</strong> Either 90 days have elapsed since the last review, or our semi-automatic monitor detected a change on the official announcement page. Visitors are advised to open the linked official source before submitting.
            </li>
            <li>
              <strong>needs-recheck &rarr; verified:</strong> A reviewer re-confirmed the active notification rules and refreshed the verification timestamp and evidence hash.
            </li>
          </ul>
          <p>
            If you notice a newly published corrigendum, revised photo dimension, or updated KB limit for TNPSC, UPSC, SSC, IBPS, NTA, or any other exam, please submit the official notification link via our{' '}
            <Link to="/contact" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Contact &amp; Rule Correction
            </Link>{' '}
            page or inspect our{' '}
            <Link to="/exam-kits" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Exam Kits directory
            </Link>
            . Every approved correction is appended to this public ledger with a permanent SHA-256 evidence hash, notification reference, and date so students and parents can audit when each preset was last confirmed against an official government or exam-board document.
          </p>
        </section>
      </div>
    </>
  );
}
