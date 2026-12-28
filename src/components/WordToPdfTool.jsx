import { useActiveWork } from '../hooks/useActiveWork.js';
import {PdfReview} from './PdfReview.jsx';
import {assertPdfCopy} from '../utils/pdfProcessor.js';
import { useRef, useState } from 'react';
import { AlertTriangle, Download, FileText } from 'lucide-react';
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
import { convertDocxToPdf } from '../utils/wordToPdf.js';
import { triggerBlobDownload } from '../utils/download.js';
import { useCopy } from '../locales/useCopy.js';
import { translatePdfMessage } from '../locales/pdfMessages.js';

export function WordToPdfTool() {
  const tr = useCopy();
  const [file, setFile] = useState(null);
  const [pageSize, setPageSize] = useState('a4');
  const [orientation, setOrientation] = useState('portrait');
  const [marginPt, setMarginPt] = useState(54);
  const [fontFamily, setFontFamily] = useState('helvetica');
  const [embedImages, setEmbedImages] = useState(true);

  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null); // { blob, filename, originalBytes, resultBytes, htmlPreview, warnings, blockCount }
  useActiveWork('word-to-pdf', Boolean(file || processing || result), processing ? 'processing' : result ? 'retained-result' : 'selected-file');

  const cancelledRef = useRef(false);

  const handleFilesSelected = (incoming) => {
    setError('');
    setResult(null);
    const chosen = incoming[0];
    if (!chosen) return;
    const lower = chosen.name.toLowerCase();
    if (lower.endsWith('.doc')) {
      setError(
        tr('Legacy binary .doc files are not supported. Please save your document as .docx in Word or Google Docs first.')
      );
      return;
    }
    if (!lower.endsWith('.docx')) {
      setError(tr('Unsupported file type. Please select a .docx Word document.'));
      return;
    }
    setFile(chosen);
  };

  const handleConvert = async () => {
    if (!file) return;
    setError('');
    setResult(null);
    setProcessing(true);
    setProgress(10);
    cancelledRef.current = false;

    try {
      const buf = await file.arrayBuffer();
      if (cancelledRef.current) return;
      const out = await convertDocxToPdf(buf, {
        pageSize,
        orientation,
        marginPt: Number(marginPt) || 54,
        fontFamily,
        embedImages,
        onProgress: (p) => {
          if (!cancelledRef.current) setProgress(p);
        },
        shouldCancel: () => cancelledRef.current,
      });
      if (cancelledRef.current) return;

      await assertPdfCopy(out.pdfBytes);
      const blob = new Blob([out.pdfBytes], { type: 'application/pdf' });
      const base = file.name.replace(/\.docx$/i, '');
      setResult({
        blob,
        filename: `${base}.pdf`,
        originalBytes: file.size,
        resultBytes: out.pdfBytes.byteLength,
        htmlPreview: out.htmlPreview,
        warnings: out.warnings,
        blockCount: out.blockCount,
        renderMode: out.renderMode,
        selectableText: out.selectableText,
        detectedScripts: out.detectedScripts || [],
        limitations: out.limitations || '',
      });
    } catch (err) {
      if (err?.code === 'CONVERSION_CANCELLED' || cancelledRef.current) {
        return;
      }
      setError(translatePdfMessage(err instanceof Error ? err.message : 'Unable to convert .docx to PDF.', tr));
    } finally {
      setProcessing(false);
    }
  };

  const resetAll = () => {
    setFile(null);
    setResult(null);
    setError('');
    setProgress(0);
  };

  return (
    <DocumentToolErrorBoundary>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <DocumentPrivacyBanner />
        <p role="note">{tr('Review page breaks, fonts, complex tables, headers and floating images before sharing. DOCX layout can shift or elements can be omitted.')}</p>
        {result && <PdfReview output files={[result.blob]}/>}

        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <span>
            <strong>{tr('Best for simple documents:')}</strong> {tr('Text reports, resumes, essays, and formal letters convert with crisp selectable text. Complex layouts (floating text boxes, merged-cell tables, uncommon fonts) may reflow.')}
          </span>
        </div>

        <FileDropZone
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          multiple={false}
          enablePaste={false}
          onFiles={handleFilesSelected}
          label="Drop a Word (.docx) file here or tap to select"
          hint="Supports modern .docx documents • English exports as selectable PDF; Tamil/Hindi export with visual layout preservation"
        />

        <LargeFileWarning fileSizeBytes={file?.size} />

        {file ? (
          <div className="space-y-4">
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

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="wtp-pagesize" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Page Size')}
                </label>
                <select
                  id="wtp-pagesize"
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="a4">{tr('A4 (210 x 297 mm)')}</option>
                  <option value="letter">{tr('US Letter (8.5 x 11 in)')}</option>
                </select>
              </div>

              <div>
                <label htmlFor="wtp-orient" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Orientation')}
                </label>
                <select
                  id="wtp-orient"
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="portrait">{tr('Portrait')}</option>
                  <option value="landscape">{tr('Landscape')}</option>
                </select>
              </div>

              <div>
                <label htmlFor="wtp-margins" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Margins')}
                </label>
                <select
                  id="wtp-margins"
                  value={marginPt}
                  onChange={(e) => setMarginPt(Number(e.target.value))}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value={36}>{tr('Narrow (0.5 in)')}</option>
                  <option value={54}>{tr('Normal (0.75 in)')}</option>
                  <option value={72}>{tr('Standard (1.0 in)')}</option>
                </select>
              </div>

              <div>
                <label htmlFor="wtp-font" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Font Fallback')}
                </label>
                <select
                  id="wtp-font"
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="helvetica">{tr('Helvetica / Sans-Serif')}</option>
                  <option value="times">{tr('Times New Roman / Serif')}</option>
                  <option value="courier">{tr('Courier / Monospace')}</option>
                </select>
              </div>
            </div>

            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={embedImages}
                onChange={(e) => setEmbedImages(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
              <span>{tr('Embed inline DOCX images into the PDF')}</span>
            </label>

            {!processing ? (
              <div>
                <button
                  type="button"
                  onClick={handleConvert}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 sm:w-auto"
                >
                  {tr('Convert DOCX to PDF')}
                </button>
              </div>
            ) : (
              <ProcessingProgressBar
                progress={progress}
                statusText={tr('Converting DOCX to PDF...')}
                onCancel={() => {
                  cancelledRef.current = true;
                  setProcessing(false);
                }}
              />
            )}
          </div>
        ) : null}

        <ToolErrorAlert error={error} />

        {result ? (
          <div className="space-y-4">
            <BeforeAfterSizeBar
              originalBytes={result.originalBytes}
              resultBytes={result.resultBytes}
              extraLabel={
                result.renderMode === 'visual-fallback'
                  ? tr('{count} content blocks • Visual pages (non-selectable)', { count: result.blockCount })
                  : tr('{count} content blocks • Selectable text', { count: result.blockCount })
              }
              onReset={resetAll}
            />

            {result.renderMode === 'visual-fallback' ? (
              <div
                role="note"
                className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="font-semibold">
                    {tr('Visual fidelity export used')}
                    {result.detectedScripts.length > 0 ? ` (${result.detectedScripts.join(', ')})` : ''}
                  </p>
                  <p>
                    {tr(result.limitations ||
                      'Pages were rendered locally as high-resolution images using bundled SIL OFL Noto Sans fonts to keep Indic vowel signs and conjuncts intact. Text in these pages cannot be selected, copied, searched (Ctrl+F), or read directly by screen readers without OCR.')}
                  </p>
                </div>
              </div>
            ) : null}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {tr('Document Content Preview')}
              </p>
              <div
                className="prose prose-sm max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-white p-4 text-xs text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                dangerouslySetInnerHTML={{ __html: result.htmlPreview }}
              />
            </div>

            <button
              type="button"
              onClick={() => triggerBlobDownload(result.blob, result.filename)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {tr('Download PDF ({size})', { size: formatBytesCompact(result.resultBytes) })}
            </button>
          </div>
        ) : null}
      </div>
    </DocumentToolErrorBoundary>
  );
}
