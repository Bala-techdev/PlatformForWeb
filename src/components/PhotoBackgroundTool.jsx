import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Info,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { decodeImageToSource } from '../utils/imageProcessor.js';
import { extractBoundedImageData, imageDataToBlob } from '../utils/signatureCleaner.js';
import { replacePhotoBackground } from '../utils/photoBackground.js';
import { triggerBlobDownload } from '../utils/download.js';

const BG_PRESETS = [
  { id: 'white', label: 'Pure White', hex: '#FFFFFF', transparent: false },
  { id: 'offwhite', label: 'Off-White', hex: '#F8FAFC', transparent: false },
  { id: 'lightgrey', label: 'Light Grey (Schengen)', hex: '#E2E8F0', transparent: false },
  { id: 'transparent', label: 'Transparent (PNG)', hex: '#FFFFFF', transparent: true },
];

/**
 * Local Canvas ImageData Photo Background Tool.
 * Supports white/solid/transparent replacement, cleanup tolerance, Before/After preview,
 * and honest confidence reporting on complex backgrounds.
 */
export function PhotoBackgroundTool() {
  const inputId = useId();
  const fileInputRef = useRef(null);
  const afterCanvasRef = useRef(null);
  const sourceRef = useRef(null);

  const [source, setSource] = useState(null);

  useEffect(() => {
    sourceRef.current = source;
  }, [source]);

  useEffect(() => {
    return () => {
      sourceRef.current?.revoke?.();
      if (afterCanvasRef.current) {
        afterCanvasRef.current.width = 0;
        afterCanvasRef.current.height = 0;
      }
    };
  }, []);
  const [bgPreset, setBgPreset] = useState('white');
  const [customHex, setCustomHex] = useState('#FFFFFF');
  const [tolerance, setTolerance] = useState(34);
  const [featherStrength, setFeatherStrength] = useState(45);
  const [viewMode, setViewMode] = useState('split');
  const [stats, setStats] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const selectedPresetObj = BG_PRESETS.find((p) => p.id === bgPreset) || BG_PRESETS[0];
  const isTransparent = selectedPresetObj.transparent;
  const activeColorHex = bgPreset === 'custom' ? customHex : selectedPresetObj.hex;

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setBusy(true);
    setError('');
    try {
      const decoded = await decodeImageToSource(file);
      const { sourceImageData, width, height } = await extractBoundedImageData(
        decoded.previewUrl,
        1800
      );
      if (source?.revoke) source.revoke();

      setSource({
        previewUrl: decoded.previewUrl,
        revoke: decoded.revoke,
        fileName: file.name,
        width,
        height,
        sourceImageData,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load photograph.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!source?.sourceImageData || !afterCanvasRef.current) return;

    const { imageData, stats: segStats } = replacePhotoBackground(source.sourceImageData, {
      tolerance,
      featherStrength,
      transparent: isTransparent,
      backgroundColor: activeColorHex,
    });

    const canvas = afterCanvasRef.current;
    canvas.width = imageData.width;
    canvas.height = imageData.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.putImageData(imageData, 0, 0);
    }
    setStats(segStats);
  }, [source, tolerance, featherStrength, isTransparent, activeColorHex]);

  const handleClear = () => {
    if (source?.revoke) source.revoke();
    setSource(null);
    setStats(null);
    setError('');
  };

  const handleDownload = async (format) => {
    if (!source?.sourceImageData) return;
    setBusy(true);
    setError('');
    try {
      const { imageData } = replacePhotoBackground(source.sourceImageData, {
        tolerance,
        featherStrength,
        transparent: isTransparent,
        backgroundColor: activeColorHex,
      });
      const mime = format === 'png' || isTransparent ? 'image/png' : 'image/jpeg';
      const ext = mime === 'image/png' ? 'png' : 'jpg';
      const blob = await imageDataToBlob(imageData, mime, 0.94);
      triggerBlobDownload(blob, `examsnap-background.${ext}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export image.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 space-y-5">
      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-xs text-slate-700">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
          <p>
            Processed 100% locally via Canvas pixel segmentation. Works best when the original photo has a plain or evenly lit wall behind you; complex indoor/outdoor backgrounds cannot be cleanly separated without artifacts.
          </p>
        </div>
      </div>

      <input
        ref={fileInputRef}
        id={inputId}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif"
        onChange={handleFileChange}
        className="sr-only"
      />

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      {!source ? (
        <label
          htmlFor={inputId}
          className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50/30"
        >
          <Upload className="h-6 w-6 text-indigo-600" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-slate-900">
            {busy ? 'Reading photograph...' : 'Upload photograph to clean or whiten background'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Original image remains untouched. Zero server uploads.
          </p>
        </label>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5" role="tablist" aria-label="Preview view">
              {[
                { id: 'split', label: 'Before / After' },
                { id: 'after', label: 'Processed Only' },
                { id: 'before', label: 'Original Only' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={viewMode === tab.id}
                  onClick={() => setViewMode(tab.id)}
                  className={`min-h-[34px] rounded-lg border px-3 text-xs font-medium ${
                    viewMode === tab.id
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Replace
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div
              className={`grid gap-3 lg:col-span-7 ${
                viewMode === 'split' ? 'sm:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {viewMode !== 'after' ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Before (Original Unchanged)
                  </p>
                  <img
                    src={source.previewUrl}
                    alt="Original photograph"
                    className="max-h-72 w-full rounded border border-slate-200 bg-white object-contain"
                  />
                </div>
              ) : null}

              <div
                className={`rounded-xl border border-slate-200 bg-slate-50 p-3 ${
                  viewMode === 'before' ? 'hidden' : ''
                }`}
              >
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
                  After ({isTransparent ? 'Transparent PNG' : activeColorHex})
                </p>
                <div
                  className="rounded border border-slate-200 p-1"
                  style={
                    isTransparent
                      ? {
                          backgroundImage:
                            'linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)',
                          backgroundSize: '16px 16px',
                          backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
                        }
                      : { backgroundColor: '#ffffff' }
                  }
                >
                  <canvas
                    ref={afterCanvasRef}
                    aria-label="Background replaced photograph preview"
                    className="mx-auto max-h-72 w-full object-contain"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 lg:col-span-5">
              <div className="space-y-4">
                <div>
                  <span className="block text-xs font-semibold text-slate-800">
                    Replacement Background
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {BG_PRESETS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setBgPreset(opt.id)}
                        className={`min-h-[36px] rounded-lg border px-2.5 text-xs font-medium ${
                          bgPreset === opt.id
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setBgPreset('custom')}
                      className={`min-h-[36px] rounded-lg border px-2.5 text-xs font-medium ${
                        bgPreset === 'custom'
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      Custom Color
                    </button>
                  </div>

                  {bgPreset === 'custom' ? (
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Custom background color"
                        value={customHex}
                        onChange={(e) => setCustomHex(e.target.value)}
                        className="h-9 w-12 rounded border border-slate-300 bg-white p-0.5"
                      />
                      <span className="font-mono text-xs text-slate-700">
                        {customHex.toUpperCase()}
                      </span>
                    </div>
                  ) : null}
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-700">
                    <label htmlFor="bg-tolerance" className="font-medium">
                      Color Tolerance
                    </label>
                    <span className="font-mono">{tolerance}</span>
                  </div>
                  <input
                    id="bg-tolerance"
                    type="range"
                    min={5}
                    max={95}
                    value={tolerance}
                    onChange={(e) => setTolerance(Number(e.target.value))}
                    className="mt-1.5 w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-700">
                    <label htmlFor="bg-feather" className="font-medium">
                      Edge Cleanup &amp; Feathering
                    </label>
                    <span className="font-mono">{featherStrength}%</span>
                  </div>
                  <input
                    id="bg-feather"
                    type="range"
                    min={0}
                    max={100}
                    value={featherStrength}
                    onChange={(e) => setFeatherStrength(Number(e.target.value))}
                    className="mt-1.5 w-full accent-indigo-600"
                  />
                </div>

                {stats ? (
                  <div
                    className={`rounded-xl border p-3 text-xs ${
                      stats.confidence === 'high'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-amber-200 bg-amber-50 text-amber-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold">
                      {stats.confidence === 'high' ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
                      )}
                      <span>
                        Separation Confidence: {stats.confidence.toUpperCase()} (
                        {Math.round(stats.backgroundPixelRatio * 100)}% backdrop matched)
                      </span>
                    </div>
                    {stats.warningMessage ? (
                      <p className="mt-1.5 leading-relaxed">{stats.warningMessage}</p>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div className="space-y-2 border-t border-slate-200 pt-4">
                {!isTransparent ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleDownload('jpeg')}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download JPG
                  </button>
                ) : null}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDownload('png')}
                  className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60 ${
                    isTransparent
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download PNG {isTransparent ? '(Transparent)' : ''}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
