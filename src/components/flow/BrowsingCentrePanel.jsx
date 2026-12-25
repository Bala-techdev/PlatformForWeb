import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, Printer, RefreshCw, ShieldAlert, Trash2, UserPlus } from 'lucide-react';
import {
  DEFAULT_SERVICE_RATES,
  SHARED_DEVICE_LIMITATIONS_NOTE,
  calculateServiceBill,
  clearCustomerSessionData,
  createCustomerSession,
  exportOperatorReceiptPdf,
  loadOperatorPreferences,
  saveOperatorPreferences,
} from '../../utils/browsingCentre.js';
import { triggerBlobDownload } from '../../utils/download.js';

export function BrowsingCentrePanel({ queue = [], onResetCustomerWorkspace, onSwitchTab }) {
  const [prefs, setPrefs] = useState(loadOperatorPreferences);
  const [session, setSession] = useState(() => createCustomerSession(1));
  const [serviceItems, setServiceItems] = useState(() =>
    DEFAULT_SERVICE_RATES.map((r) => ({ ...r }))
  );
  const [discount, setDiscount] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [statusNotice, setStatusNotice] = useState('');

  const bill = useMemo(() => calculateServiceBill(serviceItems, discount), [serviceItems, discount]);

  const handleNewCustomerSession = (reason = 'Started clean customer session') => {
    const objectUrls = [];
    for (const item of queue) {
      if (item?.previewUrl) objectUrls.push(item.previewUrl);
      if (item?.output?.url) objectUrls.push(item.output.url);
    }
    clearCustomerSessionData({
      objectUrls,
      clearRecentTools: prefs.noCustomerHistoryByDefault,
    });
    onResetCustomerWorkspace?.();
    setServiceItems(
      DEFAULT_SERVICE_RATES.map((r) => {
        const savedRate = prefs.serviceRates?.find((sr) => sr.id === r.id);
        return { ...r, unitPrice: savedRate ? savedRate.unitPrice : r.unitPrice, qty: 0 };
      })
    );
    setDiscount(0);
    setSession((prev) => createCustomerSession(prev.sessionNumber + 1));
    setStatusNotice(`${reason} — all in-memory files, previews, and counters cleared.`);
  };

  // Auto-clear timer for unattended shared terminals
  useEffect(() => {
    const mins = Number(prefs.autoClearMinutes) || 0;
    if (mins <= 0) {
      setSecondsLeft(0);
      return undefined;
    }
    setSecondsLeft(mins * 60);
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          handleNewCustomerSession('Auto-cleared session after inactivity');
          return mins * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefs.autoClearMinutes, session.sessionId]);

  // Keyboard shortcut: Alt+Shift+N starts a new customer session
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleNewCustomerSession('Keyboard shortcut (Alt+Shift+N)');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queue, prefs.noCustomerHistoryByDefault]);

  const updatePrefs = (patch) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveOperatorPreferences(next);
  };

  return (
    <div className="space-y-5">
      {/* Top Operator Bar */}
      <section className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 dark:border-indigo-900 dark:bg-indigo-950/30 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              Operator Session #{session.sessionNumber} &middot; {queue.length} file(s) in queue
            </p>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Browsing Centre &amp; Print Counter Workspace
            </h3>
          </div>

          <button
            type="button"
            onClick={() => handleNewCustomerSession('New customer session started')}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-rose-700"
          >
            <UserPlus className="h-5 w-5" aria-hidden="true" />
            New Customer Session (Alt+Shift+N)
          </button>
        </div>

        {statusNotice ? (
          <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
            {statusNotice}
          </p>
        ) : null}

        {/* Touch-friendly Quick Actions */}
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onSwitchTab?.('image')}
            className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 text-left text-xs font-bold text-slate-800 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            Batch Image Resize ({queue.filter((q) => q.kind === 'image').length})
          </button>
          <button
            type="button"
            onClick={() => onSwitchTab?.('pdf')}
            className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 text-left text-xs font-bold text-slate-800 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            PDF Merge &amp; Compress ({queue.filter((q) => q.kind === 'pdf').length})
          </button>
          <Link
            to="/passport-photo-sheet"
            className="inline-flex min-h-[48px] items-center rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold text-slate-800 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            Passport Photo Sheet Print &rarr;
          </Link>
          <Link
            to="/tnpsc-photo-resizer"
            className="inline-flex min-h-[48px] items-center rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold text-slate-800 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            Quick Exam Prep Kits &rarr;
          </Link>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Editable Service Price Calculator + Receipt */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Calculator className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Counter Service Calculator &amp; Local Receipt
            </h4>
            <button
              type="button"
              onClick={() => setServiceItems((prev) => prev.map((x) => ({ ...x, qty: 0 })))}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-rose-600"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Clear Bill
            </button>
          </div>

          <div className="space-y-2 text-xs">
            {serviceItems.map((item) => (
              <div key={item.id} className="grid grid-cols-12 items-center gap-2">
                <span className="col-span-6 truncate font-medium text-slate-700 dark:text-slate-200">{item.label}</span>
                <input
                  type="number"
                  min="0"
                  aria-label={`${item.label} price`}
                  value={item.unitPrice}
                  onChange={(e) => {
                    const price = Math.max(0, Number(e.target.value) || 0);
                    setServiceItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, unitPrice: price } : x)));
                  }}
                  className="col-span-3 min-h-[38px] rounded-lg border border-slate-300 bg-white px-2 text-right dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="number"
                  min="0"
                  aria-label={`${item.label} quantity`}
                  value={item.qty}
                  onChange={(e) => {
                    const qty = Math.max(0, Math.floor(Number(e.target.value) || 0));
                    setServiceItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, qty } : x)));
                  }}
                  className="col-span-3 min-h-[38px] rounded-lg border border-slate-300 bg-white px-2 text-right dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-sm dark:border-slate-800">
            <span className="font-bold text-slate-900 dark:text-white">
              Total: {prefs.currencySymbol}{bill.total.toFixed(2)}
            </span>
            <button
              type="button"
              disabled={bill.lines.length === 0}
              onClick={async () => {
                const bytes = await exportOperatorReceiptPdf({
                  centreName: prefs.centreName,
                  sessionNumber: session.sessionNumber,
                  bill,
                });
                triggerBlobDownload(new Blob([bytes], { type: 'application/pdf' }), `receipt-session-${session.sessionNumber}.pdf`);
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Download Local Receipt PDF
            </button>
          </div>
        </section>

        {/* Operator Preferences & Shared-Device Privacy */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs dark:border-slate-800 dark:bg-slate-900">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <RefreshCw className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            Shared-Device Controls (Operator Preferences Only)
          </h4>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              Centre Name (Receipt Header)
              <input
                type="text"
                value={prefs.centreName}
                onChange={(e) => updatePrefs({ centreName: e.target.value })}
                className="mt-1 min-h-[38px] w-full rounded-lg border border-slate-300 bg-white px-2.5 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="block">
              Auto-Clear Inactivity Timer
              <select
                value={prefs.autoClearMinutes}
                onChange={(e) => updatePrefs({ autoClearMinutes: Number(e.target.value) })}
                className="mt-1 min-h-[38px] w-full rounded-lg border border-slate-300 bg-white px-2.5 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value={0}>Off (Manual Reset Only)</option>
                <option value={5}>5 minutes</option>
                <option value={10}>10 minutes</option>
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
              </select>
            </label>
          </div>

          {secondsLeft > 0 ? (
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Auto-reset countdown: {Math.floor(secondsLeft / 60)}m {secondsLeft % 60}s remaining
            </p>
          ) : null}

          <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={prefs.noCustomerHistoryByDefault}
              onChange={(e) => updatePrefs({ noCustomerHistoryByDefault: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            Clear recent-tool lists automatically on every New Customer Session
          </label>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[11px] text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200 flex items-start gap-2">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
            <span>{SHARED_DEVICE_LIMITATIONS_NOTE}</span>
          </div>
        </section>
      </div>
    </div>
  );
}
