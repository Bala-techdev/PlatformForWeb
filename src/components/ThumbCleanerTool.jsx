import { useCopy } from '../locales/useCopy.js';
import { translateImageMessage } from '../locales/imageMessages.js';
import {inkLossRisk} from '../utils/imageReview.js';
import { verifyImage } from '../utils/imageReview.js';
import { UploadArt, BrowseAction } from './ToolWorkspace.jsx';
import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Fingerprint,
  RefreshCw,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  decodeImageToSource,
  processImageToTargetJpg,
} from '../utils/imageProcessor.js';
import {
  cleanSignatureImageData,
  extractBoundedImageData,
  imageDataToBlob,
} from '../utils/signatureCleaner.js';
import { triggerBlobDownload } from '../utils/download.js';
import { useActiveWork } from '../hooks/useActiveWork.js';
import { formatBytesToKb } from '../utils/validation.js';

const THUMB_PRESETS = [
  { id: 'square-240', label: 'Square 1:1 (240×240 px)', widthPx: 240, heightPx: 240, minKB: 20, maxKB: 50, dpi: 200 },
  { id: 'landscape-400', label: 'Landscape 4:3 (400×300 px)', widthPx: 400, heightPx: 300, minKB: 10, maxKB: 200, dpi: 200 },
  { id: 'custom', label: 'Square 1:1 (300×300 px)', widthPx: 300, heightPx: 300, minKB: 15, maxKB: 80, dpi: 200 },
];

/**
 * Dedicated Left / Right Thumb Impression Cleaner & Resizer.
 * Cleans uneven paper shadows while protecting ink ridge ridges,
 * then encodes exact JPG pixel dimensions and target KB range locally.
 */
