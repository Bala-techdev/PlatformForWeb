import {PdfReview} from './PdfReview.jsx';
import {useLocation} from 'react-router-dom';
import { DiscoveryLink } from './DiscoveryLink.jsx';
import { DownloadButton } from './ui/ToolControls.jsx';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  FileText,
  Layers,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { FileDropZone } from './FileDropZone.jsx';
import { triggerHaptic } from '../utils/haptics.js';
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
  compressPdfLight,
  compressPdfStrong,
  renderPdfThumbnails,
} from '../utils/pdfCompressorEngine.js';
import { verifyPdfOutputIntegrity } from '../utils/pdfProcessor.js';
import { createOutputZip } from '../utils/batchExport.js';
import { detectFormatFromBytes, readBinaryBytes } from '../utils/validation.js';
import { useCopy } from '../locales/useCopy.js';
import { translatePdfMessage } from '../locales/pdfMessages.js';

const TARGET_PRESETS_KB = [
  { label: '50 KB', kb: 50 },
  { label: '100 KB', kb: 100 },
  { label: '200 KB', kb: 200 },
  { label: '500 KB', kb: 500 },
  { label: '1 MB', kb: 1024 },
  { label: '2 MB', kb: 2048 },
];

function tamilProgress(message = '') {
  const page = message.match(/^Rendering page (\d+) of (\d+)\.\.\.$/);
  if (page) return `பக்கம் ${page[1]} / ${page[2]} படமாக்கப்படுகிறது…`;
  const scale = message.match(/^Testing scale ([\d.]+)x for (\d+) KB target\.\.\.$/);
  if (scale) return `${scale[1]}× அளவில் ${scale[2]} KB இலக்கு சோதிக்கப்படுகிறது…`;
  if (/loading pdf structure/i.test(message)) return 'PDF கட்டமைப்பு ஏற்றப்படுகிறது…';
  if (/rebuilding object streams/i.test(message)) return 'PDF தரவு மறுசீரமைக்கப்பட்டு தேவையற்ற விவரங்கள் நீக்கப்படுகின்றன…';
  if (/saving optimized pdf/i.test(message)) return 'சுருக்கப்பட்ட PDF சேமிக்கப்படுகிறது…';
  if (/compression complete/i.test(message)) return 'PDF சுருக்கம் முடிந்தது.';
  if (/done/i.test(message)) return 'முடிந்தது.';
  return 'PDF சுருக்கப்படுகிறது…';
}

function tamilCompressionError(message = '') {
  if (/[\u0B80-\u0BFF]/.test(message)) return message;
  if (/valid pdf|pdf header/i.test(message)) return 'செல்லுபடியாகும் PDF கோப்பைத் தேர்ந்தெடுத்து மீண்டும் முயலவும்.';
  if (/at least one page must remain/i.test(message)) return 'PDF-இல் குறைந்தது ஒரு பக்கமாவது இருக்க வேண்டும்.';
  if (/password|encrypted|permitted copy|authorized copy/i.test(message)) return 'இந்த PDF கடவுச்சொல் பாதுகாப்பில் உள்ளது. அனுமதி உள்ள கோப்பின் சரியான கடவுச்சொல்லைப் பயன்படுத்தவும்.';
  if (/safe rendering limit|too much memory/i.test(message)) return 'இந்த PDF-ஐச் செயலாக்க அதிக நினைவகம் தேவை. பக்கங்களைப் பிரிக்கவும் அல்லது Light முறையைத் தேர்ந்தெடுக்கவும்.';
  if (/page numbers|page number|range token/i.test(message)) return 'பக்க எண்களையும் வரம்புகளையும் சரிபார்த்து மீண்டும் முயலவும்.';
  if (/page too small/i.test(message)) return 'இந்தப் பக்கத்தில் தேர்ந்தெடுத்த அமைப்புக்குப் போதிய இடமில்லை.';
  if (/invalid pdf|malformed|unreadable/i.test(message)) return 'PDF கோப்பைப் படிக்க முடியவில்லை. மூலக் கோப்பிலிருந்து மீண்டும் ஏற்றுமதி செய்து முயலவும்.';
  return 'PDF-ஐச் செயலாக்க முடியவில்லை. கோப்பு திறக்கக்கூடியதா எனச் சரிபார்த்து மீண்டும் முயலவும்.';
}

