import { useActiveWork } from '../hooks/useActiveWork.js';
import { UploadArt } from './ToolWorkspace.jsx';
import { useEffect, useRef, useState } from 'react';
import { Copy, Download, FileText, Upload } from 'lucide-react';
import { createLocalOcr } from '../utils/localOcr.js';
import { destroyPdfJsDocument, loadPdfJs } from '../utils/pdfJsLoader.js';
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

export function OcrTool({ defaultLang = 'eng' }) {
  const [lang, setLang] = useState(defaultLang);
  const [progressPct, setProgressPct] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [running, setRunning] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [confidenceReport, setConfidenceReport] = useState(null);
  const [useRegion, setUseRegion] = useState(false);
  const [region, setRegion] = useState({ xPct: 0, yPct: 0, wPct: 100, hPct: 100 });
  useActiveWork('ocr-tool', Boolean(running || text || previewUrl), running ? 'processing' : 'ocr-result');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const cropImageSource = async (file) => {
    if (!useRegion || (region.xPct === 0 && region.yPct === 0 && region.wPct === 100 && region.hPct === 100)) {
      return file;
    }
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Could not decode image for region OCR.'));
        el.src = url;
      });
      const sx = Math.max(0, Math.floor((img.naturalWidth * Math.max(0, Math.min(95, Number(region.xPct) || 0))) / 100));
      const sy = Math.max(0, Math.floor((img.naturalHeight * Math.max(0, Math.min(95, Number(region.yPct) || 0))) / 100));
      const sw = Math.max(1, Math.min(img.naturalWidth - sx, Math.floor((img.naturalWidth * Math.max(5, Math.min(100, Number(region.wPct) || 100))) / 100)));
      const sh = Math.max(1, Math.min(img.naturalHeight - sy, Math.floor((img.naturalHeight * Math.max(5, Math.min(100, Number(region.hPct) || 100))) / 100)));
      const canvas = document.createElement('canvas');
      canvas.width = sw;
      canvas.height = sh;
      canvas.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      return canvas;
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const task = useRef(null);
  const retryFiles = useRef([]);
  useEffect(() => () => task.current?.abort(), []);

  const runOcrOnImageSources = async (sources, signal) => {
    const worker = await createLocalOcr(lang, signal, (status, pct) => {
      if (status !== 'recognizing text') setStatusMsg(status + ' (' + lang + ')');
      setProgressPct(pct);
    });

    try {
      const outputs = [];
      const allWords = [];
      for (let i = 0; i < sources.length; i += 1) {
        setStatusMsg(`Recognizing page ${i + 1} of ${sources.length}...`);
        const res = await worker.recognize(sources[i]);
        outputs.push(res.data.text.trim());
        if (Array.isArray(res.data.words)) allWords.push(...res.data.words);
      }
      signal.throwIfAborted();
      if (!outputs.some(Boolean)) throw new Error('No text detected. Check the language or use a clearer image.');
      setText(outputs.filter(Boolean).join('\n\n--- Page Break ---\n\n'));
      setConfidenceReport(allWords.length > 0 ? classifyOcrWords(allWords, 75) : null);
      retryFiles.current = [];
      setStatusMsg('OCR complete. Review low-confidence words before copying or exporting.');
      setProgressPct(100);
    } finally {
      await worker.terminate();
    }
  };

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []).slice(0, OCR_BATCH_LIMITS.maxFiles);
    if (!files.length || task.current) return;
    retryFiles.current = [];
    setText('');
    setStatusMsg('');
    setConfidenceReport(null);
    setPreviewUrl('');
    if (files.some((f) => f.size > OCR_BATCH_LIMITS.maxFileBytes)) {
      setError(`Each file must be under ${Math.round(OCR_BATCH_LIMITS.maxFileBytes / (1024 * 1024))} MB to stay within browser memory limits.`);
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    task.current = controller;
    retryFiles.current = files;
    setError('');
    setRunning(true);
    setProgressPct(0);
    const sources = [];
    setStatusMsg('Loading OCR engine...');
    try {
      const firstImage = files.find((f) => f.type.startsWith('image/'));
      if (firstImage) setPreviewUrl(URL.createObjectURL(firstImage));

      for (const file of files) {
        signal.throwIfAborted();
        if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
          setStatusMsg('Rendering PDF pages locally...');
          const pdfjs = await loadPdfJs();
          const buf = new Uint8Array(await file.arrayBuffer());
          signal.throwIfAborted();
          const loading = pdfjs.getDocument({ data: buf });
          const stop = () => loading.destroy().catch(() => {});
          signal.addEventListener('abort', stop, { once: true });
          let doc;
          try {
            doc = await loading.promise;
            if (await doc.getPermissions()) throw new Error('Use an authorized, unrestricted PDF for OCR.');
            const maxPages = Math.min(doc.numPages, OCR_BATCH_LIMITS.maxPagesPerPdf);
            for (let p = 1; p <= maxPages; p += 1) {
              signal.throwIfAborted();
              const page = await doc.getPage(p);
              try {
                const vp = page.getViewport({ scale: OCR_BATCH_LIMITS.defaultPdfScale });
                if (Math.max(vp.width, vp.height) > OCR_BATCH_LIMITS.maxCanvasDimension) {
                  throw new Error('Page too large for OCR. Try a smaller PDF.');
                }
                const canvas = document.createElement('canvas');
                canvas.width = vp.width;
                canvas.height = vp.height;
                sources.push(canvas);
                await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
              } finally {
                page.cleanup?.();
              }
            }
          } finally {
            signal.removeEventListener('abort', stop);
            await destroyPdfJsDocument(doc, loading);
          }
        } else {
          sources.push(await cropImageSource(file));
        }
      }
      await runOcrOnImageSources(sources, signal);
    } catch (err) {
      setProgressPct(0);
      setStatusMsg('');
      setError(signal.aborted ? 'OCR cancelled.' : err instanceof Error ? err.message : 'Could not read the document. Please retry.');
    } finally {
      for (const source of sources) {
        if (source instanceof HTMLCanvasElement) source.width = source.height = 0;
      }
      task.current = null;
      setRunning(false);
    }
  };

  const handleCopy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const downloadTxt = () => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'extracted-text.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const downloadDocx = async () => {
    const { Document, Packer, Paragraph, TextRun } = await import('docx');
    const paragraphs = text.split(/\r?\n/).map(
      (line) =>
        new Paragraph({
          children: [new TextRun(line)],
        })
    );
    const doc = new Document({ sections: [{ children: paragraphs }] });
    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'extracted-text.docx';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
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

          <div className="ocr-select">
            <UploadArt />
            <label className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{running ? 'Extracting Text...' : 'Upload Image or Scanned PDF'}</span>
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
        {running && <button type="button" className="min-h-11 underline" onClick={() => task.current?.abort()}>Cancel OCR</button>}
        {!running && error && retryFiles.current.length > 0 && (
          <button type="button" className="min-h-11 underline" onClick={() => handleFiles(retryFiles.current)}>Retry OCR</button>
        )}
        {running || statusMsg ? (
          <div role="status" className="space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>{statusMsg}</span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-full bg-indigo-600 transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        ) : null}

        {error ? <p role="alert" className="text-sm font-medium text-rose-700 dark:text-rose-300">{error}</p> : null}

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
            {OCR_CONFIDENCE_EXPLANATION} Batch limit: up to {OCR_BATCH_LIMITS.maxFiles} files, {OCR_BATCH_LIMITS.maxPagesPerPdf} PDF pages/file, 20 MB/file.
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

        <div className={`grid gap-4 ${previewUrl ? 'lg:grid-cols-2' : ''}`}>
          {previewUrl ? (
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Original Preview
              </span>
              <div className="overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-2 max-h-[320px] dark:border-slate-700 dark:bg-slate-800">
                <img src={previewUrl} alt="Uploaded source document preview" className="max-w-full rounded" />
              </div>
            </div>
          ) : null}
          <div className="space-y-2">
            <label htmlFor="ocr-output" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Extracted Text (Editable)
            </label>
            <textarea
              id="ocr-output"
              rows={10}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Recognized English, Tamil, or Hindi text will appear here..."
              className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!text}
            onClick={handleCopy}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            <span>{copied ? 'Copied!' : 'Copy Text'}</span>
          </button>
          <button
            type="button"
            disabled={!text}
            onClick={downloadTxt}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>Download .txt</span>
          </button>
          <button
            type="button"
            disabled={!text}
            onClick={downloadDocx}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download .docx</span>
          </button>
        </div>
      </section>
    </div>
  );
}
