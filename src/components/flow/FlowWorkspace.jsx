import { FlowPipeline } from './FlowPipeline.jsx';
import { BrowsingCentrePanel } from './BrowsingCentrePanel.jsx';
import { takeFile } from '../../utils/smartFix/handoff.js';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  Archive,
  CheckCircle2,
  Download,
  FileText,
  FlipHorizontal2,
  FlipVertical2,
  Image as ImageIcon,
  Layers,
  Lock,
  RefreshCw,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { inspectFlowFile } from '../../utils/flow/fileDetector.js';
import {
  IMAGE_FLOW_PRESETS,
  processFlowImage,
  supportsAvifEncoding,
} from '../../utils/flow/imageFlowEngine.js';
import {
  inspectFlowPdf,
  loadFlowPdfThumbnails,
  runFlowPdfOperation,
} from '../../utils/flow/pdfFlowEngine.js';
import { buildFlowZip, runFlowBatchQueue } from '../../utils/flow/batchFlowEngine.js';
import { triggerBlobDownload } from '../../utils/download.js';
import { navigateTabs } from '../../utils/tabNavigation.js';
import { formatBytesCompact as formatSize } from '../../utils/fileMetrics.js';
import { createLocalWorkspace, runLocalTask } from '../../utils/localTask.js';