export function PdfCompressorTool({ defaultTargetKb = 200, tamil = false }) {
  const tr = useCopy();
  const {pathname}=useLocation();
  const marksheet=pathname.includes('marksheet');
  const sensitive=/compress-(aadhaar|pan-card)-pdf/.test(pathname);
  const [files, setFiles] = useState([]); // [{ file, bytes, sizeBytes }]
  const [mode, setMode] = useState('strong'); // 'light' | 'strong'
  const [targetKb, setTargetKb] = useState(defaultTargetKb);
  const [thumbnails, setThumbnails] = useState([]); // for single-file page preview
  const [pageOps, setPageOps] = useState([]); // [{ pageNumber, rotate, deleted }]
  const [loadingThumbs, setLoadingThumbs] = useState(false);

  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null); // { blob, filename, originalBytes, resultBytes, details, isZip }

  const abortRef = useRef(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    abortRef.current?.abort();
    setProcessing(false);
    setLoadingThumbs(false);
    setError('');
    setTargetKb(defaultTargetKb);
    setResult(null);
  }, [defaultTargetKb]);

  const resetAll = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setFiles([]);
    setThumbnails([]);
    setPageOps([]);
    setResult(null);
    setLoadingThumbs(false);
    setProcessing(false);
    setError('');
    setProgress(0);
  };

  const handleFilesSelected = async (incoming) => {
    if (!incoming.length) return;
    resetAll();
    const controller = new AbortController();
    abortRef.current = controller;
    const { signal } = controller;
    try {
      const loaded = [];
      for (const file of incoming) {
        const bytes = await readBinaryBytes(file);
        if (signal.aborted) return;
        if (detectFormatFromBytes(bytes) !== 'pdf') {
          throw new Error(tamil ? 'செல்லுபடியாகும் PDF கோப்புகளை மட்டும் தேர்ந்தெடுக்கவும்.' : tr('Please select only valid PDF files.'));
        }
        loaded.push({ file, bytes, sizeBytes: file.size });
      }
      setFiles(loaded);
      if (loaded.length === 1) {
        setLoadingThumbs(true);
        const { thumbnails: thumbs, pageCount } = await renderPdfThumbnails(loaded[0].bytes, {
          maxThumbWidth: 160, signal,
        });
        if (signal.aborted) return;
        setThumbnails(thumbs);
        setPageOps(Array.from({ length: pageCount }, (_, i) => ({
          pageNumber: i + 1, rotate: 0, deleted: false,
        })));
      }
    } catch (err) {
      if (!signal.aborted) setError(tamil ? tamilCompressionError(err.message || '') : translatePdfMessage(err.message || 'Unable to read PDF files.', tr));
    } finally {
      if (abortRef.current === controller) {
        setLoadingThumbs(false);
        abortRef.current = null;
      }
    }
  };

  const changeSettings = (update) => {
    if (processing) abortRef.current?.abort();
    setResult(null);
    update();
  };

  const togglePageDelete = (pageNumber) => {
    setResult(null);
    setPageOps((prev) =>
      prev.map((op) => (op.pageNumber === pageNumber ? { ...op, deleted: !op.deleted } : op))
    );
  };

  const rotatePage = (pageNumber) => {
    setResult(null);
    setPageOps((prev) =>
      prev.map((op) =>
        op.pageNumber === pageNumber ? { ...op, rotate: (op.rotate + 90) % 360 } : op
      )
    );
  };

  const handleCancel = () => {
    abortRef.current?.abort();
  };

  const handleCompress = async () => {
    if (!files.length || processing || loadingThumbs) return;
    setError('');
    setResult(null);
    if (mode === 'strong' && (!Number.isInteger(targetKb) || targetKb < 20 || targetKb > 10240)) {
      setError(tamil ? '20 முதல் 10240 KB வரையிலான முழு எண்ணை உள்ளிடவும்.' : tr('Enter a whole-number target between 20 and 10240 KB.'));
      return;
    }

    setProcessing(true);
    setProgress(5);
    setStatusText(tamil ? 'உள்ளூர் சுருக்கம் தொடங்குகிறது...' : tr('Starting local compression...'));
    const controller = new AbortController();
    abortRef.current = controller;
    const { signal } = controller;
    const batch = files.length > 1;
    try {
      const zip = batch ? await createOutputZip() : null;
      const overTarget = [];
      for (const [index, item] of files.entries()) {
        if (signal.aborted) return;
        if (batch) {
          setStatusText(
            tamil
              ? `${item.file.name} சுருக்கப்படுகிறது (${index + 1}/${files.length})...`
              : tr('Compressing {name} ({current}/{total})...', { name: item.file.name, current: index + 1, total: files.length })
          );
          setProgress(Math.round((index / files.length) * 90));
        }
        const options = {
          signal,
          pageOps: batch ? null : pageOps,
          onProgress: batch ? undefined : (percent, message) => {
            if (signal.aborted || percent >= 100) return;
            setProgress(percent);
            if (message) setStatusText(tamil ? tamilProgress(message) : translatePdfMessage(message, tr));
          },
        };
        const res = mode === 'light'
          ? await compressPdfLight(item.bytes, options)
          : await compressPdfStrong(item.bytes, { ...options, targetKb });
        if (signal.aborted) return;

        const verification = await verifyPdfOutputIntegrity(res.bytes, {
          expectedPageCount: res.pageCount,
        });
        if (signal.aborted) return;
        if (!verification.valid) throw new Error(verification.error || 'Compressed PDF failed verification.');
        const filename = item.file.name.replace(/\.pdf$/i, '') + '-compressed.pdf';
        const outputName = batch ? zip.add(filename, res.bytes) : filename;
        if (mode === 'strong' && res.bytes.byteLength > targetKb * 1024) {
          overTarget.push(outputName);
        }

        if (!batch) {
          setResult({
            blob: new Blob([res.bytes], { type: 'application/pdf' }),
            filename, originalBytes: item.sizeBytes, resultBytes: res.bytes.byteLength,
            overTarget, quality: res.quality, scale: res.scale, mode, pageCount: res.pageCount, verification,
          });
        }
      }
      if (batch) {
        setStatusText(tamil ? 'சரிபார்க்கப்பட்ட PDF கோப்புகள் ZIP ஆக இணைக்கப்படுகின்றன...' : tr('Packaging verified PDFs...'));
        const blob = await zip.finish();
        if (signal.aborted) return;
        setResult({
          blob, filename: 'formzilo-compressed-pdfs.zip',
          originalBytes: files.reduce((sum, item) => sum + item.sizeBytes, 0),
          resultBytes: blob.size, isZip: true, overTarget, mode, pageCount: files.length,
        });
      }
    } catch (err) {
      if (!signal.aborted) setError(tamil ? tamilCompressionError(err.message || '') : translatePdfMessage(err.message || 'PDF compression failed.', tr));
    } finally {
      if (abortRef.current === controller) {
        if (signal.aborted) setError(tamil ? 'சுருக்கம் ரத்து செய்யப்பட்டது.' : tr('Compression cancelled.'));
        setProcessing(false);
        abortRef.current = null;
      }
    }
  };

  const maxFileBytes = files.reduce((m, f) => Math.max(m, f.sizeBytes), 0);
  const activePagesCount = pageOps.filter((p) => !p.deleted).length;

  return (
    <DocumentToolErrorBoundary>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <FileDropZone
          accept=".pdf,application/pdf"
          multiple
          compact={files.length > 0}
          enablePaste={false}
          onFiles={handleFilesSelected}
          label={tamil ? 'PDF கோப்புகளை இங்கே இழுத்துப் போடவும் அல்லது தேர்ந்தெடுக்கவும்' : 'Drop PDF file(s) here or tap to select'}
          hint={
            tamil
              ? 'ஒற்றை PDF-க்கு பக்க முன்னோட்டம், சுழற்றுதல், நீக்குதல்; பல PDF கோப்புகளை ஒரே ZIP கோப்பாகச் சுருக்கலாம்'
              : 'Single PDF (with page thumbnails & rotate/delete) or multiple PDFs for batch ZIP compression'
          }
        />

        <DocumentPrivacyBanner
          text={tamil ? 'உங்கள் சாதனத்திலேயே செயலாக்கப்படும் — கோப்பு உலாவியை விட்டு வெளியேறாது (எப்படிச் சரிபார்ப்பது →)' : undefined}
        />
        {sensitive && <p role="note">{tamil ? 'அடையாள ஆவணத் தனியுரிமை · ஆதார் அல்லது PAN எண், QR குறியீடு, கடவுச்சொல் ஆகியவற்றைப் பாதுகாப்பாக வைத்திருங்கள். அனுமதி உள்ளவர்களுடன் மட்டுமே பகிரவும். சுருக்கம் தனிப்பட்ட விவரங்களை மறைக்காது.' : tr('Identity document privacy · Keep your Aadhaar or PAN number, QR code and password private. Share only with an authorized recipient. Compression does not redact personal details.')}</p>}
        <PdfReview files={files.map(item=>item.file)} marksheet={marksheet} tamil={tamil}/>
        <DiscoveryLink className="smart-fix-entry" to={tamil ? '/ta/smart-fix' : '/smart-fix'}>
          {tamil ? 'Smart Fix மூலம் PDF அளவு மற்றும் பக்க வரம்புகளைச் சரிபார்க்கவும்' : tr('Check PDF size and page limits in Smart Fix')}
        </DiscoveryLink>
        <LargeFileWarning
          fileSizeBytes={maxFileBytes}
          message={
            tamil
              ? `பெரிய கோப்பு (${formatBytesCompact(maxFileBytes)}). 50 MB-க்கு மேல் உள்ள கோப்புகள் மொபைல்களில் மெதுவாக இயங்கலாம் — முதலில் பக்கங்களைப் பிரிக்கவும்.`
              : undefined
          }
        />

        {files.length > 0 ? (
          <div className="space-y-5">
            {/* File summary */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-800/50">
              <div className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                <FileText className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                {files.length === 1 ? (
                  <span>
                    {files[0].file.name} ({formatBytesCompact(files[0].sizeBytes)})
                  </span>
                ) : (
                  <span>
                    {tamil
                      ? `${files.length} PDF கோப்புகள் வரிசையில் உள்ளன (${formatBytesCompact(files.reduce((s, f) => s + f.sizeBytes, 0))})`
                      : tr('{count} PDFs queued ({size})', { count: files.length, size: formatBytesCompact(files.reduce((s, f) => s + f.sizeBytes, 0)) })}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={resetAll}
                className="min-h-[36px] text-xs font-semibold text-slate-600 hover:text-rose-600 dark:text-slate-300"
              >
                {tamil ? 'அழி' : tr('Clear')}
              </button>
            </div>

            <div className="pdf-panels">
              {thumbnails.length > 0 || loadingThumbs ? (
                <div className="workspace-panel pdf-preview">
                  {/* Single-file page thumbnails */}
                  {loadingThumbs ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {tamil ? 'பக்க முன்னோட்டப் படங்கள் உள்ளூரில் உருவாக்கப்படுகின்றன...' : tr('Generating page thumbnails locally...')}
                    </p>
                  ) : null}

                  {thumbnails.length > 0 ? (
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Layers className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                          {tamil
                            ? `பக்க முன்னோட்டம் (${pageOps.length}-இல் ${activePagesCount} வைக்கப்பட்டுள்ளன)`
                            : tr('Page Preview ({active} of {total} kept)', { active: activePagesCount, total: pageOps.length })}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {tamil ? 'சுருக்குவதற்கு முன் பக்கங்களைச் சுழற்றவும் அல்லது நீக்கவும்' : tr('Rotate or remove unnecessary pages before compressing')}
                        </span>
                      </div>

                      <div className="page-thumbnails grid gap-3">
                        {thumbnails.map((thumb) => {
                          const op = pageOps.find((p) => p.pageNumber === thumb.pageNumber) || {
                            rotate: 0,
                            deleted: false,
                          };
                          return (
                            <div
                              key={thumb.pageNumber}
                              className={`flex flex-col items-center rounded-xl border p-2 transition-opacity ${
                                op.deleted
                                  ? 'border-rose-200 bg-rose-50/40 opacity-50 dark:border-rose-900'
                                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950'
                              }`}
                            >
                              <div className="page-tile flex h-28 w-full items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-900">
                                <img
                                  src={thumb.dataUrl}
                                  alt={tamil ? `பக்கம் ${thumb.pageNumber}` : tr('Page {page}', { page: thumb.pageNumber })}
                                  style={{ transform: `rotate(${op.rotate}deg)` }}
                                  className="max-h-full max-w-full object-contain transition-transform"
                                />
                              </div>
                              <div className="mt-2 flex w-full items-center justify-between gap-1">
                          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                  {tamil ? `பக்கம் ${thumb.pageNumber}` : `P.${thumb.pageNumber}`}
                                </span>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    aria-label={tamil ? `பக்கம் ${thumb.pageNumber} சுழற்று` : tr('Rotate page {page}', { page: thumb.pageNumber })}
                                    disabled={processing}
                                    onClick={() => rotatePage(thumb.pageNumber)}
                                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                                  >
                                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={
                                      tamil
                                        ? op.deleted
                                          ? `பக்கம் ${thumb.pageNumber} மீட்டெடு`
                                          : `பக்கம் ${thumb.pageNumber} நீக்கு`
                                        : tr(op.deleted ? 'Restore page {page}' : 'Remove page {page}', { page: thumb.pageNumber })
                                    }
                                    disabled={processing}
                                    onClick={() => togglePageDelete(thumb.pageNumber)}
                                    className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
                                      op.deleted
                                        ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                                        : 'border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900'
                                    }`}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
              <div className="workspace-panel space-y-4">
                {/* Mode selector */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    aria-pressed={mode === 'strong'}
                    onClick={() => changeSettings(() => setMode('strong'))}
                    className={`min-h-[44px] rounded-xl border p-3.5 text-left transition-colors ${
                      mode === 'strong'
                        ? 'border-indigo-600 bg-indigo-50/70 dark:border-indigo-500 dark:bg-indigo-950/40'
                        : 'border-slate-200 hover:border-slate-300 dark:border-slate-800'
                    }`}
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {tamil ? 'Strong பயன்முறை (இலக்கு KB)' : tr('Strong Mode (Target KB Search)')}
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      {tamil
                        ? '50 KB, 100 KB, அல்லது 200 KB போர்ட்டல் வரம்புகளை அடையப் பொருத்தமானது. பக்கங்களை JPEG ஆக மாற்றும் (எழுத்து தேர்ந்தெடுக்க முடியாது).'
                        : tr('Best for hitting strict 50 KB, 100 KB, or 200 KB portal limits. Re-encodes pages as compressed JPEGs (text becomes unselectable).')}
                    </p>
                  </button>

                  <button
                    type="button"
                    aria-pressed={mode === 'light'}
                    onClick={() => changeSettings(() => setMode('light'))}
                    className={`min-h-[44px] rounded-xl border p-3.5 text-left transition-colors ${
                      mode === 'light'
                        ? 'border-indigo-600 bg-indigo-50/70 dark:border-indigo-500 dark:bg-indigo-950/40'
                        : 'border-slate-200 hover:border-slate-300 dark:border-slate-800'
                    }`}
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {tamil ? 'Light பயன்முறை (எழுத்து பாதுகாக்கப்படும்)' : tr('Light Mode (Keep Selectable Text)')}
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      {tamil
                        ? 'pdf-lib மூலம் கட்டமைப்புச் சுருக்கம்: தேவையற்ற தரவை மட்டும் நீக்கி வெக்டர் எழுத்தைத் தெளிவாகவும் தேடக்கூடியதாகவும் வைத்திருக்கும்.'
                        : tr('Lossless structural rewrite via pdf-lib: strips metadata & unused objects while keeping vector text crisp and searchable.')}
                    </p>
                  </button>
                </div>

                {mode === 'strong' ? (
                  <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                        {tamil ? 'இலக்கு கோப்பு அளவு' : tr('Target File Size Preset')}
                      </span>
                      <div className="flex items-center gap-2">
                        <label htmlFor="custom-pdf-target-kb" className="text-xs text-slate-600 dark:text-slate-300">
                          {tamil ? 'தனிப்பயன் KB:' : tr('Custom KB:')}
                        </label>
                        <input
                          id="custom-pdf-target-kb"
                          type="number"
                          min={20}
                          max={10240}
                          value={targetKb}
                          onChange={(e) => changeSettings(() => setTargetKb(e.target.value === '' ? '' : Number(e.target.value)))}
                          className="min-h-[40px] w-24 rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {TARGET_PRESETS_KB.map((p) => (
                        <button
                          key={p.kb}
                          aria-pressed={targetKb === p.kb}
                          type="button"
                          onClick={() => {
                            triggerHaptic(12);
                            changeSettings(() => setTargetKb(p.kb));
                          }}
                          className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                            targetKb === p.kb
                              ? 'border-indigo-600 bg-indigo-600 text-white'
                              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>

                    <p className="flex items-center gap-1.5 text-xs text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {tamil
                          ? 'குறிப்பு: Strong பயன்முறை பக்கங்களை JPEG படங்களாக மாற்றும்; எனவே சுருக்கப்பட்ட PDF-இல் உள்ள எழுத்துகளைத் தேர்ந்தெடுக்க முடியாது.'
                          : tr('Note: Strong mode rasterizes pages to JPEG so text inside the compressed PDF will not be selectable.')}
                      </span>
                    </p>
                  </div>
                ) : null}
                {/* Action button */}
                {!processing ? (
                  <button
                    type="button"
                    disabled={loadingThumbs}
                    onClick={handleCompress}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
                  >
                    {tamil
                      ? files.length > 1 ? `${files.length} PDF கோப்புகளைச் சுருக்கு (ZIP)` : 'PDF சுருக்கு'
                      : files.length > 1 ? tr('Compress {count} PDFs (ZIP)', { count: files.length }) : tr('Compress PDF')}
                  </button>
                ) : (
                  <ProcessingProgressBar
                    progress={progress}
                    statusText={statusText}
                    onCancel={handleCancel}
                    cancelLabel={tamil ? 'ரத்து செய்' : tr('Cancel')}
                  />
                )}
              </div>
            </div>
          </div>
        ) : null}

        <ToolErrorAlert error={error} />
        {/password|encrypt|unlock/i.test(error) ? (
          <div className="flex items-center">
            <Link
              to={tamil ? '/ta/unlock-pdf' : '/unlock-pdf'}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-indigo-300 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
            >
              {tamil ? 'PDF Unlock கருவியைத் திறக்கவும் →' : tr('Open PDF Unlocker →')}
            </Link>
          </div>
        ) : null}

        {result ? (
          <div className="space-y-3">
            {result.overTarget.length > 0 ? (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                <span role="alert" className="break-all">
                  {tamil
                    ? result.isZip
                      ? `${targetKb} KB இலக்கை விடப் பெரிய கோப்புகள்: ${result.overTarget.join(', ')}. இவை ZIP-இல் சேர்க்கப்பட்டுள்ளன.`
                      : `வெளியீட்டு அளவு ${targetKb} KB இலக்கை விட அதிகம் (${result.resultBytes} bytes). தேவையற்ற பக்கங்களை நீக்கவும் அல்லது இலக்கு அளவை உயர்த்தவும்.`
                    : result.isZip
                      ? tr('Above the {target} KB target: {files}. These files are included in the ZIP.', { target: targetKb, files: result.overTarget.join(', ') })
                      : tr('Output exceeds the {target} KB target ({bytes} bytes). Try removing pages or increasing the target.', { target: targetKb, bytes: result.resultBytes })}
                </span>
              </div>
            ) : (
              <BeforeAfterSizeBar
                originalBytes={result.originalBytes}
                resultBytes={result.resultBytes}
                labels={tamil ? { before: 'முன்பு', after: 'பிறகு', reset: 'மற்றொரு கோப்பைச் செயலாக்கவும்' } : null}
                extraLabel={
                  result.mode === 'strong' && result.quality
                    ? `JPEG ${result.quality}% • ${result.scale}x • ${result.pageCount} ${tamil ? 'பக்கம்' : tr('page(s)')}`
                    : `${result.pageCount} ${tamil ? (result.isZip ? 'கோப்பு' : 'பக்கம்') : tr(result.isZip ? 'file(s)' : 'page(s)')}`
                }
                onReset={resetAll}
              />
            )}

            {result.overTarget.length === 0 && result.verification?.valid && result.verification.firstPageDimensions ? (
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                {tamil
                  ? `ஒருமைப்பாடு சரிபார்க்கப்பட்டது: ${result.verification.pageCount} பக்கம் • ${result.verification.firstPageDimensions.widthPt}×${result.verification.firstPageDimensions.heightPt} pt${result.mode === 'light' ? ' • வெக்டர் எழுத்து பாதுகாக்கப்பட்டது' : ''}`
                  : `${tr('Integrity verified: {count} page(s) • {width}×{height} pt', { count: result.verification.pageCount, width: result.verification.firstPageDimensions.widthPt, height: result.verification.firstPageDimensions.heightPt })}${result.mode === 'light' ? ` • ${tr('Vector text preserved')}` : ''}`}
              </p>
            ) : null}

            {result.mode==='strong' && !result.isZip && <p className="text-sm" role="note">
              {tamil
                ? `இலக்கு ${targetKb} KB · உண்மையான அளவு ${result.resultBytes} bytes · அடர்த்தி சுமார் ${Math.round(result.scale*72)} DPI. ${result.scale<1 || result.quality<45 ? 'சிறிய எழுத்துகள் மங்கலாக இருக்கலாம்; மூலக் கோப்புடன் ஒப்பிட்டுப் பார்க்கவும்.' : 'சமர்ப்பிக்கும் முன் சிறிய எழுத்துகளைச் சரிபார்க்கவும்.'} பக்கங்கள் படங்களாக மாற்றப்பட்டுள்ளதால் தேர்ந்தெடுக்கக்கூடிய எழுத்தும் ஊடாடும் புலங்களும் கிடைக்காது.`
                : `${tr('Target {target} KB · Actual {bytes} bytes · Render density about {dpi} DPI.', { target: targetKb, bytes: result.resultBytes, dpi: Math.round(result.scale*72) })} ${tr(result.scale<1 || result.quality<45 ? 'Fine print may be degraded. Compare the enlarged copy with the original.' : 'Verify the smallest characters before submitting.')} ${tr('Pages are images. Selectable text and interactive fields are lost.')}`}
            </p>}
            {!result.isZip && <PdfReview files={[result.blob]} output marksheet={marksheet} tamil={tamil}/>}
            <DownloadButton blob={result.blob} filename={result.filename} archive={result.isZip}>
              {tamil
                ? result.isZip ? 'Batch ZIP பதிவிறக்கு' : 'சுருக்கப்பட்ட PDF பதிவிறக்கு'
                : tr(result.isZip ? 'Download Batch ZIP' : 'Download Compressed PDF')}
            </DownloadButton>
          </div>
        ) : null}
      </div>
    </DocumentToolErrorBoundary>
  );
}
