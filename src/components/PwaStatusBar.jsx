import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Download, RefreshCw, WifiOff, X } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage.js';
import { getLocaleMessages } from '../utils/i18nHelpers.js';
import { CACHE_STALE_NOTICE, getOfflineCapabilityBadge } from '../utils/offlineManager.js';

export function PwaStatusBar() {
  const { language, t } = useLanguage();
  const { pathname } = useLocation();
  const localeMsg = getLocaleMessages(language);
  const [isOnline, setIsOnline] = useState(true);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [dismissedInstall, setDismissedInstall] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState(null);
  const [updateDismissed, setUpdateDismissed] = useState(false);

  const routeSlug = pathname.replace(/^\/(?:ta|hi)(?=\/)/, '').replace(/^\/+|\/+$/g, '').split('/')[0] || '';
  const offlineBadge = getOfflineCapabilityBadge(routeSlug, isOnline);

  useEffect(() => {
    setIsOnline(navigator.onLine !== false);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    let registration = null;
    let cancelSwLookup = () => {};
    const onUpdateFound = () => {
      const installing = registration?.installing;
      if (!installing) return;
      installing.addEventListener('statechange', () => {
        if (installing.state === 'installed' && navigator.serviceWorker?.controller) {
          setWaitingWorker(installing);
          setUpdateDismissed(false);
        }
      });
    };

    if (typeof navigator !== 'undefined' && navigator.serviceWorker?.getRegistration) {
      const lookupSw = () => {
        navigator.serviceWorker
          .getRegistration()
          .then((reg) => {
            if (!reg) return;
            registration = reg;
            if (reg.waiting) setWaitingWorker(reg.waiting);
            reg.addEventListener('updatefound', onUpdateFound);
          })
          .catch(() => {
            // Ignore SW registration lookup failures in restricted contexts.
          });
      };
      if (typeof window.requestIdleCallback === 'function') {
        const id = window.requestIdleCallback(lookupSw, { timeout: 2000 });
        cancelSwLookup = () => window.cancelIdleCallback(id);
      } else {
        const id = window.setTimeout(lookupSw, 0);
        cancelSwLookup = () => window.clearTimeout(id);
      }
    }

    return () => {
      cancelSwLookup();
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      registration?.removeEventListener('updatefound', onUpdateFound);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  // Controlled update: only activates waiting SW when the user clicks Update now.
  // Never auto-reloads so active tool work is not destroyed.
  const handleApplyUpdate = () => {
    if (!waitingWorker) return;
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    setWaitingWorker(null);
  };

  const showUpdateBanner = Boolean(waitingWorker && !updateDismissed);
  if (isOnline && (!installPrompt || dismissedInstall) && !showUpdateBanner) {
    return null;
  }

  return (
    <div data-no-print="true" className="space-y-2 mb-4">
      {!isOnline ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200"
        >
          <WifiOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="space-y-0.5">
            <p>
              {t.common?.offlineNotice || localeMsg.processing}{' '}
              <span className="font-semibold">({offlineBadge.label})</span>
            </p>
            {offlineBadge.status === 'cached-stale-warning' ? (
              <p className="text-[11px] font-normal text-amber-900 dark:text-amber-200">
                {CACHE_STALE_NOTICE}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      {showUpdateBanner ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
            A new version of Formzilo is ready. Finish or save your current work, then update.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleApplyUpdate}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-amber-700 px-3 py-1.5 font-semibold text-white hover:bg-amber-800"
            >
              Update now
            </button>
            <button
              type="button"
              onClick={() => setUpdateDismissed(true)}
              aria-label="Later"
              className="inline-flex min-h-[38px] items-center rounded-lg border border-amber-300 px-2.5 py-1 font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:text-amber-200"
            >
              Later
            </button>
          </div>
        </div>
      ) : null}

      {installPrompt && !dismissedInstall ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200">
          <span className="font-medium">
            Install Formzilo on your device for instant offline exam photo &amp; PDF prep.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleInstall}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-700"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Install App
            </button>
            <button
              type="button"
              onClick={() => setDismissedInstall(true)}
              aria-label="Dismiss install prompt"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-indigo-700 hover:bg-indigo-100 dark:text-indigo-300 dark:hover:bg-indigo-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
