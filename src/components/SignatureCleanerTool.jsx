import { useActiveWork } from '../hooks/useActiveWork.js';
import {useSendFile} from './flow/SendFile.jsx';
import {inkLossRisk} from '../utils/imageReview.js';
import { verifyImage } from '../utils/imageReview.js';
import { Tabs } from './ui/index.jsx';
import { BeforeAfterPreview } from './ui/ToolControls.jsx';
import { UploadArt, BrowseAction } from './ToolWorkspace.jsx';
import { useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  Download,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import { decodeImageToSource } from '../utils/imageProcessor.js';
import {
  autoCropSignatureImageData,
  cleanSignatureImageData,
  extractBoundedImageData,
  imageDataToBlob,
} from '../utils/signatureCleaner.js';
import { triggerBlobDownload } from '../utils/download.js';
import { formatBytesToKb } from '../utils/validation.js';

const DEFAULT_SETTINGS = {
  strength: 55,
  contrast: 1.45,
  inkPreservation: 70,
  useCustomThreshold: false,
  threshold: 185,
  transparent: false,
  autoCrop: false,
  cropPadding: 14,
};

/**
 * Canvas ImageData Signature Background Cleaner with Before/After preview,
 * stroke preservation, undo history, and reset controls.
 */
export function SignatureCleanerTool() {
  const location = useLocation();
  const send = useSendFile();
  const inputId = useId();
  const fileInputRef = useRef(null);
  const afterCanvasRef = useRef(null);
  const sourceRef = useRef(null);

  const initialTargetKb = (() => {
    const raw = String(location?.search || location?.hash || '').replace(/^[?#]+/, '');
    const params = new URLSearchParams(raw);
    const val = params.get('size') || params.get('maxKB') || '';
    const m = String(val).trim().match(/^(\d+)\s*(kb)?$/i);
    const kb = m ? Number(m[1]) : 0;
    return [10, 20, 50].includes(kb) ? kb : 0;
  })();

  const [targetKb, setTargetKb] = useState(initialTargetKb);
  const [source, setSource] = useState(null); // { previewUrl, fileName, fileSize, width, height, sourceImageData, revoke }

  useEffect(() => {
    sourceRef.current = source;
  }, [source]);

  useEffect(() => {
    return () => {
      sourceRef.current?.revoke?.();
      sourceRef.current = null;
      if (afterCanvasRef.current) {
        afterCanvasRef.current.width = 0;
        afterCanvasRef.current.height = 0;
      }
    };
  }, []);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [undoStack, setUndoStack] = useState([]);
  const previewId = useId();
  const [viewMode, setViewMode] = useState('split'); // 'split' | 'after' | 'before'
  const [outputStats, setOutputStats] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useActiveWork(
    'signature-cleaner',
    Boolean(source || outputStats || busy),
    busy ? 'processing' : 'image-editor'
  );

  const applySettingChange = (patch) => {
    setUndoStack((prev) => [...prev.slice(-19), settings]);
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleUndo = () => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setSettings(previous);
      return prev.slice(0, -1);
    });
  };

  const handleReset = () => {
    setUndoStack((prev) => [...prev.slice(-19), settings]);
    setSettings(DEFAULT_SETTINGS);
  };

  const loadFile = async (file) => {
    if (!file) return;

    setBusy(true);
    setError('');

    try {
      const decoded = await decodeImageToSource(file);
      const { sourceImageData, width, height } = await extractBoundedImageData(decoded.previewUrl);

      if (source?.revoke) source.revoke();

      setSource({
        previewUrl: decoded.previewUrl,
        revoke: decoded.revoke,
        fileName: file.name,
        fileSize: file.size,
        width,
        height,
        sourceImageData,
      });
      setSettings(DEFAULT_SETTINGS);
      setUndoStack([]);
      setOutputStats(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load signature image.');
    } finally {
      setBusy(false);
    }
  };

  const handleFileSelected = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    await loadFile(file);
  };

  useEffect(() => {
    const onPaste = (event) => {
      if (sourceRef.current) return;
      const items = event.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i += 1) {
        if (items[i].kind === 'file' && items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            event.preventDefault();
            loadFile(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  const handleClear = () => {
    if (source?.revoke) source.revoke();
    setSource(null);
    setUndoStack([]);
    setOutputStats(null);
    setError('');
  };

  const buildProcessedImageData = (srcData, cfg) => {
    const opts = {
      strength: cfg.strength,
      contrast: cfg.contrast,
      inkPreservation: cfg.inkPreservation,
      transparent: cfg.transparent,
      ...(cfg.useCustomThreshold ? { threshold: cfg.threshold } : {}),
    };
    const cleaned = cleanSignatureImageData(srcData, opts);
    return cfg.autoCrop ? autoCropSignatureImageData(cleaned, cfg.cropPadding ?? 14) : cleaned;
  };

  // Re-render cleaned ImageData whenever source or slider settings change
  useEffect(() => {
    if (!source?.sourceImageData || !afterCanvasRef.current) return;

    const finalData = buildProcessedImageData(source.sourceImageData, settings);
    const canvas = afterCanvasRef.current;
    canvas.width = finalData.width;
    canvas.height = finalData.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.putImageData(finalData, 0, 0);
    }
    setOutputStats({ width: finalData.width, height: finalData.height, loss: inkLossRisk(source.sourceImageData,finalData) });
  }, [source, settings]);

  const handleDownload = async (format, join = false) => {
    if (!source?.sourceImageData) return;
    setBusy(true);
    setError('');
    try {
      const exportCfg = format === 'jpeg' ? { ...settings, transparent: false } : settings;
      const finalData = buildProcessedImageData(source.sourceImageData, exportCfg);
      const mime = format === 'png' ? 'image/png' : 'image/jpeg';
      let blob = await imageDataToBlob(finalData, mime, 0.94);
      if (format === 'jpeg' && targetKb > 0 && blob.size > targetKb * 1024) {
        let low = 0.25;
        let high = 0.94;
        let best = blob;
        for (let i = 0; i < 6; i += 1) {
          const mid = (low + high) / 2;
          const candidate = await imageDataToBlob(finalData, 'image/jpeg', mid);
          if (candidate.size <= targetKb * 1024) {
            best = candidate;
            low = mid;
          } else {
            high = mid;
          }
        }
        blob = best;
      }
      await verifyImage(blob,format,finalData.width,finalData.height);
      if (format === 'jpeg' && targetKb > 0 && blob.size > targetKb * 1024) {
        throw new Error('The JPEG exceeds the requested maximum. Increase the limit or reduce dimensions.');
      }
      if (sourceRef.current !== source) return;
      if (join) {
        send(new File([blob],'cleaned-signature.png',{type:mime}),'photo-signature-joiner');
        return;
      }
      const ext = format === 'png' ? 'png' : 'jpg';
      triggerBlobDownload(blob, `cleaned-signature${targetKb > 0 && format === 'jpeg' ? `-${targetKb}kb` : ''}.${ext}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export cleaned signature.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Signature Background Cleaner (Canvas ImageData)
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Converts shadows/grey paper to pure white while preserving thin dark ink strokes.
          </p>
        </div>

        {source ? (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Replace
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>
        ) : null}
      </div>

      <input
        ref={fileInputRef}
        id={inputId}
        aria-label={source ? "Replace signature image" : undefined}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif"
        onChange={handleFileSelected}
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
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer?.files?.[0];
            if (f) loadFile(f);
          }}
          className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50/30 dark:border-slate-700 dark:bg-slate-800/40"
        >
          <UploadArt />
          <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
            {busy ? 'Reading signature pixels...' : 'Upload, drop, or paste signature photo'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            JPG, PNG, WebP, or HEIC/HEIF (or Ctrl+V paste). Runs 100% locally via Canvas ImageData.
          </p>
          <BrowseAction />
        </label>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Tabs label="Preview mode" activeId={viewMode} onChange={setViewMode} panelId={previewId}
                tabs={[
                  { id: 'split', label: 'Before / After' },
                  { id: 'after', label: 'Cleaned Only' },
                  { id: 'before', label: 'Original Only' },
                ]} />

              <span className="text-xs text-slate-600 dark:text-slate-300">
                {outputStats?.width || source.width}&times;{outputStats?.height || source.height} px
                &bull; {formatBytesToKb(source.fileSize)}
              </span>
            </div>

            <BeforeAfterPreview id={previewId} label="Signature preview" mode={viewMode} original={
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Before (Original)
                  </p>
                  <img
                    src={source.previewUrl}
                    alt="Original signature"
                    className="max-h-60 w-full rounded border border-slate-200 bg-white object-contain"
                  />
                </div>
            }>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/30 p-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                  After ({settings.transparent ? 'Transparent PNG' : 'Pure White Background'})
                </p>
                <div
                  className="rounded border border-slate-200 p-1"
                  style={
                    settings.transparent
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
                    aria-label="Cleaned signature preview"
                    className="max-h-60 w-full object-contain"
                  />
                </div>
              </div>
            </BeforeAfterPreview>
          </div>

          <div className="flex flex-col justify-between gap-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:bg-slate-800 dark:border-slate-700 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <Sparkles className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                  Cleaning Controls
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={undoStack.length === 0}
                    onClick={handleUndo}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Undo
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-700 dark:text-slate-200">
                  <label htmlFor="sig-strength" className="font-medium">
                    Background Cleaning Strength
                  </label>
                  <span className="font-mono">{settings.strength}%</span>
                </div>
                <input
                  id="sig-strength"
                  type="range"
                  min={0}
                  max={100}
                  value={settings.strength}
                  onChange={(e) => applySettingChange({ strength: Number(e.target.value) })}
                  className="mt-1.5 min-h-[32px] w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-700 dark:text-slate-200">
                  <label htmlFor="sig-contrast" className="font-medium">
                    Ink Contrast
                  </label>
                  <span className="font-mono">{settings.contrast.toFixed(2)}x</span>
                </div>
                <input
                  id="sig-contrast"
                  type="range"
                  min={0.8}
                  max={2.6}
                  step={0.05}
                  value={settings.contrast}
                  onChange={(e) => applySettingChange({ contrast: Number(e.target.value) })}
                  className="mt-1.5 min-h-[32px] w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-700 dark:text-slate-200">
                  <label htmlFor="sig-ink" className="font-medium">
                    Thin Stroke Preservation
                  </label>
                  <span className="font-mono">{settings.inkPreservation}%</span>
                </div>
                <input
                  id="sig-ink"
                  type="range"
                  min={0}
                  max={100}
                  value={settings.inkPreservation}
                  onChange={(e) =>
                    applySettingChange({ inkPreservation: Number(e.target.value) })
                  }
                  className="mt-1.5 min-h-[32px] w-full accent-indigo-600"
                />
              </div>

              <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3 dark:bg-slate-900 dark:border-slate-700">
                <label className="flex cursor-pointer items-center justify-between min-h-[44px] text-xs font-medium text-slate-800 dark:text-slate-200">
                  <span>Manual Threshold Cutoff</span>
                  <input
                    type="checkbox"
                    checked={settings.useCustomThreshold}
                    onChange={(e) =>
                      applySettingChange({ useCustomThreshold: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                </label>
                {settings.useCustomThreshold ? (
                  <div>
                    <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                      <label htmlFor="sig-threshold">Luminance Cutoff</label>
                      <span className="font-mono">{settings.threshold}</span>
                    </div>
                    <input
                      id="sig-threshold"
                      type="range"
                      min={90}
                      max={245}
                      value={settings.threshold}
                      onChange={(e) =>
                        applySettingChange({ threshold: Number(e.target.value) })
                      }
                      className="mt-1 w-full accent-indigo-600"
                    />
                  </div>
                ) : null}

                <label className="flex cursor-pointer items-center justify-between min-h-[44px] text-xs font-medium text-slate-800 dark:text-slate-200">
                  <span>Auto-Crop Empty Paper Margins</span>
                  <input
                    type="checkbox"
                    checked={settings.autoCrop}
                    onChange={(e) => applySettingChange({ autoCrop: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                </label>
                {settings.autoCrop ? (
                  <div>
                    <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                      <label htmlFor="sig-crop-pad">Crop Margin Padding (px)</label>
                      <span className="font-mono">{settings.cropPadding ?? 14} px</span>
                    </div>
                    <input
                      id="sig-crop-pad"
                      type="range"
                      min={2}
                      max={40}
                      value={settings.cropPadding ?? 14}
                      onChange={(e) =>
                        applySettingChange({ cropPadding: Number(e.target.value) })
                      }
                      className="mt-1 w-full accent-indigo-600"
                    />
                  </div>
                ) : null}

                {outputStats?.loss || settings.strength >= 70 || (settings.useCustomThreshold && settings.threshold >= 210) ||
                settings.inkPreservation <= 55 || settings.contrast > 1.6 ? (
                  <div
                    role="note"
                    className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-900"
                  >
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                    <span>
                      Aggressive cleaning settings may erase faint blue or thin signature strokes. Inspect the preview or raise Thin Ink Preservation before exporting.
                    </span>
                  </div>
                ) : null}

                <label className="flex cursor-pointer items-center justify-between min-h-[44px] text-xs font-medium text-slate-800 dark:text-slate-200">
                  <span>Transparent Paper Output (PNG)</span>
                  <input
                    type="checkbox"
                    checked={settings.transparent}
                    onChange={(e) => applySettingChange({ transparent: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-slate-200 pt-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                  Target JPG Size Preset
                </p>
                <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                  {[
                    { kb: 0, label: 'Auto' },
                    { kb: 10, label: '10 KB' },
                    { kb: 20, label: '20 KB' },
                    { kb: 50, label: '50 KB' },
                  ].map((opt) => (
                    <button
                      key={opt.kb}
                      type="button"
                      aria-pressed={targetKb === opt.kb}
                      onClick={() => setTargetKb(opt.kb)}
                      className={`min-h-[34px] rounded-lg border px-2 text-xs font-semibold ${
                        targetKb === opt.kb
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleDownload('jpeg')}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {targetKb > 0 ? `Download Cleaned JPG (≤ ${targetKb} KB)` : 'Download Cleaned JPG'}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleDownload('png')}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Cleaned PNG
              </button>
              <button type="button" disabled={busy} className="min-h-11 underline" onClick={()=>handleDownload('png',true)}>
                Send cleaned PNG to signature slot in Joiner (leaves cleaner)
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
