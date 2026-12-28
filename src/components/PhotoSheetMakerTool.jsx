import { useCopy } from '../locales/useCopy.js';
import { translateImageMessage } from '../locales/imageMessages.js';
import {printEstimate} from '../utils/imageReview.js';
import { UploadArt, BrowseAction } from './ToolWorkspace.jsx';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Printer,
  Trash2,
} from 'lucide-react';
import { decodeImageToSource } from '../utils/imageProcessor.js';
import {
  buildPhotoSheetPdf,
  calculatePhotoSheetLayout,
} from '../utils/pdfProcessor.js';
import { triggerBlobDownload } from '../utils/download.js';

const PHOTO_SIZE_PRESETS = [
  { id: '35x45', label: '35 x 45 mm (Indian / Schengen)', widthMm: 35, heightMm: 45 },
  { id: '2x2in', label: '50.8 x 50.8 mm (2x2 in US)', widthMm: 50.8, heightMm: 50.8 },
  { id: '25x35', label: '25 x 35 mm (PAN / Stamp)', widthMm: 25, heightMm: 35 },
];

/**
 * Print-ready Passport Photo Sheet Maker (A4 & 4x6 inch PDF).
 */
export function PhotoSheetMakerTool() {
  const tr = useCopy();
  const inputId = useId();
  const photoRef = useRef(null);
  const [photo, setPhoto] = useState(null);

  useEffect(() => {
    photoRef.current = photo;
  }, [photo]);

  useEffect(() => {
    return () => {
      photoRef.current?.revoke?.();
    };
  }, []);
  const [paperSize, setPaperSize] = useState('a4'); // 'a4' | '4x6'
  const [orientation, setOrientation] = useState('portrait');
  const [sizePresetId, setSizePresetId] = useState('35x45');
  const [copies, setCopies] = useState(8);
  const [marginMm, setMarginMm] = useState(8);
  const [gapMm, setGapMm] = useState(4);
  const [dpi, setDpi] = useState(300);
  const [cutGuides, setCutGuides] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const selectedSize =
    PHOTO_SIZE_PRESETS.find((p) => p.id === sizePresetId) || PHOTO_SIZE_PRESETS[0];

  const sheetPreview = useMemo(
    () =>
      calculatePhotoSheetLayout({
        paperSize,
        orientation,
        marginMm,
        gapMm,
        photoWidthMm: selectedSize.widthMm,
        photoHeightMm: selectedSize.heightMm,
      }),
    [paperSize, orientation, marginMm, gapMm, selectedSize]
  );

  const [price,setPrice] = useState(10);
  const [setup,setSetup] = useState(0);
  const other = orientation === 'portrait' ? 'landscape' : 'portrait';
  const alternative = calculatePhotoSheetLayout({
    paperSize, orientation:other, marginMm, gapMm,
    photoWidthMm:selectedSize.widthMm, photoHeightMm:selectedSize.heightMm,
  });
  const cost = printEstimate(copies,sheetPreview.perSheetCapacity,price,setup);
  useEffect(()=>setResult(null),[orientation,paperSize,copies,marginMm,gapMm,sizePresetId,dpi,cutGuides]);
  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setError('');
    try {
      const decoded = await decodeImageToSource(file);
      if (photo?.revoke) photo.revoke();
      setPhoto({ ...decoded, fileName: file.name });
      setResult(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to decode photograph.');
    }
  };

  const handleGenerate = async () => {
    if (!photo?.previewUrl) {
      setError("Upload a passport photograph first.");
      return;
    }

    setBusy(true);
    setError('');
    try {
      const pdf = await buildPhotoSheetPdf({
        photoUrl: photo.previewUrl,
        paperSize,
        orientation,
        copies,
        marginMm,
        gapMm,
        photoWidthMm: selectedSize.widthMm,
        photoHeightMm: selectedSize.heightMm,
        dpi,
        cutGuides,
        preserveAspect: true,
      });
      setResult(pdf);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build print sheet PDF.');
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = () => {
    if (!result?.blob) return;
    triggerBlobDownload(
      result.blob,
      `formzilo-sheet-${paperSize}-${copies}copies-${dpi}dpi.pdf`
    );
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 space-y-6">
      <input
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
          <span>{translateImageMessage(error, tr)}</span>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          {!photo ? (
            <label
              htmlFor={inputId}
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center hover:border-indigo-400"
            >
              <UploadArt />
              <p className="mt-2.5 text-sm font-semibold text-slate-900">{tr("Upload Passport Photograph") + " "}</p>
              <p className="mt-1 text-xs text-slate-500">{tr("Aspect ratio is preserved automatically without stretching.") + " "}</p>
              <BrowseAction />
            </label>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="truncate text-xs font-semibold text-slate-800">{photo.fileName}</p>
                <button
                  type="button"
                  onClick={() => {
                    photo.revoke?.();
                    setPhoto(null);
                    setResult(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />{tr("Remove") + " "}</button>
              </div>
              <img
                src={photo.previewUrl}
                alt={tr("Source passport photo")}
                className="mx-auto max-h-48 rounded-lg border border-slate-200 bg-white object-contain"
              />
              <p className="text-center text-[11px] text-slate-500">{tr("Original:") + " "}{photo.width}&times;{photo.height} px
              </p>
            </div>
          )}

          {/* Live Grid Capacity Preview */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-700 space-y-1.5">
            <p className="font-semibold text-slate-900">{tr("Sheet Layout Summary")}</p>
            {alternative.perSheetCapacity>sheetPreview.perSheetCapacity ?
              <button type="button" className="min-h-11 underline" onClick={()=>setOrientation(other)}>{tr('Fit {count} per sheet using {orientation}', { count: String(alternative.perSheetCapacity), orientation: tr(other) })}</button>
              : <p>{tr("Best grid capacity of both orientations with these margins.")}</p>}
            <p>{tr("Print at 100% scale. Check one copy with a ruler. The image fits inside the slot and may leave margins.")}</p>
            <fieldset className="space-y-2">
              <legend>{tr("Estimated print cost · editable example rates")}</legend>
              <label className="block">{tr("₹ per sheet") + " "}<input className="w-20 rounded border bg-transparent p-2" type="number" min="0" step="0.01" value={price} onChange={e=>setPrice(Number(e.target.value))}/></label>
              <label className="block">{tr("₹ setup fee") + " "}<input className="w-20 rounded border bg-transparent p-2" type="number" min="0" step="0.01" value={setup} onChange={e=>setSetup(Number(e.target.value))}/></label>
              <output>{cost ? tr('₹{total} total · ₹{each} per copy', { total: cost.total.toFixed(2), each: (cost.total / copies).toFixed(2) }) : tr("Check the grid and rates.")}</output>
            </fieldset>
            <p>{tr("Grid:") + " "}<span className="font-semibold">{sheetPreview.cols}{" " + tr("cols ×") + " "}{sheetPreview.rows}{" " + tr("rows")}</span>{' '}
              ({sheetPreview.perSheetCapacity}{" " + tr("photos per") + " "}{paperSize.toUpperCase()}{" " + tr("page)") + " "}</p>
            <p>{tr("Pages needed for") + " "}{copies}{" " + tr("copies:")}{' '}
              <span className="font-semibold">
                {sheetPreview.perSheetCapacity > 0
                  ? Math.ceil(copies / sheetPreview.perSheetCapacity)
                  : 'N/A'}
              </span>
            </p>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <span className="block text-xs font-medium text-slate-700">{tr("Paper Size")}</span>
              <div className="mt-1.5 flex gap-2">
                {[
                  { id: 'a4', label: 'A4 (210x297 mm)' },
                  { id: '4x6', label: '4x6 inch' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaperSize(opt.id)}
                    className={`min-h-[40px] flex-1 rounded-xl border px-3 text-xs font-semibold ${
                      paperSize === opt.id
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {tr(opt.label)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700">{tr("Orientation")}</span>
              <div className="mt-1.5 flex gap-2">
                {['portrait', 'landscape'].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setOrientation(opt)}
                    className={`min-h-[40px] flex-1 rounded-xl border px-3 text-xs font-semibold capitalize ${
                      orientation === opt
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {tr(opt)}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="sheet-photo-size" className="block text-xs font-medium text-slate-700">{tr("Print Photo Size") + " "}</label>
              <select
                id="sheet-photo-size"
                value={sizePresetId}
                onChange={(e) => setSizePresetId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {PHOTO_SIZE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {tr(p.label)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sheet-copies" className="block text-xs font-medium text-slate-700">{tr("Number of Copies (1–60)") + " "}</label>
              <input
                id="sheet-copies"
                type="number"
                min={1}
                max={60}
                value={copies}
                onChange={(e) => setCopies(Math.max(1, Math.min(60, Number(e.target.value) || 1)))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="sheet-dpi" className="block text-xs font-medium text-slate-700">{tr("Print DPI") + " "}</label>
              <select
                id="sheet-dpi"
                value={dpi}
                onChange={(e) => setDpi(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value={200}>{tr("200 DPI")}</option>
                <option value={300}>{tr("300 DPI (Recommended)")}</option>
                <option value={600}>{tr("600 DPI (High Detail)")}</option>
              </select>
            </div>

            <div>
              <label htmlFor="sheet-margin" className="block text-xs font-medium text-slate-700">{tr("Print Margin (")}{marginMm}{" " + tr("mm)") + " "}</label>
              <input
                id="sheet-margin"
                type="range"
                min={3}
                max={25}
                value={marginMm}
                onChange={(e) => setMarginMm(Number(e.target.value))}
                className="mt-2.5 w-full accent-indigo-600"
              />
            </div>

            <div>
              <label htmlFor="sheet-gap" className="block text-xs font-medium text-slate-700">{tr("Gap Between Photos (")}{gapMm}{" " + tr("mm)") + " "}</label>
              <input
                id="sheet-gap"
                type="range"
                min={0}
                max={12}
                value={gapMm}
                onChange={(e) => setGapMm(Number(e.target.value))}
                className="mt-2.5 w-full accent-indigo-600"
              />
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={cutGuides}
              onChange={(e) => setCutGuides(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            <span>{tr("Include corner cut guides")}</span>
          </label>

          <button
            type="button"
            disabled={busy || !photo}
            onClick={handleGenerate}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>{busy ? tr("Generating Print Sheet PDF...") : tr("Generate Print-Ready PDF")}</span>
          </button>

          {result ? (
            <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                <span>{tr("Print-Ready PDF Verified")}</span>
              </div>
              <p>
                {tr('{copies} copies across {pages} {paper} {pageLabel} ({cols}×{rows} grid at {dpi} DPI) • {size} KB.', {
                  copies: result.copiesPlaced,
                  pages: result.pageCount,
                  paper: result.paperSize.toUpperCase(),
                  pageLabel: tr(result.pageCount === 1 ? 'page' : 'pages'),
                  cols: result.cols,
                  rows: result.rows,
                  dpi: result.dpi,
                  size: result.actualKB,
                })}
              </p>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-indigo-600 bg-white px-5 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />{tr("Download Print Sheet PDF (")}{result.actualKB}{" " + tr("KB)") + " "}</button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
