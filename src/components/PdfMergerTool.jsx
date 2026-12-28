import {PdfReview} from './PdfReview.jsx';
import { UploadArt, BrowseAction } from './ToolWorkspace.jsx';
import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FileText,
  GripVertical,
  Trash2,
} from 'lucide-react';
import { inspectAndValidatePdf, mergePdfFiles, verifyPdfOutputIntegrity } from '../utils/pdfProcessor.js';
import { triggerBlobDownload } from '../utils/download.js';
import { formatBytesToKb } from '../utils/validation.js';
import { useCopy } from '../locales/useCopy.js';
import { translatePdfMessage } from '../locales/pdfMessages.js';

/**
 * Browser-only PDF Merger powered by lazy-loaded pdf-lib.
 * Supports drag-and-drop file upload AND drag-to-reorder queue items.
 */
export function PdfMergerTool() {
  const tr = useCopy();
  const inputId = useId();
  const [files, setFiles] = useState([]); // Array<{ id, file, name, pageCount, sizeBytes }>
  const [dragIndex, setDragIndex] = useState(null);
  const [merging, setMerging] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [resultPreviewUrl, setResultPreviewUrl] = useState('');

  useEffect(() => {
    if (!result?.blob) {
      setResultPreviewUrl('');
      return undefined;
    }

    const previewUrl = URL.createObjectURL(result.blob);
    setResultPreviewUrl(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [result?.blob]);

  const totalPages = files.reduce((acc, item) => acc + item.pageCount, 0);
  const totalInputBytes = files.reduce((acc, item) => acc + (item.sizeBytes || 0), 0);

  const addPdfList = async (selected) => {
    if (!selected || selected.length === 0) return;

    setError('');
    const nextItems = [];
    const errors = [];

    for (const file of selected) {
      try {
        const meta = await inspectAndValidatePdf(file);
        nextItems.push({
          id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          name: file.name,
          pageCount: meta.pageCount,
          sizeBytes: meta.sizeBytes,
          pageRange: '',
        });
      } catch (err) {
        errors.push(err instanceof Error ? translatePdfMessage(err.message, tr) : tr('Invalid PDF: {name}', { name: file.name }));
      }
    }

    if (nextItems.length > 0) {
      setFiles((prev) => [...prev, ...nextItems]);
      setResult(null);
    }
    if (errors.length > 0) {
      setError(errors.join(' '));
    }
  };

  const handleFilesSelected = async (event) => {
    const selected = Array.from(event.target.files || []);
    event.target.value = '';
    await addPdfList(selected);
  };

  const reorderToIndex = (fromIdx, toIdx) => {
    if (fromIdx === null || toIdx === null || fromIdx === toIdx) return;
    setFiles((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
    setResult(null);
  };

  const moveItem = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= files.length) return;
    setFiles((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
    setResult(null);
  };

  const removeItem = (id) => {
    setFiles((prev) => prev.filter((item) => item.id !== id));
    setResult(null);
  };

  const clearAll = () => {
    setFiles([]);
    setResult(null);
    setError('');
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      setError(tr('Upload at least two PDF files to merge.'));
      return;
    }

    setMerging(true);
    setError('');
    setResult(null);
    try {
      const merged = await mergePdfFiles(files);
      const verification = await verifyPdfOutputIntegrity(merged.blob, {
        expectedPageCount: merged.pageCount,
      });
      if (!verification.valid) {
        throw new Error(verification.error || 'Merged PDF failed integrity verification.');
      }
      setResult({ ...merged, verification });
    } catch (err) {
      setError(translatePdfMessage(err instanceof Error ? err.message : 'PDF merge failed.', tr));
    } finally {
      setMerging(false);
    }
  };

  const handleDownload = () => {
    if (!result?.blob) return;
    triggerBlobDownload(result.blob, 'formzilo-merged.pdf');
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            {tr('Merge PDF Files Locally (PDF-Lib)')}
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            {tr('Combine mark sheets, admit cards, and certificates into one PDF without uploading files to any server.')}
          </p>
        </div>

        {files.length > 0 ? (
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            {tr('Clear All ({count})', { count: files.length })}
          </button>
        ) : null}
      </div>

      <input
        id={inputId}
        type="file"
        multiple
        accept=".pdf,application/pdf"
        onChange={handleFilesSelected}
        className="sr-only"
      />

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <div className="space-y-2">
            <span>{error}</span>
            {/password|encrypt|unlock/i.test(error) ? (
              <div>
                <Link
                  to="/unlock-pdf"
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-indigo-300 bg-white px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                >
                  {tr('Open PDF Unlocker →')}
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      <label
        htmlFor={inputId}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const dropped = Array.from(e.dataTransfer?.files || []);
          if (dropped.length > 0) addPdfList(dropped);
        }}
        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50/30"
      >
        <UploadArt />
        <p className="mt-2.5 text-sm font-semibold text-slate-900">
          {tr('Drop or add PDF files to merge')}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {tr('Select two or more PDFs. Drag rows or tap arrows to set exact order locally.')}
        </p>
        <BrowseAction multiple />
      </label>

      <PdfReview files={files.map(entry=>entry.file)}/>
      {files.length > 0 ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700">
            <span>
              {tr(files.length === 1 ? '{count} PDF file queued (drag rows to reorder)' : '{count} PDF files queued (drag rows to reorder)', { count: files.length })}
            </span>
            <span className="rounded-full bg-indigo-50 px-3 py-1 font-semibold text-indigo-700 border border-indigo-200 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
              {tr('Total Pages: {pages} • Combined Input: {input} (Est. output: ~{est})', { pages: totalPages, input: formatBytesToKb(totalInputBytes), est: formatBytesToKb(Math.round(totalInputBytes * 0.95)) })}
            </span>
          </div>

          <ul className="space-y-2.5">
            {files.map((item, idx) => (
              <li
                key={item.id}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  reorderToIndex(dragIndex, idx);
                  setDragIndex(null);
                }}
                onDragEnd={() => setDragIndex(null)}
                className={`flex cursor-grab flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors ${
                  dragIndex === idx
                    ? 'border-indigo-400 bg-indigo-50/50'
                    : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <GripVertical className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {tr(item.pageCount === 1 ? '{count} page' : '{count} pages', { count: item.pageCount })} &bull;{' '}
                      {formatBytesToKb(item.sizeBytes)}
                    </p>
                    <label className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                      <span>{tr('Pages:')}</span>
                      <input
                        type="text"
                        placeholder={tr('All (1-{count})', { count: item.pageCount })}
                        value={item.pageRange || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFiles((prev) =>
                            prev.map((f) => (f.id === item.id ? { ...f, pageRange: val } : f))
                          );
                          setResult(null);
                        }}
                        className="w-28 rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </label>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    aria-label={tr('Move {name} up', { name: item.name })}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === files.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    aria-label={tr('Move {name} down', { name: item.name })}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={tr('Remove {name}', { name: item.name })}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              type="button"
              disabled={merging || files.length < 2}
              onClick={handleMerge}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>{merging ? tr('Merging PDFs locally...') : tr('Merge {count} PDFs ({pages} Pages)', { count: files.length, pages: totalPages })}</span>
            </button>
          </div>

          {result ? (
            <div className="space-y-3">
              <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>
                    {tr(result.verified
                      ? 'Merged PDF Verified & Ready'
                      : 'Merged PDF Generated (Verification Warning)')}
                  </span>
                </div>
                <p>
                  {tr('Verified {pages} pages • Final size: {kb} KB ({bytes} bytes)', { pages: result.pageCount, kb: result.actualKB, bytes: result.sizeBytes })}
                  {result.verification?.firstPageDimensions
                    ? ` • ${result.verification.firstPageDimensions.widthPt}×${result.verification.firstPageDimensions.heightPt} pt`
                    : ''}
                  .
                </p>
              </div>

              <section
                aria-labelledby="merged-pdf-preview-heading"
                className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/60">
                  <h3
                    id="merged-pdf-preview-heading"
                    className="text-sm font-semibold text-slate-900 dark:text-white"
                  >
                    {tr('Preview merged PDF')}
                  </h3>
                  {resultPreviewUrl ? (
                    <a
                      href={resultPreviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center rounded-lg px-3 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-slate-700"
                    >
                      {tr('Open preview in new tab')}
                    </a>
                  ) : null}
                </div>
                {resultPreviewUrl ? (
                  <iframe
                    src={resultPreviewUrl}
                    title={tr('Merged PDF preview')}
                    className="h-[70vh] min-h-[420px] w-full bg-slate-100 dark:bg-slate-950"
                  />
                ) : (
                  <p role="status" className="p-4 text-sm text-slate-600 dark:text-slate-300">
                    {tr('Preparing PDF preview...')}
                  </p>
                )}
              </section>

              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-indigo-600 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 sm:w-auto"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {tr('Download Merged PDF ({kb} KB)', { kb: result.actualKB })}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
