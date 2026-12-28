import { useCopy } from '../locales/useCopy.js';
import { translateImageMessage } from '../locales/imageMessages.js';
import {LocalImage} from './ImageReview.jsx';
import { DownloadButton } from './ui/ToolControls.jsx';
import { buildOutputZip } from '../utils/batchExport.js';
import { createLocalWorkspace } from '../utils/localTask.js';
import { useEffect, useState } from 'react';
import { Archive, Image as ImageIcon } from 'lucide-react';
import { FileDropZone } from './FileDropZone.jsx';
import {
  DocumentPrivacyBanner,
  DocumentToolErrorBoundary,
  LargeFileWarning,
  ProcessingProgressBar,
  ToolErrorAlert,
  formatBytesCompact,
} from './DocumentToolShell.jsx';
import { convertImageFile } from '../utils/imageConverterEngine.js';
import { triggerBlobDownload } from '../utils/download.js';

export function ImageConverterTool({ defaultToFormat = 'jpeg' }) {
  const tr = useCopy();
  const [files, setFiles] = useState([]);
  const [targetFormat, setTargetFormat] = useState(defaultToFormat);
  const [quality, setQuality] = useState(88);
  const [maxWidth, setMaxWidth] = useState(0);
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');

  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [outputs, setOutputs] = useState([]); // [{ filename, blob, url, width, height, originalBytes, outputBytes, error }]

  const [workspace] = useState(createLocalWorkspace);

  const clearOutputs = () => {
    workspace.reset();
    setOutputs([]);
    setProcessing(false);
  };

  useEffect(() => {
    setTargetFormat(defaultToFormat);
    setOutputs([]);
    setProcessing(false);
    setError('');
    return workspace.reset;
  }, [defaultToFormat, workspace]);

  const handleConvert = async () => {
    if (files.length === 0) return;
    setError('');
    clearOutputs();
    setProcessing(true);
    setProgress(5);

    const { signal } = workspace;
    const results = [];
    for (let i = 0; i < files.length; i += 1) {
      const f = files[i];
      try {
        const res = await convertImageFile(f, {
          targetFormat,
          quality: quality / 100,
          maxWidth: Number(maxWidth) || 0,
          backgroundColor,
        });
        if (signal.aborted) return;
        results.push({ ...res, url: workspace.preview(res.blob), error: '' });
      } catch (err) {
        if (signal.aborted) return;
        results.push({
          filename: f.name,
          originalBytes: f.size,
          outputBytes: 0,
          error: err instanceof Error ? err.message : 'Conversion failed.',
        });
      }
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }

    setOutputs(results);
    setProcessing(false);
  };

  const handleDownloadZip = async () => {
    const valid = outputs.filter((o) => o.blob);
    if (valid.length === 0) return;
    const { signal } = workspace;
    setError('');
    try {
      const zipBlob = await buildOutputZip(valid);
      if (!signal.aborted) triggerBlobDownload(zipBlob, `formzilo-converted-${targetFormat}.zip`);
    } catch (err) {
      if (!signal.aborted) setError(err.message || tr('Unable to export converted images.'));
    }
  };

  const resetAll = () => {
    clearOutputs();
    setFiles([]);
    setError('');
    setProgress(0);
  };

  const maxFileBytes = files.reduce((m, f) => Math.max(m, f.size), 0);

  return (
    <DocumentToolErrorBoundary>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <DocumentPrivacyBanner />

        <FileDropZone
          accept=".heic,.heif,.webp,.png,.jpg,.jpeg,.bmp,image/*"
          multiple
          onFiles={(incoming) => {
            setError('');
            clearOutputs();
            setFiles(incoming);
          }}
          label="Drop image(s) here or tap to select"
          hint="Supports HEIC/HEIF, WebP, PNG, JPG, and BMP • Batch ZIP supported • Strips EXIF metadata"
        />

        <LargeFileWarning fileSizeBytes={maxFileBytes} />

        {files.length > 0 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/50">
              <span className="flex items-center gap-2 font-medium">
                <ImageIcon className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                {tr('{count} file(s) ready ({size})', { count: files.length, size: formatBytesCompact(files.reduce((s, f) => s + f.size, 0)) })}
              </span>
              <button type="button" onClick={resetAll} className="font-semibold text-rose-600">
                {tr('Reset')}
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="ic-format" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Target Format')}
                </label>
                <select
                  id="ic-format"
                  value={targetFormat}
                  onChange={(e) => { clearOutputs(); setTargetFormat(e.target.value); }}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="jpeg">{tr('JPG (.jpg)')}</option>
                  <option value="png">{tr('PNG (.png • Transparency kept)')}</option>
                  <option value="webp">{tr('WebP (.webp)')}</option>
                </select>
              </div>

              <div>
                <label htmlFor="ic-quality" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Quality ({quality}%)', { quality })}
                </label>
                <input
                  id="ic-quality"
                  type="range"
                  min={20}
                  max={100}
                  disabled={targetFormat === 'png'}
                  value={quality}
                  onChange={(e) => { clearOutputs(); setQuality(Number(e.target.value)); }}
                  className="mt-3 w-full"
                />
              </div>

              <div>
                <label htmlFor="ic-width" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {tr('Max Width px (0 = keep)')}
                </label>
                <input
                  id="ic-width"
                  type="number"
                  min={0}
                  max={8000}
                  value={maxWidth}
                  onChange={(e) => { clearOutputs(); setMaxWidth(Number(e.target.value) || 0); }}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              {targetFormat === 'jpeg' ? (
                <div>
                  <label htmlFor="ic-bg" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {tr('JPG Background Fill')}
                  </label>
                  <input
                    id="ic-bg"
                    type="color"
                    value={backgroundColor}
                    onChange={(e) => { clearOutputs(); setBackgroundColor(e.target.value); }}
                    className="mt-1 h-[44px] w-full rounded-xl border border-slate-300 bg-white p-1 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              ) : null}
            </div>

            {targetFormat==='jpeg' && files.map((file,i)=>
              /heic|heif/i.test(file.type+file.name) ? <p key={i}>{tr('HEIC preview available after decoding.')}</p> :
              <figure key={i} className="grid grid-cols-2 gap-2 text-xs">
                <LocalImage blob={file} backgroundColor="#94a3b8" alt={tr('Source over grey')}/>
                <LocalImage blob={file} backgroundColor={backgroundColor} alt={tr('JPG fill preview')}/>
                <figcaption className="col-span-2">{tr('{name} · Original over grey / JPG fill. JPG flattens transparency.', { name: file.name })}</figcaption>
              </figure>)}
            {!processing ? (
              <button
                type="button"
                onClick={handleConvert}
                className="inline-flex min-h-[44px] items-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {tr(files.length > 1 ? 'Convert {count} Images' : 'Convert {count} Image', { count: files.length })}
              </button>
            ) : (
              <ProcessingProgressBar progress={progress} statusText={tr('Converting images locally...')} />
            )}
          </div>
        ) : null}

        <ToolErrorAlert error={error ? translateImageMessage(error, tr) : ''} />

        {outputs.length > 0 ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {outputs.some(o => o.blob)
                  ? tr('Converted {done} of {total}', { done: outputs.filter(o => o.blob).length, total: outputs.length })
                  : tr('No images were converted.')}
              </span>
              <div className="flex flex-wrap gap-2">
                {outputs.filter((o) => o.blob).length > 1 ? (
                  <button
                    type="button"
                    onClick={handleDownloadZip}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <Archive className="h-4 w-4" aria-hidden="true" />
                    {tr('Download All (ZIP)')}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  {tr('Process another')}
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {outputs.map((item, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950"
                >
                  {item.error ? (
                    <p role="alert" className="text-rose-600">{item.filename}: {translateImageMessage(item.error, tr)}</p>
                  ) : (
                    <>
                      <img src={item.url} alt={item.filename} className="h-36 w-full rounded-lg bg-white object-contain" />
                      <div className="mt-2 space-y-1">
                        <p className="truncate font-semibold text-slate-800 dark:text-slate-200">{item.filename}</p>
                        <p className="text-slate-600 dark:text-slate-300">
                          {formatBytesCompact(item.originalBytes)} &rarr; <strong>{formatBytesCompact(item.outputBytes)}</strong> ({item.width}&times;{item.height})
                        </p>
                        <DownloadButton blob={item.blob} filename={item.filename} className="mt-2 w-full" />
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </DocumentToolErrorBoundary>
  );
}
