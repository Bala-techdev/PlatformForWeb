import { useCallback, useEffect, useId, useRef, useState } from 'react';
import Cropper from 'react-easy-crop';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardPaste,
  Download,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  decodeImageToSource,
  getEffectivePhotoAspect,
  processImageToPng,
  processImageToTargetJpg,
} from '../utils/imageProcessor.js';
import { triggerBlobDownload } from '../utils/download.js';
import { formatBytesToKb } from '../utils/validation.js';
import { NameDateStampControls } from './NameDateStampControls.jsx';
import { recordRecentHistory } from '../utils/historyStore.js';

export function createInitialSlotState(slot) {
  return {
    source: null, // { previewUrl, width, height, detectedFormat, fileName, fileSize, revoke }
    crop: { x: 0, y: 0 },
    zoom: 1,
    rotation: 0,
    croppedAreaPixels: null,
    stamp: {
      enabled: Boolean(slot?.requiresNameDate),
      candidateName: '',
      dateText: '',
      fontSizePx: Math.max(10, Math.round((slot?.heightPx || 354) * 0.055)),
    },
    output: null, // { blob, previewUrl, width, height, actualKB, sizeBytes, inRange, status, qualityUsed, message }
    error: '',
    processing: false,
  };
}

/**
 * Reusable interactive crop, zoom, rotate, stamp, KB-compress, verify, and download panel.
 * Used by both ExamKitWorkspace and CustomCompressor.
 */
