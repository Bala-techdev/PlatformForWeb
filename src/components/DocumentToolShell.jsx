import { useCopy } from '../locales/useCopy.js';
import { ProgressBar, progressPercent } from './ui/index.jsx';
import { SuccessMessage } from './ui/ToolControls.jsx';
import { DiscoveryLink as Link } from './DiscoveryLink.jsx';
import { AlertCircle, AlertTriangle, Lock, RefreshCw, X } from 'lucide-react';
import { ErrorBoundary } from './ErrorBoundary.jsx';
import { formatBytesCompact } from '../utils/fileMetrics.js';

export { formatBytesCompact };
export const MOBILE_SIZE_WARN_BYTES = 50 * 1024 * 1024;

export function DocumentPrivacyBanner({ text }) {
  const tr = useCopy();
  return (
    <Link
      to="/how-it-works-privacy"
      className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-medium text-emerald-900 hover:bg-emerald-100/70 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200"
    >
      <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
      <span>{tr(text) || tr("Processed on your device — Your file never leaves your device (Verify how →)")}</span>
    </Link>
  );
}

export function LargeFileWarning({ fileSizeBytes, message }) {
  const tr = useCopy();
  if (!fileSizeBytes || fileSizeBytes <= MOBILE_SIZE_WARN_BYTES) return null;
  return (
    <div
      role="status"
      className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
      <span>
        {tr(message) ||
          tr("Large file ({size}). Files over 50 MB may run slower or hit tab memory limits on phones—consider splitting pages first if processing stalls.", { size: formatBytesCompact(fileSizeBytes) })}
      </span>
    </div>
  );
}

export function ProcessingProgressBar({ progress, statusText, onCancel, cancelLabel = 'Cancel' }) {
  const tr = useCopy();
  return (
    <div
      role="status"
      aria-live="polite"
      className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/30"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-indigo-900 dark:text-indigo-200">
          {tr(statusText) || tr("Processing locally...")} ({progressPercent(progress)}%)
        </span>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:bg-slate-900 dark:text-rose-300"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            {tr(cancelLabel)}
          </button>
        ) : null}
      </div>
      <ProgressBar value={progress} />
    </div>
  );
}

export function ToolErrorAlert({ error }) {
  const tr = useCopy();
  if (!error) return null;
  return (
    <div
      role="alert"
      className="fz-error flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-900 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-200"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
      <span>{tr(error)}</span>
    </div>
  );
}

export function BeforeAfterSizeBar({ originalBytes, resultBytes, extraLabel, onReset, labels = null }) {
  const tr = useCopy();
  const savedPct =
    originalBytes > 0 && resultBytes > 0
      ? Math.round(((originalBytes - resultBytes) / originalBytes) * 100)
      : null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 dark:border-emerald-900/60 dark:bg-emerald-950/30">
      <SuccessMessage>
        {originalBytes ? (
          <span>
            {labels?.before || tr("Before")}: <strong>{formatBytesCompact(originalBytes)}</strong>
          </span>
        ) : null}
        {resultBytes ? (
          <span>
            &rarr; {labels?.after || tr("After")}: <strong>{formatBytesCompact(resultBytes)}</strong>
          </span>
        ) : null}
        {savedPct !== null && savedPct > 0 ? (
          <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-[11px] font-bold text-white">
            -{savedPct}%
          </span>
        ) : null}
        {extraLabel ? <span className="text-emerald-800 dark:text-emerald-300">• {extraLabel}</span> : null}
      </SuccessMessage>

      {onReset ? (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          {labels?.reset || tr("Process another file")}
        </button>
      ) : null}
    </div>
  );
}

export function DocumentToolErrorBoundary({ children }) {
  return <ErrorBoundary>{children}</ErrorBoundary>;
}
