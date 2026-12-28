import {PdfReview} from './PdfReview.jsx';
import { useEffect, useRef, useState } from 'react';
import { Archive, Download, FileImage } from 'lucide-react';
import { FileDropZone } from './FileDropZone.jsx';
import {
  DocumentPrivacyBanner,
  DocumentToolErrorBoundary,
  LargeFileWarning,
  ProcessingProgressBar,
  ToolErrorAlert,
  formatBytesCompact,
} from './DocumentToolShell.jsx';
import { pdfToImages } from '../utils/pdfCompressorEngine.js';
import { triggerBlobDownload } from '../utils/download.js';
import { useCopy } from '../locales/useCopy.js';
import { translatePdfMessage } from '../locales/pdfMessages.js';

export function PdfToImagesTool() {
  const tr = useCopy();
  const [file, setFile] = useState(null);
  const [format, setFormat] = useState('jpeg');
  const [scale, setScale] = useState(1.5);
  const [pageRange, setPageRange] = useState('');
  const [images, setImages] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState('');

  const abortRef = useRef(null);
  const imagesRef = useRef([]);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      imagesRef.current.forEach((img) => URL.revokeObjectURL(img.url));
    };
  }, []);

  const clearImages = () => {
    images.forEach((img) => URL.revokeObjectURL(img.url));
    setImages([]);
  };

  const handleFilesSelected = (incoming) => {
    setError('');
    clearImages();
    const chosen = incoming[0];
    if (!chosen) return;
    if (chosen.type !== 'application/pdf' && !chosen.name.toLowerCase().endsWith('.pdf')) {
      setError(tr('Please select a valid .pdf file.'));
      return;
    }
    setFile(chosen);
  };

  const handleConvert = async () => {
    if (!file) return;
    setError('');
    clearImages();
    setProcessing(true);
    setProgress(5);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const buf = await file.arrayBuffer();
      const out = await pdfToImages(new Uint8Array(buf), {
        format,
        scale: Number(scale) || 1.5,
        pageRange,
        signal: controller.signal,
        onProgress: (p, txt) => {
          setProgress(p);
          if (txt) setStatusText(translatePdfMessage(txt, tr));
        },
      });
      setImages(out);
    } catch (err) {
      if (err?.name === 'AbortError') setError(tr('Conversion cancelled.'));
      else setError(translatePdfMessage(err instanceof Error ? err.message : 'PDF conversion failed.', tr));
    } finally {
      setProcessing(false);
      abortRef.current = null;
    }
  };

  const handleDownloadZip = async () => {
    if (images.length === 0) return;
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    images.forEach((img) => {
      zip.file(img.filename, img.blob);
    });
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const base = file?.name?.replace(/\.pdf$/i, '') || 'pdf-pages';
    triggerBlobDownload(zipBlob, `${base}-images.zip`);
  };

  const resetAll = () => {
    clearImages();
    setFile(null);
    setError('');
    setProgress(0);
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
          label="Drop a PDF file here to render pages as JPG or PNG"
          hint="Supports page ranges & ZIP batch download"
        />

        <LargeFileWarning fileSizeBytes={file?.size} />

        {file ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/50">
              <span className="flex items-center gap-2 font-medium">
                <FileImage className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                {file.name} ({formatBytesCompact(file.size)})
              </span>
              <button type="button" onClick={resetAll} className="font-semibold text-rose-600">
                {tr('Process another file')}
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="p2j-format" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Output Format')}
                </label>
                <select
                  id="p2j-format"
                  value={format}
                  onChange={(e) => {clearImages();setFormat(e.target.value);}}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="jpeg">{tr('JPG (Compact)')}</option>
                  <option value="png">{tr('PNG (Lossless)')}</option>
                </select>
              </div>
              <div>
                <label htmlFor="p2j-scale" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Resolution Scale')}
                </label>
                <select
                  id="p2j-scale"
                  value={scale}
                  onChange={(e) => {clearImages();setScale(Number(e.target.value));}}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value={1}>{tr('1.0x (Standard)')}</option>
                  <option value={1.5}>{tr('1.5x (Sharp)')}</option>
                  <option value={2}>{tr('2.0x (High Clarity)')}</option>
                </select>
              </div>
              <div>
                <label htmlFor="p2j-range" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Page Range (Optional)')}
                </label>
                <input
                  id="p2j-range"
                  type="text"
                  value={pageRange}
                  onChange={(e) => {clearImages();setPageRange(e.target.value);}}
                  placeholder={tr('e.g. 1-3, 5 (blank = all)')}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
            </div>

            {!processing ? (
              <button
                type="button"
                onClick={handleConvert}
                className="inline-flex min-h-[44px] items-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {tr('Convert PDF to {format}', { format: format.toUpperCase() })}
              </button>
            ) : (
              <ProcessingProgressBar
                progress={progress}
                statusText={statusText}
                onCancel={() => abortRef.current?.abort()}
              />
            )}
          </div>
        ) : null}

        <ToolErrorAlert error={error} />

        {images.length > 0 ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {tr(images.length > 1 ? 'Rendered {count} pages' : 'Rendered {count} page', { count: images.length })}
              </span>
              {images.length > 1 ? (
                <button
                  type="button"
                  onClick={handleDownloadZip}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <Archive className="h-4 w-4" aria-hidden="true" />
                  {tr('Download All as ZIP')}
                </button>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {images.map((img) => (
                <div
                  key={img.pageNumber}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950"
                >
                  <img
                    src={img.url}
                    alt={tr('Page {page}', { page: img.pageNumber })}
                    className="h-44 w-full rounded-lg bg-white object-contain"
                  />
                  <div className="mt-2.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      P.{img.pageNumber} ({img.sizeKb} KB)
                    </span>
                    <button
                      type="button"
                      onClick={() => triggerBlobDownload(img.blob, img.filename)}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-indigo-600 px-3 font-semibold text-white hover:bg-indigo-700"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      {tr('Save')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </DocumentToolErrorBoundary>
  );
}