export function FlowWorkspace({ initialTab = 'image' }) {
  const tabId = useId();
  const fileInputRef = useRef(null);
  const [workspace] = useState(createLocalWorkspace);

  const [activeTab, setActiveTab] = useState(initialTab);
  const {hash,state} = useLocation();
  const shared = hash.startsWith('#recipe=') ? hash.slice(8) : '';
  const [transferKind,setTransferKind] = useState(null);
  const [queue, setQueue] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [globalError, setGlobalError] = useState('');
  const [avifSupported, setAvifSupported] = useState(false);
  const [isRunningBatch, setIsRunningBatch] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Image settings
  const [imgPreset, setImgPreset] = useState('original');
  const [imgWidth, setImgWidth] = useState(0);
  const [imgHeight, setImgHeight] = useState(0);
  const [lockAspect, setLockAspect] = useState(true);
  const [imgRotate, setImgRotate] = useState(0);
  const [imgFlipH, setImgFlipH] = useState(false);
  const [imgFlipV, setImgFlipV] = useState(false);
  const [imgFormat, setImgFormat] = useState('webp');
  const [imgQuality, setImgQuality] = useState(85);
  const [cropEnabled, setCropEnabled] = useState(false);
  const [cropBox, setCropBox] = useState({ xPct: 0, yPct: 0, wPct: 100, hPct: 100 });

  // PDF settings
  const [pdfOp, setPdfOp] = useState('merge'); // merge | extract | transform | compress-light | compress-strong
  const [pdfRange, setPdfRange] = useState('1-2');
  const [pdfTargetKB, setPdfTargetKB] = useState(200);
  const [pdfPages, setPdfPages] = useState([]); // [{ index, pageNumber, rotate, dataUrl }]
  const [pdfInfo, setPdfInfo] = useState(null);
  const [pdfProgress, setPdfProgress] = useState(null);
  const pdfBusy = pdfProgress !== null;
  const [pdfResult, setPdfResult] = useState(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    supportsAvifEncoding().then(setAvifSupported).catch(() => setAvifSupported(false));
    return workspace.reset;
  }, [workspace]);

  const imageItems = useMemo(() => queue.filter((q) => q.kind === 'image' && q.valid), [queue]);
  const pdfItems = useMemo(() => queue.filter((q) => q.kind === 'pdf' && q.valid), [queue]);
  const completedImages = useMemo(
    () => imageItems.filter((q) => q.status === 'done' && q.output?.blob),
    [imageItems]
  );

  const primaryPdf = pdfItems[0];
  // Load primary PDF metadata & thumbnails lazily
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setPdfInfo(null);
    setPdfPages([]);
    if (!primaryPdf) return;
    (async () => {
      const info = await inspectFlowPdf(primaryPdf.file);
      if (signal.aborted) return;
      setPdfInfo(info);
      if (info.ok) {
        try {
          const { thumbs } = await loadFlowPdfThumbnails(primaryPdf.file, { maxPages: 12, signal });
          if (signal.aborted) return;
          const total = info.pageCount;
          const pages = Array.from({ length: total }, (_, idx) => ({
            index: idx,
            pageNumber: idx + 1,
            rotate: 0,
            dataUrl: thumbs[idx]?.dataUrl || '',
          }));
          setPdfPages(pages);
        } catch {
          if (signal.aborted) return;
          setPdfPages(
            Array.from({ length: info.pageCount }, (_, idx) => ({
              index: idx,
              pageNumber: idx + 1,
              rotate: 0,
              dataUrl: '',
            }))
          );
        }
      }
    })();
    return () => controller.abort();
  }, [primaryPdf]);

  const handleFilesAdded = async (fileList, incomingTransfer = false) => {
    setGlobalError('');
    setConfirmClearAll(false);
    const { signal } = workspace;
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;

    const existingKeys = new Set(queue.map((q) => `${q.file.name}:${q.file.size}:${q.file.lastModified}`));
    const newEntries = [];

    for (const file of incoming) {
      const key = `${file.name}:${file.size}:${file.lastModified}`;
      if (existingKeys.has(key)) {
        continue;
      }
      existingKeys.add(key);
      const inspected = await inspectFlowFile(file);
      if (signal.aborted) return;
      const previewUrl =
        inspected.valid && inspected.kind === 'image' && inspected.detectedFormat !== 'heic'
          ? workspace.preview(file)
          : '';
      newEntries.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        kind: inspected.kind,
        detectedFormat: inspected.detectedFormat,
        valid: inspected.valid,
        error: inspected.error,
        mismatchWarning: inspected.mismatchWarning || '',
        isAnimatedGifHint: Boolean(inspected.isAnimatedGifHint),
        status: inspected.valid ? 'ready' : 'error',
        progress: 0,
        previewUrl,
        output: null,
      });
    }

    if (newEntries.length === 0) {
      setGlobalError('Duplicate file selection ignored.');
      return;
    }

    setQueue((prev) => [...prev, ...newEntries]);
    const hasImg = newEntries.some((e) => e.kind === 'image' && e.valid);
    const hasPdf = newEntries.some((e) => e.kind === 'pdf' && e.valid);
    if (hasPdf) {
      workspace.cancel('pdf');
      setPdfResult(null);
    }
    if (incomingTransfer || activeTab === 'pipeline') return;
    if (hasPdf && !hasImg) setActiveTab('pdf');
    else if (hasImg && newEntries.length > 1) setActiveTab('batch');
    else if (hasImg) setActiveTab('image');
    else setActiveTab('batch');
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      const file = takeFile(state?.transfer,'flow');
      if (shared || file) setActiveTab('pipeline');
      if (file) {
        setTransferKind(file.type === 'application/pdf' ? 'pdf' : 'image');
        handleFilesAdded([file], true);
      }
    },0);
    return () => clearTimeout(timer);
    // Consume each navigation once, independent of subsequent queue edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[state?.transfer,shared]);

  const removeItem = (id) => {
    const item = queue.find(entry => entry.id === id);
    if (!item) return;
    if (item.kind === 'pdf') {
      workspace.cancel('pdf');
      setPdfResult(null);
    }
    workspace.cancel(id);
    workspace.release(item.previewUrl);
    workspace.release(item.output?.outputUrl);
    setQueue(prev => prev.filter(entry => entry.id !== id));
  };

  const clearAll = () => {
    workspace.reset();
    setQueue([]);
    setIsRunningBatch(false);
    setPdfProgress(null);
    setPdfResult(null);
    setGlobalError('');
    setConfirmClearAll(false);
  };

  const clearCompleted = () => {
    for (const item of completedImages) {
      workspace.release(item.previewUrl);
      workspace.release(item.output?.outputUrl);
    }
    setQueue(prev => prev.filter(item => item.status !== 'done'));
  };

  const handlePresetChange = (presetId) => {
    setImgPreset(presetId);
    const found = IMAGE_FLOW_PRESETS.find((p) => p.id === presetId);
    if (found && presetId !== 'custom') {
      setImgWidth(found.width);
      setImgHeight(found.height);
    }
  };

  const resetImageSettings = () => {
    setImgPreset('original');
    setImgWidth(0);
    setImgHeight(0);
    setLockAspect(true);
    setImgRotate(0);
    setImgFlipH(false);
    setImgFlipV(false);
    setImgFormat('webp');
    setImgQuality(85);
    setCropEnabled(false);
    setCropBox({ xPct: 0, yPct: 0, wPct: 100, hPct: 100 });
  };

  const processSingleOrBatchImages = async (targetIds = null) => {
    if (isRunningBatch) return;
    const targets = targetIds ? imageItems.filter(item => targetIds.includes(item.id)) : imageItems;
    if (targets.length === 0) {
      setGlobalError('Add at least one valid image file first.');
      return;
    }
    setGlobalError('');
    setIsRunningBatch(true);

    // Allocate before scheduling React state. Queued work can be cancelled immediately.
    const { signal } = workspace;
    const ids = new Set(targets.map(item => item.id));
    const prepared = targets.map(item => {
      workspace.release(item.output?.outputUrl);
      return { ...item, output: null, status: 'queued', controller: workspace.begin(item.id) };
    });
    setQueue(prev => prev.map(item => ids.has(item.id)
      ? { ...item, status: 'queued', progress: 0, error: '', output: null }
      : item));

    try {
      await runFlowBatchQueue(
        prepared,
        (item, context) => processFlowImage(item.file, {
          ...context,
          detectedFormat: item.detectedFormat,
          targetWidth: imgWidth,
          targetHeight: imgHeight,
          lockAspectRatio: lockAspect,
          crop: cropEnabled ? cropBox : null,
          rotate: imgRotate,
          flipH: imgFlipH,
          flipV: imgFlipV,
          targetFormat: imgFormat,
          quality: imgQuality / 100,
        }),
        {
          signal,
          concurrency: 2,
          onItemUpdate: (id, patch) => {
            if (signal.aborted) return;
            const update = patch.output
              ? { ...patch, output: { ...patch.output, outputUrl: workspace.preview(patch.output.blob) } }
              : patch;
            setQueue(prev => prev.map(item => item.id === id ? { ...item, ...update } : item));
          },
        }
      );
    } finally {
      for (const item of prepared) workspace.finish(item.id, item.controller);
      if (!signal.aborted) setIsRunningBatch(false);
    }
  };

  const handleDownloadAllZip = async () => {
    const { signal } = workspace;
    try {
      const zipBlob = await buildFlowZip(completedImages);
      if (signal.aborted) return;
      triggerBlobDownload(zipBlob, 'formzilo-flow-batch.zip');
    } catch (err) {
      if (!signal.aborted) setGlobalError(err?.message || 'Unable to build ZIP archive.');
    }
  };

  const handleRunPdf = async () => {
    setGlobalError('');
    setPdfProgress(0);
    setPdfResult(null);
    const lifetime = workspace.signal;
    const controller = workspace.begin('pdf');
    const result = await runLocalTask(
      context => runFlowPdfOperation(pdfItems.map(item => item.file), {
        ...context,
        operation: pdfOp,
        rangeSpec: pdfRange,
        pageOps: pdfPages.map(p => ({ index: p.index, rotate: p.rotate })),
        targetKB: pdfTargetKB,
      }),
      { signal: controller.signal, onProgress: setPdfProgress, fallback: 'PDF operation failed.' }
    );
    workspace.finish('pdf', controller);
    if (lifetime.aborted) return;
    setPdfProgress(null);
    if (result.status === 'done' && !controller.signal.aborted) setPdfResult(result.output);
    if (result.status !== 'done') setGlobalError(result.error);
  };

  function getRecommendations() {
    const recs = [];
    if (imageItems.length > 0) {
      recs.push({ label: 'Compress & Convert to WebP', action: () => { setImgFormat('webp'); setImgQuality(80); setActiveTab('image'); } });
      recs.push({ label: 'Resize for Social (1200×630)', action: () => { handlePresetChange('social'); setActiveTab('image'); } });
      if (imageItems.length > 1) {
        recs.push({ label: `Batch Process ${imageItems.length} Images → ZIP`, action: () => { setActiveTab('batch'); processSingleOrBatchImages(); } });
      }
    }
    if (pdfItems.length > 0) {
      if (pdfItems.length >= 2) {
        recs.push({ label: `Merge ${pdfItems.length} PDFs`, action: () => { setPdfOp('merge'); setActiveTab('pdf'); } });
      }
      recs.push({ label: 'Extract / Split PDF Pages', action: () => { setPdfOp('extract'); setActiveTab('pdf'); } });
      recs.push({ label: 'Compress PDF (Light)', action: () => { setPdfOp('compress-light'); setActiveTab('pdf'); } });
    }
    return recs;
  }
  const smartRecommendations = getRecommendations();

  const primaryImage = imageItems[0] || null;

  return (
    <div className="space-y-6">
      <span className="sr-only" role="status">
        {pdfBusy ? (pdfProgress ? `Processing PDF: ${pdfProgress}%` : 'Processing PDF...') :
          isRunningBatch ? 'Processing images...' : pdfResult?.note || primaryImage?.status}
      </span>
      {/* Upload Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFilesAdded(e.dataTransfer.files);
        }}
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors sm:p-8 ${
          dragOver
            ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-950/40'
            : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/heic,image/heif,image/avif,application/pdf,.jpg,.jpeg,.png,.webp,.gif,.bmp,.heic,.heif,.avif,.pdf"
          className="sr-only"
          tabIndex={-1}
          aria-label="Select image or PDF files for Formzilo Flow"
          onChange={(e) => {
            handleFilesAdded(e.target.files);
            e.target.value = '';
          }}
        />
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
          <Upload className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
          Drop images or PDFs here
        </h2>
        <p className="mx-auto mt-1 max-w-xl text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          Supports JPEG, PNG, WebP, GIF (first frame), BMP, HEIC, AVIF (up to 50 MB each) and PDFs (up to 100 MB each). File type is verified by magic-byte content inspection, not filename alone.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            Browse Files
          </button>
          {queue.length > 0 ? (
            confirmClearAll ? (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Confirm Clear All ({queue.length})
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Clear Queue ({queue.length})
              </button>
            )
          ) : null}
        </div>

        <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>Processed on your device — files never leave your browser.</span>
          <Link to="/how-it-works-privacy" className="underline hover:text-emerald-800 dark:hover:text-emerald-200">
            Verify
          </Link>
        </div>
      </div>

      {globalError ? (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
          {globalError}
        </div>
      ) : null}

      {/* Smart Workflow Recommendations */}
      {smartRecommendations.length > 0 ? (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 dark:border-indigo-900/70 dark:bg-indigo-950/30">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Recommended Workflows for Your Files</span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {smartRecommendations.map((rec) => (
              <button
                key={rec.label}
                type="button"
                onClick={rec.action}
                className="min-h-[38px] rounded-xl border border-indigo-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-600 hover:text-white dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-300 dark:hover:bg-indigo-600 dark:hover:text-white"
              >
                {rec.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Workspace Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800" role="tablist" onKeyDown={navigateTabs} aria-label="Formzilo Flow Workspaces">
        {[
          { id: 'image', label: `Image Workspace (${imageItems.length})`, Icon: ImageIcon },
          { id: 'pdf', label: `PDF Workspace (${pdfItems.length})`, Icon: FileText },
          { id: 'pipeline', label: 'Pipelines', Icon: Sparkles },
          { id: 'batch', label: `Batch Queue (${queue.length})`, Icon: Layers },
          { id: 'centre', label: 'Browsing Centre', Icon: ShieldCheck },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`${tabId}-${id}`}
            aria-controls={activeTab === id ? `${tabId}-panel` : undefined}
            tabIndex={activeTab === id ? 0 : -1}
            aria-selected={activeTab === id}
            onClick={() => setActiveTab(id)}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div hidden={activeTab !== 'pipeline'} role={activeTab === 'pipeline' ? 'tabpanel' : undefined} id={activeTab === 'pipeline' ? tabId+'-panel' : undefined} aria-labelledby={tabId+'-pipeline'}>
        <FlowPipeline key={transferKind} pdfInput={transferKind === 'pdf'} queue={queue} shared={shared} visible={activeTab === 'pipeline'} />
      </div>

      {/* IMAGE WORKSPACE */}
      {activeTab === 'image' ? (
        <div role="tabpanel" id={`${tabId}-panel`} aria-labelledby={`${tabId}-${activeTab}`} className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Image Controls</h3>
              <button
                type="button"
                onClick={resetImageSettings}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-indigo-600 dark:text-slate-300"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>

            <div>
              <label htmlFor="flow-img-preset" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Dimension Preset
              </label>
              <select
                id="flow-img-preset"
                value={imgPreset}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {IMAGE_FLOW_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="flow-img-w" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Width (px, 0 = auto)
                </label>
                <input
                  id="flow-img-w"
                  type="number"
                  min={0}
                  max={12000}
                  value={imgWidth}
                  onChange={(e) => {
                    setImgPreset('custom');
                    setImgWidth(Math.max(0, Number(e.target.value) || 0));
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="flow-img-h" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Height (px, 0 = auto)
                </label>
                <input
                  id="flow-img-h"
                  type="number"
                  min={0}
                  max={12000}
                  value={imgHeight}
                  onChange={(e) => {
                    setImgPreset('custom');
                    setImgHeight(Math.max(0, Number(e.target.value) || 0));
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={lockAspect}
                onChange={(e) => setLockAspect(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
              <span>Lock aspect ratio (fit without distortion)</span>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="flow-img-format" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Output Format
                </label>
                <select
                  id="flow-img-format"
                  value={imgFormat}
                  onChange={(e) => setImgFormat(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <option value="webp">WebP (Smallest)</option>
                  <option value="jpeg">JPEG (Universal)</option>
                  <option value="png">PNG (Lossless)</option>
                  {avifSupported ? <option value="avif">AVIF (Modern)</option> : null}
                </select>
              </div>
              <div>
                <label htmlFor="flow-img-quality" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Quality: {imgQuality}%
                </label>
                <input
                  id="flow-img-quality"
                  type="range"
                  min={10}
                  max={100}
                  value={imgQuality}
                  disabled={imgFormat === 'png'}
                  onChange={(e) => setImgQuality(Number(e.target.value))}
                  className="mt-3 w-full"
                />
              </div>
            </div>

            {/* Transform buttons */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setImgRotate((r) => (r + 90) % 360)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                Rotate ({imgRotate}&deg;)
              </button>
              <button
                type="button"
                onClick={() => setImgFlipH((v) => !v)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  imgFlipH ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' : 'border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-200'
                }`}
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" aria-hidden="true" />
                Flip H
              </button>
              <button
                type="button"
                onClick={() => setImgFlipV((v) => !v)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  imgFlipV ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' : 'border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-200'
                }`}
              >
                <FlipVertical2 className="h-3.5 w-3.5" aria-hidden="true" />
                Flip V
              </button>
            </div>

            {/* Optional Crop (%) */}
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={cropEnabled}
                  onChange={(e) => setCropEnabled(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
                <span>Enable Percentage Crop</span>
              </label>
              {cropEnabled ? (
                <div className="mt-2 grid grid-cols-4 gap-2 text-xs">
                  {['xPct', 'yPct', 'wPct', 'hPct'].map((field) => (
                    <label key={field} className="block">
                      <span className="text-[11px] uppercase text-slate-500">{field.replace('Pct', ' %')}</span>
                      <input
                        type="number"
                        min={field.startsWith('w') || field.startsWith('h') ? 5 : 0}
                        max={100}
                        value={cropBox[field]}
                        onChange={(e) =>
                          setCropBox((prev) => ({ ...prev, [field]: Math.max(0, Math.min(100, Number(e.target.value) || 0)) }))
                        }
                        className="mt-0.5 w-full rounded-lg border border-slate-300 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </label>
                  ))}
                </div>
              ) : null}
            </div>

            <button
              type="button"
              disabled={imageItems.length === 0 || isRunningBatch}
              onClick={() => processSingleOrBatchImages()}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {isRunningBatch ? 'Processing Images...' : `Process ${imageItems.length || ''} Image${imageItems.length === 1 ? '' : 's'}`}
            </button>
          </div>

          {/* Preview & Output Comparison */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
            {primaryImage?.error && <p role="alert">{primaryImage.error}</p>}
            {primaryImage ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{primaryImage.file.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Detected: {primaryImage.detectedFormat.toUpperCase()} &bull; Original: {formatSize(primaryImage.file.size)}
                    </p>
                  </div>
                  {primaryImage.output ? (
                    <button
                      type="button"
                      onClick={() => triggerBlobDownload(primaryImage.output.blob, primaryImage.output.filename)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      Download ({formatSize(primaryImage.output.outputBytes)})
                    </button>
                  ) : null}
                </div>

                {primaryImage.isAnimatedGifHint ? (
                  <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                    Note: GIF animation is not preserved in browser Canvas processing; only the first frame is exported.
                  </p>
                ) : null}

                {primaryImage.mismatchWarning ? (
                  <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                    {primaryImage.mismatchWarning}
                  </p>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">Original</p>
                    {primaryImage.previewUrl ? (
                      <img src={primaryImage.previewUrl} alt={`Original ${primaryImage.file.name}`} className="max-h-56 w-full rounded-lg object-contain" />
                    ) : (
                      <div className="flex h-40 items-center justify-center text-xs text-slate-500">HEIC preview generated on process</div>
                    )}
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">Processed Output</p>
                    {primaryImage.output?.outputUrl ? (
                      <>
                        <img src={primaryImage.output.outputUrl} alt={`Processed ${primaryImage.output.filename}`} className="max-h-56 w-full rounded-lg object-contain" />
                        <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                          {primaryImage.output.width}×{primaryImage.output.height} px &bull; {formatSize(primaryImage.output.outputBytes)} ({primaryImage.output.reductionPct >= 0 ? `${primaryImage.output.reductionPct}% smaller` : `${Math.abs(primaryImage.output.reductionPct)}% larger`})
                        </p>
                      </>
                    ) : (
                      <div className="flex h-40 items-center justify-center text-xs text-slate-500">
                        Adjust controls and click Process Image to preview
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-56 flex-col items-center justify-center text-center text-sm text-slate-500 dark:text-slate-400">
                <ImageIcon className="mb-2 h-8 w-8 text-slate-400" aria-hidden="true" />
                Upload one or more images above to resize, crop, compress, or convert formats.
              </div>
            )}
          </div>
        </div>
      ) : null}

      {/* PDF WORKSPACE */}
      {activeTab === 'pdf' ? (
        <div role="tabpanel" id={`${tabId}-panel`} aria-labelledby={`${tabId}-${activeTab}`} className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">PDF Operations</h3>
            <div>
              <label htmlFor="flow-pdf-op" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Select Operation
              </label>
              <select
                id="flow-pdf-op"
                value={pdfOp}
                onChange={(e) => setPdfOp(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="merge">Merge Uploaded PDFs ({pdfItems.length})</option>
                <option value="extract">Split / Extract Page Range</option>
                <option value="transform">Reorder / Rotate / Delete Pages</option>
                <option value="compress-light">Compress PDF (Light — Selectable Text)</option>
                <option value="compress-strong">Compress PDF (Strong — Rasterized Target KB)</option>
              </select>
            </div>

            {pdfOp === 'extract' ? (
              <div>
                <label htmlFor="flow-pdf-range" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Pages to Extract (e.g. 1-3, 5)
                </label>
                <input
                  id="flow-pdf-range"
                  type="text"
                  value={pdfRange}
                  onChange={(e) => setPdfRange(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            ) : null}

            {pdfOp === 'compress-strong' ? (
              <div>
                <label htmlFor="flow-pdf-kb" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Target Size (KB) — Note: rasterizes pages as JPEG
                </label>
                <input
                  id="flow-pdf-kb"
                  type="number"
                  min={30}
                  max={5000}
                  value={pdfTargetKB}
                  onChange={(e) => setPdfTargetKB(Number(e.target.value) || 200)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            ) : null}

            <button
              type="button"
              disabled={!pdfBusy && (pdfItems.length === 0 || (pdfInfo && !pdfInfo.ok))}
              onClick={pdfBusy ? () => workspace.cancel('pdf') : handleRunPdf}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {pdfBusy ? 'Cancel PDF Processing' : 'Run PDF Operation'}
            </button>

            {pdfResult ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-2 dark:border-emerald-900 dark:bg-emerald-950/40">
                <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-200">{pdfResult.note}</p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  Original: {formatSize(pdfResult.originalBytes)} &rarr; Output: {formatSize(pdfResult.outputBytes)}
                </p>
                <button
                  type="button"
                  onClick={() => triggerBlobDownload(pdfResult.blob, pdfResult.filename)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download {pdfResult.filename}
                </button>
              </div>
            ) : null}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
            {pdfItems.length > 0 ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{pdfItems[0].file.name}</h3>
                    {pdfInfo?.ok ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {pdfInfo.pageCount} page(s) &bull; {formatSize(pdfItems[0].file.size)}
                      </p>
                    ) : pdfInfo && !pdfInfo.ok ? (
                      <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        {pdfInfo.error}
                      </p>
                    ) : null}
                  </div>
                </div>

                {pdfPages.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {pdfPages.map((pg, idx) => (
                      <div key={pg.index} className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-center dark:border-slate-800 dark:bg-slate-950">
                        {pg.dataUrl ? (
                          <img
                            src={pg.dataUrl}
                            alt={`Page ${pg.pageNumber}`}
                            style={{ transform: `rotate(${pg.rotate}deg)` }}
                            className="mx-auto h-24 w-full rounded object-contain transition-transform"
                          />
                        ) : (
                          <div className="flex h-24 items-center justify-center text-xs text-slate-500">Page {pg.pageNumber}</div>
                        )}
                        <p className="mt-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                          Page {pg.pageNumber} ({pg.rotate}&deg;)
                        </p>
                        <div className="mt-1 flex justify-center gap-1">
                          <button
                            type="button"
                            aria-label={`Rotate page ${pg.pageNumber}`}
                            onClick={() =>
                              setPdfPages((prev) =>
                                prev.map((p, i) => (i === idx ? { ...p, rotate: (p.rotate + 90) % 360 } : p))
                              )
                            }
                            className="rounded border border-slate-300 px-1.5 py-0.5 text-[11px] dark:border-slate-700"
                          >
                            90&deg;
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete page ${pg.pageNumber}`}
                            onClick={() => setPdfPages((prev) => prev.filter((_, i) => i !== idx))}
                            className="rounded border border-rose-300 px-1.5 py-0.5 text-[11px] text-rose-700 dark:border-rose-800 dark:text-rose-300"
                          >
                            Del
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="flex h-56 flex-col items-center justify-center text-center text-sm text-slate-500 dark:text-slate-400">
                <FileText className="mb-2 h-8 w-8 text-slate-400" aria-hidden="true" />
                Drop one or more PDFs above to merge, split, rotate, delete pages, or compress.
              </div>
            )}
          </div>
        </div>
      ) : null}

      {activeTab === 'centre' ? (
        <div role="tabpanel" id={`${tabId}-panel`} aria-labelledby={`${tabId}-centre`}>
          <BrowsingCentrePanel
            queue={queue}
            onSwitchTab={(t) => setActiveTab(t)}
            onResetCustomerWorkspace={() => {
              workspace.reset();
              setQueue([]);
              setPdfPages([]);
              setPdfInfo(null);
              setPdfResult(null);
              setGlobalError('');
              setTransferKind(null);
            }}
          />
        </div>
      ) : null}

      {/* BATCH QUEUE */}
      {activeTab === 'batch' ? (
        <div role="tabpanel" id={`${tabId}-panel`} aria-labelledby={`${tabId}-${activeTab}`} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Batch Processing Queue</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Processes up to 2 files concurrently using current Image Workspace settings, then packages completed outputs into a ZIP archive.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={imageItems.length === 0 || isRunningBatch}
                onClick={() => processSingleOrBatchImages()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {isRunningBatch ? 'Running Batch...' : 'Process All Images'}
              </button>
              {completedImages.length > 0 ? (
                <>
                  <button
                    type="button"
                    onClick={handleDownloadAllZip}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <Archive className="h-4 w-4" aria-hidden="true" />
                    Download ZIP ({completedImages.length})
                  </button>
                  <button
                    type="button"
                    onClick={clearCompleted}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    Clear Completed
                  </button>
                </>
              ) : null}
            </div>
          </div>

          {queue.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No files in queue yet. Add files in the dropzone above.
            </p>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {queue.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-900 dark:text-white">{item.file.name}</p>
                    <p className="text-slate-500 dark:text-slate-400">
                      {item.detectedFormat.toUpperCase()} &bull; {formatSize(item.file.size)} &bull; Status: <strong>{item.status}</strong>
                      {item.output ? ` → ${formatSize(item.output.outputBytes)}` : ''}
                    </p>
                    {item.error ? <p role="alert" className="mt-0.5 text-rose-600 dark:text-rose-400">{item.error}</p> : null}
                  </div>
                  <div className="flex items-center gap-2">
                    {item.status === 'processing' || item.status === 'queued' ? (
                      <button
                        type="button"
                        onClick={() => workspace.cancel(item.id)}
                        className="rounded-lg border border-amber-300 px-2.5 py-1.5 font-semibold text-amber-800 dark:border-amber-800 dark:text-amber-300"
                      >
                        Cancel
                      </button>
                    ) : null}
                    {(item.status === 'error' || item.status === 'cancelled') && item.valid && item.kind === 'image' ? (
                      <button
                        type="button"
                        disabled={isRunningBatch}
                        onClick={() => processSingleOrBatchImages([item.id])}
                        className="rounded-lg border border-indigo-300 px-2.5 py-1.5 font-semibold text-indigo-700 dark:border-indigo-700 dark:text-indigo-300"
                      >
                        Retry
                      </button>
                    ) : null}
                    {item.status === 'done' && item.output?.blob ? (
                      <button
                        type="button"
                        onClick={() => triggerBlobDownload(item.output.blob, item.output.filename)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 font-semibold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Download
                      </button>
                    ) : null}
                    <button
                      type="button"
                      aria-label={`Remove ${item.file.name}`}
                      onClick={() => removeItem(item.id)}
                      className="rounded-lg border border-slate-300 p-1.5 text-slate-500 hover:text-rose-600 dark:border-slate-700"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