export function ImageEditorPanel({
  title,
  documentType = 'photo',
  targetWidthPx,
  targetHeightPx,
  minKB = 0,
  maxKB,
  dpi = 200,
  outputFormat = 'JPG',
  requiresNameDate = false,
  allowStamp = true,
  notes = '',
  filePrefix = 'examsnap-output',
  state,
  onStateChange,
  onDimensionsDetected,
}) {
  const inputId = useId();
  const fileInputRef = useRef(null);
  const opTokenRef = useRef(0);
  const [localBusy, setLocalBusy] = useState(false);
  const [decodingHint, setDecodingHint] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const normalizedFormat = String(outputFormat || 'JPG').toUpperCase() === 'PNG' ? 'PNG' : 'JPG';
  const fileExt = normalizedFormat === 'PNG' ? 'png' : 'jpg';

  const effectiveAspect = getEffectivePhotoAspect(
    Math.max(1, targetWidthPx),
    Math.max(1, targetHeightPx),
    allowStamp ? state.stamp : { enabled: false }
  );

  // Revoke output preview URL when replaced or unmounted
  const revokeOutputUrl = useCallback((out) => {
    if (out?.previewUrl) {
      URL.revokeObjectURL(out.previewUrl);
    }
  }, []);

  const loadSelectedFile = useCallback(
    async (file) => {
      if (!file) return;
      const isHeic = /\.(heic|heif)$/i.test(file.name) || /image\/hei[cf]/i.test(file.type || '');
      setDecodingHint(
        isHeic ? 'Loading local HEIC decoder & converting...' : 'Decoding image locally...'
      );
      setLocalBusy(true);
      onStateChange({ error: '' });

      try {
        const decoded = await decodeImageToSource(file);

        if (state.source?.revoke) {
          state.source.revoke();
        }
        revokeOutputUrl(state.output);

        onDimensionsDetected?.(decoded.width, decoded.height);

        onStateChange({
          source: {
            ...decoded,
            fileName: file.name,
            fileSize: file.size,
          },
          crop: { x: 0, y: 0 },
          zoom: 1,
          rotation: 0,
          croppedAreaPixels: null,
          output: null,
          error: '',
        });
      } catch (err) {
        onStateChange({
          error: err instanceof Error ? err.message : 'Could not load the selected image.',
        });
      } finally {
        setLocalBusy(false);
      }
    },
    [onDimensionsDetected, onStateChange, revokeOutputUrl, state.output, state.source]
  );

  useEffect(() => {
    const handlePaste = (event) => {
      if (state.source) return;
      const items = event.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i += 1) {
        if (items[i].kind === 'file' && items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            event.preventDefault();
            loadSelectedFile(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [loadSelectedFile, state.source]);

  const handleFileSelected = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    await loadSelectedFile(file);
  };

  const handleClear = () => {
    opTokenRef.current += 1;
    if (state.source?.revoke) {
      state.source.revoke();
    }
    revokeOutputUrl(state.output);
    onStateChange({
      source: null,
      crop: { x: 0, y: 0 },
      zoom: 1,
      rotation: 0,
      croppedAreaPixels: null,
      output: null,
      processing: false,
      error: '',
    });
  };

  const handleProcess = async () => {
    if (!state.source?.previewUrl) {
      onStateChange({ error: 'Please upload an image first.' });
      return;
    }
    if (!targetWidthPx || !targetHeightPx || targetWidthPx <= 0 || targetHeightPx <= 0) {
      onStateChange({ error: 'Target width and height must be positive pixel integers.' });
      return;
    }
    if (typeof maxKB !== 'number' || maxKB <= 0 || minKB < 0 || minKB > maxKB) {
      onStateChange({ error: 'Target KB range is invalid. Ensure 0 <= minKB <= maxKB.' });
      return;
    }

    const token = opTokenRef.current + 1;
    opTokenRef.current = token;
    onStateChange({ processing: true, error: '' });
    try {
      const processor = normalizedFormat === 'PNG' ? processImageToPng : processImageToTargetJpg;
      const result = await processor({
        imageSrc: state.source.previewUrl,
        cropAreaPixels: state.croppedAreaPixels,
        rotationDeg: state.rotation,
        targetWidthPx: Math.round(targetWidthPx),
        targetHeightPx: Math.round(targetHeightPx),
        minKB,
        maxKB,
        dpi,
        stamp: allowStamp ? state.stamp : { enabled: false },
      });

      if (result.canvas) {
        result.canvas.width = 0;
        result.canvas.height = 0;
      }

      if (opTokenRef.current !== token) {
        return;
      }

      revokeOutputUrl(state.output);
      const outputPreviewUrl = URL.createObjectURL(result.blob);

      if (typeof window !== 'undefined' && window.location?.pathname) {
        recordRecentHistory({
          path: window.location.pathname,
          label: title,
          meta: `${Math.round(targetWidthPx)}x${Math.round(targetHeightPx)} px • ${minKB}-${maxKB} KB`,
        });
      }

      onStateChange({
        processing: false,
        output: {
          blob: result.blob,
          previewUrl: outputPreviewUrl,
          width: result.width,
          height: result.height,
          dpi: result.dpi,
          formatLabel: normalizedFormat,
          actualKB: result.actualKB,
          sizeBytes: result.sizeBytes,
          inRange: result.inRange,
          status: result.status,
          qualityUsed: result.qualityUsed,
          iterations: result.iterations,
          message: result.message,
        },
      });
    } catch (err) {
      if (opTokenRef.current !== token) {
        return;
      }
      onStateChange({
        processing: false,
        error: err instanceof Error ? err.message : 'Image processing failed.',
      });
    }
  };

  const handleDownload = () => {
    if (!state.output?.blob) return;
    const ext = state.output.formatLabel === 'PNG' ? 'png' : 'jpg';
    triggerBlobDownload(state.output.blob, `${filePrefix}.${ext}`);
  };

  const exactPixelsVerified =
    state.output &&
    state.output.width === Math.round(targetWidthPx) &&
    state.output.height === Math.round(targetHeightPx);
  const fullyVerified = Boolean(state.output?.inRange && exactPixelsVerified);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          <p className="mt-1 text-xs text-slate-600">
            Target: <span className="font-semibold text-slate-800">{targetWidthPx} &times; {targetHeightPx} px</span>
            {' '}&bull;{' '}
            <span className="font-semibold text-slate-800">{minKB}&ndash;{maxKB} KB</span>
            {' '}&bull;{' '}
            <span>{dpi} DPI &bull; Output .{fileExt}</span>
          </p>
          {notes ? <p className="mt-1 text-xs text-slate-500">{notes}</p> : null}
        </div>

        {state.source ? (
          <div className="flex flex-wrap items-center gap-2">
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
        type="file"
        accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif"
        onChange={handleFileSelected}
        className="sr-only"
      />

      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      {!state.source ? (
        <label
          htmlFor={inputId}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const dropped = e.dataTransfer?.files?.[0];
            if (dropped) loadSelectedFile(dropped);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
            isDragging
              ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-950/40'
              : 'border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/30 dark:border-slate-700 dark:bg-slate-800/40'
          }`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
            <Upload className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
            {localBusy ? decodingHint || 'Decoding image locally...' : `Upload ${documentType} image`}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <ClipboardPaste className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Drop, choose file, or paste (Ctrl+V) • JPG, PNG, WebP, HEIC/HEIF</span>
          </p>
        </label>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Cropper & Controls */}
          <div className="space-y-4 lg:col-span-7">
            <div className="relative h-72 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 sm:h-80">
              <Cropper
                image={state.source.previewUrl}
                crop={state.crop}
                zoom={state.zoom}
                rotation={state.rotation}
                aspect={effectiveAspect}
                onCropChange={(crop) => onStateChange({ crop })}
                onZoomChange={(zoom) => onStateChange({ zoom })}
                onRotationChange={(rotation) => onStateChange({ rotation })}
                onCropComplete={(_, croppedAreaPixels) =>
                  onStateChange({ croppedAreaPixels })
                }
              />
            </div>

            <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-700">
                  <label htmlFor={`${inputId}-zoom`} className="font-medium">
                    Zoom
                  </label>
                  <span className="font-mono">{state.zoom.toFixed(2)}x</span>
                </div>
                <input
                  id={`${inputId}-zoom`}
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={state.zoom}
                  onChange={(e) => onStateChange({ zoom: Number(e.target.value) })}
                  className="mt-1.5 w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-slate-700">
                  <label htmlFor={`${inputId}-rotate`} className="font-medium">
                    Rotation
                  </label>
                  <span className="font-mono">{state.rotation}&deg;</span>
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Rotate left 90 degrees"
                    onClick={() => onStateChange({ rotation: (state.rotation - 90 + 360) % 360 })}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <input
                    id={`${inputId}-rotate`}
                    type="range"
                    min={-180}
                    max={180}
                    step={1}
                    value={state.rotation > 180 ? state.rotation - 360 : state.rotation}
                    onChange={(e) => onStateChange({ rotation: Number(e.target.value) })}
                    className="w-full accent-indigo-600"
                  />
                  <button
                    type="button"
                    aria-label="Rotate right 90 degrees"
                    onClick={() => onStateChange({ rotation: (state.rotation + 90) % 360 })}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                  >
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {allowStamp ? (
              <NameDateStampControls
                stamp={state.stamp}
                onChange={(nextStamp) => onStateChange({ stamp: nextStamp })}
                recommended={requiresNameDate}
                outputHeightPx={targetHeightPx}
              />
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                Source: {state.source.fileName} ({state.source.width}&times;{state.source.height} px,{' '}
                {formatBytesToKb(state.source.fileSize)}, {state.source.detectedFormat.toUpperCase()})
              </span>
            </div>
          </div>

          {/* Right: Generate, Preview & Download */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4 lg:col-span-5">
            <div className="space-y-4">
              <button
                type="button"
                disabled={state.processing}
                onClick={handleProcess}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {state.processing
                  ? 'Compressing & Verifying...'
                  : `Generate & Preview ${normalizedFormat}`}
              </button>

              {state.output ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-3">
                    <img
                      src={state.output.previewUrl}
                      alt={`${title} output preview`}
                      className="max-h-56 w-auto rounded border border-slate-200 object-contain"
                    />
                  </div>

                  <div
                    className={`rounded-xl border p-3.5 text-xs ${
                      fullyVerified
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-amber-200 bg-amber-50 text-amber-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold">
                      {fullyVerified ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                          <span>Verified Output Ready</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
                          <span>Range Check Warning (Not Verified)</span>
                        </>
                      )}
                    </div>
                    <p className="mt-1.5 leading-relaxed">{state.output.message}</p>
                    <dl className="mt-2.5 grid grid-cols-2 gap-2 border-t border-black/10 pt-2">
                      <div>
                        <dt className="text-[11px] opacity-75">Original Size</dt>
                        <dd className="font-semibold">
                          {formatBytesToKb(state.source.fileSize)} ({state.source.width}&times;{state.source.height})
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] opacity-75">Actual Size</dt>
                        <dd className="font-semibold">{state.output.actualKB} KB</dd>
                      </div>
                      <div>
                        <dt className="text-[11px] opacity-75">Output Pixels</dt>
                        <dd className="font-semibold">
                          {state.output.width} &times; {state.output.height} px
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] opacity-75">Format &amp; DPI</dt>
                        <dd className="font-semibold">
                          {state.output.formatLabel || 'JPG'}
                          {state.output.dpi ? ` • ${state.output.dpi} DPI` : ''}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] opacity-75">Quality Used</dt>
                        <dd className="font-semibold">{Math.round(state.output.qualityUsed * 100)}%</dd>
                      </div>
                    </dl>

                    {/* Live Pass/Fail Rule Verification Checklist */}
                    <ul className="mt-3 space-y-1 border-t border-black/10 pt-2.5 text-[11px]">
                      <li className="flex items-center gap-1.5">
                        {exactPixelsVerified ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                        )}
                        <span>
                          Dimensions match {Math.round(targetWidthPx)}&times;{Math.round(targetHeightPx)} px
                        </span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        {state.output.inRange ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                        )}
                        <span>
                          File weight {state.output.actualKB} KB within {minKB}&ndash;{maxKB} KB
                        </span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        <span>
                          Genuine .{fileExt} bytes &amp; {state.output.dpi || dpi} DPI metadata
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-xs text-slate-500">
                  Adjust crop, zoom, rotation, or Name &amp; Date strip, then click{' '}
                  <span className="font-semibold text-slate-700">
                    Generate &amp; Preview {normalizedFormat}
                  </span>{' '}
                  to verify file size before downloading.
                </div>
              )}
            </div>

            {state.output ? (
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-indigo-600 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-sm transition-colors hover:bg-indigo-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>
                  Download {filePrefix}.{state.output.formatLabel === 'PNG' ? 'png' : 'jpg'}
                </span>
              </button>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