export function ThumbCleanerTool() {
  const tr = useCopy();
  const inputId = useId();
  const fileInputRef = useRef(null);
  const cleanedCanvasRef = useRef(null);
  const sourceRef = useRef(null);

  const [presetId, setPresetId] = useState('square-240');
  const [widthPx, setWidthPx] = useState(240);
  const [heightPx, setHeightPx] = useState(240);
  const [minKB, setMinKB] = useState(20);
  const [maxKB, setMaxKB] = useState(50);
  const [dpi, setDpi] = useState(200);

  const [strength, setStrength] = useState(45);
  const [contrast, setContrast] = useState(1.35);
  const [ridgePreserve, setRidgePreserve] = useState(80);
  const [cleanPaper, setCleanPaper] = useState(true);

  const [source, setSource] = useState(null);
  const [loss,setLoss] = useState(false);
  const [output, setOutput] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useActiveWork('thumb-cleaner', Boolean(source || output || busy), busy ? 'processing' : 'image-editor');

  useEffect(() => {
    sourceRef.current = source;
  }, [source]);

  useEffect(() => {
    return () => {
      sourceRef.current?.revoke?.();
    };
  }, []);
  useEffect(()=>()=>{ if(output?.previewUrl) URL.revokeObjectURL(output.previewUrl); },[output]);
  useEffect(()=>setOutput(null),[widthPx,heightPx,minKB,maxKB,dpi,cleanPaper,strength,contrast,ridgePreserve]);

  const loadFile = async (file) => {
    if (!file) return;
    setBusy(true);
    setError('');
    setOutput(null);
    try {
      const decoded = await decodeImageToSource(file);
      const { sourceImageData, width, height } = await extractBoundedImageData(
        decoded.previewUrl,
        1600
      );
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load thumb impression image.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const onPaste = (e) => {
      if (sourceRef.current) return;
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i += 1) {
        if (items[i].kind === 'file' && items[i].type.startsWith('image/')) {
          const f = items[i].getAsFile();
          if (f) {
            e.preventDefault();
            loadFile(f);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  useEffect(() => {
    if (!source?.sourceImageData || !cleanedCanvasRef.current) return;
    const dataToDraw = cleanPaper
      ? cleanSignatureImageData(source.sourceImageData, {
          strength,
          contrast,
          inkPreservation: ridgePreserve,
        })
      : source.sourceImageData;
    setLoss(inkLossRisk(source.sourceImageData,dataToDraw));
    const canvas = cleanedCanvasRef.current;
    canvas.width = dataToDraw.width;
    canvas.height = dataToDraw.height;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.putImageData(dataToDraw, 0, 0);
  }, [source, cleanPaper, strength, contrast, ridgePreserve]);

  const applyPreset = (p) => {
    setPresetId(p.id);
    setWidthPx(p.widthPx);
    setHeightPx(p.heightPx);
    setMinKB(p.minKB);
    setMaxKB(p.maxKB);
    setDpi(p.dpi);
    setOutput(null);
  };

  const handleGenerateOutput = async () => {
    if (!source?.sourceImageData) {
      setError("Upload a thumb impression image first.");
      return;
    }
    setBusy(true);
    setError('');
    try {
      const processedData = cleanPaper
        ? cleanSignatureImageData(source.sourceImageData, {
            strength,
            contrast,
            inkPreservation: ridgePreserve,
          })
        : source.sourceImageData;

      const cleanedBlob = await imageDataToBlob(processedData, 'image/png', 1);
      const cleanedUrl = URL.createObjectURL(cleanedBlob);
      try {
        const res = await processImageToTargetJpg({
          imageSrc: cleanedUrl,
          targetWidthPx: widthPx,
          targetHeightPx: heightPx,
          minKB,
          maxKB,
          dpi,
        });
        if (res.canvas) {
          res.canvas.width = 0;
          res.canvas.height = 0;
        }
        if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
        await verifyImage(res.blob,'jpeg',widthPx,heightPx);
        const previewUrl = URL.createObjectURL(res.blob);
        setOutput({ ...res, previewUrl });
      } finally {
        URL.revokeObjectURL(cleanedUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process thumb impression.');
    } finally {
      setBusy(false);
    }
  };

  const handleClear = () => {
    if (source?.revoke) source.revoke();
    if (output?.previewUrl) URL.revokeObjectURL(output.previewUrl);
    setSource(null);
    setOutput(null);
    setError('');
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <Fingerprint className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />{tr("Thumb Impression Dimensions & KB Preset") + " "}</h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">{tr("Ridge-Safe Local Enhancement") + " "}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {THUMB_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-xs font-medium ${
                presetId === p.id
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {tr(p.label)}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="th-w" className="block text-xs font-medium text-slate-700 dark:text-slate-300">{tr("Width (px)") + " "}</label>
            <input
              id="th-w"
              type="number"
              min={40}
              max={4000}
              value={widthPx}
              onChange={(e) => setWidthPx(Math.max(10, Number(e.target.value) || 10))}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="th-h" className="block text-xs font-medium text-slate-700 dark:text-slate-300">{tr("Height (px)") + " "}</label>
            <input
              id="th-h"
              type="number"
              min={40}
              max={4000}
              value={heightPx}
              onChange={(e) => setHeightPx(Math.max(10, Number(e.target.value) || 10))}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="th-min" className="block text-xs font-medium text-slate-700 dark:text-slate-300">{tr("Min KB") + " "}</label>
            <input
              id="th-min"
              type="number"
              min={0}
              max={2000}
              value={minKB}
              onChange={(e) => setMinKB(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="th-max" className="block text-xs font-medium text-slate-700 dark:text-slate-300">{tr("Max KB") + " "}</label>
            <input
              id="th-max"
              type="number"
              min={1}
              max={2000}
              value={maxKB}
              onChange={(e) => setMaxKB(Math.max(1, Number(e.target.value) || 1))}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-5">
        <input
          ref={fileInputRef}
          id={inputId}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) loadFile(f);
          }}
          className="sr-only"
        />

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            <span>{translateImageMessage(error, tr)}</span>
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
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center transition-colors hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800/40"
          >
            <UploadArt />
            <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
              {busy ? tr("Reading thumb scan...") : tr("Upload, drop, or paste thumb impression photo")}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{tr("Zero server upload — biometric scans never leave your device memory.") + " "}</p>
            <BrowseAction />
          </label>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-600 dark:text-slate-300">{tr("Source:") + " "}{source.fileName} ({source.width}&times;{source.height}, {formatBytesToKb(source.fileSize)})
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />{tr("Replace") + " "}</button>
                  <button
                    type="button"
                    onClick={handleClear}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-rose-600 dark:border-slate-700 dark:bg-slate-800"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />{tr("Clear") + " "}</button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
                  <p className="mb-2 text-[11px] font-semibold uppercase text-slate-500">{tr("Cleaned Input Preview") + " "}</p>
                  <canvas
                    ref={cleanedCanvasRef}
                    className="max-h-56 w-full rounded border border-slate-200 bg-white object-contain"
                  />
                </div>

                {output ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 dark:border-emerald-900 dark:bg-emerald-950/30">
                    <p className="mb-2 text-[11px] font-semibold uppercase text-emerald-700 dark:text-emerald-300">{tr("Final") + " "}{widthPx}&times;{heightPx} JPG
                    </p>
                    <img
                      src={output.previewUrl}
                      alt={tr("Final resized thumb impression")}
                      className="max-h-56 w-full rounded border border-slate-200 bg-white object-contain"
                    />
                  </div>
                ) : null}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40 lg:col-span-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                    <input
                      type="checkbox"
                      checked={cleanPaper}
                      onChange={(e) => setCleanPaper(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                    />{tr("Whiten Paper Background") + " "}</label>
                  <button
                    type="button"
                    onClick={() => {
                      setStrength(45);
                      setContrast(1.35);
                      setRidgePreserve(80);
                    }}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <RotateCcw className="h-3 w-3" />{tr("Reset") + " "}</button>
                </div>

                {cleanPaper && <p role="note">{loss || strength>=60 || ridgePreserve<60 || contrast>1.4 ? tr("High risk of ridge loss. Reduce cleaning strength. ") : ''}{tr("Compare faint ridges with the original. Retake an unclear impression. Missing ridges cannot be restored.")}</p>}
                {cleanPaper ? (
                  <div className="space-y-3 pt-1">
                    <div>
                      <div className="flex justify-between text-xs text-slate-700 dark:text-slate-300">
                        <label htmlFor="th-str">{tr("Paper Cleanup Strength")}</label>
                        <span className="font-mono">{strength}%</span>
                      </div>
                      <input
                        id="th-str"
                        type="range"
                        min={10}
                        max={95}
                        value={strength}
                        onChange={(e) => setStrength(Number(e.target.value))}
                        className="mt-1 w-full accent-indigo-600"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-slate-700 dark:text-slate-300">
                        <label htmlFor="th-con">{tr("Ink Contrast")}</label>
                        <span className="font-mono">{contrast.toFixed(2)}x</span>
                      </div>
                      <input
                        id="th-con"
                        type="range"
                        min={0.9}
                        max={2.4}
                        step={0.05}
                        value={contrast}
                        onChange={(e) => setContrast(Number(e.target.value))}
                        className="mt-1 w-full accent-indigo-600"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-slate-700 dark:text-slate-300">
                        <label htmlFor="th-ridge">{tr("Fingerprint Ridge Preservation")}</label>
                        <span className="font-mono">{ridgePreserve}%</span>
                      </div>
                      <input
                        id="th-ridge"
                        type="range"
                        min={20}
                        max={100}
                        value={ridgePreserve}
                        onChange={(e) => setRidgePreserve(Number(e.target.value))}
                        className="mt-1 w-full accent-indigo-600"
                      />
                    </div>
                  </div>
                ) : null}

                {output ? (
                  <div
                    className={`rounded-xl border p-3 text-xs ${
                      output.inRange
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-amber-200 bg-amber-50 text-amber-900'
                    }`}
                  >
                    <p className="flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>
                        {output.actualKB}{" " + tr("KB •") + " "}{output.width}&times;{output.height}{" " + tr("px •") + " "}{output.dpi} DPI
                      </span>
                    </p>
                    <p className="mt-1">{translateImageMessage(output.message, tr)}</p>
                  </div>
                ) : null}
              </div>

              <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-700">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleGenerateOutput}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {busy ? tr("Processing...") : tr('Resize & Verify JPG ({width}×{height})', { width: String(widthPx), height: String(heightPx) })}
                </button>
                {output?.blob ? (
                  <button
                    type="button"
                    onClick={() => triggerBlobDownload(output.blob, 'formzilo-thumb-impression.jpg')}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-indigo-600 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />{tr("Download") + " "}{output.inRange ? tr("Verified") : tr("Outside Target")}{" " + tr("JPG (")}{output.blob.size}{" " + tr("bytes)") + " "}</button>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
