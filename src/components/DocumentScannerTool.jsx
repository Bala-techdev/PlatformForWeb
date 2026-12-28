import {assertPdfCopy} from '../utils/pdfProcessor.js';
import { useSendFile } from './flow/SendFile.jsx';
import { createLocalWorkspace } from '../utils/localTask.js';
import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Camera, Download, Trash2, Upload } from 'lucide-react';
import { rectifyScan, applyScanFilterToImageData } from '../utils/documentScanner.js';
import { triggerBlobDownload } from '../utils/download.js';
import { useCopy } from '../locales/useCopy.js';
import { translatePdfMessage } from '../locales/pdfMessages.js';

const corners=[{x:0,y:0},{x:1,y:0},{x:1,y:1},{x:0,y:1}];
const FILTERS = [
  { id: 'original', label: 'Original' },
  { id: 'enhance', label: 'Enhance Document' },
  { id: 'grayscale', label: 'Grayscale' },
  { id: 'bw', label: 'Black & White' },
  { id: 'shadow-removal', label: 'Shadow Removal' },
];

export function DocumentScannerTool() {
  const tr = useCopy();
  const send = useSendFile();
  const [workspace] = useState(createLocalWorkspace);
  useEffect(() => workspace.reset, [workspace]);
  const [pages, setPages] = useState([]);
  const [filterMode, setFilterMode] = useState('enhance');
  const [trimMarginPct, setTrimMarginPct] = useState(0);
  const [jpegQuality, setJpegQuality] = useState(82);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;

    const added = await Promise.all(
      files.map(
        (file) =>
          new Promise((resolve) => {
            const url = workspace.preview(file);
            resolve({
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              name: file.name,
              url,
            });
          })
      )
    );
    setPages((prev) => [...prev, ...added]);
  };

  const movePage = (idx, dir) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= pages.length) return;
    const copy = [...pages];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setPages(copy);
  };

  const removePage = (id) => {
    setPages((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target?.url) workspace.release(target.url);
      return prev.filter((p) => p.id !== id);
    });
  };

  const exportPdf = async (toFlow = false) => {
    const { signal } = workspace;
    if (pages.length === 0) return;
    setExporting(true);
    setError('');
    try {
      const { PDFDocument } = await import('pdf-lib');
      const pdfDoc = await PDFDocument.create();

      for (const p of pages) {
        if (signal.aborted) return;
        const img = new Image();
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = p.url;
        });

        const marginX = p.corners ? 0 : Math.floor((trimMarginPct / 100) * img.naturalWidth);
        const marginY = p.corners ? 0 : Math.floor((trimMarginPct / 100) * img.naturalHeight);
        const sx = marginX;
        const sy = marginY;
        const sw = Math.max(20, img.naturalWidth - marginX * 2);
        const sh = Math.max(20, img.naturalHeight - marginY * 2);

        const maxDim = 1600;
        const scale = Math.min(1, maxDim / Math.max(sw, sh));
        const cw = Math.round(sw * scale);
        const ch = Math.round(sh * scale);

        const canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);

        if (p.corners) rectifyScan(canvas,p.corners);
        if (filterMode !== 'original') {
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          applyScanFilterToImageData(imgData, filterMode);
          ctx.putImageData(imgData, 0, 0);
        }

        const jpgBlob = await new Promise((resolve, reject) => {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Failed to encode scanned page JPEG.'))),
            'image/jpeg',
            jpegQuality / 100
          );
        });
        const outputSize=[canvas.width,canvas.height];
        const jpgBytes = await jpgBlob.arrayBuffer();
        canvas.width = 0;
        canvas.height = 0;
        const embedded = await pdfDoc.embedJpg(jpgBytes);
        const page = pdfDoc.addPage(outputSize);
        page.drawImage(embedded, { x: 0, y: 0, width: outputSize[0], height: outputSize[1] });
      }

      const bytes = await pdfDoc.save();
      await assertPdfCopy(bytes,pages.length);
      if (signal.aborted) return;
      const file = new File([bytes], `formzilo-scanned-${pages.length}pages.pdf`, { type: 'application/pdf' });
      if (toFlow) {
        const { inspectFile } = await import('../utils/smartFix/process.js');
        await inspectFile(file, { signal }, pages.length);
        if (!signal.aborted) send(file, 'flow');
      } else triggerBlobDownload(file, file.name);
    } catch (err) {
      setError(translatePdfMessage(err instanceof Error ? err.message : 'Failed to export scanned PDF.', tr));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-5">
        <div className="flex flex-wrap gap-3">
          {error ? (
            <p role="alert" className="w-full rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
              {error}
            </p>
          ) : null}
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700">
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{tr('Add Pages (Upload)')}</span>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => handleFiles(e.target.files)}
              className="sr-only"
            />
          </label>

          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>{tr('Scan with Camera')}</span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => handleFiles(e.target.files)}
              className="sr-only"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-200">
              {tr('Scan Filter')}
            </label>
            <select
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
            >
              {FILTERS.map((f) => (
                <option key={f.id} value={f.id}>
                  {tr(f.label)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-200">
              {tr('Edge Trim Margin ({percent}%)', { percent: trimMarginPct })}
            </label>
            <input
              type="range"
              min={0}
              max={15}
              value={trimMarginPct}
              onChange={(e) => setTrimMarginPct(Number(e.target.value))}
              className="mt-2 w-full"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-200">
              {tr('PDF Compression Quality ({quality}%)', { quality: jpegQuality })}
            </label>
            <input
              type="range"
              min={30}
              max={95}
              value={jpegQuality}
              onChange={(e) => setJpegQuality(Number(e.target.value))}
              className="mt-2 w-full"
            />
          </div>
        </div>

        {pages.length > 0 ? (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              {pages.map((p, idx) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-700 dark:bg-slate-800 space-y-2"
                >
                  <div className="relative">
                  <img
                    src={p.url}
                    alt={tr('Scanned page {page}', { page: idx + 1 })}
                    className={p.corners?'w-full':'h-40 w-full rounded-lg object-contain bg-white'}
                  />
                  {p.corners && <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <polygon points={p.corners.map(c=>[100*c.x,100*c.y].join(',')).join(' ')} fill="#4f46e51a" stroke="#4f46e5" strokeWidth="1"/>
                  </svg>}
                  </div>
                  <label className="my-2 block text-sm"><input type="checkbox" checked={!!p.corners} disabled={exporting}
                    onChange={e=>setPages(pages.map(item=>item===p?{...p,corners:e.target.checked?corners:null}:item))}/> {tr('Correct perspective')}</label>
                  {p.corners && <fieldset className="min-w-0 text-xs">
                    <legend>{tr('Align the outline to the paper. Replaces margin trim.')}</legend>
                    {p.corners.map((point,i)=><div key={i}>
                      {tr(['Top left','Top right','Bottom right','Bottom left'][i])}
                      {['x','y'].map(axis=><label key={axis} className="flex min-h-9 items-center gap-1">
                        {axis} <input type="range" min="0" max="100" value={Math.round(point[axis]*100)} disabled={exporting}
                          className="min-w-0 flex-1" aria-label={tr('Page {page} corner {corner} {axis}', { page: idx+1, corner: i+1, axis })}
                          onChange={e=>setPages(pages.map(item=>item===p?{...p,corners:p.corners.map((c,k)=>k===i?{...c,[axis]:Number(e.target.value)/100}:c)}:item))}/>
                        {Math.round(point[axis]*100)}%
                      </label>)}
                    </div>)}
                  </fieldset>}
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">{tr('Page {page}', { page: idx + 1 })}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => movePage(idx, -1)}
                        disabled={idx === 0}
                        className="rounded p-1 hover:bg-slate-200 disabled:opacity-40 dark:hover:bg-slate-700"
                        aria-label={tr('Move page up')}
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => movePage(idx, 1)}
                        disabled={idx === pages.length - 1}
                        className="rounded p-1 hover:bg-slate-200 disabled:opacity-40 dark:hover:bg-slate-700"
                        aria-label={tr('Move page down')}
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removePage(p.id)}
                        className="rounded p-1 text-rose-600 hover:bg-rose-100"
                        aria-label={tr('Remove page')}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={exporting}
              onClick={() => exportPdf()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{exporting ? tr('Building Scanned PDF...') : tr('Export {count}-Page PDF', { count: pages.length })}</span>
            </button>
            <button type="button" disabled={exporting} onClick={() => exportPdf(true)}
              className="min-h-11 px-3 font-semibold underline">
              {tr('Send scanned PDF to Flow (leaves scanner)')}
            </button>
          </>
        ) : null}
      </section>
    </div>
  );
}
