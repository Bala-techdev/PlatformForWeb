export const OPERATOR_PREFS_KEY = 'formzilo.browsingCentrePrefs.v1';

export const SHARED_DEVICE_LIMITATIONS_NOTE =
  'Browser download history, saved files in your Downloads folder, and operating system / printer spooler history remain outside any web application’s control. Use a Guest or InPrivate browser window and clear Downloads/print queues between customers.';

export const DEFAULT_SERVICE_RATES = [
  { id: 'exam-kit', label: 'Exam Photo & Signature Prep', unitPrice: 30, qty: 1 },
  { id: 'passport-sheet', label: 'Passport Photo Sheet Print', unitPrice: 40, qty: 0 },
  { id: 'batch-resize', label: 'Batch Image Resize / Format', unitPrice: 20, qty: 0 },
  { id: 'pdf-merge', label: 'PDF Merge / Compress', unitPrice: 25, qty: 0 },
  { id: 'print-bw', label: 'B&W Printout (per page)', unitPrice: 3, qty: 0 },
  { id: 'print-color', label: 'Color Printout (per page)', unitPrice: 10, qty: 0 },
];

export const DEFAULT_OPERATOR_PREFS = {
  centreName: 'Document & Print Centre',
  autoClearMinutes: 10,
  noCustomerHistoryByDefault: true,
  currencySymbol: '₹',
  serviceRates: DEFAULT_SERVICE_RATES.map(({ id, label, unitPrice }) => ({ id, label, unitPrice })),
};

export function loadOperatorPreferences() {
  if (typeof window === 'undefined') return { ...DEFAULT_OPERATOR_PREFS };
  try {
    const raw = window.localStorage.getItem(OPERATOR_PREFS_KEY);
    if (!raw) return { ...DEFAULT_OPERATOR_PREFS };
    const parsed = JSON.parse(raw);
    return {
      centreName: typeof parsed?.centreName === 'string' ? parsed.centreName.slice(0, 80) : DEFAULT_OPERATOR_PREFS.centreName,
      autoClearMinutes: Number.isFinite(Number(parsed?.autoClearMinutes)) ? Math.max(0, Math.min(120, Number(parsed.autoClearMinutes))) : DEFAULT_OPERATOR_PREFS.autoClearMinutes,
      noCustomerHistoryByDefault: parsed?.noCustomerHistoryByDefault !== false,
      currencySymbol: typeof parsed?.currencySymbol === 'string' ? parsed.currencySymbol.slice(0, 4) : '₹',
      serviceRates: Array.isArray(parsed?.serviceRates) ? parsed.serviceRates : DEFAULT_OPERATOR_PREFS.serviceRates,
    };
  } catch {
    return { ...DEFAULT_OPERATOR_PREFS };
  }
}

export function saveOperatorPreferences(prefs) {
  if (typeof window === 'undefined') return { ok: false, error: 'Storage unavailable outside browser.' };
  try {
    // Store operator settings ONLY — never store customer names, file paths, or history.
    const safe = {
      centreName: String(prefs?.centreName || DEFAULT_OPERATOR_PREFS.centreName).slice(0, 80),
      autoClearMinutes: Math.max(0, Math.min(120, Number(prefs?.autoClearMinutes) || 0)),
      noCustomerHistoryByDefault: prefs?.noCustomerHistoryByDefault !== false,
      currencySymbol: String(prefs?.currencySymbol || '₹').slice(0, 4),
      serviceRates: Array.isArray(prefs?.serviceRates)
        ? prefs.serviceRates.map((r) => ({
            id: String(r.id || ''),
            label: String(r.label || '').slice(0, 60),
            unitPrice: Math.max(0, Number(r.unitPrice) || 0),
          }))
        : DEFAULT_OPERATOR_PREFS.serviceRates,
    };
    window.localStorage.setItem(OPERATOR_PREFS_KEY, JSON.stringify(safe));
    return { ok: true, prefs: safe };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to save operator preferences.' };
  }
}
