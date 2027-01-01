import { createLocalOcr } from './localOcr.js';
import { OCR_BATCH_LIMITS as limits } from './languageProductivity.js';
import { destroyPdfJsDocument, loadPdfJs } from './pdfJsLoader.js';

const restrictedPdf = 'Use an authorized, unrestricted PDF for OCR.';
const invalidPdf = 'Could not read this PDF. Choose a valid, unrestricted PDF.';
const invalidImage = 'Could not decode this image. Try a valid PNG or JPEG.';
const noText = 'No readable text. Check the scan.';
const failedPage = 'OCR could not process this page.';

export async function withOcrPdf(bytes, signal, run) {
  const pdfjs = await loadPdfJs();
  signal?.throwIfAborted();
  const loading = pdfjs.getDocument({ data: bytes });
  let cleanup;
  const stop = () => { cleanup ||= destroyPdfJsDocument(null, loading); };
  signal?.addEventListener('abort', stop, { once: true });
  try {
    const doc = await loading.promise;
    signal?.throwIfAborted();
    if (await doc.getPermissions()) throw new Error(restrictedPdf);
    return await run(doc);
  } finally {
    signal?.removeEventListener('abort', stop);
    stop();
    await cleanup;
  }
}

export async function withOcrPdfPage(doc, number, scale, signal, recognize) {
  signal?.throwIfAborted();
  const page = await doc.getPage(number);
  const canvas = document.createElement('canvas');
  try {
    signal?.throwIfAborted();
    const desired = page.getViewport({ scale });
    const longest = Math.max(desired.width, desired.height);
    const viewport = longest > limits.maxCanvasDimension
      ? page.getViewport({ scale: scale * limits.maxCanvasDimension / longest })
      : desired;
    canvas.width = Math.max(1, Math.ceil(viewport.width));
    canvas.height = Math.max(1, Math.ceil(viewport.height));
    const context = canvas.getContext('2d');
    if (!context) throw new Error(failedPage);
    const rendering = page.render({ canvasContext: context, viewport, background: '#fff' });
    const stop = () => rendering.cancel();
    signal?.addEventListener('abort', stop, { once: true });
    try {
      await rendering.promise;
    } finally {
      signal?.removeEventListener('abort', stop);
    }
    signal?.throwIfAborted();
    return await recognize(canvas);
  } finally {
    canvas.width = canvas.height = 0;
    page.cleanup?.();
  }
}

async function withImage(file, signal, run) {
  const url = URL.createObjectURL(file);
  const image = new Image();
  const stop = () => image.removeAttribute('src');
  signal.addEventListener('abort', stop, { once: true });
  try {
    signal.throwIfAborted();
    image.src = url;
    await image.decode();
    signal.throwIfAborted();
    return await run(image);
  } finally {
    signal.removeEventListener('abort', stop);
    stop();
    URL.revokeObjectURL(url);
  }
}

export async function inspectOcrBatch(files, signal) {
  const entries = [];
  const issues = [];
  if (files.length > limits.maxFiles) {
    return { entries, issues: [{ message: 'Select at most {limit} files. No files from this selection were processed.', vars: { limit: limits.maxFiles } }] };
  }

  for (let index = 0; index < files.length; index += 1) {
    signal.throwIfAborted();
    const file = files[index];
    const fileNumber = index + 1;
    const pdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    const image = file.type.startsWith('image/') || (!file.type && /\.(?:png|jpe?g|webp|bmp|gif|avif)$/i.test(file.name));
    const report = (message, vars = {}) => issues.push({ fileNumber, message, vars });

    if (file.size === 0) {
      report('This file is empty.');
    } else if (file.size > limits.maxFileBytes) {
      report('This file exceeds the {limit} MB limit.', { limit: limits.maxFileBytes / 1024 ** 2 });
    } else if (pdf) {
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const pages = await withOcrPdf(bytes, signal, doc => doc.numPages);
        entries.push({ fileNumber, pdf, pages });
        if (pages > limits.maxPagesPerPdf) {
          report('This PDF has {pages} pages. The limit is {limit} pages per PDF.', { pages, limit: limits.maxPagesPerPdf });
        }
      } catch (error) {
        signal.throwIfAborted();
        report(error.message === restrictedPdf ? restrictedPdf : invalidPdf);
      }
    } else if (image) {
      try {
        const pixels = await withImage(file, signal, img => img.naturalWidth * img.naturalHeight);
        if (pixels > limits.maxImagePixels) {
          report('This image exceeds the {limit} megapixel limit.', { limit: limits.maxImagePixels / 1_000_000 });
        } else {
          entries.push({ fileNumber, pdf, pages: 1 });
        }
      } catch {
        signal.throwIfAborted();
        report(invalidImage);
      }
    } else {
      report('Unsupported file type. Choose an image or PDF.');
    }
  }
  return { entries, issues };
}

