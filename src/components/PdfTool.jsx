import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FileText,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  buildCompressedCertificatePdf,
  decodeCertificateImage,
} from '../utils/pdfProcessor.js';
import { triggerBlobDownload } from '../utils/download.js';
import { formatBytesToKb } from '../utils/validation.js';

const PRESET_PDF_TARGETS = [100, 200, 500];

/**
 * Certificate Image-to-PDF & Adaptive PDF Compressor powered by lazy-loaded pdf-lib.
 */
export function PdfTool() {
  const inputId = useId();
  const pagesRef = useRef([]);
  const [pages, setPages] = useState([]); // Array<{ id, file, name, sizeBytes, width, height, previewUrl, revoke }>

  useEffect(() => {
    pagesRef.current = pages;
  }, [pages]);

  useEffect(() => {
    return () => {
      pagesRef.current.forEach((p) => p.revoke?.());
    };
  }, []);
  const [targetKB, setTargetKB] = useState(200);
  const [useCustomTarget, setUseCustomTarget] = useState(false);
  const [customKB, setCustomKB] = useState(300);
  const [processing, setProcessing] = useState(false);
  const [progressInfo, setProgressInfo] = useState(null);
  const [error, setError] = useState('');
  const [pdfResult, setPdfResult] = useState(null);

  const effectiveTargetKB = useCustomTarget ? customKB : targetKB;

  const handleFilesAdded = async (event) => {
    const selected = Array.from(event.target.files || []);
    event.target.value = '';
    if (selected.length === 0) return;

    setError('');
    const added = [];
    const errors = [];

    for (const file of selected) {
      try {
        const decoded = await decodeCertificateImage(file);
        added.push({
          id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          name: file.name,
          sizeBytes: file.size,
          width: decoded.width,
          height: decoded.height,
          previewUrl: decoded.previewUrl,
          revoke: decoded.revoke,
        });
      } catch (err) {
        errors.push(`${file.name}: ${err instanceof Error ? err.message : 'Unsupported file'}`);
      }
    }

    if (added.length > 0) {
      setPages((prev) => [...prev, ...added]);
      setPdfResult(null);
    }
    if (errors.length > 0) {
      setError(errors.join(' '));
    }
  };

  const movePage = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= pages.length) return;
    setPages((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(targetIndex, 0, item);
      return next;
    });
    setPdfResult(null);
  };

  const removePage = (id) => {
    setPages((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target?.revoke) target.revoke();
      return prev.filter((p) => p.id !== id);
    });
    setPdfResult(null);
  };

  const clearAll = () => {
    pages.forEach((p) => p.revoke?.());
    setPages([]);
    setPdfResult(null);
    setError('');
    setProgressInfo(null);
  };

  const handleGeneratePdf = async () => {
    if (pages.length === 0) {
      setError('Upload at least one JPG or PNG certificate image first.');
      return;
    }
    if (!effectiveTargetKB || effectiveTargetKB < 10) {
      setError('Please choose a target PDF size of at least 10 KB.');
      return;
    }

    setProcessing(true);
    setError('');
    setProgressInfo(null);

    try {
      const result = await buildCompressedCertificatePdf(pages, {
        targetKB: effectiveTargetKB,
        onProgress: (info) => setProgressInfo(info),
      });
      setPdfResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate A4 PDF.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadPdf = () => {
    if (!pdfResult?.blob) return;
    triggerBlobDownload(pdfResult.blob, `examsnap-certificates-${effectiveTargetKB}kb.pdf`);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Certificate Image to A4 PDF &amp; Compressor
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Upload JPG or PNG certificates, reorder pages, select a target size, and verify actual final PDF bytes locally.
            </p>
          </div>
          {pages.length > 0 ? (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear All ({pages.length})
            </button>
          ) : null}
        </div>

        <input
          id={inputId}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,image/jpeg,image/png"
          onChange={handleFilesAdded}
          className="sr-only"
        />

        {error ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        <label
          htmlFor={inputId}
          className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50/30"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Upload className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mt-2.5 text-sm font-semibold text-slate-900">
            Add JPG or PNG certificate images
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Select one or multiple scans at once. Never uploaded to any server.
          </p>
        </label>

        {pages.length > 0 ? (
          <div className="mt-6 space-y-3">
            <h3 className="text-sm font-semibold text-slate-800">
              A4 Page Order &amp; Thumbnails ({pages.length} page{pages.length === 1 ? '' : 's'})
            </h3>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pages.map((item, idx) => (
                <li
                  key={item.id}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3"
                >
                  <div className="flex h-20 w-14 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-200 bg-white p-1 shadow-xs">
                    <img
                      src={item.previewUrl}
                      alt={`Page ${idx + 1}: ${item.name}`}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-indigo-700">A4 Page {idx + 1}</p>
                    <p className="truncate text-xs font-medium text-slate-800">{item.name}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {item.width}&times;{item.height} px &bull; {formatBytesToKb(item.sizeBytes)}
                    </p>
                    <div className="mt-2 flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => movePage(idx, -1)}
                        aria-label={`Move page ${idx + 1} up`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === pages.length - 1}
                        onClick={() => movePage(idx, 1)}
                        aria-label={`Move page ${idx + 1} down`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removePage(item.id)}
                        aria-label={`Remove page ${idx + 1}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-slate-200 bg-white text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-3 lg:col-span-7">
            <h3 className="text-sm font-semibold text-slate-900">Target Maximum PDF Size</h3>
            <div className="flex flex-wrap items-center gap-2">
              {PRESET_PDF_TARGETS.map((presetKb) => (
                <button
                  key={presetKb}
                  type="button"
                  onClick={() => {
                    setUseCustomTarget(false);
                    setTargetKB(presetKb);
                  }}
                  className={`min-h-[40px] rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                    !useCustomTarget && targetKB === presetKb
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {presetKb} KB
                </button>
              ))}
              <button
                type="button"
                onClick={() => setUseCustomTarget(true)}
                className={`min-h-[40px] rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                  useCustomTarget
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Custom KB
              </button>
            </div>

            {useCustomTarget ? (
              <div className="max-w-xs">
                <label htmlFor="custom-pdf-kb" className="block text-xs font-medium text-slate-700">
                  Custom Target PDF Size (KB)
                </label>
                <input
                  id="custom-pdf-kb"
                  type="number"
                  min={20}
                  max={10000}
                  value={customKB}
                  onChange={(e) => setCustomKB(Math.max(10, Number(e.target.value) || 10))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500"
                />
              </div>
            ) : null}
          </div>

          <div className="space-y-3 lg:col-span-5">
            <button
              type="button"
              disabled={processing || pages.length === 0}
              onClick={handleGeneratePdf}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>
                {processing
                  ? `Compressing PDF (Pass ${progressInfo?.attempt || 1})...`
                  : 'Generate & Verify A4 PDF'}
              </span>
            </button>

            {pdfResult ? (
              <div className="space-y-3">
                <div
                  className={`rounded-xl border p-3.5 text-xs ${
                    pdfResult.withinTarget
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-amber-200 bg-amber-50 text-amber-900'
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold">
                    {pdfResult.withinTarget ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                        <span>Verified PDF Below Target</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
                        <span>Exceeds Target Size (Not Verified)</span>
                      </>
                    )}
                  </div>
                  <p className="mt-1.5 leading-relaxed">{pdfResult.message}</p>
                  <p className="mt-1 text-[11px] opacity-80">
                    Measured final PDF: {pdfResult.actualKB} KB ({pdfResult.sizeBytes} bytes) &bull;{' '}
                    {pdfResult.pageCount} A4 page{pdfResult.pageCount === 1 ? '' : 's'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-indigo-600 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-sm hover:bg-indigo-50"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download Final PDF ({pdfResult.actualKB} KB)</span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
