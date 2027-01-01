import { useActiveWork } from '../hooks/useActiveWork.js';
import { UploadArt } from './ToolWorkspace.jsx';
import { useEffect, useRef, useState } from 'react';
import { Copy, Download, FileText, Upload } from 'lucide-react';
import { useCopy } from '../locales/useCopy.js';
import { triggerBlobDownload } from '../utils/download.js';
import { inspectOcrBatch, runOcrBatch } from '../utils/ocrBatch.js';
import {
  OCR_BATCH_LIMITS,
  OCR_CONFIDENCE_EXPLANATION,
  classifyOcrWords,
} from '../utils/languageProductivity.js';

const LANG_OPTIONS = [
  { id: 'eng', label: 'English (eng)' },
  { id: 'tam', label: 'Tamil (tam)' },
  { id: 'hin', label: 'Hindi (hin)' },
  { id: 'eng+tam', label: 'English + Tamil' },
  { id: 'eng+hin', label: 'English + Hindi' },
];

const labels = {
  queued: 'Queued',
  processing: 'Processing',
  completed: 'Completed',
  failed: 'Failed',
  skipped: 'Skipped',
  cancelled: 'Cancelled',
};
const phases = {
  validating: 'Checking selected OCR files and pages…',
  processing: 'Running OCR locally…',
  rejected: 'Selection rejected. No files from this selection were processed.',
  complete: 'OCR complete. Review low-confidence words before copying or exporting.',
  partial: 'OCR finished with missing pages. Review the partial result.',
  cancelled: 'OCR cancelled.',
  failed: 'OCR did not produce a result. Check the page details and retry.',
};

