import {triggerBlobDownload} from '../utils/download.js';
import {assertPdfCopy} from '../utils/pdfProcessor.js';
import {SignatureNotice} from './PdfReview.jsx';
import { useEffect, useRef, useState } from 'react';
import { Download, Eraser, PenTool, RotateCw, Trash2, Upload } from 'lucide-react';
import { destroyPdfJsDocument, loadPdfJs } from '../utils/pdfJsLoader.js';
import { customerStorage } from '../utils/customerSession.js';
import { useCopy } from '../locales/useCopy.js';
import { translatePdfMessage } from '../locales/pdfMessages.js';

const SAVED_SIG_KEY = 'formzilo.savedSignature.v1';
const LEGACY_SAVED_SIG_KEY = 'examsnap.savedSignature.v1';

export function SignPdfTool() {
  const tr = useCopy();
  const [pdfBytes, setPdfBytes] = useState(null);
  const [pdfName, setPdfName] = useState('');
  const [pageCount, setPageCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagePreviewUrl, setPagePreviewUrl] = useState('');

  const [sigMode, setSigMode] = useState('draw'); // draw | type | upload
  const [typedName, setTypedName] = useState('');
  const [hasSaved,setHasSaved]=useState(false);
  const [sigDataUrl, setSigDataUrl] = useState('');
  const [dateStamp, setDateStamp] = useState(new Date().toISOString().slice(0, 10));
  const [includeDate, setIncludeDate] = useState(false);

  const [posX, setPosX] = useState(65); // %
  const [posY, setPosY] = useState(78); // %
  const [sigWidthPct, setSigWidthPct] = useState(22);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [applyScope, setApplyScope] = useState('current'); // current | all
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const drawCanvasRef = useRef(null);
  const isDrawingRef = useRef(false);

  // Reading a legacy mark must never create a second persistent copy.
  const [storageError, setStorageError] = useState('');
  function readSavedSignature() {
    try {
      const storage = customerStorage(SAVED_SIG_KEY);
      return storage.getItem(SAVED_SIG_KEY) || storage.getItem(LEGACY_SAVED_SIG_KEY);
    } catch {
      setStorageError(tr('Cannot check saved signatures. Check browser storage permissions.'));
      return '';
    }
  }

  useEffect(() => {
    setHasSaved(Boolean(readSavedSignature()));
  }, []);

  function deleteSavedSignature() {
    clearDraw();
    try {
      const storage = customerStorage(SAVED_SIG_KEY);
      storage.removeItem(SAVED_SIG_KEY);
      storage.removeItem(LEGACY_SAVED_SIG_KEY);
      if (storage.getItem(SAVED_SIG_KEY) !== null || storage.getItem(LEGACY_SAVED_SIG_KEY) !== null) throw new Error();
      setHasSaved(false);
      setStorageError('');
    } catch {
      setStorageError(tr('Could not delete the saved signature. Retry or clear site data in your browser.'));
    }
  }

  const renderPagePreview = async (bytes, pageNum) => {
    const pdfjs = await loadPdfJs();
    const task=pdfjs.getDocument({data:bytes.slice(0)});
    try {
    const doc=await task.promise;
    setPageCount(doc.numPages);
    const page = await doc.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1.2 });
    const canvas = document.createElement('canvas');
    if(viewport.width*viewport.height>12000000) throw new Error('Preview exceeds memory limit.');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    await page.render({ canvasContext: ctx, viewport }).promise;
    setPagePreviewUrl(canvas.toDataURL('image/png'));
    canvas.width=canvas.height=0;
    } finally { await destroyPdfJsDocument(null,task); }
  };

  const handlePdfUpload = async (file) => {
    if (!file) return;
    setError('');
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      await renderPagePreview(buf, 1);
      setPdfBytes(buf);
      setPdfName(file.name);
      setCurrentPage(1);
    } catch {
      setError(tr('Could not open this PDF. Make sure it is not password-locked or corrupted.'));
    }
  };

  const handlePageChange = async (nextPage) => {
    if (!pdfBytes || nextPage < 1 || nextPage > pageCount) return;
    setCurrentPage(nextPage);
    await renderPagePreview(pdfBytes, nextPage);
  };

  const startDraw = (e) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(
      ((clientX - rect.left) / rect.width) * canvas.width,
      ((clientY - rect.top) / rect.height) * canvas.height
    );
    isDrawingRef.current = true;
  };

  const moveDraw = (e) => {
    if (!isDrawingRef.current) return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const ctx = canvas.getContext('2d');
    ctx.lineTo(
      ((clientX - rect.left) / rect.width) * canvas.width,
      ((clientY - rect.top) / rect.height) * canvas.height
    );
    ctx.stroke();
  };

  const endDraw = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = drawCanvasRef.current;
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      setSigDataUrl(url);

    }
  };

  const clearDraw = () => {
    const canvas = drawCanvasRef.current;
    if (canvas) {
      canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    }
    setSigDataUrl('');
  };

  const generateTypedSignature = (text) => {
    setTypedName(text);
    if (!text.trim()) {setSigDataUrl('');return;}
    const canvas = document.createElement('canvas');
    canvas.width = 420;
    canvas.height = 120;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'italic 44px Georgia, serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(text || 'Signature', 20, 62);
    const url = canvas.toDataURL('image/png');
    setSigDataUrl(url);
  };

  const handleSigUpload = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSigDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadSignedPdf = async () => {
    if (!pdfBytes || !sigDataUrl) return;
    setProcessing(true);
    setError('');
    try {
      const { PDFDocument, degrees, rgb, StandardFonts } = await import('pdf-lib');
      const pdfDoc = await PDFDocument.load(pdfBytes);
      const pngBytes = await fetch(sigDataUrl).then((r) => r.arrayBuffer());
      const embeddedSig = await pdfDoc.embedPng(pngBytes).catch(async () => {
        return pdfDoc.embedJpg(pngBytes);
      });
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

      const pages = pdfDoc.getPages();
      const targetIndices =
        applyScope === 'all' ? pages.map((_, idx) => idx) : [Math.max(0, currentPage - 1)];

      for (const idx of targetIndices) {
        const page = pages[idx];
        const box=page.getCropBox();
        const angle=(page.getRotation().angle%360+360)%360;
        const width=angle%180?box.height:box.width;
        const height=angle%180?box.width:box.height;
        const drawW = (sigWidthPct / 100) * width;
        const drawH = (embeddedSig.height / embeddedSig.width) * drawW;
        const cx=posX*width/100,cy=height*(1-posY/100);
        const r=rotationDeg*Math.PI/180;
        const dx=(Math.abs(Math.cos(r))*drawW+Math.abs(Math.sin(r))*drawH)/2;
        const dy=(Math.abs(Math.sin(r))*drawW+Math.abs(Math.cos(r))*drawH)/2;
        if(cx<dx || cx+dx>width || cy<dy || cy+dy>height) throw new Error('Move the signature inside the page or reduce its size.');
        const [u,v]=angle===90?[box.width-cy,cx]:angle===180?[box.width-cx,box.height-cy]:angle===270?[cy,box.height-cx]:[cx,cy];
        const theta=(angle-rotationDeg)*Math.PI/180;
        const x=box.x+u-(drawW*Math.cos(theta)-drawH*Math.sin(theta))/2;
        const y=box.y+v-(drawW*Math.sin(theta)+drawH*Math.cos(theta))/2;

        page.drawImage(embeddedSig, {
          x,
          y,
          width: drawW,
          height: drawH,
          rotate: degrees(angle-rotationDeg),
        });

        if (includeDate && dateStamp) {
          page.drawText(dateStamp, {
            x:x+14*Math.sin(theta),
            y: y - 14*Math.cos(theta), rotate:degrees(angle-rotationDeg),
            size: 10,
            font,
            color: rgb(0.1, 0.1, 0.1),
          });
        }
      }

      const outBytes = await pdfDoc.save();
      const blob = new Blob([outBytes], { type: 'application/pdf' });
      await assertPdfCopy(outBytes,pages.length);
      triggerBlobDownload(blob,pdfName ? pdfName.replace(/\.pdf$/i, '-signed.pdf') : 'signed-document.pdf');
    } catch (err) {
      setError(translatePdfMessage(err instanceof Error ? err.message : 'Failed to embed signature into PDF.', tr));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <SignatureNotice bytes={pdfBytes}/>
      {storageError && <p role="alert">{storageError}</p>}
      {hasSaved && <div className="flex flex-wrap gap-4">
        <button type="button" className="min-h-11 underline" onClick={()=>setSigDataUrl(readSavedSignature()||'')}>{tr('Use previously saved signature')}</button>
        <button type="button" className="min-h-11 underline" onClick={deleteSavedSignature}>{tr('Delete saved signature')}</button>
      </div>}
      <p className="text-sm">{tr('A visible signature image does not provide certificate-based digital signing.')}</p>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700">
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{pdfName ? tr('Change PDF ({name})', { name: pdfName }) : tr('Select PDF to Sign')}</span>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => handlePdfUpload(e.target.files?.[0])}
              className="sr-only"
            />
          </label>

          {pageCount > 1 ? (
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage <= 1}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 disabled:opacity-50 dark:border-slate-700"
              >
                {tr('Prev')}
              </button>
              <span>
                {tr('Page {current} of {total}', { current: currentPage, total: pageCount })}
              </span>
              <button
                type="button"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= pageCount}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 disabled:opacity-50 dark:border-slate-700"
              >
                {tr('Next')}
              </button>
            </div>
          ) : null}
        </div>

        {error ? <p className="text-xs font-medium text-rose-600">{error}</p> : null}

        {/* Signature Creator */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40 space-y-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'draw', label: 'Draw Signature' },
              { id: 'type', label: 'Type Signature' },
              { id: 'upload', label: 'Upload Image' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSigMode(m.id)}
                className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  sigMode === m.id
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200'
                    : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {tr(m.label)}
              </button>
            ))}
          </div>

          {sigMode === 'draw' ? (
            <div className="space-y-2">
              <canvas
                ref={drawCanvasRef}
                width={420}
                height={120}
                onMouseDown={startDraw}
                onMouseMove={moveDraw}
                onMouseUp={endDraw}
                onMouseLeave={endDraw}
                onTouchStart={startDraw}
                onTouchMove={moveDraw}
                onTouchEnd={endDraw}
                className="w-full max-w-md touch-none rounded-xl border border-slate-300 bg-white cursor-crosshair"
              />
              <button
                type="button"
                onClick={clearDraw}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-rose-600 dark:text-slate-300"
              >
                <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                {tr('Clear Pad')}
              </button>
            </div>
          ) : sigMode === 'type' ? (
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={typedName}
                onChange={(e) => generateTypedSignature(e.target.value)}
                placeholder={tr('Type your name')}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => generateTypedSignature(typedName)}
                className="min-h-[38px] rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white"
              >
                {tr('Apply Typed Signature')}
              </button>
            </div>
          ) : (
            <input
              type="file"
              accept="image/png,image/jpeg"
              onChange={(e) => handleSigUpload(e.target.files?.[0])}
              className="text-xs"
            />
          )}
        </div>

        {/* Placement & Preview */}
        {pagePreviewUrl ? (
          <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
            <div
              className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setPosX(Math.round(((e.clientX - rect.left) / rect.width) * 100));
                setPosY(Math.round(((e.clientY - rect.top) / rect.height) * 100));
              }}
            >
              <img src={pagePreviewUrl} alt={tr('PDF page {page}', { page: currentPage })} className="w-full select-none" />
              {sigDataUrl ? (
                <div
                  style={{
                    left: `${posX}%`,
                    top: `${posY}%`,
                    width: `${sigWidthPct}%`,
                    transform: `translate(-50%, -50%) rotate(${rotationDeg}deg)`,
                  }}
                  className="pointer-events-none absolute rounded border border-dashed border-indigo-600 bg-white/40 p-1"
                >
                  <img src={sigDataUrl} alt={tr('Placed signature overlay')} className="w-full" />
                  {includeDate ? (
                    <p className="text-center text-[10px] font-semibold text-slate-900">{dateStamp}</p>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="space-y-4 text-xs">
              <p className="font-semibold text-slate-800 dark:text-slate-100">
                {tr('Click anywhere on the PDF preview to position your signature')}
              </p>

              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300">
                  {tr('Size ({percent}% width)', { percent: sigWidthPct })}
                </label>
                <input
                  type="range"
                  min={10}
                  max={50}
                  value={sigWidthPct}
                  onChange={(e) => setSigWidthPct(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300">
                  {tr('Rotate ({deg}°)', { deg: rotationDeg })}
                </label>
                <input
                  type="range"
                  min={-45}
                  max={45}
                  value={rotationDeg}
                  onChange={(e) => setRotationDeg(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={includeDate}
                  onChange={(e) => setIncludeDate(e.target.checked)}
                />
                <span>{tr('Stamp Date Below Signature')}</span>
              </label>
              {includeDate ? (
                <input
                  type="date"
                  value={dateStamp}
                  onChange={(e) => setDateStamp(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-800"
                />
              ) : null}

              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300">
                  {tr('Apply To')}
                </label>
                <select
                  value={applyScope}
                  onChange={(e) => setApplyScope(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-2 dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="current">{tr('Current Page ({page})', { page: currentPage })}</option>
                  <option value="all">{tr('All Pages ({count})', { count: pageCount })}</option>
                </select>
              </div>

              <button
                type="button"
                disabled={!sigDataUrl || processing}
                onClick={handleDownloadSignedPdf}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{tr(processing ? 'Signing PDF...' : 'Download Signed PDF')}</span>
              </button>

              {sigDataUrl ? (
                <button
                  type="button"
                  onClick={() => {

                    setTypedName('');
                    clearDraw();
                  }}
                  className="flex items-center gap-1 text-rose-600 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {tr('Clear current signature')}
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500 dark:border-slate-700">
            <PenTool className="mx-auto mb-2 h-6 w-6 text-slate-400" aria-hidden="true" />
            {tr('Select a PDF above to preview pages and place your signature locally.')}
          </div>
        )}
      </section>
    </div>
  );
}
