import { UploadArt } from './ToolWorkspace.jsx';
import { useState } from 'react';
import { Copy, Download, FileText, Upload } from 'lucide-react';
import { loadPdfJs } from '../utils/pdfJsLoader.js';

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

  const runOcrOnImageSources = async (sources) => {
    const { createWorker } = await import('tesseract.js');
    const worker = await createWorker(lang, 1, {
      logger: (m) => {
        if (m.status === 'recognizing text' && typeof m.progress === 'number') {
          setProgressPct(Math.round(m.progress * 100));
        } else if (m.status) {
          setStatusMsg(m.status);
        }
      },
    });

    try {
      const outputs = [];
      for (let i = 0; i < sources.length; i += 1) {
        setStatusMsg(`Recognizing page ${i + 1} of ${sources.length}...`);
        const res = await worker.recognize(sources[i]);
        outputs.push(res.data.text.trim());
      }
      setText(outputs.filter(Boolean).join('\n\n--- Page Break ---\n\n'));
      setStatusMsg('OCR complete. Language pack cached locally for offline reuse.');
      setProgressPct(100);
    } finally {
      await worker.terminate();
    }
  };

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    setRunning(true);
    setProgressPct(0);
    setStatusMsg('Loading OCR engine...');
    try {
      if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
        setStatusMsg('Rendering PDF pages locally...');
        const pdfjs = await loadPdfJs();
        const buf = new Uint8Array(await file.arrayBuffer());
        const doc = await pdfjs.getDocument({ data: buf }).promise;
        const maxPages = Math.min(doc.numPages, 10);
        const pageCanvases = [];
        for (let p = 1; p <= maxPages; p += 1) {
          const page = await doc.getPage(p);
          const vp = page.getViewport({ scale: 1.8 });
          const canvas = document.createElement('canvas');
          canvas.width = vp.width;
          canvas.height = vp.height;
          await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
          pageCanvases.push(canvas);
        }
        await runOcrOnImageSources(pageCanvases);
      } else {
        await runOcrOnImageSources([file]);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'OCR failed. If running offline for the first time, connect once to cache the language pack.'
      );
    } finally {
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
              OCR Language Pack (Cached Locally)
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
                disabled={running}
                onChange={(e) => handleFile(e.target.files?.[0])}
                className="sr-only"
              />
            </label>
          </div>
        </div>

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