async function recognizeImage(file, region, signal, recognize) {
  if (!region) return recognize(file);
  return withImage(file, signal, async (img) => {
    const percent = (value, min, max) => Math.max(min, Math.min(max, Number(value) || 0)) / 100;
    const x = Math.floor(img.naturalWidth * percent(region.xPct, 0, 95));
    const y = Math.floor(img.naturalHeight * percent(region.yPct, 0, 95));
    const width = Math.max(1, Math.min(img.naturalWidth - x, Math.floor(img.naturalWidth * percent(region.wPct, 5, 100))));
    const height = Math.max(1, Math.min(img.naturalHeight - y, Math.floor(img.naturalHeight * percent(region.hPct, 5, 100))));
    const scale = Math.min(1, limits.maxCanvasDimension / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    try {
      canvas.getContext('2d').drawImage(img, x, y, width, height, 0, 0, canvas.width, canvas.height);
      return await recognize(canvas);
    } finally {
      canvas.width = canvas.height = 0;
    }
  });
}

export async function runOcrBatch(files, entries, { lang, region, signal, onProgress }) {
  const pages = entries.flatMap(entry => Array.from({ length: entry.pages }, (_, index) => ({
    fileNumber: entry.fileNumber, pageNumber: index + 1, status: 'queued',
  })));
  const words = [];
  let worker;
  let engineError;
  const notify = () => onProgress(pages.map(({ fileNumber, pageNumber, status, reason }) => ({
    fileNumber, pageNumber, status, reason,
  })));
  const recognize = async (source) => {
    try {
      return (await worker.recognize(source)).data;
    } catch (error) {
      worker.terminate();
      worker = null;
      throw error;
    }
  };
  const processPage = async (page, extract) => {
    signal.throwIfAborted();
    page.status = 'processing';
    notify();
    try {
      if (!worker) {
        try {
          worker = await createLocalOcr(lang, signal);
        } catch (error) {
          engineError = error.message;
          throw error;
        }
      }
      const result = await extract(recognize);
      signal.throwIfAborted();
      page.text = String(result.text || '').trim();
      page.status = page.text ? 'completed' : 'skipped';
      if (!page.text) page.reason = noText;
      if (Array.isArray(result.words)) {
        for (const word of result.words) words.push(word);
      }
    } catch {
      signal.throwIfAborted();
      page.status = 'failed';
      page.reason = failedPage;
    }
    notify();
  };

  let start = 0;
  try {
    for (const entry of entries) {
      if (engineError) break;
      const selected = pages.slice(start, start + entry.pages);
      start += entry.pages;
      const file = files[entry.fileNumber - 1];
      signal.throwIfAborted();
      if (!entry.pdf) {
        await processPage(selected[0], read => recognizeImage(file, region, signal, read));
        continue;
      }
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        await withOcrPdf(bytes, signal, async doc => {
          for (const page of selected) {
            if (engineError) break;
            await processPage(page, read => withOcrPdfPage(doc, page.pageNumber, limits.defaultPdfScale, signal, read));
          }
        });
      } catch {
        signal.throwIfAborted();
        for (const page of selected.filter(page => page.status === 'queued')) {
          page.status = 'failed';
          page.reason = invalidPdf;
        }
        notify();
      }
    }
  } catch (error) {
    if (!signal.aborted) throw error;
  } finally {
    worker?.terminate();
  }
  for (const page of pages) {
    if (page.status === 'queued' || page.status === 'processing') {
      page.status = signal.aborted ? 'cancelled' : 'skipped';
    }
  }
  return { pages, words, engineError, cancelled: signal.aborted };
}
