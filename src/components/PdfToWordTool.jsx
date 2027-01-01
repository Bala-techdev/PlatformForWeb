import {PdfReview} from './PdfReview.jsx';
import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Download, FileText, ScanText } from 'lucide-react';
import { FileDropZone } from './FileDropZone.jsx';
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
  buildDocxFromPages,
  extractPdfStructure,
  runPdfOcr,
} from '../utils/pdfToWord.js';
import { triggerBlobDownload } from '../utils/download.js';
import { useCopy } from '../locales/useCopy.js';
import { translatePdfMessage } from '../locales/pdfMessages.js';

export function PdfToWordTool() {
  const tr = useCopy();
  const [file, setFile] = useState(null);
  const [pdfBytes, setPdfBytes] = useState(null);
  const [extracted, setExtracted] = useState(null); // { pageCount, pages, isScanned }
  const [ocrLang, setOcrLang] = useState('eng');
  const [ocrAccuracy, setOcrAccuracy] = useState('fast');

  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState('');
  const [docxBlob, setDocxBlob] = useState(null);

  const [confirmed, setConfirmed] = useState(false);
  const abortRef = useRef(null);
  const exportVersion = useRef(0);
  const omissions = extracted?.pages.filter(page => page.ocrIssue || !page.editedText.trim()) || [];
  const canExport = extracted?.pages.some(page => page.editedText.trim()) && (!omissions.length || confirmed);
  useEffect(() => () => {
    abortRef.current?.abort();
    exportVersion.current += 1;
  }, []);

  const handleFilesSelected = async (incoming) => {
    if (abortRef.current || !incoming.length) return;
    const chosen = incoming[0];
    if (incoming.length !== 1 || chosen.size === 0 ||
        (chosen.type !== 'application/pdf' && !/\.pdf$/i.test(chosen.name))) {
      setError(tr('Choose one non-empty PDF file.'));
      return;
    }
    exportVersion.current += 1;
    setError('');
    setProcessing(true);
    setProgress(15);
    setStatusText(tr('Inspecting PDF text layer...'));
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const bytes = new Uint8Array(await chosen.arrayBuffer());
      const data = await extractPdfStructure(bytes, {
        signal: controller.signal,
        onProgress: (p, txt) => {
          setProgress(p);
          if (txt) setStatusText(translatePdfMessage(txt, tr));
        },
      });
      controller.signal.throwIfAborted();
      setFile(chosen);
      setPdfBytes(bytes);
      setDocxBlob(null);
      setConfirmed(false);
      setExtracted({
        ...data,
        pages: data.pages.map((p) => ({ ...p, editedText: p.plainText })),
      });
    } catch (err) {
      if (controller.signal.aborted || err?.name === 'AbortError') {
        setError(tr('Extraction cancelled.'));
      } else {
        setError(
          /password/i.test(err?.message)
            ? tr('This PDF is password-protected. Unlock it first using Unlock PDF.')
            : translatePdfMessage(err instanceof Error ? err.message : 'Could not read this PDF.', tr)
        );
      }
    } finally {
      setProcessing(false);
      abortRef.current = null;
    }
  };

  const handleRunOcr = async () => {
    if (!pdfBytes || abortRef.current) return;
    exportVersion.current += 1;
    setError('');
    setDocxBlob(null);
    setProcessing(true);
    setProgress(5);
    setStatusText(tr('Initializing OCR ({lang})...', { lang: ocrLang }));
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const data = await runPdfOcr(pdfBytes, {
        lang: ocrLang,
        accuracyMode: ocrAccuracy,
        signal: controller.signal,
        onProgress: (p, txt) => {
          setProgress(p);
          if (txt) setStatusText(translatePdfMessage(txt, tr));
        },
      });
      controller.signal.throwIfAborted();
      setConfirmed(false);
      setExtracted({
        ...data,
        pages: data.pages.map((p) => ({ ...p, editedText: p.plainText })),
      });
    } catch (err) {
      if (controller.signal.aborted || err?.name === 'AbortError') {
        setError(tr('OCR cancelled.'));
      } else {
        setError(translatePdfMessage(err instanceof Error ? err.message : 'OCR failed.', tr));
      }
    } finally {
      setProcessing(false);
      abortRef.current = null;
    }
  };

  const updatePageText = (pageNumber, newText) => {
    exportVersion.current += 1;
    setDocxBlob(null);
    setConfirmed(false);
    setExtracted((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        pages: prev.pages.map((p) =>
          p.pageNumber === pageNumber ? { ...p, editedText: newText } : p
        ),
      };
    });
  };

  const handleBuildDocx = async () => {
    if (!canExport || !file || abortRef.current) return;
    const version = exportVersion.current;
    setError('');
    try {
      const notice = omissions.length ? [
        tr('Partial OCR result. Review missing pages before using this output.'),
        ...omissions.map(page => tr('Page {page}', { page: page.pageNumber }) + ' · ' + tr(page.ocrIssue || 'No readable text. Check the scan.')),
      ] : [];
      const blob = await buildDocxFromPages(extracted.pages, {
        title: file.name.replace(/\.pdf$/i, ''),
        notice,
      });
      if (version !== exportVersion.current) return;
      setDocxBlob(blob);
      const outName = `${file.name.replace(/\.pdf$/i, '')}${notice.length ? '-partial' : ''}.docx`;
      triggerBlobDownload(blob, outName);
    } catch (err) {
      if (version === exportVersion.current) setError(translatePdfMessage(err instanceof Error ? err.message : 'Failed to build .docx file.', tr));
    }
  };

  const resetAll = () => {
    abortRef.current?.abort();
    exportVersion.current += 1;
    setConfirmed(false);
    setFile(null);
    setPdfBytes(null);
    setExtracted(null);
    setDocxBlob(null);
    setError('');
    setProgress(0);
  };

  return (
    <DocumentToolErrorBoundary>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <DocumentPrivacyBanner />
        <PdfReview files={file?[file]:[]}/>

        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <span>
            <strong>{tr('Best for text documents & clear scans:')}</strong> {tr('Extracts headings, paragraphs, lists, and simple tables. Complex multi-column magazines or decorative layouts may require minor edits in the preview below.')}
          </span>
        </div>

        <FileDropZone
          accept=".pdf,application/pdf"
          multiple
          enablePaste={false}
          onFiles={handleFilesSelected}
          label="Drop a PDF file here or tap to select"
          hint="Detects selectable text automatically & offers offline-cached OCR for scanned PDFs"
        />

        <LargeFileWarning fileSizeBytes={file?.size} />

        {file ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
              <FileText className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              <span>
                {file.name} ({formatBytesCompact(file.size)})
              </span>
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="min-h-[36px] text-xs font-semibold text-slate-600 hover:text-rose-600 dark:text-slate-300"
            >
              {tr('Clear')}
            </button>
          </div>
        ) : null}

        {processing ? (
          <ProcessingProgressBar
            progress={progress}
            statusText={statusText}
            onCancel={() => abortRef.current?.abort()}
          />
        ) : null}

        <ToolErrorAlert error={error} />

        {extracted && !processing ? (
          <div className="space-y-4">
            {/* Scanned PDF / OCR panel */}
            <div
              className={`rounded-xl border p-4 ${
                extracted.isScanned
                  ? 'border-indigo-200 bg-indigo-50/70 dark:border-indigo-900 dark:bg-indigo-950/30'
                  : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/40'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <ScanText className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                    <span>
                      {tr(extracted.isScanned
                        ? 'Scanned PDF Detected (No Text Layer)'
                        : 'Optional OCR for Image-Based Pages')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {tr('Language packs (English, Tamil, Hindi) load from this site. Offline use requires a cached engine and language pack.')}
                  </p>
                </div>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="ocr-lang" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {tr('OCR Language')}
                  </label>
                  <select
                    id="ocr-lang"
                    value={ocrLang}
                    onChange={(e) => setOcrLang(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="eng">English (eng)</option>
                    <option value="tam">{tr('Tamil (tam)')}</option>
                    <option value="hin">{tr('Hindi (hin)')}</option>
                    <option value="eng+tam">{tr('English + Tamil')}</option>
                    <option value="eng+hin">{tr('English + Hindi')}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ocr-mode" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {tr('Speed vs Accuracy')}
                  </label>
                  <select
                    id="ocr-mode"
                    value={ocrAccuracy}
                    onChange={(e) => setOcrAccuracy(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    <option value="fast">{tr('Fast (1.5x scale)')}</option>
                    <option value="accurate">{tr('Accurate (2.2x scale)')}</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={handleRunOcr}
                    className="min-h-[44px] w-full rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    {tr('Run Local OCR')}
                  </button>
                </div>
              </div>
            </div>

            {/* Editable Preview per page */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {tr(extracted.pageCount > 1 ? 'Editable Text Preview ({count} pages)' : 'Editable Text Preview ({count} page)', { count: extracted.pageCount })}
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {tr('Fix any typos before downloading .docx')}
                </span>
              </div>

              {extracted.pages.map((p) => (
                <div key={p.pageNumber} className="space-y-1">
                  <label
                    htmlFor={`pdf-word-page-${p.pageNumber}`}
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    {tr('Page {page}', { page: p.pageNumber })}
                  </label>
                  {(!p.editedText.trim() || p.ocr || extracted.isScanned || /[�□]|\S{40}/u.test(p.editedText)) &&
                    <p><mark>{tr('Review page {page}', { page: p.pageNumber })} · {p.ocr && Number.isFinite(p.confidence) ? `${tr('OCR confidence {percent}%.', { percent: Math.round(p.confidence) })} ` : ''}{tr(p.ocrIssue || (p.editedText.trim() ? 'Possible recognition or spacing errors. Compare names and numbers.' : 'No readable text. Check the scan.'))}</mark></p>}
                  <textarea
                    id={`pdf-word-page-${p.pageNumber}`}
                    rows={6}
                    value={p.editedText}
                    onChange={(e) => updatePageText(p.pageNumber, e.target.value)}
                    placeholder={tr('No text extracted on this page yet—run OCR above or type text manually.')}
                    className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs leading-relaxed text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                  />
                </div>
              ))}
            </div>

            {docxBlob ? (
              <BeforeAfterSizeBar
                originalBytes={file?.size}
                resultBytes={docxBlob.size}
                extraLabel={tr('{count} page(s) exported', { count: extracted.pageCount })}
                onReset={resetAll}
              />
            ) : null}

            {omissions.length > 0 && (
              <div className="space-y-2 text-sm">
                <p role="status">{tr('Partial OCR result. Review missing pages before using this output.')}</p>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={confirmed} onChange={event => {
                    exportVersion.current += 1;
                    setConfirmed(event.target.checked);
                  }} />
                  {tr('I understand that this OCR export will be incomplete.')}
                </label>
              </div>
            )}
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={!canExport}
                onClick={handleBuildDocx}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {tr('Download Editable DOCX')}
              </button>
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {tr('Process another file')}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </DocumentToolErrorBoundary>
  );
}
