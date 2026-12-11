import { cleanSignatureImageData } from './signatureCleaner.js';
import { replacePhotoBackground } from './photoBackground.js';

let workerInstance = null;
let workerFailed = false;
let msgSeq = 0;
const pending = new Map();

function getWorker() {
  if (workerFailed || typeof Worker === 'undefined' || typeof window === 'undefined') {
    return null;
  }
  if (!workerInstance) {
    try {
      workerInstance = new Worker(new URL('../workers/pixelWorker.js', import.meta.url), {
        type: 'module',
      });
      workerInstance.onmessage = (event) => {
        const { id, ok, result, error } = event.data || {};
        const entry = pending.get(id);
        if (!entry) return;
        pending.delete(id);
        if (ok) entry.resolve(result);
        else entry.reject(new Error(error || 'Pixel worker failed.'));
      };
      workerInstance.onerror = () => {
        workerFailed = true;
        pending.forEach((p) => p.reject(new Error('Worker unavailable')));
        pending.clear();
        workerInstance = null;
      };
    } catch {
      workerFailed = true;
      return null;
    }
  }
  return workerInstance;
}

function toImageData(width, height, arrayBufferOrTyped) {
  const bytes =
    arrayBufferOrTyped instanceof Uint8ClampedArray
      ? arrayBufferOrTyped
      : new Uint8ClampedArray(arrayBufferOrTyped);
  if (typeof ImageData !== 'undefined') {
    return new ImageData(bytes, width, height);
  }
  return { width, height, data: bytes };
}

/**
 * Offload signature cleaning to a background Web Worker when available,
 * falling back cleanly to the main-thread implementation (e.g. jsdom tests).
 */
export async function cleanSignatureAsync(sourceImageData, options = {}) {
  const worker = getWorker();
  if (!worker) {
    return cleanSignatureImageData(sourceImageData, options);
  }
  try {
    const id = ++msgSeq;
    const copy = new Uint8ClampedArray(sourceImageData.data);
    const res = await new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      worker.postMessage(
        {
          id,
          task: 'cleanSignature',
          payload: {
            imageData: { width: sourceImageData.width, height: sourceImageData.height, data: copy },
            options,
          },
        },
        [copy.buffer]
      );
    });
    return toImageData(res.width, res.height, res.data);
  } catch {
    return cleanSignatureImageData(sourceImageData, options);
  }
}

/**
 * Offload photo background segmentation to a background Web Worker when available,
 * falling back cleanly to main-thread execution.
 */
export async function replacePhotoBackgroundAsync(sourceImageData, options = {}) {
  const worker = getWorker();
  if (!worker) {
    return replacePhotoBackground(sourceImageData, options);
  }
  try {
    const id = ++msgSeq;
    const copy = new Uint8ClampedArray(sourceImageData.data);
    const res = await new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      worker.postMessage(
        {
          id,
          task: 'replaceBackground',
          payload: {
            imageData: { width: sourceImageData.width, height: sourceImageData.height, data: copy },
            options,
          },
        },
        [copy.buffer]
      );
    });
    return {
      imageData: toImageData(res.width, res.height, res.data),
      stats: res.stats,
    };
  } catch {
    return replacePhotoBackground(sourceImageData, options);
  }
}

export function isOffscreenWorkerSupported() {
  return (
    typeof Worker !== 'undefined' &&
    typeof OffscreenCanvas !== 'undefined' &&
    typeof OffscreenCanvas.prototype?.convertToBlob === 'function' &&
    typeof createImageBitmap === 'function'
  );
}

/**
 * Offload JPEG resize/encode to Web Worker + OffscreenCanvas when supported.
 * Returns null if unsupported or failed so callers can fall back to main-thread Canvas cleanly.
 */
export async function compressImageOffscreenAsync(fileOrBlob, { width, height, quality = 0.85 } = {}) {
  if (!isOffscreenWorkerSupported() || !fileOrBlob) {
    return null;
  }
  const worker = getWorker();
  if (!worker) return null;
  try {
    const id = ++msgSeq;
    const buffer = await fileOrBlob.arrayBuffer();
    const res = await new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      worker.postMessage(
        {
          id,
          task: 'compressOffscreen',
          payload: {
            buffer,
            mimeType: fileOrBlob.type || 'image/jpeg',
            width,
            height,
            quality,
          },
        },
        [buffer]
      );
    });
    return new Blob([res.buffer], { type: 'image/jpeg' });
  } catch {
    return null;
  }
}
