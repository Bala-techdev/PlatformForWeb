import { useEffect, useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage.js';

export function PwaStatusBar() {
  const { t } = useLanguage();
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true
  );
  const [installPrompt, setInstallPrompt] = useState(null);
  const [dismissedInstall, setDismissedInstall] = useState(false);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  if (isOnline && (!installPrompt || dismissedInstall)) {
    return null;
  }

  return (
    <div data-no-print="true" className="space-y-2 mb-4">
      {!isOnline ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200"
        >
          <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {t.common?.offlineNotice ||
              'You are offline — all browser tools continue working locally.'}
          </span>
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
