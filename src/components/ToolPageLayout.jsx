import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { AdSlot } from './AdSlot.jsx';
import { RelatedToolsBar } from './RelatedToolsBar.jsx';
import { ToolEditorialSection } from './ToolEditorialSection.jsx';
import { ToolFeedbackAndShare } from './ToolFeedbackAndShare.jsx';
import { useLanguage } from '../hooks/useLanguage.js';

/**
 * Unified SEO & AdSense-compliant wrapper for every exam kit and standalone tool page.
 * Renders header, trust badges, optional top/mid/sidebar AdSlot (gated by VITE_ADSENSE_CLIENT),
 * rich editorial guidance (400-700 words on exams, 300+ on tools), FAQs accordion,
 * internal cross-links, and Share / Rating controls.
 */
export function ToolPageLayout({
  toolId,
  canonicalPath,
  backTo = '/',
  backLabel = 'Home',
  badgeCategory = 'Browser Utility',
  title,
  subtitle,
  verificationStatus = null,
  notificationYear = null,
  lastVerified = null,
  officialSourceUrl = null,
  children,
  exam = null,
  relatedExams = [],
  toolEditorial = null,
  relatedToolLinks = [],
}) {
  const { t } = useLanguage();
  const ui = t.examUi || {};
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="space-y-6">
      {/* Top breadcrumb + zero-upload trust pill */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to={backTo}
          className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>100% Client-Side • Zero Upload</span>
        </span>
      </div>

      {/* Intro Header */}
      <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {badgeCategory}
          </span>
          {verificationStatus === 'verified' ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Verified ({notificationYear})
            </span>
          ) : verificationStatus === 'unverified' ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
              <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Unverified — Confirm with Official Notice
            </span>
          ) : null}

          {lastVerified ? (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {ui.lastVerifiedLabel || 'Last verified on'} {lastVerified}
            </span>
          ) : null}
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {subtitle}
          </p>
        ) : null}

        {officialSourceUrl ? (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <a
              href={officialSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <span>
                {ui.officialSource || 'Official Source'}: {officialSourceUrl}
              </span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {ui.confirmOfficialNote ||
                'Always confirm exact pixels, KB range, and rules on the official notification.'}
            </span>
          </div>
        ) : null}
      </header>

      {/* Below-intro ad placement (renders nothing unless VITE_ADSENSE_CLIENT is set) */}
      <AdSlot label="Advertisement" />

      {/* Main Interactive Tool Area */}
      <div>{children}</div>

      {/* Exam-Specific Rich Content Sections (400-700 words) */}
      {exam ? (
        <>
          {/* Requirements at a glance table */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {exam.name} {ui.requirementsTitle || 'Requirements at a Glance'}
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {ui.lastVerifiedLabel || 'Last verified on'} {exam.lastVerified}
              </span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-200">
                    <th className="px-3 py-2.5 font-semibold">Document Type</th>
                    <th className="px-3 py-2.5 font-semibold">Pixels (W &times; H)</th>
                    <th className="px-3 py-2.5 font-semibold">Target KB</th>
                    <th className="px-3 py-2.5 font-semibold">DPI</th>
                    <th className="px-3 py-2.5 font-semibold">Name &amp; Date</th>
                    <th className="px-3 py-2.5 font-semibold">Format</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
                  {exam.slots.map((slot) => (
                    <tr key={slot.id}>
                      <td className="px-3 py-3 font-medium text-slate-900 dark:text-white">
                        {slot.label}
                        {slot.notes ? (
                          <p className="mt-0.5 text-[11px] font-normal text-slate-500 dark:text-slate-400">
                            {slot.notes}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-3 py-3 font-mono">
                        {slot.widthPx} &times; {slot.heightPx}
                      </td>
                      <td className="px-3 py-3">
                        {slot.minKB} &ndash; {slot.maxKB} KB
                      </td>
                      <td className="px-3 py-3">{slot.dpi} DPI</td>
                      <td className="px-3 py-3">
                        {slot.requiresNameDate ? 'Recommended / Check Notice' : 'Optional'}
                      </td>
                      <td className="px-3 py-3">{slot.outputFormat}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <AdSlot label="Advertisement" />

          {/* Overview + Desktop Sidebar with Guide Summary / Sidebar AdSlot */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {ui.aboutExamTitle || `About ${exam.name} Photo & Signature Rules`}
                </h2>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {exam.overview.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                <h3 className="mt-6 text-base font-bold text-slate-900 dark:text-white">
                  {ui.howToTitle || `How to Prepare ${exam.name} Files`}
                </h3>
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {exam.guideSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {ui.rejectionsTitle || 'Common Rejection Reasons & Fixes'}
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {exam.rejectionReasons.map((item) => (
                    <div
                      key={item.reason}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
                    >
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {item.reason}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {item.fix}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* FAQs Accordion */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {exam.name} {ui.faqsTitle || 'Frequently Asked Questions'}
                </h2>
                <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
                  {exam.FAQs.map((faq, index) => {
                    const isOpen = openFaq === index;
                    return (
                      <div key={faq.question} className="py-3 first:pt-0 last:pb-0">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaq(isOpen ? -1 : index)}
                          className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left text-sm font-semibold text-slate-900 hover:text-indigo-700 dark:text-white dark:hover:text-indigo-400"
                        >
                          <span>{faq.question}</span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        {isOpen ? (
                          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                            {faq.answer}
                          </p>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Sidebar Column (Related Exams + Optional Desktop AdSlot) */}
            <div className="space-y-6 lg:col-span-4">
              {relatedExams.length > 0 ? (
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {ui.relatedExams || 'Related Exam Kits'}
                  </h2>
                  <ul className="mt-3 space-y-2">
                    {relatedExams.map((rel) => (
                      <li key={rel.slug}>
                        <Link
                          to={rel.canonicalPath}
                          className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-800 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:border-indigo-700"
                        >
                          <span>{rel.name} Kit</span>
                          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <AdSlot variant="sidebar" label="Advertisement" className="my-0" />
            </div>
          </div>
        </>
      ) : null}

      {/* Standalone Tool Editorial Content (300+ words) */}
      {toolEditorial ? (
        <>
          <AdSlot label="Advertisement" />
          <ToolEditorialSection content={toolEditorial} />
        </>
      ) : null}

      {/* Feedback & Social Share */}
      <ToolFeedbackAndShare
        toolId={toolId}
        shareTitle={title}
        sharePath={canonicalPath}
      />

      {/* Related Internal Links */}
      {relatedToolLinks.length > 0 ? <RelatedToolsBar links={relatedToolLinks} /> : null}
    </div>
  );
}
