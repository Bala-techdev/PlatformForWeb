import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, ExternalLink, Info } from 'lucide-react';
import { formatMonthYear } from '../utils/ruleVerification.js';

/**
 * Displays one of three clear, non-alarming verification states for an exam rule set:
 * - verified: Green "Verified from official notice · <Month Year>" with info popover
 * - needs-recheck: Amber "Needs re-check - confirm on official site"
 * - unverified: Neutral grey "Not yet confirmed - always check the latest official notification"
 */
export function RuleVerificationBadge({
  status = 'unverified',
  sourceUrl = '',
  sourceDocTitle = '',
  notificationNo = '',
  notificationYear = '',
  verifiedOn = '',
  rulesLastVerified = '',
  monitorLastChecked = '',
  compact = false,
}) {
  const [popoverOpen, setPopoverOpen] = useState(false);

  const monthYear = formatMonthYear(verifiedOn || rulesLastVerified);

  const badgeConfig =
    status === 'verified'
      ? {
          wrapperClass:
            'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200',
          Icon: CheckCircle2,
          label: monthYear ? `Verified from official notice · ${monthYear}` : 'Verified from official notice',
        }
      : status === 'needs-recheck'
      ? {
          wrapperClass:
            'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200',
          Icon: Clock,
          label: 'Needs re-check - confirm on official site',
        }
      : {
          wrapperClass:
            'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200',
          Icon: Info,
          label: 'Unverified preparation preset — confirm in latest official notice',
        };

  const { Icon } = badgeConfig;

  return (
    <div className="relative inline-flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${badgeConfig.wrapperClass}`}
        >
          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{badgeConfig.label}</span>
          <button
            type="button"
            onClick={() => setPopoverOpen((v) => !v)}
            className="ml-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full hover:bg-black/10 dark:hover:bg-white/10"
            aria-label="Show verification details"
            aria-expanded={popoverOpen}
          >
            <Info className="h-3 w-3" aria-hidden="true" />
          </button>
        </span>

        {sourceUrl ? (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-indigo-300"
          >
            <span>Open official source</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        ) : null}
      </div>

      {!compact && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Format basis:{' '}
            <strong className="font-medium text-slate-700 dark:text-slate-200">
              {rulesLastVerified ? `Verified ${rulesLastVerified}` : 'Preparation suggestion (unverified) — confirm on official site'}
            </strong>
          </span>
          {monitorLastChecked ? (
            <span>
              Source last checked:{' '}
              <strong className="font-medium text-slate-700 dark:text-slate-200">
                {monitorLastChecked}
              </strong>
            </span>
          ) : null}
        </div>
      )}

      {popoverOpen && (
        <div
          role="dialog"
          aria-label="Rule verification details"
          className="z-20 mt-1 max-w-md rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-700 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 space-y-1.5"
        >
          <p className="font-semibold text-slate-900 dark:text-white">
            Verification Evidence &amp; Status
          </p>
          {sourceDocTitle ? (
            <p>
              <strong>Document:</strong> {sourceDocTitle}
            </p>
          ) : null}
          {notificationNo || notificationYear ? (
            <p>
              <strong>Notification:</strong> {[notificationNo, notificationYear].filter(Boolean).join(' · ')}
            </p>
          ) : null}
          <p>
            <strong>Verified date:</strong> {verifiedOn || rulesLastVerified || 'Pending manual review'}
          </p>
          {sourceUrl ? (
            <p className="truncate">
              <strong>Official source:</strong>{' '}
              <a
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 hover:underline dark:text-indigo-400"
              >
                {sourceUrl}
              </a>
            </p>
          ) : null}
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Note: Automated source monitoring detects page changes, not rule correctness. Only human review against an official notification sets a rule to verified.
          </p>
          <div className="flex items-center justify-between pt-1">
            <Link
              to="/how-we-verify"
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              How we verify &rarr;
            </Link>
            <button
              type="button"
              onClick={() => setPopoverOpen(false)}
              className="rounded-md px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
