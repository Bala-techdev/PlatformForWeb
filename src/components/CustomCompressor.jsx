import { trackTool } from '../utils/analytics.js';
import { lazy,Suspense } from 'react';
const ExamPhotoExport = lazy(()=>import('./ExamPhotoExport.jsx'));
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Check, Copy } from 'lucide-react';
import { ImageEditorPanel, createInitialSlotState } from './ImageEditorPanel.jsx';
import { buildCustomPresetQuery, parseCustomPresetQuery } from '../utils/customPresetQuery.js';
import { useCopy } from '../locales/useCopy.js';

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
export function CustomCompressor({
  defaultWidthPx = 413,
  defaultHeightPx = 531,
  defaultMinKB = 20,
  defaultMaxKB = 50,
  defaultDpi = 200,
  defaultFormat = 'JPG',
} = {}) {
  const tr = useCopy();
  const location = useLocation();
  const initialFromUrl = parseCustomPresetQuery(
    location?.search || location?.hash || '',
    {
    widthPx: defaultWidthPx,
    heightPx: defaultHeightPx,
    minKB: defaultMinKB,
    maxKB: defaultMaxKB,
    dpi: defaultDpi,
    outputFormat: defaultFormat,
  });

  const [mode, setMode] = useState(
    initialFromUrl.heightPx < initialFromUrl.widthPx ? 'signature' : 'photo'
  );
  const [widthPx, setWidthPx] = useState(initialFromUrl.widthPx);
  const [heightPx, setHeightPx] = useState(initialFromUrl.heightPx);
  const [minKB, setMinKB] = useState(initialFromUrl.minKB);
  const [maxKB, setMaxKB] = useState(initialFromUrl.maxKB);
  const [dpi, setDpi] = useState(initialFromUrl.dpi);
  const [outputFormat, setOutputFormat] = useState(initialFromUrl.outputFormat);
  const [manualLink,setManualLink] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [dimensionMode, setDimensionMode] = useState('exact-pixel');
  const [matchOriginalSize, setMatchOriginalSize] = useState(false);

  const [editorState, setEditorState] = useState(() =>
    createInitialSlotState({ heightPx: 531, requiresNameDate: false })
  );

  const effectiveDimensions = (() => {
    const src = editorState.source;
    if (matchOriginalSize && src) {
      return { width: src.width, height: src.height };
    }
    if (!src || dimensionMode === 'exact-pixel') {
      return { width: widthPx, height: heightPx };
    }
    if (dimensionMode === 'max-pixel') {
      const scale = Math.min(1, widthPx / Math.max(1, src.width), heightPx / Math.max(1, src.height));
      return {
        width: Math.max(1, Math.round(src.width * scale)),
        height: Math.max(1, Math.round(src.height * scale)),
      };
    }
    const targetRatio = widthPx / Math.max(1, heightPx);
    const srcRatio = src.width / Math.max(1, src.height);
    if (srcRatio > targetRatio) {
      const h = Math.min(2400, src.height);
      return { width: Math.max(1, Math.round(h * targetRatio)), height: Math.max(1, h) };
    }
    const w = Math.min(2400, src.width);
    return { width: Math.max(1, w), height: Math.max(1, Math.round(w / targetRatio)) };
  })();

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
    trackTool('preset_selected', window.location.pathname);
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
    <div className={editorState.source ? 'space-y-6' : 'resizer-start'}>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {tr('Custom Target Settings & Universal JPG Converter')}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {tr('Converts JPG, PNG, WebP, HEIC/HEIF to the selected JPG or PNG format.')}
              </span>
              <button
                type="button"
                onClick={async () => {
                  const qs = buildCustomPresetQuery({
                    widthPx:effectiveDimensions.width,
                    heightPx:effectiveDimensions.height,
                    minKB,
                    maxKB,
                    dpi,
                    outputFormat,
                  });
                  const shareUrl =
                    typeof window !== 'undefined'
                      ? `${window.location.origin}/custom-kb-resizer${qs}`
                      : `/custom-kb-resizer${qs}`;
                  try {
                    await navigator.clipboard.writeText(shareUrl);
                    setManualLink('');
                    setCopiedLink(true);
                    window.setTimeout(() => setCopiedLink(false), 2000);
                  } catch {
                    setManualLink(shareUrl);
                  }
                }}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedLink ? tr('Preset Link Copied') : tr('Copy Preset URL')}</span>
              </button>
            </div>
          </div>

          {manualLink && <input className="w-full" aria-label={tr('Copy preset link')} readOnly onFocus={e=>e.target.select()} value={manualLink}/>}
          <div className="flex flex-wrap gap-2">
            {QUICK_MODES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => applyQuickMode(item)}
                className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                  mode === item.id && !matchOriginalSize
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {tr(item.label)}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="custom-width" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {tr('Width (px)')}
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
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="custom-height" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {tr('Height (px)')}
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
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="custom-min-kb" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {tr('Minimum KB')}
              </label>
              <input
                id="custom-min-kb"
                type="number"
                min={0}
                max={5000}
                value={minKB}
                onChange={(e) => setMinKB(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="custom-max-kb" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {tr('Maximum KB')}
              </label>
              <input
                id="custom-max-kb"
                type="number"
                min={1}
                max={10000}
                value={maxKB}
                onChange={(e) => setMaxKB(Math.max(1, Number(e.target.value) || 1))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={matchOriginalSize}
                onChange={(e) => handleOriginalToggle(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>{tr('Keep uploaded image pixel dimensions (Universal JPG conversion)')}</span>
            </label>

            {!matchOriginalSize && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-300">{tr('Dimension Mode:')}</span>
                {[
                  { id: 'exact-pixel', label: 'Exact Pixel' },
                  { id: 'max-pixel', label: 'Max Fit (No Upscale)' },
                  { id: 'aspect-ratio', label: 'Aspect Ratio' },
                ].map((dm) => (
                  <button
                    key={dm.id}
                    type="button"
                    onClick={() => setDimensionMode(dm.id)}
                    className={`rounded-lg border px-2.5 py-1 font-medium transition-colors ${
                      dimensionMode === dm.id
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {tr(dm.label)}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <ImageEditorPanel
          title={tr('Custom JPG Processor')}
          documentType={mode === 'signature' ? 'signature' : mode === 'thumb' ? 'thumb' : 'photo'}
          targetWidthPx={effectiveDimensions.width}
          targetHeightPx={effectiveDimensions.height}
          minKB={minKB}
          maxKB={maxKB}
          dpi={dpi}
          outputFormat={outputFormat}
          requiresNameDate={false}
          allowStamp={mode !== 'signature'}
          notes={tr('All decoding (including PNG, WebP, and HEIC/HEIF), cropping, stamping, and JPEG compression run locally in your browser.')}
          filePrefix={`formzilo-${mode}-${effectiveDimensions.width}x${effectiveDimensions.height}`}
          state={editorState}
          onStateChange={updateEditorState}
          onDimensionsDetected={handleDimensionsDetected}
        />
        {editorState.source && !['thumb','signature'].includes(mode) &&
          <Suspense fallback={<p>{tr('Loading presets…')}</p>}>
            <ExamPhotoExport key={editorState.source.previewUrl} source={editorState.source}/>
          </Suspense>}
      </section>
    </div>
  );
}
