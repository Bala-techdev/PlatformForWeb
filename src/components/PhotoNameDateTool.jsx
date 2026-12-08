import { useEffect, useRef, useState } from 'react';
import { ImageEditorPanel, createInitialSlotState } from './ImageEditorPanel.jsx';

const STRIP_PRESETS = [
  { id: 'tnpsc', label: 'TNPSC (276×354, 20–50 KB)', widthPx: 276, heightPx: 354, minKB: 20, maxKB: 50, dpi: 200 },
  { id: 'ssc', label: 'SSC / State (3.5×4.5 cm)', widthPx: 276, heightPx: 354, minKB: 20, maxKB: 50, dpi: 200 },
  { id: 'standard-300', label: 'High Res (413×531 @ 300 DPI)', widthPx: 413, heightPx: 531, minKB: 25, maxKB: 100, dpi: 300 },
  { id: 'nta', label: 'NTA / Entrance (350×450)', widthPx: 350, heightPx: 450, minKB: 10, maxKB: 200, dpi: 200 },
];

/**
 * Dedicated Photo with Name & Date Strip Stamper tool.
 * Automatically reserves a clean white lower band with uppercase name + DD-MM-YYYY date.
 */
export function PhotoNameDateTool() {
  const [presetId, setPresetId] = useState('tnpsc');
  const [widthPx, setWidthPx] = useState(276);
  const [heightPx, setHeightPx] = useState(354);
  const [minKB, setMinKB] = useState(20);
  const [maxKB, setMaxKB] = useState(50);
  const [dpi, setDpi] = useState(200);

  const [editorState, setEditorState] = useState(() =>
    createInitialSlotState({
      heightPx: 354,
      requiresNameDate: true,
    })
  );

  const stateRef = useRef(editorState);
  useEffect(() => {
    stateRef.current = editorState;
  }, [editorState]);

  useEffect(() => {
    return () => {
      stateRef.current?.source?.revoke?.();
      if (stateRef.current?.output?.previewUrl) {
        URL.revokeObjectURL(stateRef.current.output.previewUrl);
      }
    };
  }, []);

  const applyPreset = (item) => {
    setPresetId(item.id);
    setWidthPx(item.widthPx);
    setHeightPx(item.heightPx);
    setMinKB(item.minKB);
    setMaxKB(item.maxKB);
    setDpi(item.dpi);
    setEditorState((prev) => ({
      ...prev,
      stamp: { ...prev.stamp, enabled: true },
    }));
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Portal Stamp Configuration
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Uppercase Name + DD-MM-YYYY Date Strip
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {STRIP_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                presetId === p.id
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label htmlFor="nd-w" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Width (px)
            </label>
            <input
              id="nd-w"
              type="number"
              min={50}
              max={4000}
              value={widthPx}
              onChange={(e) => {
                setPresetId('custom');
                setWidthPx(Math.max(10, Number(e.target.value) || 10));
              }}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="nd-h" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Height (px)
            </label>
            <input
              id="nd-h"
              type="number"
              min={50}
              max={4000}
              value={heightPx}
              onChange={(e) => {
                setPresetId('custom');
                setHeightPx(Math.max(10, Number(e.target.value) || 10));
              }}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="nd-min" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Min KB
            </label>
            <input
              id="nd-min"
              type="number"
              min={0}
              max={5000}
              value={minKB}
              onChange={(e) => setMinKB(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="nd-max" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Max KB
            </label>
            <input
              id="nd-max"
              type="number"
              min={1}
              max={5000}
              value={maxKB}
              onChange={(e) => setMaxKB(Math.max(1, Number(e.target.value) || 1))}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="nd-dpi" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              DPI Header
            </label>
            <select
              id="nd-dpi"
              value={dpi}
              onChange={(e) => setDpi(Number(e.target.value))}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value={200}>200 DPI</option>
              <option value={300}>300 DPI</option>
            </select>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <ImageEditorPanel
          title="Photo + Name & Date Strip Workspace"
          documentType="photo"
          targetWidthPx={widthPx}
          targetHeightPx={heightPx}
          minKB={minKB}
          maxKB={maxKB}
          dpi={dpi}
          outputFormat="JPG"
          requiresNameDate={true}
          allowStamp={true}
          notes="Reserves a crisp white lower strip with hairline border without compressing or stretching your portrait."
          filePrefix="examsnap-photo-name-date"
          state={editorState}
          onStateChange={(patch) => setEditorState((prev) => ({ ...prev, ...patch }))}
        />
      </section>
    </div>
  );
}
