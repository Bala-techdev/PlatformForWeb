import { useCopy } from '../locales/useCopy.js';
import { translateImageMessage } from '../locales/imageMessages.js';
import {useLocation} from 'react-router-dom';
import {takeFile} from '../utils/smartFix/handoff.js';
import { verifyImage } from '../utils/imageReview.js';
import { UploadArt, BrowseAction } from './ToolWorkspace.jsx';
import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Trash2,
} from 'lucide-react';
import { decodeImageToSource, joinPhotoAndSignature } from '../utils/imageProcessor.js';
import { triggerBlobDownload } from '../utils/download.js';

/**
 * Photo + Signature Joiner supporting vertical & horizontal layouts,
 * adjustable spacing/margins, custom background color, and custom output dimensions.
 */
export function PhotoSignatureJoinerTool() {
  const tr = useCopy();
  const transfer = useLocation().state?.transfer;
  const photoInputId = useId();
  const sigInputId = useId();

  const [photo, setPhoto] = useState(null);
  const [signature, setSignature] = useState(null);
  const [layout, setLayout] = useState('vertical');
  const [spacingPx, setSpacingPx] = useState(16);
  const [marginPx, setMarginPx] = useState(20);
  const [backgroundColor, setBackgroundColor] = useState('#FFFFFF');
  const [useCustomSize, setUseCustomSize] = useState(false);
  const [customWidthPx, setCustomWidthPx] = useState(400);
  const [customHeightPx, setCustomHeightPx] = useState(560);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const cleanupRef = useRef({});
  useEffect(()=>{
    const old = cleanupRef.current.result;
    if (old?.previewUrl) URL.revokeObjectURL(old.previewUrl);
    setResult(null);
  },[layout,spacingPx,marginPx,backgroundColor,useCustomSize,customWidthPx,customHeightPx]);
  useEffect(() => {
    cleanupRef.current = { photo, signature, result };
  }, [photo, signature, result]);

  useEffect(() => {
    return () => {
      cleanupRef.current.photo?.revoke?.();
      cleanupRef.current.signature?.revoke?.();
      if (cleanupRef.current.result?.previewUrl) {
        URL.revokeObjectURL(cleanupRef.current.result.previewUrl);
      }
    };
  }, []);

  useEffect(()=>{
    if (!transfer) return;
    let active=true;
    const timer=setTimeout(async()=>{
      const file=takeFile(transfer,'photo-signature-joiner');
      if (!file) return;
      try {
        const decoded=await decodeImageToSource(file);
        if (active && !cleanupRef.current.signature) setSignature({...decoded,fileName:file.name});
        else decoded.revoke?.();
      } catch {
        if (active) setError("Could not decode the cleaned signature. Choose a PNG or JPEG.");
      }
    },0);
    return ()=>{active=false; clearTimeout(timer);};
  },[transfer]);

  const handleSelectImage = (setter, current) => async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setError('');
    try {
      const decoded = await decodeImageToSource(file);
      if (current?.revoke) current.revoke();
      if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);
      setter({ ...decoded, fileName: file.name });
      setResult(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to decode selected image.');
    }
  };

  const clearSlot = (setter, current) => {
    if (current?.revoke) current.revoke();
    setter(null);
    if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);
    setResult(null);
  };

  const handleCombine = async () => {
    if (!photo?.previewUrl || !signature?.previewUrl) {
      setError("Upload both a photograph and a signature first.");
      return;
    }

    setBusy(true);
    setError('');
    try {
      const joined = await joinPhotoAndSignature({
        photoSrc: photo.previewUrl,
        signatureSrc: signature.previewUrl,
        layout,
        spacingPx,
        marginPx,
        backgroundColor,
        customWidthPx: useCustomSize ? customWidthPx : null,
        customHeightPx: useCustomSize ? customHeightPx : null,
      });

      if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);
      await verifyImage(joined.blob,'jpeg',joined.width,joined.height);
      const previewUrl = URL.createObjectURL(joined.blob);
      setResult({ ...joined, previewUrl });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join photo and signature.');
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = () => {
    if (!result?.blob) return;
    triggerBlobDownload(result.blob, `photo-signature-${result.width}x${result.height}.jpg`);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 space-y-6">
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <span>{translateImageMessage(error, tr)}</span>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Photo Upload Card */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">{tr("1. Photograph")}</h2>
            {photo ? (
              <button
                type="button"
                onClick={() => clearSlot(setPhoto, photo)}
                className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />{tr("Remove") + " "}</button>
            ) : null}
          </div>

          <input
            id={photoInputId}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif"
            onChange={handleSelectImage(setPhoto, photo)}
            className="sr-only"
          />

          {!photo ? (
            <label
              htmlFor={photoInputId}
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-7 text-center hover:border-indigo-400"
            >
              <UploadArt />
              <span className="mt-2 text-xs font-semibold text-slate-800">{tr("Upload Photo")}</span>
              <BrowseAction />
            </label>
          ) : (
            <div className="space-y-2">
              <img
                src={photo.previewUrl}
                alt={tr("Uploaded photograph")}
                className="h-40 w-full rounded-lg border border-slate-200 bg-white object-contain"
              />
              <p className="truncate text-[11px] text-slate-500">
                {photo.fileName} ({photo.width}&times;{photo.height}{" " + tr("px)") + " "}</p>
            </div>
          )}
        </div>

        {/* Signature Upload Card */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">{tr("2. Signature")}</h2>
            {signature ? (
              <button
                type="button"
                onClick={() => clearSlot(setSignature, signature)}
                className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />{tr("Remove") + " "}</button>
            ) : null}
          </div>

          <input
            id={sigInputId}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif"
            onChange={handleSelectImage(setSignature, signature)}
            className="sr-only"
          />

          {!signature ? (
            <label
              htmlFor={sigInputId}
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-7 text-center hover:border-indigo-400"
            >
              <UploadArt />
              <span className="mt-2 text-xs font-semibold text-slate-800">{tr("Upload Signature")}</span>
              <BrowseAction />
            </label>
          ) : (
            <div className="space-y-2">
              <img
                src={signature.previewUrl}
                alt={tr("Uploaded signature")}
                className="h-40 w-full rounded-lg border border-slate-200 bg-white object-contain"
              />
              <p className="truncate text-[11px] text-slate-500">
                {signature.fileName} ({signature.width}&times;{signature.height}{" " + tr("px)") + " "}</p>
            </div>
          )}
        </div>
      </div>

      {/* Layout & Dimension Controls */}
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <span className="block text-xs font-medium text-slate-700">{tr("Layout Orientation")}</span>
          <div className="mt-1.5 flex gap-2">
            {['vertical', 'horizontal'].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setLayout(opt)}
                className={`min-h-[38px] flex-1 rounded-lg border px-3 text-xs font-semibold capitalize ${
                  layout === opt
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                {tr(opt)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="joiner-spacing" className="block text-xs font-medium text-slate-700">{tr("Spacing Between (")}{spacingPx}{" " + tr("px)") + " "}</label>
          <input
            id="joiner-spacing"
            type="range"
            min={0}
            max={80}
            value={spacingPx}
            onChange={(e) => setSpacingPx(Number(e.target.value))}
            className="mt-3 w-full accent-indigo-600"
          />
        </div>

        <div>
          <label htmlFor="joiner-margin" className="block text-xs font-medium text-slate-700">{tr("Outer Margin (")}{marginPx}{" " + tr("px)") + " "}</label>
          <input
            id="joiner-margin"
            type="range"
            min={0}
            max={80}
            value={marginPx}
            onChange={(e) => setMarginPx(Number(e.target.value))}
            className="mt-3 w-full accent-indigo-600"
          />
        </div>

        <div>
          <label htmlFor="joiner-bg" className="block text-xs font-medium text-slate-700">{tr("Background Color") + " "}</label>
          <div className="mt-1.5 flex items-center gap-2">
            <input
              id="joiner-bg"
              type="color"
              value={backgroundColor}
              onChange={(e) => setBackgroundColor(e.target.value)}
              className="h-9 w-12 cursor-pointer rounded border border-slate-300 bg-white p-0.5"
            />
            <span className="font-mono text-xs text-slate-700">{backgroundColor.toUpperCase()}</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
          <input
            type="checkbox"
            checked={useCustomSize}
            onChange={(e) => setUseCustomSize(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600"
          />
          <span>{tr("Specify exact custom output dimensions (px)")}</span>
        </label>

        {useCustomSize ? (
          <div className="grid max-w-md grid-cols-2 gap-3">
            <div>
              <label htmlFor="joiner-custom-w" className="block text-xs font-medium text-slate-700">{tr("Output Width (px)") + " "}</label>
              <input
                id="joiner-custom-w"
                type="number"
                min={50}
                max={4000}
                value={customWidthPx}
                onChange={(e) => setCustomWidthPx(Math.max(50, Number(e.target.value) || 50))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label htmlFor="joiner-custom-h" className="block text-xs font-medium text-slate-700">{tr("Output Height (px)") + " "}</label>
              <input
                id="joiner-custom-h"
                type="number"
                min={50}
                max={4000}
                value={customHeightPx}
                onChange={(e) => setCustomHeightPx(Math.max(50, Number(e.target.value) || 50))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>
        ) : null}
      </div>

      <button
        type="button"
        disabled={busy || !photo || !signature}
        onClick={handleCombine}
        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 sm:w-auto"
      >
        {busy ? tr("Joining Images...") : tr("Generate Combined Preview")}
      </button>

      {result ? (
        <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-900">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />{tr("Combined Image Ready") + " "}</span>
            <span className="font-mono">
              {result.width} &times; {result.height}{" " + tr("px •") + " "}{result.actualKB}{" " + tr("KB JPG ·") + " "}{result.blob.size}{" " + tr("bytes") + " "}</span>
          </div>

          <div className="flex justify-center rounded-xl border border-slate-200 bg-white p-3">
            <img
              src={result.previewUrl}
              alt={tr("Combined photo and signature preview")}
              className="max-h-72 w-auto rounded object-contain"
            />
          </div>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-indigo-600 bg-white px-5 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />{tr("Download Combined JPG") + " "}</button>
        </div>
      ) : null}
    </section>
  );
}
