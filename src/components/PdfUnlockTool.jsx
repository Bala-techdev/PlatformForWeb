import {assertPdfCopy} from '../utils/pdfProcessor.js';
import {SignatureNotice} from './PdfReview.jsx';
import { useEffect, useRef, useState } from 'react';
import { Download, KeyRound } from 'lucide-react';
import { FileDropZone } from './FileDropZone.jsx';
import {
  BeforeAfterSizeBar,
  DocumentPrivacyBanner,
  DocumentToolErrorBoundary,
  LargeFileWarning,
  ProcessingProgressBar,
  ToolErrorAlert,
  formatBytesCompact,
} from './DocumentToolShell.jsx';
import { unlockPdfDocument } from '../utils/pdfCompressorEngine.js';
import { triggerBlobDownload } from '../utils/download.js';
import { useCopy } from '../locales/useCopy.js';
import { translatePdfMessage } from '../locales/pdfMessages.js';

export function PdfUnlockTool() {
  const tr = useCopy();
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState('');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const abortRef = useRef(null);

  useEffect(()=>()=>abortRef.current?.abort(),[]);
  const handleFilesSelected = (incoming) => {
    setError('');
    setResult(null);
    const chosen = incoming[0];
    if (!chosen) return;
    if (chosen.type !== 'application/pdf' && !chosen.name.toLowerCase().endsWith('.pdf')) {
      setError(tr('Please select a valid .pdf file.'));
      return;
    }
    setPassword('');
    abortRef.current?.abort();
    setFile(chosen);
  };

  const handleUnlock = async () => {
    if (!file) return;
    if (!password) {setError(tr('Enter the current PDF password.'));return;}
    if (file.size>32*1024*1024) {setError(tr('Choose a PDF under 32 MB.'));return;}
    setError('');
    setResult(null);
    setProcessing(true);
    setProgress(10);
    setStatusText(tr('Decrypting locally in browser...'));
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const buf = await file.arrayBuffer();
      const out = await unlockPdfDocument(new Uint8Array(buf), {
        password,
        signal: controller.signal,
        onProgress: (p, txt) => {
          setProgress(p);
          if (txt) setStatusText(translatePdfMessage(txt, tr));
        },
      });
      await assertPdfCopy(out.bytes,out.pageCount);
      if(controller.signal.aborted) return;
      setResult({
        blob: new Blob([out.bytes], { type: 'application/pdf' }),
        method: out.method,
        pageCount: out.pageCount,
      });
    } catch (err) {
      if (err?.name === 'AbortError') setError(tr('Unlock cancelled.'));
      else setError(translatePdfMessage(err instanceof Error ? err.message : 'Unable to unlock PDF.', tr));
    } finally {
      setPassword('');
      setProcessing(false);
      abortRef.current = null;
    }
  };

  const resetAll = () => {
    abortRef.current?.abort();
    setFile(null);
    setPassword('');
    setResult(null);
    setError('');
    setProgress(0);
  };

  return (
    <DocumentToolErrorBoundary>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <DocumentPrivacyBanner />
        <SignatureNotice/>
        <p>{tr('Only open files you are authorized to copy. The new PDF contains page images. Selectable text, links, forms and signature validity are lost. Restricted permissions are respected.')}</p>

        <FileDropZone
          accept=".pdf,application/pdf"
          multiple={false}
          enablePaste={false}
          onFiles={handleFilesSelected}
          label="Drop a password-protected PDF you own"
          hint="Your password & PDF stay strictly inside your browser tab"
        />

        <LargeFileWarning fileSizeBytes={file?.size} />

        {file ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/50">
              <span className="flex items-center gap-2 font-medium">
                <KeyRound className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                {file.name} ({formatBytesCompact(file.size)})
              </span>
              <button type="button" onClick={resetAll} className="font-semibold text-rose-600">
                {tr('Clear')}
              </button>
            </div>

            <div>
              <label htmlFor="unlock-pass" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {tr('Current PDF password (required)')}
              </label>
              <input
                id="unlock-pass"
                type="password" autoComplete="off"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={tr('Enter your document password...')}
                className="mt-1 min-h-[44px] w-full max-w-md rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            {!processing ? (
              <button
                type="button"
                onClick={handleUnlock}
                className="inline-flex min-h-[44px] items-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                {tr('Unlock PDF Locally')}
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

        {result ? (
          <div className="space-y-3">
            <BeforeAfterSizeBar
              originalBytes={file?.size}
              resultBytes={result.blob.size}
              extraLabel={`${tr('{count} page(s)', { count: result.pageCount })} • ${tr(result.method)}`}
              onReset={resetAll}
            />
            <button
              type="button"
              onClick={() => {
                const base = file?.name?.replace(/\.pdf$/i, '') || 'unlocked';
                triggerBlobDownload(result.blob, `${base}-unlocked.pdf`);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {tr('Download Unlocked PDF')}
            </button>
          </div>
        ) : null}
      </div>
    </DocumentToolErrorBoundary>
  );
}
