import { Calendar, Type } from 'lucide-react';
import { formatDateToDdMmYyyy, isValidDdMmYyyy } from '../utils/validation.js';
import { useCopy } from '../locales/useCopy.js';

/**
 * Reusable Name & Date Stamper controls.
 * Produces uppercase candidate name and DD-MM-YYYY date metadata.
 */
export function NameDateStampControls({
  stamp,
  onChange,
  recommended = false,
  outputHeightPx = 354,
}) {
  const tr = useCopy();
  const defaultFontSize = Math.max(10, Math.round(outputHeightPx * 0.055));
  const currentFontSize = stamp.fontSizePx || defaultFontSize;
  const dateValid = !stamp.dateText || isValidDdMmYyyy(stamp.dateText);

  const handleToggle = (enabled) => {
    onChange({
      ...stamp,
      enabled,
      fontSizePx: stamp.fontSizePx || defaultFontSize,
    });
  };

  const setTodayDate = () => {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    onChange({ ...stamp, dateText: `${dd}-${mm}-${yyyy}` });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-slate-800">
          <input
            type="checkbox"
            checked={Boolean(stamp.enabled)}
            onChange={(e) => handleToggle(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <Type className="h-4 w-4 text-indigo-600" aria-hidden="true" />
          <span>{tr('Name & Date Strip')}</span>
        </label>

        {recommended ? (
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 border border-indigo-200">
            {tr('Recommended for this portal')}
          </span>
        ) : (
          <span className="text-xs text-slate-500">{tr('Optional white bottom strip')}</span>
        )}
      </div>

      {stamp.enabled ? (
        <div className="grid gap-3 pt-1 sm:grid-cols-2">
          <div>
            <label
              htmlFor="stamp-candidate-name"
              className="block text-xs font-medium text-slate-700"
            >
              {tr('Candidate Name (Auto-Uppercase)')}
              <span id="stamp-fit-hint" className="block text-xs">{tr('The full line scales to fit. Increase dimensions if the lettering becomes too small.')}</span>
            </label>
            <input
              id="stamp-candidate-name"
              type="text"
              value={stamp.candidateName || ''}
              onChange={(e) =>
                onChange({ ...stamp, candidateName: e.target.value.toUpperCase() })
              }
              placeholder={tr('E.G. ARJUN KUMAR S')}
              aria-describedby="stamp-fit-hint"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm uppercase text-slate-900 placeholder:normal-case placeholder:text-slate-400 focus:border-indigo-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="stamp-date-text"
                className="block text-xs font-medium text-slate-700"
              >
                {tr('Photo Date (DD-MM-YYYY)')}
              </label>
              <button
                type="button"
                onClick={setTodayDate}
                className="text-[11px] font-medium text-indigo-600 hover:text-indigo-700"
              >
                {tr('Use Today')}
              </button>
            </div>
            <div className="mt-1 flex gap-2">
              <input
                id="stamp-date-text"
                type="text"
                value={stamp.dateText || ''}
                onChange={(e) => onChange({ ...stamp, dateText: e.target.value })}
                placeholder={tr('DD-MM-YYYY')}
                maxLength={10}
                className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 ${
                  dateValid ? 'border-slate-300' : 'border-amber-400'
                }`}
              />
              <label className="relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-2.5 text-slate-600 hover:bg-slate-50">
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">{tr('Pick date from calendar')}</span>
                <input
                  type="date"
                  aria-label={tr('Pick date from calendar')}
                  onChange={(e) => {
                    if (e.target.value) {
                      onChange({ ...stamp, dateText: formatDateToDdMmYyyy(e.target.value) });
                    }
                  }}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
              </label>
            </div>
            {!dateValid ? (
              <p className="mt-1 text-[11px] text-amber-700">
                {tr('Use DD-MM-YYYY format (e.g. 07-12-2026).')}
              </p>
            ) : null}
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between text-xs text-slate-700">
              <label htmlFor="stamp-font-size" className="font-medium">
                {tr('Text Size')}
              </label>
              <span className="font-mono text-slate-600">{currentFontSize}px</span>
            </div>
            <input
              id="stamp-font-size"
              type="range"
              min={8}
              max={Math.max(24, Math.round(outputHeightPx * 0.12))}
              step={1}
              value={currentFontSize}
              onChange={(e) =>
                onChange({ ...stamp, fontSizePx: Number(e.target.value) })
              }
              className="mt-1.5 w-full accent-indigo-600"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
