import { useEffect, useState } from 'react';
import { useCopy } from '../locales/useCopy.js';

function formatSize(bytes, tr) {
  return tr('{kb} KB ({bytes} bytes)', { kb: (bytes / 1024).toFixed(2), bytes: bytes.toLocaleString() });
}

export function SampleImageExample({ asset, alt, caption, width = 800, height = 1000, fit = 'cover', translate }) {
  const tr = useCopy();
  const tx = translate || tr;
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(
    () => () => {
      if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);
    },
    [result]
  );

  const generateExample = async () => {
    setError('');
    setProcessing(true);
    let sourceUrl = '';
    try {
      const response = await fetch(asset);
      if (!response.ok) {
        throw new Error(tx('Unable to load the sample image (HTTP {status}).', { status: response.status }));
      }
      const sourceBlob = await response.blob();
      sourceUrl = URL.createObjectURL(sourceBlob);
      const image = new Image();
      image.src = sourceUrl;
      await image.decode();

      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 400;
      const context = canvas.getContext('2d');
      if (!context) throw new Error(tx('Your browser could not create an image preview canvas.'));
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      const outputBlob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error(tx('The browser could not encode the sample image.')))),
          'image/jpeg',
          0.82
        );
      });
      const previewUrl = URL.createObjectURL(outputBlob);
      setResult({
        previewUrl,
        inputBytes: sourceBlob.size,
        inputWidth: image.naturalWidth,
        inputHeight: image.naturalHeight,
        outputBytes: outputBlob.size,
        outputWidth: canvas.width,
        outputHeight: canvas.height,
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : tx('Unable to generate the local sample.'));
    } finally {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      setProcessing(false);
    }
  };

  return (
    <section className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 dark:border-indigo-900/60 dark:bg-indigo-950/20">
      <h2 className="text-base font-bold text-slate-900 dark:text-white">{tx('Local worked example')}</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{caption}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <img
          src={asset}
          alt={alt}
          width={width}
          height={height}
          loading="lazy"
          className={
            fit === 'contain'
              ? 'h-32 w-auto max-w-[260px] rounded-lg border border-slate-200 bg-white object-contain dark:border-slate-700'
              : 'h-24 w-20 rounded-lg border border-slate-200 bg-white object-cover dark:border-slate-700'
          }
        />
        <button
          type="button"
          onClick={generateExample}
          disabled={processing}
          className="min-h-[40px] rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-70"
        >
          {tx(processing ? 'Generating locally…' : 'Generate local example')}
        </button>
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-sm text-rose-700 dark:text-rose-300">{error}</p>
      ) : null}
      {result ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-[auto_1fr]">
          <img
            src={result.previewUrl}
            alt={tx('Generated JPEG preview of the sample image')}
            width={result.outputWidth}
            height={result.outputHeight}
            className="h-28 w-24 rounded-lg border border-slate-200 bg-white object-cover dark:border-slate-700"
          />
          <dl aria-live="polite" className="grid gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
            <dt className="font-semibold text-slate-700 dark:text-slate-200">{tx('Source')}</dt>
            <dd>{result.inputWidth} × {result.inputHeight}px · {formatSize(result.inputBytes, tx)}</dd>
            <dt className="font-semibold text-slate-700 dark:text-slate-200">{tx('Generated JPEG')}</dt>
            <dd>{result.outputWidth} × {result.outputHeight}px · {formatSize(result.outputBytes, tx)}</dd>
            <dt className="font-semibold text-slate-700 dark:text-slate-200">{tx('Processing')}</dt>
            <dd>{tx('Browser Canvas; no user file upload')}</dd>
          </dl>
        </div>
      ) : null}
    </section>
  );
}
