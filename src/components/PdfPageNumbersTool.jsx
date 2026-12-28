import {PdfReview} from './PdfReview.jsx';
import {assertPdfCopy} from '../utils/pdfProcessor.js';
import { useEffect, useState } from 'react';
import { Download, Hash } from 'lucide-react';
import { FileDropZone } from './FileDropZone.jsx';
import {
  BeforeAfterSizeBar,
  DocumentPrivacyBanner,
  DocumentToolErrorBoundary,
  LargeFileWarning,
  ToolErrorAlert,
  formatBytesCompact,
} from './DocumentToolShell.jsx';
import { addPageNumbersToPdf } from '../utils/pdfCompressorEngine.js';
import { triggerBlobDownload } from '../utils/download.js';
import { useCopy } from '../locales/useCopy.js';
import { translatePdfMessage } from '../locales/pdfMessages.js';

export function PdfPageNumbersTool() {
  const tr = useCopy();
  const [file, setFile] = useState(null);
  const [position, setPosition] = useState('bottom-center');
  const [formatStyle, setFormatStyle] = useState('page-of-total');
  const [startNumber, setStartNumber] = useState(1);
  const [fontSize, setFontSize] = useState(11);
  const [exclude,setExclude]=useState('');
  const [skipFirstPage, setSkipFirstPage] = useState(false);

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [resultBlob, setResultBlob] = useState(null);
  useEffect(()=>setResultBlob(null),[position,formatStyle,startNumber,fontSize,skipFirstPage,exclude]);
  const [resultPreviewUrl, setResultPreviewUrl] = useState('');

  useEffect(() => {
    if (!resultBlob) {
      setResultPreviewUrl('');
      return undefined;
    }

    const previewUrl = URL.createObjectURL(resultBlob);
    setResultPreviewUrl(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [resultBlob]);

  const handleFilesSelected = (incoming) => {
    setError('');
    setResultBlob(null);
    const chosen = incoming[0];
    if (!chosen) return;
    if (chosen.type !== 'application/pdf' && !chosen.name.toLowerCase().endsWith('.pdf')) {
      setError(tr('Please select a valid .pdf file.'));
      return;
    }
    setExclude('');
    setFile(chosen);
  };

  const handleApply = async () => {
    if (!file) return;
    setError('');
    setResultBlob(null);
    setProcessing(true);
    try {
      const buf = await file.arrayBuffer();
      const outBytes = await addPageNumbersToPdf(new Uint8Array(buf), {
        position,
        formatStyle,
        startNumber: Number(startNumber) || 1,
        skipFirstPage, exclude,
        fontSize: Number(fontSize) || 11,
      });
      await assertPdfCopy(outBytes);
      setResultBlob(new Blob([outBytes], { type: 'application/pdf' }));
    } catch (err) {
      setError(translatePdfMessage(err instanceof Error ? err.message : 'Failed to add page numbers.', tr));
    } finally {
      setProcessing(false);
    }
  };

  const resetAll = () => {
    setFile(null);
    setResultBlob(null);
    setError('');
  };

  return (
    <DocumentToolErrorBoundary>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <DocumentPrivacyBanner />
        <PdfReview files={file?[file]:[]}/>

        <FileDropZone
          accept=".pdf,application/pdf"
          multiple={false}
          enablePaste={false}
          onFiles={handleFilesSelected}
          label="Drop a PDF file here to stamp vector page numbers"
          hint="Lossless pdf-lib vector overlay • Zero quality loss"
        />

        <LargeFileWarning fileSizeBytes={file?.size} />

        {file ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/50">
              <span className="flex items-center gap-2 font-medium">
                <Hash className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                {file.name} ({formatBytesCompact(file.size)})
              </span>
              <button type="button" onClick={resetAll} className="font-semibold text-rose-600">
                {tr('Clear')}
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="pn-pos" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Position')}
                </label>
                <select
                  id="pn-pos"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="bottom-center">{tr('Bottom Center')}</option>
                  <option value="bottom-right">{tr('Bottom Right')}</option>
                  <option value="bottom-left">{tr('Bottom Left')}</option>
                  <option value="top-right">{tr('Top Right')}</option>
                  <option value="top-center">{tr('Top Center')}</option>
                </select>
              </div>
              <div>
                <label htmlFor="pn-fmt" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Format')}
                </label>
                <select
                  id="pn-fmt"
                  value={formatStyle}
                  onChange={(e) => setFormatStyle(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="page-of-total">{tr('Page 1 of N')}</option>
                  <option value="page-x">{tr('Page 1')}</option>
                  <option value="number">1, 2, 3</option>
                </select>
              </div>
              <div>
                <label htmlFor="pn-start" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Start Number')}
                </label>
                <input
                  id="pn-start"
                  type="number"
                  min={1}
                  value={startNumber}
                  onChange={(e) => setStartNumber(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div>
                <label htmlFor="pn-size" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Font Size (pt)')}
                </label>
                <input
                  id="pn-size"
                  type="number"
                  min={8}
                  max={24}
                  value={fontSize}
                  onChange={(e) => setFontSize(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            </div>

            <label className="inline-flex min-h-[40px] items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={skipFirstPage}
                onChange={(e) => setSkipFirstPage(e.target.checked)}
              />
              <span>{tr('Skip cover page (start numbering on page 2)')}</span>
            </label>
            <label className="block text-sm">{tr('Exclude original pages (remaining numbers run consecutively)')}
              <input value={exclude} onChange={e=>setExclude(e.target.value)} placeholder="2, 4-6" className="block min-h-11 max-w-full rounded-lg border bg-transparent px-3"/>
            </label>

            <div>
              <button
                type="button"
                disabled={processing}
                onClick={handleApply}
                className="inline-flex min-h-[44px] items-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {tr(processing ? 'Stamping...' : 'Add Page Numbers')}
              </button>
            </div>
          </div>
        ) : null}

        <ToolErrorAlert error={error} />

        {resultBlob ? (
          <div className="space-y-3">
            <BeforeAfterSizeBar
              originalBytes={file?.size}
              resultBytes={resultBlob.size}
              onReset={resetAll}
            />
            <section
              aria-labelledby="numbered-pdf-preview-heading"
              className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/60">
                <h2
                  id="numbered-pdf-preview-heading"
                  className="text-sm font-semibold text-slate-900 dark:text-white"
                >
                  {tr('Preview numbered PDF')}
                </h2>
                {resultPreviewUrl ? (
                  <a
                    href={resultPreviewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] inline-flex items-center rounded-lg px-3 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-slate-700"
                  >
                    {tr('Open preview in new tab')}
                  </a>
                ) : null}
              </div>
              {resultPreviewUrl ? (
                <iframe
                  src={resultPreviewUrl}
                  title={tr('Numbered PDF preview')}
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
              onClick={() => {
                const base = file?.name?.replace(/\.pdf$/i, '') || 'numbered';
                triggerBlobDownload(resultBlob, `${base}-numbered.pdf`);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {tr('Download Numbered PDF')}
            </button>
          </div>
        ) : null}
      </div>
    </DocumentToolErrorBoundary>
  );
}
