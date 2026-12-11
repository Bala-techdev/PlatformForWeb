import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FileText,
  RotateCw,
  Scissors,
  Trash2,
  Unlock,
  Upload,
} from 'lucide-react';
import {
  buildCompressedCertificatePdf,
  decodeCertificateImage,
  extractPdfPages,
  inspectPdfDetail,
  transformPdfPages,
} from '../utils/pdfProcessor.js';
import { triggerBlobDownload } from '../utils/download.js';
import { formatBytesToKb } from '../utils/validation.js';

const QUALITY_PRESETS = [
  { id: 'high', label: 'High Quality', kb: 500 },
  { id: 'balanced', label: 'Balanced', kb: 200 },
  { id: 'compact', label: 'Compact', kb: 100 },
];
const PRESET_PDF_TARGETS = [100, 200, 500];

/**
 * Unified Client-Side PDF Utility powered by lazy-loaded pdf-lib:
 * 1) Image-to-PDF Converter & Adaptive Target KB Compressor (with Page Size & Margin options)
 * 2) Existing PDF Organizer: Split / Extract pages, Rotate, Delete pages & Strip Owner Restrictions
 */
export function PdfTool({ initialTab = 'imageToPdf' }) {
  const inputId = useId();
  const orgInputId = useId();
  const pagesRef = useRef([]);

  const [activeTab, setActiveTab] = useState(initialTab);
  const [pages, setPages] = useState([]); // Array<{ id, file, name, sizeBytes, width, height, previewUrl, revoke }>
  const [targetKB, setTargetKB] = useState(200);
  const [useCustomTarget, setUseCustomTarget] = useState(false);
  const [customKB, setCustomKB] = useState(300);
  const [pageSize, setPageSize] = useState('a4'); // 'a4' | 'letter' | 'fit'
  const [marginPt, setMarginPt] = useState(24);
  const [processing, setProcessing] = useState(false);
  const [progressInfo, setProgressInfo] = useState(null);
  const [error, setError] = useState('');
  const [pdfResult, setPdfResult] = useState(null);

  // Existing PDF Organizer state
  const [orgFile, setOrgFile] = useState(null);
  const [orgPages, setOrgPages] = useState([]); // [{ index, pageNumber, width, height, rotateDeg, deleted }]
  const [splitRange, setSplitRange] = useState('1');
  const [orgBusy, setOrgBusy] = useState(false);
  const [orgError, setOrgError] = useState('');
  const [orgResult, setOrgResult] = useState(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    pagesRef.current = pages;
  }, [pages]);

  useEffect(() => {
    return () => {
      pagesRef.current.forEach((p) => p.revoke?.());
    };
  }, []);

  const effectiveTargetKB = useCustomTarget ? customKB : targetKB;

  const addImageFiles = async (selected) => {
    if (!selected || selected.length === 0) return;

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

  const handleFilesAdded = async (event) => {
    const selected = Array.from(event.target.files || []);
    event.target.value = '';
    await addImageFiles(selected);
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
        pageSize,
        marginPt,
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
    triggerBlobDownload(pdfResult.blob, `formzilo-certificates-${effectiveTargetKB}kb.pdf`);
  };

  // Existing PDF Organizer Handlers
  const loadExistingPdf = async (file) => {
    if (!file) return;
    setOrgBusy(true);
    setOrgError('');
    setOrgResult(null);
    try {
      const detail = await inspectPdfDetail(file, { allowIgnoreEncryption: true });
      setOrgFile({ file, name: file.name, sizeBytes: detail.sizeBytes, pageCount: detail.pageCount });
      setOrgPages(
        detail.pages.map((p) => ({
          ...p,
          rotateDeg: 0,
          deleted: false,
        }))
      );
      setSplitRange(detail.pageCount > 1 ? `1-${detail.pageCount}` : '1');
    } catch (err) {
      setOrgError(err instanceof Error ? err.message : 'Could not inspect this PDF locally.');
    } finally {
      setOrgBusy(false);
    }
  };

  const handleRotateOrgPage = (idx) => {
    setOrgPages((prev) =>
      prev.map((p) => (p.index === idx ? { ...p, rotateDeg: (p.rotateDeg + 90) % 360 } : p))
    );
    setOrgResult(null);
  };

  const handleToggleDeleteOrgPage = (idx) => {
    setOrgPages((prev) =>
      prev.map((p) => (p.index === idx ? { ...p, deleted: !p.deleted } : p))
    );
    setOrgResult(null);
  };

  const handleApplyOrganizer = async () => {
    if (!orgFile?.file) return;
    setOrgBusy(true);
    setOrgError('');
    try {
      const res = await transformPdfPages(orgFile.file, orgPages, { stripRestrictions: true });
      setOrgResult({ ...res, mode: 'organized' });
    } catch (err) {
      setOrgError(err instanceof Error ? err.message : 'Failed to update PDF pages.');
    } finally {
      setOrgBusy(false);
    }
  };

  const handleSplitExtract = async () => {
    if (!orgFile?.file) return;
    setOrgBusy(true);
    setOrgError('');
    try {
      const res = await extractPdfPages(orgFile.file, splitRange, { stripRestrictions: true });
      setOrgResult({ ...res, mode: 'split' });
    } catch (err) {
      setOrgError(err instanceof Error ? err.message : 'Failed to extract pages.');
    } finally {
      setOrgBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="PDF tool modes">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'imageToPdf'}
          onClick={() => setActiveTab('imageToPdf')}
          className={`min-h-[44px] rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'imageToPdf'
              ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          Image to PDF &amp; Target KB Compressor
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'organizePdf'}
          onClick={() => setActiveTab('organizePdf')}
          className={`min-h-[44px] rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'organizePdf'
              ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          Split, Rotate, Delete &amp; Clean Existing PDF
        </button>
      </div>

      {activeTab === 'imageToPdf' ? (
        <>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Certificate Image to PDF &amp; Compressor
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Upload or drop JPG/PNG certificates, pick page size &amp; margin, reorder pages, and verify actual final PDF bytes locally.
                </p>
              </div>
              {pages.length > 0 ? (
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:bg-slate-800"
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
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const dropped = Array.from(e.dataTransfer?.files || []);
                if (dropped.length > 0) addImageFiles(dropped);
              }}
              className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50/30 dark:border-slate-700 dark:bg-slate-800/40"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                <Upload className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">
                Add or drop JPG / PNG certificate images
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Select one or multiple scans at once. Never uploaded to any server.
              </p>
            </label>

            {pages.length > 0 ? (
              <div className="mt-6 space-y-3">
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Page Order &amp; Thumbnails ({pages.length} page{pages.length === 1 ? '' : 's'})
                </h3>
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {pages.map((item, idx) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-700 dark:bg-slate-800/50"
                    >
                      <div className="flex h-20 w-14 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-200 bg-white p-1">
                        <img
                          src={item.previewUrl}
                          alt={`Page ${idx + 1}: ${item.name}`}
                          style={{ transform: `rotate(${item.rotationDeg || 0}deg)` }}
                          className="max-h-full max-w-full object-contain transition-transform"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">
                          Page {idx + 1}
                        </p>
                        <p className="truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {item.width}&times;{item.height} px &bull; {formatBytesToKb(item.sizeBytes)}
                        </p>
                        <div className="mt-2 flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => movePage(idx, -1)}
                            aria-label={`Move page ${idx + 1} up`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                          >
                            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === pages.length - 1}
                            onClick={() => movePage(idx, 1)}
                            aria-label={`Move page ${idx + 1} down`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                          >
                            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPages((prev) =>
                                prev.map((p) =>
                                  p.id === item.id
                                    ? { ...p, rotationDeg: ((p.rotationDeg || 0) + 90) % 360 }
                                    : p
                                )
                              );
                              setPdfResult(null);
                            }}
                            aria-label={`Rotate page ${idx + 1} by 90 degrees`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                          >
                            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removePage(item.id)}
                            aria-label={`Remove page ${idx + 1}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 bg-white text-rose-600 hover:bg-rose-50"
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

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
              <div className="space-y-4 lg:col-span-7">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Quality Preset &amp; Target Maximum PDF Size
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Presets adjust target KB ceiling; actual readability depends on page count and scan detail.
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {QUALITY_PRESETS.map((qp) => (
                      <button
                        key={qp.id}
                        type="button"
                        onClick={() => {
                          setUseCustomTarget(false);
                          setTargetKB(qp.kb);
                        }}
                        className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                          !useCustomTarget && targetKB === qp.kb
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {qp.label} ({qp.kb} KB)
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
                </div>

                {useCustomTarget ? (
                  <div className="max-w-xs">
                    <label htmlFor="custom-pdf-kb" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Custom Target PDF Size (KB)
                    </label>
                    <input
                      id="custom-pdf-kb"
                      type="number"
                      min={20}
                      max={10000}
                      value={customKB}
                      onChange={(e) => setCustomKB(Math.max(10, Number(e.target.value) || 10))}
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500"
                    />
                  </div>
                ) : null}

                {/* Page Size & Margin Options */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="pdf-page-size" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Page Size
                    </label>
                    <select
                      id="pdf-page-size"
                      value={pageSize}
                      onChange={(e) => setPageSize(e.target.value)}
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
                    >
                      <option value="a4">A4 (210 &times; 297 mm)</option>
                      <option value="letter">US Letter (8.5 &times; 11 in)</option>
                      <option value="fit">Fit to Image Aspect</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="pdf-margin" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Page Margins
                    </label>
                    <select
                      id="pdf-margin"
                      value={marginPt}
                      onChange={(e) => setMarginPt(Number(e.target.value))}
                      className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
                    >
                      <option value={0}>None (0 pt / Full Bleed)</option>
                      <option value={12}>Small (12 pt)</option>
                      <option value={24}>Standard A4 Margin (24 pt)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-3 lg:col-span-5">
                {pages.length > 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-700 dark:bg-slate-800/40">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Page Layout Preview ({pageSize.toUpperCase()} • {marginPt}pt margin)
                    </p>
                    <div
                      className="mx-auto flex items-center justify-center border border-slate-300 bg-white shadow-sm dark:border-slate-600"
                      style={{
                        width: pageSize === 'letter' ? '110px' : '102px',
                        height: pageSize === 'fit' ? '120px' : '142px',
                        padding: `${Math.round(marginPt / 3)}px`,
                      }}
                    >
                      <img
                        src={pages[0].previewUrl}
                        alt="First page layout preview"
                        style={{ transform: `rotate(${pages[0].rotationDeg || 0}deg)` }}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  </div>
                ) : null}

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
                      : `Generate & Verify ${pageSize.toUpperCase()} PDF`}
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
                        {pdfResult.pageCount} page{pdfResult.pageCount === 1 ? '' : 's'}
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
        </>
      ) : (
        /* Split, Rotate, Delete & Clean Existing PDF Organizer */
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Split, Rotate, Delete Pages &amp; Remove Owner Locks
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Load any existing local PDF to split page ranges, fix sideways scans, remove unwanted pages, or save a copy without owner edit/print restrictions.
            </p>
          </div>

          <input
            id={orgInputId}
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) loadExistingPdf(f);
            }}
            className="sr-only"
          />

          {orgError ? (
            <div role="alert" className="space-y-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
              <p>{orgError}</p>
              {/password|encrypt|unlock/i.test(orgError) ? (
                <Link
                  to="/unlock-pdf"
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-indigo-300 bg-white px-3 py-1 font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  Open PDF Unlocker &rarr;
                </Link>
              ) : null}
            </div>
          ) : null}

          {!orgFile ? (
            <label
              htmlFor={orgInputId}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer?.files?.[0];
                if (f) loadExistingPdf(f);
              }}
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800/40"
            >
              <Upload className="h-6 w-6 text-indigo-600" aria-hidden="true" />
              <p className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">
                {orgBusy ? 'Inspecting PDF pages...' : 'Drop or upload a PDF to split, rotate, or clean'}
              </p>
              <p className="mt-1 text-xs text-slate-500">100% browser-local via pdf-lib</p>
            </label>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {orgFile.name} ({orgFile.pageCount} pages • {formatBytesToKb(orgFile.sizeBytes)})
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOrgFile(null);
                    setOrgPages([]);
                    setOrgResult(null);
                  }}
                  className="text-xs font-medium text-rose-600 hover:underline"
                >
                  Choose Different PDF
                </button>
              </div>

              {/* Split Range Box */}
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <label htmlFor="split-range" className="block text-xs font-semibold text-slate-700">
                    Extract / Split Page Range (e.g. &ldquo;1-2, 4&rdquo;)
                  </label>
                  <input
                    id="split-range"
                    type="text"
                    value={splitRange}
                    onChange={(e) => setSplitRange(e.target.value)}
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
                  />
                </div>
                <button
                  type="button"
                  disabled={orgBusy}
                  onClick={handleSplitExtract}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-indigo-600 bg-white px-4 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  <Scissors className="h-4 w-4" aria-hidden="true" />
                  Extract Selected Pages
                </button>
              </div>

              {/* Individual Page Rotate / Delete Grid */}
              <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {orgPages.map((p) => (
                  <li
                    key={p.index}
                    className={`flex items-center justify-between rounded-xl border p-3 ${
                      p.deleted
                        ? 'border-rose-200 bg-rose-50/50 opacity-60'
                        : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/50'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        Page {p.pageNumber} {p.deleted ? '(Removed)' : ''}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {p.width}&times;{p.height} pt • +{p.rotateDeg}&deg;
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        disabled={p.deleted}
                        onClick={() => handleRotateOrgPage(p.index)}
                        aria-label={`Rotate page ${p.pageNumber} 90 degrees`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                      >
                        <RotateCw className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleDeleteOrgPage(p.index)}
                        aria-label={`${p.deleted ? 'Restore' : 'Delete'} page ${p.pageNumber}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled={orgBusy}
                onClick={handleApplyOrganizer}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Unlock className="h-4 w-4" aria-hidden="true" />
                Save Rotated / Cleaned PDF
              </button>

              {orgResult ? (
                <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
                  <p className="font-semibold">
                    Verified {orgResult.pageCount} page(s) • {orgResult.actualKB} KB
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      triggerBlobDownload(
                        orgResult.blob,
                        `formzilo-${orgResult.mode}-${orgFile.name}`
                      )
                    }
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-indigo-600 bg-white px-4 font-semibold text-indigo-700 hover:bg-indigo-50"
                  >
                    <Download className="h-4 w-4" />
                    Download Updated PDF ({orgResult.actualKB} KB)
                  </button>
                </div>
              ) : null}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
