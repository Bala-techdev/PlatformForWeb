import { UploadArt, BrowseAction } from './ToolWorkspace.jsx';
import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Download,
  Layers,
  Trash2,
} from 'lucide-react';
import { createBatchZipBlob, runBatchResize } from '../utils/batchProcessor.js';
import { triggerBlobDownload } from '../utils/download.js';
import { formatBytesToKb } from '../utils/validation.js';
import { numericPreferences, useNumericPreferences } from '../hooks/useNumericPreferences.js';
import { useCopy } from '../locales/useCopy.js';
import { translateImageMessage } from '../locales/imageMessages.js';

const BATCH_SETTINGS_KEY = 'formzilo.batch.settings.v1';
const LEGACY_BATCH_SETTINGS_KEY = 'examsnap.batch.settings.v1';

const BATCH_SETTINGS = {
  widthPx: { initial: 413, min: 1 },
  heightPx: { initial: 531, min: 1 },
  minKB: { initial: 10, min: 0 },
  maxKB: { initial: 50, min: 1 },
};

/**
 * Batch Image Resizer UI.
 * Processes multiple images sequentially with common pixel & KB limits,
 * displays individual progress/previews/sizes, handles failures per-item,
 * remembers settings locally, and packages outputs into a ZIP using lazy-loaded JSZip.
 */
