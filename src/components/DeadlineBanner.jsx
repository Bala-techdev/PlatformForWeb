import { useCopy } from '../locales/useCopy.js';
import { useEffect, useState } from 'react';
import { DiscoveryLink as Link } from './DiscoveryLink.jsx';
import { BellRing, X } from 'lucide-react';
import { EXAM_NOTIFICATIONS } from '../data/notifications.js';
import { getClosingSoonSavedExams, loadSavedExams } from '../utils/examTracker.js';

export function DeadlineBanner() {
  const tr = useCopy();
  const [closingSoon, setClosingSoon] = useState([]);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const refresh = () => {
      const saved = loadSavedExams();
      setClosingSoon(getClosingSoonSavedExams(saved, EXAM_NOTIFICATIONS, new Date(), 3));
    };
    refresh();
    window.addEventListener('formzilo:myexams-updated', refresh);
    window.addEventListener('examsnap:myexams-updated', refresh);
    return () => {
      window.removeEventListener('formzilo:myexams-updated', refresh);
      window.removeEventListener('examsnap:myexams-updated', refresh);
    };
  }, []);

  if (dismissed || closingSoon.length === 0) return null;

  return (
    <div
      role="status"
      className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-100"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BellRing className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
          <span>
            <strong>
              {closingSoon.length} {tr("saved")} {closingSoon.length === 1 ? tr("exam closes") : tr("exams close")} {tr("within 3 days:")}</strong>{' '}
            {closingSoon.map((item) => item.exam).join(', ')}.{' '}
            <Link to="/my-exams" className="font-semibold underline">{tr("Open My Exams Tracker")}</Link>
          </span>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={tr("Dismiss deadline reminder")}
          className="rounded p-1 hover:bg-amber-200/60 dark:hover:bg-amber-900"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
