import { useActiveWork } from '../hooks/useActiveWork.js';
import { trackTool, beginMeasurement } from '../utils/analytics.js';
import { ImageReview } from './ImageReview.jsx';
import { verifyImage } from '../utils/imageReview.js';
import { takeFile } from '../utils/smartFix/handoff.js';
import { UploadArt, BrowseAction } from './ToolWorkspace.jsx';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Cropper from 'react-easy-crop';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ClipboardPaste,
  Download,
  Redo2,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Trash2,
  Undo2,
  X,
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
import { useCopy } from '../locales/useCopy.js';
import { translateImageMessage } from '../locales/imageMessages.js';

export function createInitialSlotState(slot) {
  return {
    source: null, // { previewUrl, width, height, detectedFormat, fileName, fileSize, revoke }
    crop: { x: 0, y: 0 },
    zoom: 1,
    rotation: 0,
    straightenDeg: 0,
    brightnessPct: 100,
    contrastPct: 100,
    manualQuality: null,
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
  transfer,
  examSlug,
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
  filePrefix = 'formzilo-output',
  state,
  onStateChange,
  onDimensionsDetected,
}) {
  const tr = useCopy();
  const inputId = useId();
  const fileInputRef = useRef(null);
  const captureInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const requestRef = useRef(0);
  const loadRef = useRef(0);
  const opTokenRef = useRef(0);
  const [localBusy, setLocalBusy] = useState(false);
  const [decodingHint, setDecodingHint] = useState('');
  const [stageLabel, setStageLabel] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [editHistory, setEditHistory] = useState([]);
  const [editFuture, setEditFuture] = useState([]);
  useActiveWork(
    `image-editor-${filePrefix}`,
    Boolean(state?.source || state?.output || state?.processing || localBusy),
    state?.processing || localBusy ? 'processing' : 'image-editor'
  );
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
      const generation = ++loadRef.current;
      const isHeic = /\.(heic|heif)$/i.test(file.name) || /image\/hei[cf]/i.test(file.type || '');
      setDecodingHint(
        isHeic ? tr('Loading local HEIC decoder & converting…') : tr('Decoding image locally…')
      );
      setLocalBusy(true);
      onStateChange({ error: '' });

      try {
        const decoded = await decodeImageToSource(file);
        if (generation !== loadRef.current) {
          decoded.revoke?.();
          return;
        }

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
        if (generation !== loadRef.current) return;
        onStateChange({
          error: translateImageMessage(err instanceof Error ? err.message : 'Could not load the selected image.', tr),
        });
      } finally {
        if (generation === loadRef.current) setLocalBusy(false);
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

  useEffect(() => {
    if (!transfer || documentType !== 'photo') return;
    const file = takeFile(transfer, examSlug);
    if (file) loadSelectedFile(file);
  }, [transfer, examSlug, documentType, loadSelectedFile]);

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

  const pushEdit = (patch) => {
    setEditHistory((prev) => [
      ...prev.slice(-15),
      {
        zoom: state.zoom,
        rotation: state.rotation,
        straightenDeg: state.straightenDeg || 0,
        brightnessPct: state.brightnessPct || 100,
        contrastPct: state.contrastPct || 100,
      },
    ]);
    setEditFuture([]);
    onStateChange(patch);
  };

  const handleUndoEdit = () => {
    if (editHistory.length === 0) return;
    const prev = editHistory[editHistory.length - 1];
    setEditFuture((f) => [
      {
        zoom: state.zoom,
        rotation: state.rotation,
        straightenDeg: state.straightenDeg || 0,
        brightnessPct: state.brightnessPct || 100,
        contrastPct: state.contrastPct || 100,
      },
      ...f,
    ]);
    setEditHistory((h) => h.slice(0, -1));
    onStateChange(prev);
  };

  const handleRedoEdit = () => {
    if (editFuture.length === 0) return;
    const next = editFuture[0];
    setEditHistory((h) => [
      ...h,
      {
        zoom: state.zoom,
        rotation: state.rotation,
        straightenDeg: state.straightenDeg || 0,
        brightnessPct: state.brightnessPct || 100,
        contrastPct: state.contrastPct || 100,
      },
    ]);
    setEditFuture((f) => f.slice(1));
    onStateChange(next);
  };

  const stopCameraStream = useCallback(() => {
    requestRef.current++;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  }, []);

  useEffect(() => {
    window.addEventListener('pagehide',stopCameraStream);
    return () => {
      loadRef.current++;
      window.removeEventListener('pagehide',stopCameraStream);
      stopCameraStream();
    };
  }, [stopCameraStream,examSlug,documentType]);

  const settingsKey = JSON.stringify([targetWidthPx,targetHeightPx,minKB,maxKB,dpi,normalizedFormat,
    state.source?.previewUrl,state.croppedAreaPixels,state.rotation,state.straightenDeg,state.brightnessPct,
    state.contrastPct,state.manualQuality,state.stamp]);
  const lastSettings = useRef(settingsKey);
  useEffect(()=>{
    if (settingsKey === lastSettings.current) return;
    lastSettings.current = settingsKey;
    opTokenRef.current++;
    if (state.output && state.output.settingsKey !== settingsKey) {
      revokeOutputUrl(state.output);
      onStateChange({output:null,processing:false});
    } else if (state.processing) onStateChange({processing:false});
  },[settingsKey,state.output,state.processing,onStateChange,revokeOutputUrl]);

  const openLiveCamera = async () => {
    setCameraError('');
    const request = ++requestRef.current;
    if (document.featurePolicy?.allowsFeature('camera') === false || !navigator.mediaDevices?.getUserMedia) {
      setCameraError(tr('In-page camera unavailable. Choose a file or use Mobile Camera on supported devices.'));
      captureInputRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      if (request !== requestRef.current) {
        stream.getTracks().forEach(track=>track.stop());
        return;
      }
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current && streamRef.current === stream) videoRef.current.srcObject = stream;
      }, 40);
    } catch {
      if (request !== requestRef.current) return;
      setCameraError(tr('Camera unavailable or permission denied. Choose a file or use Mobile Camera.'));
      captureInputRef.current?.click();
    }
  };

  const captureFromLiveCamera = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        stopCameraStream();
        if (blob) {
          const f = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
          loadSelectedFile(f);
        }
      },
      'image/jpeg',
      0.92
    );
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
      onStateChange({ error: tr('Target KB range is invalid. Ensure 0 <= minKB <= maxKB.') });
      return;
    }

    const measure = beginMeasurement('processing_started', window.location.pathname);
    const token = opTokenRef.current + 1;
    opTokenRef.current = token;
    setStageLabel(tr('Validating parameters…'));
    onStateChange({ processing: true, error: '' });
    try {
      setStageLabel(tr('Preparing & resizing image…'));
      await new Promise((r) => setTimeout(r, 0));
      const processor = normalizedFormat === 'PNG' ? processImageToPng : processImageToTargetJpg;
      setStageLabel(
        normalizedFormat === 'PNG'
          ? tr('Encoding PNG output…')
          : tr('Compressing to {min}–{max} KB…', { min: minKB, max: maxKB })
      );
      const result = await processor({
        imageSrc: state.source.previewUrl,
        cropAreaPixels: state.croppedAreaPixels,
        rotationDeg: (state.rotation || 0) + (state.straightenDeg || 0),
        targetWidthPx: Math.round(targetWidthPx),
        targetHeightPx: Math.round(targetHeightPx),
        minKB,
        maxKB,
        dpi,
        stamp: allowStamp ? state.stamp : { enabled: false },
        brightnessPct: state.brightnessPct || 100,
        contrastPct: state.contrastPct || 100,
        alternatives: true,
        manualQuality: state.manualQuality ?? null,
      });

      if (result.canvas) {
        result.canvas.width = 0;
        result.canvas.height = 0;
      }

      if (opTokenRef.current !== token) {
        return;
      }

      setStageLabel(tr('Verifying dimensions & output size…'));
      await verifyImage(result.blob,fileExt === 'jpg'?'jpeg':'png',Math.round(targetWidthPx),Math.round(targetHeightPx));
      if (opTokenRef.current !== token) return;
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
          settingsKey, alternatives:result.alternatives,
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
      measure(result.inRange ? 'processing_success' : 'processing_failed', {
        outcome: result.inRange ? 'ok' : 'outside-range',
      });
    } catch (err) {
      if (opTokenRef.current !== token) {
        return;
      }
      measure('processing_failed', { errorCode: 'processing' });
      onStateChange({
        processing: false,
        error: translateImageMessage(err instanceof Error ? err.message : 'Image processing failed.', tr),
      });
    }
  };

  const handleDownload = () => {
    if (!state.output?.blob) return;
    const ext = state.output.formatLabel === 'PNG' ? 'png' : 'jpg';
    triggerBlobDownload(state.output.blob, `${filePrefix}.${ext}`);
    trackTool('download_completed', window.location.pathname);
  };

  const exactPixelsVerified =
    state.output &&
    state.output.width === Math.round(targetWidthPx) &&
    state.output.height === Math.round(targetHeightPx);
  const fullyVerified = Boolean(state.output?.inRange && exactPixelsVerified);

  return (
    <div className="image-editor space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          <p className="mt-1 text-xs text-slate-600">
            {tr('Target:')} <span className="font-semibold text-slate-800">{targetWidthPx} &times; {targetHeightPx} px</span>
            {' '}&bull;{' '}
            <span className="font-semibold text-slate-800">{minKB}&ndash;{maxKB} KB</span>
            {' '}&bull;{' '}
            <span>{tr('{dpi} DPI • Output .{extension}', { dpi: String(dpi), extension: fileExt })}</span>
          </p>
          {cameraError && !cameraOpen && <p role="status">{cameraError}</p>}
          {examSlug && documentType==='photo' && <p className="text-xs">{tr('File uploads only. Complete any required live capture on the official portal.')}</p>}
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
              {tr('Replace')}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {tr('Clear')}
            </button>
          </div>
        ) : null}
      </div>

      <input
        ref={captureInputRef}
        tabIndex={-1}
        aria-label={tr('Mobile Camera')}
        type="file"
        accept="image/*"
        capture="user"
        onChange={handleFileSelected}
        className="sr-only"
      />
      <input
        ref={fileInputRef}
        aria-label={tr('Upload {type} image', { type: tr(documentType) })}
        id={inputId}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif"
        onChange={handleFileSelected}
        className="sr-only"
      />

      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <div className="space-y-1.5">
            <span>{translateImageMessage(state.error, tr)}</span>
            {/heic|heif/i.test(state.error) ? (
              <div>
                <Link
                  to="/heic-to-jpg"
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-indigo-300 bg-white px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-300"
                >
                  {tr('Open HEIC to JPG Converter')} &rarr;
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {state.source &&
      (state.source.fileSize > 5 * 1024 * 1024 ||
        state.source.width * state.source.height > 10_000_000) ? (
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>
            {tr('Large image detected ({size}, {width}×{height} px). Processing stays local in your browser and speed depends on your device’s available memory and CPU.', { size: formatBytesToKb(state.source.fileSize), width: state.source.width, height: state.source.height })}
          </span>
        </div>
      ) : null}

      {state.processing && stageLabel ? (
        <p role="status" aria-live="polite" className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
          {tr('Stage:')} {stageLabel}
        </p>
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
          <UploadArt />
          <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
            {localBusy ? decodingHint || tr('Decoding image locally…') : tr('Upload {type} image', { type: tr(documentType) })}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <ClipboardPaste className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{tr('Drop, choose file, or paste (Ctrl+V) • JPG, PNG, WebP, HEIC/HEIF')}</span>
          </p>
          <BrowseAction />
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                openLiveCamera();
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              {tr('Take Photo (Camera Guide)')}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                captureInputRef.current?.click();
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              {tr('Mobile Camera')}
            </button>
          </div>
        </label>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Cropper & Controls */}
          <div className="workspace-panel space-y-4 lg:col-span-7">
            <div className="relative h-72 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 sm:h-80">
              <Cropper
                image={state.source.previewUrl}
                crop={state.crop}
                zoom={state.zoom}
                rotation={(state.rotation || 0) + (state.straightenDeg || 0)}
                aspect={effectiveAspect}
                style={{
                  mediaStyle: {
                    filter: `brightness(${state.brightnessPct || 100}%) contrast(${state.contrastPct || 100}%)`,
                  },
                }}
                onCropChange={(crop) => onStateChange({ crop })}
                onZoomChange={(zoom) => onStateChange({ zoom })}
                onRotationChange={(rotation) => onStateChange({ rotation })}
                onCropComplete={(_, croppedAreaPixels) =>
                  onStateChange({ croppedAreaPixels })
                }
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={editHistory.length === 0}
                  onClick={handleUndoEdit}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 font-semibold text-slate-700 disabled:opacity-40"
                >
                  <Undo2 className="h-3.5 w-3.5" aria-hidden="true" /> {tr('Undo')}
                </button>
                <button
                  type="button"
                  disabled={editFuture.length === 0}
                  onClick={handleRedoEdit}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 font-semibold text-slate-700 disabled:opacity-40"
                >
                  <Redo2 className="h-3.5 w-3.5" aria-hidden="true" /> {tr('Redo')}
                </button>
              </div>
              <button
                type="button"
                onClick={() =>
                  pushEdit({
                    crop: { x: 0, y: 0 },
                    zoom: 1,
                    rotation: 0,
                    straightenDeg: 0,
                    brightnessPct: 100,
                    contrastPct: 100,
                    manualQuality: null,
                  })
                }
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 font-semibold text-slate-600 hover:text-indigo-600"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> {tr('Reset Edits')}
              </button>
            </div>

            <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:bg-slate-800 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-700">
                  <label htmlFor={`${inputId}-zoom`} className="font-medium">
                    {tr('Zoom')}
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
                    {tr('Rotation')}
                  </label>
                  <span className="font-mono">{state.rotation}&deg;</span>
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={tr('Rotate left 90 degrees')}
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
                    className="min-w-0 w-full accent-indigo-600"
                  />
                  <button
                    type="button"
                    aria-label={tr('Rotate right 90 degrees')}
                    onClick={() => pushEdit({ rotation: (state.rotation + 90) % 360 })}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                  >
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-slate-700">
                  <label htmlFor={`${inputId}-straighten`} className="font-medium">
                    {tr('Fine Straighten')}
                  </label>
                  <span className="font-mono">{state.straightenDeg || 0}&deg;</span>
                </div>
                <input
                  id={`${inputId}-straighten`}
                  type="range"
                  min={-15}
                  max={15}
                  step={0.5}
                  value={state.straightenDeg || 0}
                  onChange={(e) => pushEdit({ straightenDeg: Number(e.target.value) })}
                  className="mt-1.5 w-full accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-slate-700">
                  <label htmlFor={`${inputId}-brightness`} className="font-medium">
                    {tr('Brightness / Contrast')}
                  </label>
                  <span className="font-mono">
                    {state.brightnessPct || 100}% / {state.contrastPct || 100}%
                  </span>
                </div>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <input
                    id={`${inputId}-brightness`}
                    aria-label={tr('Brightness')}
                    type="range"
                    min={70}
                    max={130}
                    step={2}
                    value={state.brightnessPct || 100}
                    onChange={(e) => pushEdit({ brightnessPct: Number(e.target.value) })}
                    className="min-w-0 w-full accent-indigo-600"
                  />
                  <input
                    aria-label={tr('Contrast')}
                    type="range"
                    min={70}
                    max={130}
                    step={2}
                    value={state.contrastPct || 100}
                    onChange={(e) => pushEdit({ contrastPct: Number(e.target.value) })}
                    className="min-w-0 w-full accent-indigo-600"
                  />
                </div>
              </div>

              {normalizedFormat === 'JPG' ? (
                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between text-xs text-slate-700">
                    <label htmlFor={`${inputId}-quality`} className="font-medium">
                      {tr('JPG Quality Mode')}
                    </label>
                    <span className="font-mono">
                      {state.manualQuality ? tr('Manual {percent}%', { percent: Math.round(state.manualQuality * 100) }) : tr('Auto (Binary Search)')}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => pushEdit({ manualQuality: null })}
                      className={`shrink-0 min-h-[36px] rounded-lg border px-2.5 text-xs font-semibold ${
                        !state.manualQuality ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {tr('Auto')}
                    </button>
                    <input
                      id={`${inputId}-quality`}
                      type="range"
                      min={40}
                      max={95}
                      step={5}
                      value={state.manualQuality ? Math.round(state.manualQuality * 100) : 85}
                      onChange={(e) => pushEdit({ manualQuality: Number(e.target.value) / 100 })}
                      className="min-w-0 w-full accent-indigo-600"
                    />
                  </div>
                </div>
              ) : null}
            </div>

            <ImageReview source={state.source} output={state.output} aspect={effectiveAspect} prefix={filePrefix}/>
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
                {tr('Source: {name} ({width}×{height} px, {size}, {format})', {
                  name: state.source.fileName,
                  width: state.source.width,
                  height: state.source.height,
                  size: formatBytesToKb(state.source.fileSize),
                  format: state.source.detectedFormat.toUpperCase(),
                })}
              </span>
            </div>
          </div>

          {/* Right: Generate, Preview & Download */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:bg-slate-800 lg:col-span-5">
            <div className="space-y-4">
              <button
                type="button"
                disabled={state.processing}
                onClick={handleProcess}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {state.processing
                  ? tr('Compressing & Verifying…')
                  : tr('Generate & Preview {format}', { format: normalizedFormat })}
              </button>

              {state.output ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-3">
                    <img
                      src={state.output.previewUrl}
                      alt={tr('{title} output preview', { title })}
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
                          <span>{tr('Technical Check Passed')}</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
                          <span>{tr('Outside Requested Range')}</span>
                        </>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] opacity-85">
                      {tr('Technical file check only — does not verify official eligibility or guarantee portal acceptance.')}
                    </p>
                    <p className="mt-1.5 leading-relaxed">{translateImageMessage(state.output.message, tr)}</p>
                    <dl className="mt-2.5 grid grid-cols-2 gap-2 border-t border-black/10 pt-2">
                      <div>
                        <dt className="text-[11px] opacity-75">{tr('Original Size')}</dt>
                        <dd className="font-semibold">
                          {formatBytesToKb(state.source.fileSize)} ({state.source.width}&times;{state.source.height})
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] opacity-75">{tr('Actual Size')}</dt>
                        <dd className="font-semibold">{state.output.actualKB} KB</dd>
                      </div>
                      <div>
                        <dt className="text-[11px] opacity-75">{tr('Output Pixels')}</dt>
                        <dd className="font-semibold">
                          {state.output.width} &times; {state.output.height} px
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] opacity-75">{tr('Format & DPI')}</dt>
                        <dd className="font-semibold">
                          {state.output.formatLabel || 'JPG'}
                          {state.output.dpi ? ` • ${state.output.dpi} DPI` : ''}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] opacity-75">{tr('Quality Used')}</dt>
                        <dd className="font-semibold">{Math.round(state.output.qualityUsed * 100)}%</dd>
                      </div>
                    </dl>

                    {/* Technical Pass/Fail File Check Checklist */}
                    <ul className="mt-3 space-y-1 border-t border-black/10 pt-2.5 text-[11px]">
                      <li className="flex items-center gap-1.5">
                        {exactPixelsVerified ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                        )}
                        <span>
                          {tr('Dimensions match {width}×{height} px', { width: Math.round(targetWidthPx), height: Math.round(targetHeightPx) })}
                        </span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        {state.output.inRange ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                        )}
                        <span>
                          {tr('File weight {actual} KB within {min}–{max} KB', { actual: state.output.actualKB, min: minKB, max: maxKB })}
                        </span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        <span>
                          {tr('Genuine .{ext} bytes & {dpi} DPI metadata', { ext: fileExt, dpi: state.output.dpi || dpi })}
                        </span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        <span>{tr('Metadata removed (EXIF / GPS / device tags stripped)')}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-xs text-slate-500 dark:bg-slate-900">
                  {tr('Adjust crop, zoom, rotation, or Name & Date strip, then click')}{' '}
                  <span className="font-semibold text-slate-700">
                    {tr('Generate & Preview {format}', { format: normalizedFormat })}
                  </span>{' '}
                  {tr('to check technical file size and dimensions before downloading.')}
                </div>
              )}
            </div>

            {state.output ? (
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>
                  {fullyVerified ? tr('Download') : tr('Download outside target')} {filePrefix}.{state.output.formatLabel === 'PNG' ? 'png' : 'jpg'}
                </span>
              </button>
            ) : null}
          </div>
        </div>
      )}
      {cameraOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tr('Camera Capture with Face Framing Guide')}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
        >
          <div className="w-full max-w-md space-y-3 rounded-2xl bg-white p-4 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                {tr('Align Face Inside Oval Guide')}
              </h4>
              <button
                type="button"
                aria-label={tr('Close camera')}
                onClick={stopCameraStream}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {cameraError ? <p className="text-xs text-rose-600">{cameraError}</p> : null}
            <div className="relative overflow-hidden rounded-xl bg-black">
              <video ref={videoRef} autoPlay playsInline muted className="h-72 w-full object-cover" />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-48 w-36 rounded-full border-2 border-dashed border-emerald-400/90" />
              </div>
            </div>
            <button
              type="button"
              onClick={captureFromLiveCamera}
              className="min-h-[44px] w-full rounded-xl bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              {tr('Capture Photo')}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
