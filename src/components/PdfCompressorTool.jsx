import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Archive,
  Download,
  FileText,
  Layers,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { FileDropZone } from './FileDropZone.jsx';
import { triggerHaptic } from '../utils/haptics.js';
import {
  BeforeAfterSizeBar,
  DocumentPrivacyBanner,
  DocumentToolErrorBoundary,
  LargeFileWarning,
  ProcessingProgressBar,
  ToolErrorAlert,
  formatBytesCompact,
} from './DocumentToolShell.jsx';
import {
  compressPdfLight,
  compressPdfStrong,
  renderPdfThumbnails,
} from '../utils/pdfCompressorEngine.js';
import { verifyPdfOutputIntegrity } from '../utils/pdfProcessor.js';
import { triggerBlobDownload } from '../utils/download.js';

const TARGET_PRESETS_KB = [
  { label: '50 KB', kb: 50 },
  { label: '100 KB', kb: 100 },
  { label: '200 KB', kb: 200 },
  { label: '500 KB', kb: 500 },
  { label: '1 MB', kb: 1024 },
  { label: '2 MB', kb: 2048 },
];

export function PdfCompressorTool({ defaultTargetKb = 200 }) {
  const [files, setFiles] = useState([]); // [{ file, bytes, sizeBytes }]
  const [mode, setMode] = useState('strong'); // 'light' | 'strong'
  const [targetKb, setTargetKb] = useState(defaultTargetKb);
  const [thumbnails, setThumbnails] = useState([]); // for single-file page preview
  const [pageOps, setPageOps] = useState([]); // [{ pageNumber, rotate, deleted }]
  const [loadingThumbs, setLoadingThumbs] = useState(false);

  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null); // { blob, filename, originalBytes, resultBytes, details, isZip }

  const abortRef = useRef(null);

  useEffect(() => {
    setTargetKb(defaultTargetKb);
  }, [defaultTargetKb]);

  const handleFilesSelected = async (incoming) => {
    setError('');
    setResult(null);
    const pdfs = incoming.filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );
    if (pdfs.length === 0) {
      setError('Please select one or more valid .pdf files.');
      return;
    }

    const loaded = [];
    for (const file of pdfs) {
      const buf = await file.arrayBuffer();
      loaded.push({ file, bytes: new Uint8Array(buf), sizeBytes: file.size });
    }
    setFiles(loaded);
    setThumbnails([]);
    setPageOps([]);

    if (loaded.length === 1) {
      setLoadingThumbs(true);
      try {
        const { thumbnails: thumbs, pageCount } = await renderPdfThumbnails(loaded[0].bytes, {
          maxThumbWidth: 160,
        });
        setThumbnails(thumbs);
        setPageOps(
          Array.from({ length: pageCount }, (_, i) => ({
            pageNumber: i + 1,
            rotate: 0,
            deleted: false,
          }))
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to preview PDF pages.');
      } finally {
        setLoadingThumbs(false);
      }
    }
  };

  const togglePageDelete = (pageNumber) => {
    setPageOps((prev) =>
      prev.map((op) => (op.pageNumber === pageNumber ? { ...op, deleted: !op.deleted } : op))
    );
  };

  const rotatePage = (pageNumber) => {
    setPageOps((prev) =>
      prev.map((op) =>
        op.pageNumber === pageNumber ? { ...op, rotate: (op.rotate + 90) % 360 } : op
      )
    );
  };

  const handleCancel = () => {
    abortRef.current?.abort();
  };

  const handleCompress = async () => {
    if (files.length === 0) return;
    setError('');
    setResult(null);
    setProcessing(true);
    setProgress(5);
    setStatusText('Starting local compression...');

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      if (files.length === 1) {
        const item = files[0];
        const res =
          mode === 'light'
            ? await compressPdfLight(item.bytes, {
                pageOps,
                signal: controller.signal,
                onProgress: (p, txt) => {
                  setProgress(p);
                  if (txt) setStatusText(txt);
                },
              })
            : await compressPdfStrong(item.bytes, {
                targetKb: Math.max(15, Number(targetKb) || 200),
                pageOps,
                signal: controller.signal,
                onProgress: (p, txt) => {
                  setProgress(p);
                  if (txt) setStatusText(txt);
                },
              });

        const blob = new Blob([res.bytes], { type: 'application/pdf' });
        const verification = await verifyPdfOutputIntegrity(blob, {
          expectedPageCount: res.pageCount,
        });
        if (!verification.valid) {
          throw new Error(verification.error || 'Compressed PDF failed integrity verification.');
        }
        const baseName = item.file.name.replace(/\.pdf$/i, '');
        setResult({
          blob,
          filename: `${baseName}-compressed.pdf`,
          originalBytes: item.sizeBytes,
          resultBytes: res.bytes.byteLength,
          isZip: false,
          reachable: res.reachable,
          quality: res.quality,
          scale: res.scale,
          mode: res.mode,
          pageCount: res.pageCount,
          verification,
        });
      } else {
        const JSZip = (await import('jszip')).default;
        const zip = new JSZip();
        let totalOrig = 0;
        let totalOut = 0;
        let allReachable = true;

        for (let i = 0; i < files.length; i += 1) {
          if (controller.signal.aborted) throw new DOMException('Cancelled', 'AbortError');
          const item = files[i];
          totalOrig += item.sizeBytes;
          setStatusText(`Compressing ${item.file.name} (${i + 1}/${files.length})...`);
          setProgress(Math.round((i / files.length) * 90));

          const res =
            mode === 'light'
              ? await compressPdfLight(item.bytes, { signal: controller.signal })
              : await compressPdfStrong(item.bytes, {
                  targetKb: Math.max(15, Number(targetKb) || 200),
                  signal: controller.signal,
                });

          if (!res.reachable) allReachable = false;
          totalOut += res.bytes.byteLength;
          const baseName = item.file.name.replace(/\.pdf$/i, '');
          zip.file(`${baseName}-compressed.pdf`, res.bytes);
        }

        const zipBlob = await zip.generateAsync({ type: 'blob' });
        setProgress(100);
        setResult({
          blob: zipBlob,
          filename: `formzilo-compressed-pdfs.zip`,
          originalBytes: totalOrig,
          resultBytes: totalOut,
          isZip: true,
          reachable: allReachable,
          mode,
          pageCount: files.length,
        });
      }
    } catch (err) {
      if (err?.name === 'AbortError') {
        setError('Compression cancelled.');
      } else {
        setError(err instanceof Error ? err.message : 'PDF compression failed.');
      }
    } finally {
      setProcessing(false);
      abortRef.current = null;
    }
  };

  const resetAll = () => {
    setFiles([]);
    setThumbnails([]);
    setPageOps([]);
    setResult(null);
    setError('');
    setProgress(0);
  };

  const maxFileBytes = files.reduce((m, f) => Math.max(m, f.sizeBytes), 0);
  const activePagesCount = pageOps.filter((p) => !p.deleted).length;

  return (
    <DocumentToolErrorBoundary>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <FileDropZone
          accept=".pdf,application/pdf"
          multiple
          compact={files.length > 0}
          enablePaste={false}
          onFiles={handleFilesSelected}
          label="Drop PDF file(s) here or tap to select"
          hint="Single PDF (with page thumbnails & rotate/delete) or multiple PDFs for batch ZIP compression"
        />

        <DocumentPrivacyBanner />
        <LargeFileWarning fileSizeBytes={maxFileBytes} />

        {files.length > 0 ? (
          <div className="space-y-5">
            {/* File summary */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-800/50">
              <div className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                <FileText className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                {files.length === 1 ? (
                  <span>
                    {files[0].file.name} ({formatBytesCompact(files[0].sizeBytes)})
                  </span>
                ) : (
                  <span>
                    {files.length} PDFs queued (
                    {formatBytesCompact(files.reduce((s, f) => s + f.sizeBytes, 0))})
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={resetAll}
                className="min-h-[36px] text-xs font-semibold text-slate-600 hover:text-rose-600 dark:text-slate-300"
              >
                Clear
              </button>
            </div>

            <div className="pdf-panels">
              {thumbnails.length > 0 || loadingThumbs ? (
                <div className="workspace-panel pdf-preview">
                  {/* Single-file page thumbnails */}
                  {loadingThumbs ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Generating page thumbnails locally...
                    </p>
                  ) : null}

                  {thumbnails.length > 0 ? (
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Layers className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                          Page Preview ({activePagesCount} of {thumbnails.length} kept)
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          Rotate or remove unnecessary pages before compressing
                        </span>
                      </div>

                      <div className="page-thumbnails grid gap-3">
                        {thumbnails.map((thumb) => {
                          const op = pageOps.find((p) => p.pageNumber === thumb.pageNumber) || {
                            rotate: 0,
                            deleted: false,
                          };
                          return (
                            <div
                              key={thumb.pageNumber}
                              className={`flex flex-col items-center rounded-xl border p-2 transition-opacity ${
                                op.deleted
                                  ? 'border-rose-200 bg-rose-50/40 opacity-50 dark:border-rose-900'
                                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950'
                              }`}
                            >
                              <div className="page-tile flex h-28 w-full items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-900">
                                <img
                                  src={thumb.dataUrl}
                                  alt={`Page ${thumb.pageNumber}`}
                                  style={{ transform: `rotate(${op.rotate}deg)` }}
                                  className="max-h-full max-w-full object-contain transition-transform"
                                />
                              </div>
                              <div className="mt-2 flex w-full items-center justify-between gap-1">
                                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                  P.{thumb.pageNumber}
                                </span>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    aria-label={`Rotate page ${thumb.pageNumber}`}
                                    onClick={() => rotatePage(thumb.pageNumber)}
                                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                                  >
                                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={
                                      op.deleted
                                        ? `Restore page ${thumb.pageNumber}`
                                        : `Remove page ${thumb.pageNumber}`
                                    }
                                    onClick={() => togglePageDelete(thumb.pageNumber)}
                                    className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
                                      op.deleted
                                        ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                                        : 'border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900'
                                    }`}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
              <div className="workspace-panel space-y-4">
                {/* Mode selector */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    aria-pressed={mode === 'strong'}
                    onClick={() => setMode('strong')}
                    className={`min-h-[44px] rounded-xl border p-3.5 text-left transition-colors ${
                      mode === 'strong'
                        ? 'border-indigo-600 bg-indigo-50/70 dark:border-indigo-500 dark:bg-indigo-950/40'
                        : 'border-slate-200 hover:border-slate-300 dark:border-slate-800'
                    }`}
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      Strong Mode (Target KB Search)
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      Best for hitting strict 50 KB, 100 KB, or 200 KB portal limits. Re-encodes pages as compressed JPEGs (text becomes unselectable).
                    </p>
                  </button>

                  <button
                    type="button"
                    aria-pressed={mode === 'light'}
                    onClick={() => setMode('light')}
                    className={`min-h-[44px] rounded-xl border p-3.5 text-left transition-colors ${
                      mode === 'light'
                        ? 'border-indigo-600 bg-indigo-50/70 dark:border-indigo-500 dark:bg-indigo-950/40'
                        : 'border-slate-200 hover:border-slate-300 dark:border-slate-800'
                    }`}
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      Light Mode (Keep Selectable Text)
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      Lossless structural rewrite via pdf-lib: strips metadata & unused objects while keeping vector text crisp and searchable.
                    </p>
                  </button>
                </div>

                {mode === 'strong' ? (
                  <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        Target File Size Preset
                      </span>
                      <div className="flex items-center gap-2">
                        <label htmlFor="custom-pdf-target-kb" className="text-xs text-slate-600 dark:text-slate-300">
                          Custom KB:
                        </label>
                        <input
                          id="custom-pdf-target-kb"
                          type="number"
                          min={20}
                          max={10240}
                          value={targetKb}
                          onChange={(e) => setTargetKb(Number(e.target.value) || 200)}
                          className="min-h-[40px] w-24 rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {TARGET_PRESETS_KB.map((p) => (
                        <button
                          key={p.kb}
                          aria-pressed={targetKb === p.kb}
                          type="button"
                          onClick={() => {
                            triggerHaptic(12);
                            setTargetKb(p.kb);
                          }}
                          className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                            targetKb === p.kb
                              ? 'border-indigo-600 bg-indigo-600 text-white'
                              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>

                    <p className="flex items-center gap-1.5 text-xs text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        Note: Strong mode rasterizes pages to JPEG so text inside the compressed PDF will not be selectable.
                      </span>
                    </p>
                  </div>
                ) : null}
                {/* Action button */}
                {!processing ? (
                  <button
                    type="button"
                    onClick={handleCompress}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
                  >
                    {files.length > 1 ? `Compress ${files.length} PDFs (ZIP)` : 'Compress PDF'}
                  </button>
                ) : (
                  <ProcessingProgressBar
                    progress={progress}
                    statusText={statusText}
                    onCancel={handleCancel}
                  />
                )}
              </div>
            </div>
          </div>
        ) : null}

        <ToolErrorAlert error={error} />
        {/password|encrypt|unlock/i.test(error) ? (
          <div className="flex items-center">
            <Link
              to="/unlock-pdf"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-indigo-300 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
            >
              Open PDF Unlocker &rarr;
            </Link>
          </div>
        ) : null}

        {result ? (
          <div className="space-y-3">
            {!result.reachable ? (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                <span>
                  Target of {targetKb} KB could not be reached without making text unreadable. Lowest readable output ({formatBytesCompact(result.resultBytes)}) is ready below—consider removing pages or picking a higher KB target.
                </span>
              </div>
            ) : null}

            <BeforeAfterSizeBar
              originalBytes={result.originalBytes}
              resultBytes={result.resultBytes}
              extraLabel={
                result.mode === 'strong' && result.quality
                  ? `JPEG ${result.quality}% • ${result.scale}x • ${result.pageCount} page(s)`
                  : `${result.pageCount} ${result.isZip ? 'file(s)' : 'page(s)'}`
              }
              onReset={resetAll}
            />

            {result.verification?.valid && result.verification.firstPageDimensions ? (
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                Integrity verified: {result.verification.pageCount} page(s) &bull;{' '}
                {result.verification.firstPageDimensions.widthPt}&times;
                {result.verification.firstPageDimensions.heightPt} pt
                {result.mode === 'light' ? ' • Vector text preserved' : ''}
              </p>
            ) : null}

            <button
              type="button"
              onClick={() => triggerBlobDownload(result.blob, result.filename)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              {result.isZip ? (
                <Archive className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
              Download {result.isZip ? 'Batch ZIP' : 'Compressed PDF'}
            </button>
          </div>
        ) : null}
      </div>
    </DocumentToolErrorBoundary>
  );
}