export function BatchResizerTool() {
  const tr = useCopy();
  const inputId = useId();
  const itemsRef = useRef([]);
  const abortControllerRef = useRef(null);
  const [items, setItems] = useState([]); // Array<{ id, file, name, originalSize, status, error, output }>

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      itemsRef.current.forEach((i) => {
        if (i.output?.previewUrl) URL.revokeObjectURL(i.output.previewUrl);
      });
    };
  }, []);
  const [{ widthPx, heightPx, minKB, maxKB }, setSettings] = useNumericPreferences(
    BATCH_SETTINGS, BATCH_SETTINGS_KEY, LEGACY_BATCH_SETTINGS_KEY
  );
  const updateSetting = (key, value) => {
    if (running || zipBusy) return;
    items.forEach(item=>{if(item.output?.previewUrl) URL.revokeObjectURL(item.output.previewUrl);});
    setItems(prev=>prev.map(item=>({...item,output:null,error:'',status:'pending'})));
    setSettings(prev => ({ ...prev, [key]: value }));
  };
  const [running, setRunning] = useState(false);
  const [zipBusy, setZipBusy] = useState(false);
  const [error, setError] = useState('');

  const queueFiles = (selected) => {
    if (!selected || selected.length === 0) return;

    setError('');
    const next = selected.map((file) => ({
      id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
      file,
      name: file.name,
      originalSize: file.size,
      status: 'pending', // 'pending' | 'processing' | 'done' | 'error'
      error: '',
      output: null,
    }));
    setItems((prev) => [...prev, ...next]);
  };

  const handleFilesSelected = (event) => {
    const selected = Array.from(event.target.files || []);
    event.target.value = '';
    queueFiles(selected);
  };

  const updateItem = (id, patch) => {
    if (patch.override && (running || zipBusy)) return;
    if (patch.override || patch.status === 'processing') patch={...patch,output:null};
    setItems((prev) =>
      prev.map((entry) => {
        if (entry.id !== id) return entry;
        if ('output' in patch && entry.output?.previewUrl) {
          URL.revokeObjectURL(entry.output.previewUrl);
        }
        return { ...entry, ...patch, ...(patch.override?{status:'pending',error:''}:{}) };
      })
    );
  };

  const removeItem = (id) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target?.output?.previewUrl) URL.revokeObjectURL(target.output.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const clearAll = () => {
    items.forEach((i) => {
      if (i.output?.previewUrl) URL.revokeObjectURL(i.output.previewUrl);
    });
    setItems([]);
    setError('');
  };

  const handleRunBatch = async () => {
    if (items.length === 0) {
      setError(tr('Upload at least one image to start batch resizing.'));
      return;
    }
    if (widthPx <= 0 || heightPx <= 0 || maxKB <= 0 || minKB < 0 || minKB > maxKB) {
      setError(tr('Please enter valid dimensions and KB target bounds.'));
      return;
    }

    setRunning(true);
    setError('');
    const controller = new AbortController();
    abortControllerRef.current = controller;
    try {
      await runBatchResize(
        items,
        {
          targetWidthPx: widthPx,
          targetHeightPx: heightPx,
          minKB,
          maxKB,
        },
        updateItem,
        { signal: controller.signal }
      );
    } finally {
      abortControllerRef.current = null;
      setRunning(false);
    }
  };

  const handleCancelBatch = () => {
    abortControllerRef.current?.abort();
  };

  const handleDownloadZip = async () => {
    setZipBusy(true);
    setError('');
    try {
      const zipRes = await createBatchZipBlob(items.filter(item=>item.status==='done' && item.output?.inRange));
      triggerBlobDownload(zipRes.blob, `formzilo-batch-${widthPx}x${heightPx}.zip`);
    } catch (err) {
      setError(translateImageMessage(err instanceof Error ? err.message : 'Failed to create ZIP archive.', tr));
    } finally {
      setZipBusy(false);
    }
  };

  const completedCount = items.filter(
    (i) => i.status === 'done' || i.status === 'error' || i.status === 'cancelled'
  ).length;
  const successCount = items.filter((i) => i.status === 'done').length;
  const failedCount = items.filter((i) => i.status === 'error').length;
  const cancelledCount = items.filter((i) => i.status === 'cancelled').length;
  const currentItem = items.find((i) => i.status === 'processing');
  const progressPct = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {tr('Batch Dimensions & KB Settings')}
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              {tr('Applies common pixel size and KB target limits locally. Match the source aspect ratio to avoid stretching, or crop first in Custom KB Resizer. Expand any queued file below for per-file overrides.')}
            </p>
            <button
              type="button"
              disabled={running}
              onClick={() => {
                setSettings(numericPreferences(BATCH_SETTINGS));
              }}
              className="mt-2 min-h-[32px] rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              {tr('Reset Saved Settings')}
            </button>
          </div>
          {items.length > 0 ? (
            <button
              type="button"
              disabled={running}
              onClick={clearAll}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {tr('Clear Batch ({count})', { count: items.length })}
            </button>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="batch-w" className="block text-xs font-medium text-slate-700">
              {tr('Width (px)')}
            </label>
            <input
              id="batch-w"
              type="number"
              min={10}
              max={6000}
              value={widthPx}
              onChange={(e) => updateSetting('widthPx', Math.max(1, Number(e.target.value) || 1))}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="batch-h" className="block text-xs font-medium text-slate-700">
              {tr('Height (px)')}
            </label>
            <input
              id="batch-h"
              type="number"
              min={10}
              max={6000}
              value={heightPx}
              onChange={(e) => updateSetting('heightPx', Math.max(1, Number(e.target.value) || 1))}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="batch-min-kb" className="block text-xs font-medium text-slate-700">
              {tr('Minimum KB')}
            </label>
            <input
              id="batch-min-kb"
              type="number"
              min={0}
              max={5000}
              value={minKB}
              onChange={(e) => updateSetting('minKB', Math.max(0, Number(e.target.value) || 0))}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div>
            <label htmlFor="batch-max-kb" className="block text-xs font-medium text-slate-700">
              {tr('Maximum KB')}
            </label>
            <input
              id="batch-max-kb"
              type="number"
              min={1}
              max={10000}
              value={maxKB}
              onChange={(e) => updateSetting('maxKB', Math.max(1, Number(e.target.value) || 1))}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            />
          </div>
        </div>

        <input
          id={inputId}
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif"
          onChange={handleFilesSelected}
          className="sr-only"
        />

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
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
            if (dropped.length > 0) queueFiles(dropped);
          }}
          className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-8 text-center transition-colors hover:border-indigo-400 hover:bg-indigo-50/30"
        >
          <UploadArt />
          <p className="mt-2.5 text-sm font-semibold text-slate-900">
            {tr('Drop or select multiple images for batch resize')}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {tr('JPG, PNG, WebP, or HEIC/HEIF. Settings are remembered locally on your device.')}
          </p>
          <BrowseAction multiple />
        </label>

        {items.length > 0 ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={running}
                onClick={handleRunBatch}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
              >
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>
                  {running
                    ? tr('Processing ({completed}/{total})…', { completed: completedCount, total: items.length })
                    : tr('Process Batch ({count} files)', { count: items.length })}
                </span>
              </button>

              {running ? (
                <button
                  type="button"
                  onClick={handleCancelBatch}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100"
                >
                  {tr('Stop Batch')}
                </button>
              ) : null}

              {successCount > 0 ? (
                <button
                  type="button"
                  disabled={zipBusy || running}
                  onClick={handleDownloadZip}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-indigo-600 bg-white px-5 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-60"
                >
                  <Archive className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {zipBusy
                      ? tr('Building ZIP…')
                      : tr('Download All as ZIP ({count})', { count: successCount })}
                  </span>
                </button>
              ) : null}
            </div>

            {(running || completedCount > 0) ? (
              <div className="space-y-1.5">
                <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span>
                    {tr('Progress: {completed} / {total} ({done} done, {failed} failed)', { completed: completedCount, total: items.length, done: successCount, failed: failedCount })}{cancelledCount ? `, ${tr('{count} cancelled', { count: cancelledCount })}` : ''}
                    {currentItem ? ` • ${tr('Current:')} ${currentItem.name}` : ''}
                  </span>
                  <span className="font-mono">{progressPct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full bg-indigo-600 transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            ) : null}

            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white">
                      {item.output?.previewUrl ? (
                        <img
                          src={item.output.previewUrl}
                          alt={tr('Output preview for {name}', { name: item.name })}
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <span className="text-[10px] font-medium uppercase text-slate-400">
                          {tr(item.status)}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-900">{item.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {tr('Input:')} {formatBytesToKb(item.originalSize)}
                      </p>

                      {item.status === 'done' && item.output ? (
                        <div className="mt-1 space-y-0.5 text-[11px]">
                          <p
                            className={`inline-flex items-center gap-1 font-semibold ${
                              item.output.inRange ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {item.output.inRange ? (
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            )}
                            {item.output.actualKB} KB · {item.output.blob.size} bytes ({item.output.width}&times;{item.output.height})
                          </p>
                          {!item.output.inRange ? (
                            <p className="text-amber-700">{translateImageMessage(item.output.message, tr)}</p>
                          ) : null}
                        </div>
                      ) : null}

                      {item.status === 'error' ? (
                        <p className="mt-1 text-[11px] font-medium text-rose-700">{translateImageMessage(item.error, tr)}</p>
                      ) : null}

                      <details className="mt-2 text-[11px] text-slate-600 dark:text-slate-300">
                        <summary className="cursor-pointer font-medium hover:text-indigo-600">
                          {tr('Per-file override')}
                        </summary>
                        <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                          <input
                            type="number"
                            min={10}
                            aria-label={tr('Width (px) for {name}', { name: item.name })}
                            placeholder={`${tr('W')} (${widthPx})`}
                            value={item.override?.widthPx || ''}
                            onChange={(e) =>
                              updateItem(item.id, {
                                override: { ...(item.override || {}), widthPx: Number(e.target.value) || 0 },
                              })
                            }
                            className="rounded border border-slate-300 px-1.5 py-0.5 text-[11px] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                          />
                          <input
                            type="number"
                            min={10}
                            aria-label={tr('Height (px) for {name}', { name: item.name })}
                            placeholder={`${tr('H')} (${heightPx})`}
                            value={item.override?.heightPx || ''}
                            onChange={(e) =>
                              updateItem(item.id, {
                                override: { ...(item.override || {}), heightPx: Number(e.target.value) || 0 },
                              })
                            }
                            className="rounded border border-slate-300 px-1.5 py-0.5 text-[11px] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                          />
                          <input
                            type="number"
                            min={1}
                            aria-label={tr('Maximum KB for {name}', { name: item.name })}
                            placeholder={`KB (${maxKB})`}
                            value={item.override?.maxKB || ''}
                            onChange={(e) =>
                              updateItem(item.id, {
                                override: { ...(item.override || {}), maxKB: Number(e.target.value) || 0 },
                              })
                            }
                            className="rounded border border-slate-300 px-1.5 py-0.5 text-[11px] dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                          />
                        </div>
                      </details>
                    </div>

                    <button
                      type="button"
                      disabled={running}
                      onClick={() => removeItem(item.id)}
                      aria-label={tr('Remove {name}', { name: item.name })}
                      className="text-slate-400 hover:text-rose-600 disabled:opacity-40"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {item.status === 'done' && item.output ? (
                    <button
                      type="button"
                      onClick={() =>
                        triggerBlobDownload(item.output.blob, item.output.outputFileName)
                      }
                      className="inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      {tr('Download JPG')}
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </div>
  );
}