export function OcrTool({ defaultLang = 'eng' }) {
  const tr = useCopy();
  const [lang, setLang] = useState(defaultLang);
  const [attempt, setAttempt] = useState(null);
  const [result, setResult] = useState(null);
  const [text, setText] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [exportError, setExportError] = useState('');
  const [useRegion, setUseRegion] = useState(false);
  const [region, setRegion] = useState({ xPct: 0, yPct: 0, wPct: 100, hPct: 100 });
  const task = useRef(null);
  const retryFiles = useRef([]);
  const exportVersion = useRef(0);
  const running = attempt?.phase === 'validating' || attempt?.phase === 'processing';
  const pages = attempt?.pages || [];
  const totals = Object.keys(labels).map(status => ({
    status, count: pages.filter(page => page.status === status).length,
  }));
  const confidenceReport = result?.confidence;
  const skipped = result?.pages.filter(page => page.status !== 'completed') || [];
  const partial = skipped.length > 0;
  const canExport = !running && Boolean(text.trim()) && (!partial || confirmed);
  useActiveWork('ocr-tool', Boolean(running || text || previewUrl || retryFiles.current.length), running ? 'processing' : 'ocr-result');

  useEffect(() => () => {
    task.current?.abort();
    exportVersion.current += 1;
  }, []);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const pageLabel = ({ fileNumber, pageNumber }) => tr('File {file}, page {page}', { file: fileNumber, page: pageNumber });
  const fileLabel = file => tr('File {file}', { file });

  const invalidateExport = () => {
    exportVersion.current += 1;
    setCopied(false);
    setExportError('');
  };

  const handleFiles = async fileList => {
    const files = Array.from(fileList || []);
    if (!files.length || task.current) return;
    invalidateExport();
    retryFiles.current = [];
    const controller = new AbortController();
    const { signal } = controller;
    task.current = controller;
    const initial = { fileCount: files.length, pageCount: 0, accepted: 0 };
    let state = initial;
    setAttempt({ ...state, phase: 'validating' });
    try {
      const { entries, issues } = await inspectOcrBatch(files, signal);
      signal.throwIfAborted();
      state = { ...initial, pageCount: entries.reduce((sum, entry) => sum + entry.pages, 0) };
      if (issues.length) {
        setAttempt({ ...state, phase: 'rejected', issues });
        return;
      }

      state = { ...state, accepted: files.length };
      const firstImage = entries.find(entry => !entry.pdf);
      setPreviewUrl(firstImage ? URL.createObjectURL(files[firstImage.fileNumber - 1]) : '');
      setResult(null);
      setText('');
      setConfirmed(false);
      setAttempt({ ...state, phase: 'processing' });
      const output = await runOcrBatch(files, entries, {
        lang,
        signal,
        region: useRegion ? region : null,
        onProgress: current => {
          if (!signal.aborted) setAttempt({ ...state, phase: 'processing', pages: current });
        },
      });
      const completed = output.pages.filter(page => page.status === 'completed');
      const phase = output.cancelled ? 'cancelled'
        : completed.length === output.pages.length ? 'complete'
        : completed.length ? 'partial' : 'failed';
      if (completed.length) {
        const segments = output.pages.map(page => {
          const body = page.status === 'completed' ? page.text : tr(page.reason || labels[page.status]);
          return output.pages.length > 1 ? pageLabel(page) + '\n' + body : body;
        });
        setText(segments.join('\n\n--- ' + tr('Page Break') + ' ---\n\n'));
        setResult({
          pages: output.pages,
          confidence: output.words.length ? classifyOcrWords(output.words, 75) : null,
        });
      }
      if (phase === 'cancelled' || phase === 'failed') retryFiles.current = files;
      setAttempt({ ...state, phase, pages: output.pages, engineError: output.engineError });
    } catch {
      if (signal.aborted) retryFiles.current = files;
      setAttempt({ ...state, phase: signal.aborted ? 'cancelled' : 'failed' });
    } finally {
      task.current = null;
    }
  };

  const reset = () => {
    invalidateExport();
    retryFiles.current = [];
    setAttempt(null);
    setResult(null);
    setPreviewUrl('');
    setText('');
    setConfirmed(false);
  };

  const exportText = () => {
    if (!partial) return text;
    const omissions = skipped.map(page => pageLabel(page) + ' · ' + tr(page.reason || labels[page.status]));
    return [tr('Partial OCR result. Review missing pages before using this output.'), ...omissions, '', text].join('\n');
  };

  const handleCopy = async () => {
    if (!canExport) return;
    const version = exportVersion.current;
    try {
      await navigator.clipboard.writeText(exportText());
      if (version === exportVersion.current) setCopied(true);
    } catch {
      if (version === exportVersion.current) setExportError(tr('Could not copy OCR text. Try downloading it instead.'));
    }
  };

  const downloadTxt = () => {
    if (!canExport) return;
    triggerBlobDownload(new Blob([exportText()], { type: 'text/plain;charset=utf-8' }),
      partial ? 'extracted-text-partial.txt' : 'extracted-text.txt');
  };

  const downloadDocx = async () => {
    if (!canExport) return;
    const version = exportVersion.current;
    const content = exportText();
    const filename = partial ? 'extracted-text-partial.docx' : 'extracted-text.docx';
    try {
      const { Document, Packer, Paragraph, TextRun } = await import('docx');
      const paragraphs = content.split(/\r?\n/).map(line => new Paragraph({ children: [new TextRun(line)] }));
      const blob = await Packer.toBlob(new Document({ sections: [{ children: paragraphs }] }));
      if (version === exportVersion.current) triggerBlobDownload(blob, filename);
    } catch {
      if (version === exportVersion.current) setExportError(tr('Could not build the OCR DOCX file. Try downloading TXT.'));
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-4">
        <div className="ocr-options grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ocr-lang" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              OCR language
            </label>
            <select
              id="ocr-lang"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              disabled={running}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {LANG_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div
            className="ocr-select"
            onDragOver={event => {
              if (event.dataTransfer.types.includes('Files')) event.preventDefault();
            }}
            onDrop={event => {
              event.preventDefault();
              handleFiles(event.dataTransfer.files);
            }}
          >
            <UploadArt />
            <label className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{tr(running ? 'Extracting Text...' : 'Choose or drop images or scanned PDFs')}</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                multiple
                disabled={running}
                onChange={(e) => {
                  handleFiles(e.target.files);
                  e.target.value = '';
                }}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <p className="text-sm">Files stay on this device. Offline OCR needs a previously cached engine and selected language. Browser storage can be cleared.</p>
        <div className="flex flex-wrap gap-3">
          {running && <button type="button" className="min-h-11 underline" onClick={() => task.current?.abort()}>{tr('Cancel OCR')}</button>}
          {!running && retryFiles.current.length > 0 && (
            <button type="button" className="min-h-11 underline" onClick={() => handleFiles(retryFiles.current)}>{tr('Retry OCR')}</button>
          )}
          {!running && attempt && <button type="button" className="min-h-11 underline" onClick={reset}>{tr('Reset OCR')}</button>}
        </div>
        {attempt && (
          <div className="space-y-2 text-sm">
            <div role="status">
              <p>{tr(phases[attempt.phase])}</p>
              <p>{tr('Selected files: {files}. Pages identified: {pages}. Accepted files: {accepted}.', {
                files: attempt.fileCount, pages: attempt.pageCount, accepted: attempt.accepted,
              })}</p>
              {pages.length > 0 && (
                <ul className="flex flex-wrap gap-x-3">
                  {totals.map(({ status, count }) => <li key={status}>{tr(labels[status])}: {tr('{value}', { value: count })}</li>)}
                </ul>
              )}
            </div>
            {attempt.issues?.length > 0 && (
              <div role="alert">
                {result && <p>{tr('Your previous OCR result is still available.')}</p>}
                <ul className="list-disc space-y-1 ps-5">
                  {attempt.issues.map(({ fileNumber, message, vars }) => (
                    <li key={fileNumber || message}>{fileNumber && fileLabel(fileNumber) + ' · '}{tr(message, vars)}</li>
                  ))}
                </ul>
              </div>
            )}
            {attempt.engineError && <p role="alert">{tr(attempt.engineError)}</p>}
            {pages.length > 0 && (
              <details open={pages.some(page => ['failed', 'skipped', 'cancelled'].includes(page.status))}>
                <summary className="cursor-pointer">{tr('OCR page details')}</summary>
                <ol className="max-h-48 list-none overflow-auto">
                  {pages.map(page => (
                    <li key={page.fileNumber + '-' + page.pageNumber}>
                      {pageLabel(page)} · {tr(labels[page.status])}{page.reason && ' · ' + tr(page.reason)}
                    </li>
                  ))}
                </ol>
              </details>
            )}
          </div>
        )}

        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40">
          <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
            <input type="checkbox" checked={useRegion} onChange={(e) => setUseRegion(e.target.checked)} className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600" />
            Optional Region Crop (%) for image OCR (X, Y, Width, Height)
          </label>
          {useRegion ? (
            <div className="grid grid-cols-4 gap-2">
              {[
                ['xPct', 'X %'],
                ['yPct', 'Y %'],
                ['wPct', 'Width %'],
                ['hPct', 'Height %'],
              ].map(([key, label]) => (
                <label key={key} className="block text-[11px]">{label}
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={region[key]}
                    onChange={(e) => setRegion((p) => ({ ...p, [key]: Number(e.target.value) }))}
                    className="mt-0.5 w-full rounded border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900"
                  />
                </label>
              ))}
            </div>
          ) : null}
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {OCR_CONFIDENCE_EXPLANATION}{' '}
            {tr('OCR limits: {files} files per selection, {pages} pages per PDF, {bytes} MB per file and {pixels} megapixels per image.', {
              files: OCR_BATCH_LIMITS.maxFiles,
              pages: OCR_BATCH_LIMITS.maxPagesPerPdf,
              bytes: OCR_BATCH_LIMITS.maxFileBytes / 1024 ** 2,
              pixels: OCR_BATCH_LIMITS.maxImagePixels / 1_000_000,
            })}
          </p>
        </div>

        {confidenceReport && confidenceReport.total > 0 ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs space-y-2 dark:border-amber-900/60 dark:bg-amber-950/30">
            <p className="font-semibold text-amber-900 dark:text-amber-200">
              Average confidence: {confidenceReport.averageConfidence}% ({confidenceReport.low.length} low-confidence word(s) under 75%)
            </p>
            {confidenceReport.low.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {confidenceReport.low.slice(0, 30).map((w, idx) => (
                  <span key={`${w.text}-${idx}`} className="rounded bg-rose-100 px-1.5 py-0.5 text-[11px] font-medium text-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
                    {w.text} ({w.confidence}%)
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className={previewUrl ? 'grid gap-4 lg:grid-cols-2' : ''}>
          {previewUrl && (
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">Original Preview</span>
              <div className="max-h-80 overflow-auto rounded-xl border border-slate-200">
                <img src={previewUrl} alt="Uploaded source document preview" className="max-w-full rounded" />
              </div>
            </div>
          )}
          <div className="space-y-2">
            <label htmlFor="ocr-output" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Extracted Text (Editable)
            </label>
            <textarea
              id="ocr-output"
              rows={10}
              value={text}
              disabled={running}
              onChange={event => {
                invalidateExport();
                setText(event.target.value);
              }}
              placeholder="Recognized English, Tamil, or Hindi text will appear here..."
              className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            />
          </div>
        </div>

        {partial && (
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={confirmed}
              disabled={running}
              onChange={event => {
                invalidateExport();
                setConfirmed(event.target.checked);
              }}
            />
            {tr('I understand that this OCR export will be incomplete.')}
          </label>
        )}
        {exportError && <p role="alert">{exportError}</p>}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!canExport}
            onClick={handleCopy}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            <span>{tr(copied ? 'Copied!' : 'Copy Text')}</span>
          </button>
          <button
            type="button"
            disabled={!canExport}
            onClick={downloadTxt}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>{tr('Download .txt')}</span>
          </button>
          <button
            type="button"
            disabled={!canExport}
            onClick={downloadDocx}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{tr('Download .docx')}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
