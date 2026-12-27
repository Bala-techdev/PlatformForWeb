import { useState } from 'react';
function formatSize(bytes) {
  return `${(bytes / 1024).toFixed(2)} KB (${bytes.toLocaleString()} bytes)`;
}

export function SamplePdfExample({ asset, alt, caption, labels = null, targetKb = 200 }) {
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  const generateExample = async () => {
    setError('');
    setResult(null);
    setProcessing(true);
    try {
      const response = await fetch(asset);
      if (!response.ok) {
        throw new Error(labels?.loadError || `Unable to load the sample PDF (HTTP ${response.status}).`);
      }
      const source = await response.arrayBuffer();
      const { compressPdfStrong } = await import('../utils/pdfCompressorEngine.js');
      const output = await compressPdfStrong(new Uint8Array(source), {
        targetKb,
      });
      setResult({
        inputBytes: source.byteLength,
        outputBytes: output.bytes.byteLength,
        pageCount: output.pageCount,
        reachable: output.reachable,
      });
    } catch (caught) {
      setError(labels?.error || (caught instanceof Error ? caught.message : 'Unable to compress the local sample PDF.'));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <section className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 dark:border-indigo-900/60 dark:bg-indigo-950/20">
      <h2 className="text-base font-bold text-slate-900 dark:text-white">
        {labels?.heading || 'Local worked example'}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{caption}</p>
      <a
        href={asset}
        download
        className="mt-3 inline-block text-sm font-semibold text-indigo-700 underline dark:text-indigo-300"
      >
        {labels?.downloadOriginal || 'Download original sample PDF'}
      </a>
      <div className="mt-3">
        <button
          type="button"
          onClick={generateExample}
          disabled={processing}
          className="min-h-[40px] rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-70"
        >
          {processing
            ? labels?.runningButton || 'Compressing locally…'
            : labels?.runButton || 'Run local compression example'}
        </button>
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-sm text-rose-700 dark:text-rose-300">{error}</p>
      ) : null}
      {result ? (
        <dl aria-live="polite" className="mt-4 grid gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
          <dt className="font-semibold text-slate-700 dark:text-slate-200">{labels?.original || 'Original'}</dt>
          <dd>{formatSize(result.inputBytes)}</dd>
          <dt className="font-semibold text-slate-700 dark:text-slate-200">{labels?.generated || 'Generated PDF'}</dt>
          <dd>{formatSize(result.outputBytes)}</dd>
          <dt className="font-semibold text-slate-700 dark:text-slate-200">{labels?.pages || 'Pages'}</dt>
          <dd>{result.pageCount}</dd>
          <dt className="font-semibold text-slate-700 dark:text-slate-200">{labels?.demoTarget || 'Demo target'}</dt>
          <dd>
            {result.reachable
              ? labels?.reached || `${targetKb} KB reached (demo only)`
              : labels?.notReached || `${targetKb} KB not reachable for this sample`}
          </dd>
        </dl>
      ) : null}
      <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">
        {labels?.disclaimer ||
          'The generated output is measured in your browser. The demo target is illustrative and is not an official upload requirement.'}
      </p>
      <span className="sr-only">{alt}</span>
    </section>
  );
}
