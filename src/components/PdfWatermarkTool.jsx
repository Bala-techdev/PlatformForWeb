import {PdfReview} from './PdfReview.jsx';
import {assertPdfCopy} from '../utils/pdfProcessor.js';
import { useEffect, useState } from 'react';
import { Download, Stamp } from 'lucide-react';
import { FileDropZone } from './FileDropZone.jsx';
import {
  BeforeAfterSizeBar,
  DocumentPrivacyBanner,
  DocumentToolErrorBoundary,
  LargeFileWarning,
  ToolErrorAlert,
  formatBytesCompact,
} from './DocumentToolShell.jsx';
import { addWatermarkToPdf } from '../utils/pdfCompressorEngine.js';
import { triggerBlobDownload } from '../utils/download.js';
import { useCopy } from '../locales/useCopy.js';
import { translatePdfMessage } from '../locales/pdfMessages.js';

export function PdfWatermarkTool() {
  const tr = useCopy();
  const [file, setFile] = useState(null);
  const [text, setText] = useState('SELF ATTESTED');
  const [placement, setPlacement] = useState('diagonal');
  const [opacity, setOpacity] = useState(0.25);
  const [fontSize, setFontSize] = useState(42);
  const [colorHex, setColorHex] = useState('#4f46e5');

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [resultBlob, setResultBlob] = useState(null);
  useEffect(()=>setResultBlob(null),[text,placement,opacity,fontSize,colorHex]);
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
    setFile(chosen);
  };

  const handleApply = async () => {
    if (!file) return;
    setError('');
    setResultBlob(null);
    setProcessing(true);
    try {
      const buf = await file.arrayBuffer();
      const outBytes = await addWatermarkToPdf(new Uint8Array(buf), {
        text,
        placement,
        opacity: Number(opacity),
        fontSize: Number(fontSize),
        colorHex,
      });
      await assertPdfCopy(outBytes);
      setResultBlob(new Blob([outBytes], { type: 'application/pdf' }));
    } catch (err) {
      setError(translatePdfMessage(err instanceof Error ? err.message : 'Failed to watermark PDF.', tr));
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
        {file && <label className="block text-sm">{tr('Watermark purpose')}
          <select className="ml-2 min-h-11 max-w-full rounded-lg border bg-transparent px-3" value="" onChange={e=>{
            const value=e.target.value;
            setText(value);
            setPlacement(value==='FOR VERIFICATION ONLY'?'footer':'diagonal');
            setOpacity(.22);
          }}>
            <option disabled value="">{tr('Choose an editable template')}</option>
            <option value="DRAFT">{tr('Draft for review')}</option>
            <option value="CONFIDENTIAL">{tr('Internal sharing')}</option>
            <option value="FOR VERIFICATION ONLY">{tr('Identity verification copy')}</option>
            <option value="SAMPLE">{tr('Sample document')}</option>
          </select>
        </label>}

        <FileDropZone
          accept=".pdf,application/pdf"
          multiple={false}
          enablePaste={false}
          onFiles={handleFilesSelected}
          label="Drop a PDF file here to add a custom text watermark"
          hint="Vector overlay via pdf-lib • Zero uploads"
        />

        <LargeFileWarning fileSizeBytes={file?.size} />

        {file ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/50">
              <span className="flex items-center gap-2 font-medium">
                <Stamp className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                {file.name} ({formatBytesCompact(file.size)})
              </span>
              <button type="button" onClick={resetAll} className="font-semibold text-rose-600">
                {tr('Clear')}
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <label htmlFor="wm-text" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Watermark Text')}
                </label>
                <input
                  id="wm-text"
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div>
                <label htmlFor="wm-place" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Placement')}
                </label>
                <select
                  id="wm-place"
                  value={placement}
                  onChange={(e) => setPlacement(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="diagonal">{tr('Diagonal Center')}</option>
                  <option value="footer">{tr('Bottom Footer')}</option>
                </select>
              </div>

              <div>
                <label htmlFor="wm-opacity" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Opacity ({percent}%)', { percent: Math.round(opacity * 100) })}
                </label>
                <input
                  id="wm-opacity"
                  type="range"
                  min={0.1}
                  max={0.7}
                  step={0.05}
                  value={opacity}
                  onChange={(e) => setOpacity(Number(e.target.value))}
                  className="mt-3 w-full"
                />
              </div>

              <div>
                <label htmlFor="wm-size" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Font Size (pt)')}
                </label>
                <input
                  id="wm-size"
                  type="number"
                  min={12}
                  max={80}
                  value={fontSize}
                  onChange={(e) => setFontSize(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div>
                <label htmlFor="wm-color" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Color')}
                </label>
                <input
                  id="wm-color"
                  type="color"
                  value={colorHex}
                  onChange={(e) => setColorHex(e.target.value)}
                  className="mt-1 h-[44px] w-full rounded-xl border border-slate-300 bg-white p-1 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={processing}
              onClick={handleApply}
              className="inline-flex min-h-[44px] items-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {tr(processing ? 'Applying Watermark...' : 'Add Watermark to PDF')}
            </button>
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
              aria-labelledby="watermarked-pdf-preview-heading"
              className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/60">
                <h2
                  id="watermarked-pdf-preview-heading"
                  className="text-sm font-semibold text-slate-900 dark:text-white"
                >
                  {tr('Preview watermarked PDF')}
                </h2>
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
                  title={tr('Watermarked PDF preview')}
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
                const base = file?.name?.replace(/\.pdf$/i, '') || 'watermarked';
                triggerBlobDownload(resultBlob, `${base}-watermarked.pdf`);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {tr('Download Watermarked PDF')}
            </button>
          </div>
        ) : null}
      </div>
    </DocumentToolErrorBoundary>
  );
}
