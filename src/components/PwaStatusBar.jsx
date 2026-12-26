import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Download, RefreshCw, WifiOff, X } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage.js';
import { getLocaleMessages } from '../utils/i18nHelpers.js';
import {
  CACHE_STALE_NOTICE,
  canReloadForControllerChange,
  detectActiveWork,
  getOfflineCapabilityBadge,
  markControllerReloadExecuted,
  recordUpdateReloadIntent,
  reloadCurrentPage,
} from '../utils/offlineManager.js';

export function PwaStatusBar() {
  const { language, t } = useLanguage();
  const { pathname } = useLocation();
  const localeMsg = getLocaleMessages(language);
  const [isOnline, setIsOnline] = useState(true);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [dismissedInstall, setDismissedInstall] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState(null);
  const [updateDismissed, setUpdateDismissed] = useState(false);
  const [confirmingActiveWork, setConfirmingActiveWork] = useState(false);
  const [activeWorkReasons, setActiveWorkReasons] = useState([]);
  const [externalActivation, setExternalActivation] = useState(false);

  const userApprovedUpdateRef = useRef(false);
  const targetScriptKeyRef = useRef('');
  const hasReloadedRef = useRef(false);
  const hadControllerRef = useRef(false);

  const routeSlug =
    pathname.replace(/^\/(?:ta|hi)(?=\/)/, '').replace(/^\/+|\/+$/g, '').split('/')[0] || '';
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

    const sw = typeof navigator !== 'undefined' ? navigator.serviceWorker : null;
    hadControllerRef.current = Boolean(sw?.controller);

    let disposed = false;
    let registration = null;
    let observedInstalling = null;
    let cancelSwLookup = () => {};

    const syncWaitingWorker = (candidate) => {
      if (disposed || !candidate) return;
      setWaitingWorker(candidate);
      setExternalActivation(false);
    };

    const onInstallingStateChange = () => {
      if (disposed || !observedInstalling) return;
      if (observedInstalling.state === 'installed' && sw?.controller) {
        syncWaitingWorker(registration?.waiting || observedInstalling);
        setUpdateDismissed(false);
      } else if (observedInstalling.state === 'redundant' || observedInstalling.state === 'activated') {
        setWaitingWorker((prev) => (prev === observedInstalling ? null : prev));
      }
    };

    const watchInstalling = (worker) => {
      if (!worker || worker === observedInstalling) return;
      observedInstalling?.removeEventListener('statechange', onInstallingStateChange);
      observedInstalling = worker;
      observedInstalling.addEventListener('statechange', onInstallingStateChange);
    };

    const onUpdateFound = () => {
      if (disposed || !registration?.installing) return;
      watchInstalling(registration.installing);
    };

    // Attach controllerchange synchronously so no activation transition is missed.
    const onControllerChange = () => {
      if (disposed) return;
      const wasUpdate = hadControllerRef.current;
      hadControllerRef.current = Boolean(sw?.controller);

      // Clear any stale waiting worker banner immediately once controller changes.
      setWaitingWorker(null);
      setConfirmingActiveWork(false);
      setUpdateDismissed(false);

      if (!wasUpdate) {
        // First installation claiming an uncontrolled initial visit should never reload.
        return;
      }

      if (userApprovedUpdateRef.current) {
        const scriptKey = targetScriptKeyRef.current || sw?.controller?.scriptURL || 'sw';
        userApprovedUpdateRef.current = false;
        if (!hasReloadedRef.current && canReloadForControllerChange(scriptKey)) {
          hasReloadedRef.current = true;
          markControllerReloadExecuted(scriptKey);
          reloadCurrentPage();
        }
        return;
      }

      // Another tab activated the waiting worker: do NOT auto-reload this tab
      // so active files, forms, or sessions are never interrupted.
      setExternalActivation(true);
    };

    sw?.addEventListener?.('controllerchange', onControllerChange);

    if (sw?.getRegistration) {
      const lookupSw = () => {
        sw.getRegistration()
          .then((reg) => {
            if (disposed || !reg) return;
            registration = reg;
            if (reg.waiting && sw.controller) {
              syncWaitingWorker(reg.waiting);
            }
            if (reg.installing) {
              watchInstalling(reg.installing);
            }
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
      disposed = true;
      cancelSwLookup();
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      sw?.removeEventListener?.('controllerchange', onControllerChange);
      registration?.removeEventListener('updatefound', onUpdateFound);
      observedInstalling?.removeEventListener('statechange', onInstallingStateChange);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  const commitWaitingWorkerUpdate = () => {
    if (!waitingWorker) return;
    const scriptKey = waitingWorker.scriptURL || 'sw';
    targetScriptKeyRef.current = scriptKey;
    userApprovedUpdateRef.current = true;
    recordUpdateReloadIntent(scriptKey);
    setConfirmingActiveWork(false);
    // Controlled update: only activates waiting SW after explicit user action.
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    setWaitingWorker(null);
  };

  const handleApplyUpdate = () => {
    if (!waitingWorker) return;
    const work = detectActiveWork();
    if (work.busy && !confirmingActiveWork) {
      setActiveWorkReasons(work.reasons);
      setConfirmingActiveWork(true);
      return;
    }
    commitWaitingWorkerUpdate();
  };

  const handleManualRefresh = () => {
    if (hasReloadedRef.current) return;
    hasReloadedRef.current = true;
    markControllerReloadExecuted(navigator.serviceWorker?.controller?.scriptURL || 'sw');
    reloadCurrentPage();
  };

  const showUpdateBanner = Boolean(waitingWorker && !updateDismissed);
  const showUpdateChip = Boolean(waitingWorker && updateDismissed);
  if (
    isOnline &&
    (!installPrompt || dismissedInstall) &&
    !showUpdateBanner &&
    !showUpdateChip &&
    !externalActivation
  ) {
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
          <div className="space-y-1">
            <span className="inline-flex items-center gap-2 font-medium">
              <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
              A new version of Formzilo is ready. Finish or save your current work, then update.
            </span>
            {confirmingActiveWork ? (
              <p className="text-[11px] font-medium text-amber-950 dark:text-amber-100">
                Active work detected
                {activeWorkReasons.length > 0
                  ? ` (${activeWorkReasons
                      .map(
                        (r) =>
                          ({
                            processing: 'active processing',
                            'selected-file': 'selected file',
                            'unsaved-input': 'unsaved form/text input',
                            'customer-session': 'active customer session',
                          })[r] || r
                      )
                      .join(', ')})`
                  : ''}. Updating will reload this tab and discard unsaved in-memory work.
              </p>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {confirmingActiveWork ? (
              <>
                <button
                  type="button"
                  onClick={commitWaitingWorkerUpdate}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-amber-800 px-3 py-1.5 font-semibold text-white hover:bg-amber-900"
                >
                  Update &amp; reload
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingActiveWork(false)}
                  className="inline-flex min-h-[38px] items-center rounded-lg border border-amber-300 px-2.5 py-1 font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:text-amber-200"
                >
                  Keep working
                </button>
              </>
            ) : (
              <>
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
              </>
            )}
          </div>
        </div>
      ) : null}

      {showUpdateChip ? (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setUpdateDismissed(false)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Update ready
          </button>
        </div>
      ) : null}

      {externalActivation ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs text-sky-900 dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-200"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
            A newer version of Formzilo was activated in another tab. Refresh when you are ready to load it here.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleManualRefresh}
              className="inline-flex min-h-[38px] items-center rounded-lg bg-sky-700 px-3 py-1.5 font-semibold text-white hover:bg-sky-800"
            >
              Refresh page
            </button>
            <button
              type="button"
              onClick={() => setExternalActivation(false)}
              className="inline-flex min-h-[38px] items-center rounded-lg border border-sky-300 px-2.5 py-1 font-semibold text-sky-900 hover:bg-sky-100 dark:border-sky-700 dark:text-sky-200"
            >
              Dismiss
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
