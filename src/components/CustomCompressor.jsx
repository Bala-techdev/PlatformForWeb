import { useEffect, useRef, useState } from 'react';
import { ImageEditorPanel, createInitialSlotState } from './ImageEditorPanel.jsx';

const QUICK_MODES = [
  { id: 'photo', label: 'Passport Photo (3.5:4.5)', widthPx: 413, heightPx: 531, minKB: 20, maxKB: 50 },
  { id: 'signature', label: 'Signature (3:1)', widthPx: 300, heightPx: 100, minKB: 10, maxKB: 20 },
  { id: 'thumb', label: 'Left Thumb (1:1)', widthPx: 240, heightPx: 240, minKB: 20, maxKB: 50 },
  { id: 'postcard', label: 'Postcard (4x6 in)', widthPx: 800, heightPx: 1200, minKB: 10, maxKB: 200 },
];

/**
 * Custom KB Resizer & Universal JPG Converter.
 * Reuses ImageEditorPanel and the single browser image processing engine.
 */
export function CustomCompressor() {
  const [mode, setMode] = useState('photo');
  const [widthPx, setWidthPx] = useState(413);
  const [heightPx, setHeightPx] = useState(531);
  const [minKB, setMinKB] = useState(20);
  const [maxKB, setMaxKB] = useState(50);
  const [matchOriginalSize, setMatchOriginalSize] = useState(false);

  const [editorState, setEditorState] = useState(() =>
    createInitialSlotState({ heightPx: 531, requiresNameDate: false })
  );

  const editorStateRef = useRef(editorState);
  useEffect(() => {
    editorStateRef.current = editorState;
  }, [editorState]);

  useEffect(() => {
    return () => {
      editorStateRef.current?.source?.revoke?.();
      if (editorStateRef.current?.output?.previewUrl) {
        URL.revokeObjectURL(editorStateRef.current.output.previewUrl);
      }
    };
  }, []);

  const updateEditorState = (patch) => {
    setEditorState((prev) => ({ ...prev, ...patch }));
  };

  const applyQuickMode = (presetMode) => {
    setMode(presetMode.id);
    setMatchOriginalSize(false);
    setWidthPx(presetMode.widthPx);
    setHeightPx(presetMode.heightPx);
    setMinKB(presetMode.minKB);
    setMaxKB(presetMode.maxKB);
  };

  const handleDimensionsDetected = (origW, origH) => {
    if (matchOriginalSize && origW > 0 && origH > 0) {
      setWidthPx(origW);
      setHeightPx(origH);
    }
  };

  const handleOriginalToggle = (checked) => {
    setMatchOriginalSize(checked);
    if (checked && editorState.source) {
      setWidthPx(editorState.source.width);
      setHeightPx(editorState.source.height);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">
              Custom Target Settings &amp; Universal JPG Converter
            </h2>
            <span className="text-xs text-slate-500">
              Converts JPG, PNG, WebP, HEIC/HEIF &rarr; Standard .jpg
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {QUICK_MODES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => applyQuickMode(item)}
                className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                  mode === item.id && !matchOriginalSize
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="custom-width" className="block text-xs font-medium text-slate-700">
                Width (px)
              </label>
              <input
                id="custom-width"
                type="number"
                min={10}
                max={6000}
                value={widthPx}
                onChange={(e) => {
                  setMatchOriginalSize(false);
                  setWidthPx(Math.max(1, Number(e.target.value) || 1));
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="custom-height" className="block text-xs font-medium text-slate-700">
                Height (px)
              </label>
              <input
                id="custom-height"
                type="number"
                min={10}
                max={6000}
                value={heightPx}
                onChange={(e) => {
                  setMatchOriginalSize(false);
                  setHeightPx(Math.max(1, Number(e.target.value) || 1));
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="custom-min-kb" className="block text-xs font-medium text-slate-700">
                Minimum KB
              </label>
              <input
                id="custom-min-kb"
                type="number"
                min={0}
                max={5000}
                value={minKB}
                onChange={(e) => setMinKB(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="custom-max-kb" className="block text-xs font-medium text-slate-700">
                Maximum KB
              </label>
              <input
                id="custom-max-kb"
                type="number"
                min={1}
                max={10000}
                value={maxKB}
                onChange={(e) => setMaxKB(Math.max(1, Number(e.target.value) || 1))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500"
              />
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={matchOriginalSize}
              onChange={(e) => handleOriginalToggle(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Keep uploaded image pixel dimensions (Universal JPG conversion)</span>
          </label>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <ImageEditorPanel
          title="Custom JPG Processor"
          documentType={mode === 'signature' ? 'signature' : mode === 'thumb' ? 'thumb' : 'photo'}
          targetWidthPx={widthPx}
          targetHeightPx={heightPx}
          minKB={minKB}
          maxKB={maxKB}
          dpi={200}
          requiresNameDate={false}
          allowStamp={mode !== 'signature'}
          notes="All decoding (including PNG, WebP, and HEIC/HEIF), cropping, stamping, and JPEG compression run locally in your browser."
          filePrefix={`examsnap-${mode}-${widthPx}x${heightPx}`}
          state={editorState}
          onStateChange={updateEditorState}
          onDimensionsDetected={handleDimensionsDetected}
        />
      </section>
    </div>
  );
}
