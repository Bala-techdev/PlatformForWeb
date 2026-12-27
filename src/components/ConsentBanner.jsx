import { useCopy } from '../locales/useCopy.js';
import { useEffect, useState } from 'react';
import { DiscoveryLink as Link } from './DiscoveryLink.jsx';
import { Cookie, Settings2, ShieldCheck, X } from 'lucide-react';
import { useConsent } from '../context/ConsentContext.jsx';
import { useLanguage } from '../hooks/useLanguage.js';

/**
 * Consent-gated privacy & cookie banner.
 * This preference panel is not a certified CMP. Keep ads unavailable until an owner-authorized certified CMP integration exists.
 */
export function ConsentBanner() {
  const tr = useCopy();
  const {
    consent,
    storageError,
    isBannerOpen,
    isManageOpen,
    openManage,
    closeManage,
    acceptAll,
    acceptEssentialOnly,
    saveCustomConsent,
  } = useConsent();
  const { t } = useLanguage();
  const labels = t.consent || {};

  const [adsChecked, setAdsChecked] = useState(consent.ads);
  const [analyticsChecked, setAnalyticsChecked] = useState(consent.analytics);
  useEffect(() => {
    setAdsChecked(consent.ads);
    setAnalyticsChecked(consent.analytics);
  }, [isManageOpen, consent.ads, consent.analytics]);

  if (!isBannerOpen && !isManageOpen) {
    return null;
  }

  return (
    <div
      data-no-print="true"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-5"
      role="region"
      aria-label={tr("Cookie and Privacy Consent")}
    >
      <div className="mx-auto max-w-6xl">
        {storageError ? (
          <p role="alert" className="mb-3 rounded-lg bg-rose-50 p-3 text-xs font-medium text-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
            {tr("Preferences could not be saved. Optional services remain off; choose again after browser storage is available.")}
          </p>
        ) : null}
        {isManageOpen ? (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <Settings2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {labels.title || tr("Privacy & Cookie Preferences")}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeManage}
                aria-label={tr("Close preferences")}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60">
                <p className="text-xs font-bold text-slate-900 dark:text-white">{tr("Essential Local Storage (Always Active)")}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{tr("Stores language, dark mode, recent preset settings, and checklist ticks locally. Zero tracking or uploads.")}</p>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 hover:border-indigo-300 dark:border-slate-800 dark:hover:border-indigo-700">
                <input
                  type="checkbox"
                  checked={analyticsChecked}
                  onChange={(e) => setAnalyticsChecked(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
                <span>
                  <span className="block text-xs font-bold text-slate-900 dark:text-white">
                    {labels.analyticsLabel || tr("Privacy-friendly tool analytics")}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-600 dark:text-slate-300">{tr("Counts selected tool actions with Plausible when configured. No files or input values are sent.")}</span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 hover:border-indigo-300 dark:border-slate-800 dark:hover:border-indigo-700">
                <input
                  type="checkbox"
                  checked={adsChecked}
                  onChange={(e) => setAdsChecked(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
                <span>
                  <span className="block text-xs font-bold text-slate-900 dark:text-white">
                    {labels.adsLabel || tr("Advertising & AdSense cookies")}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-600 dark:text-slate-300">{tr("Advertising is disabled. This preference alone cannot enable ads.")}</span>
                </span>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={acceptEssentialOnly}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {labels.essentialOnly || tr("Essential Only")}
              </button>
              <button
                type="button"
                onClick={() => saveCustomConsent({ ads: adsChecked, analytics: analyticsChecked })}
                className="min-h-[44px] rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {labels.savePreferences || tr("Save Preferences")}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="hidden rounded-xl bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300 sm:inline-flex">
                <Cookie className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {labels.title || tr("Privacy & Cookie Preferences")}
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />{tr("Files never uploaded")}</span>
                </div>
                <p className="max-w-3xl text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {labels.body ||
                    tr("Formzilo processes all files 100% locally in your browser. Optional tool analytics require consent. Advertising is disabled.")}{' '}
                  <Link
                    to="/privacy-policy"
                    className="font-semibold text-indigo-600 underline hover:text-indigo-700 dark:text-indigo-400"
                  >{tr("Privacy Policy")}</Link>
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{tr("Optional services are currently disabled. This panel is not a Google-certified advertising CMP.")}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setAdsChecked(consent.ads);
                  setAnalyticsChecked(consent.analytics);
                  openManage();
                }}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {labels.manage || tr("Manage")}
              </button>
              <button
                type="button"
                onClick={acceptEssentialOnly}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {labels.essentialOnly || tr("Essential Only")}
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="min-h-[44px] rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
              >
                {labels.acceptAll || tr("Accept All")}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
