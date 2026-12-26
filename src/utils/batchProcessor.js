import {verifyImage} from './imageReview.js';
/**
 * Browser-only Batch Image Resizer engine.
 * Reuses decodeImageToSource and processImageToTargetJpg from imageProcessor.js
 * and lazy-loads JSZip only when exporting a batch ZIP archive.
 */

import { decodeImageToSource, processImageToTargetJpg } from './imageProcessor.js';
import { sanitizeFilename } from './download.js';

/**
 * Process an array of queued image items sequentially so mobile RAM stays bounded.
 * Continues processing remaining items if any individual file fails.
 *
 * @param {Array<{ id: string, file: File, name: string }>} items
 * @param {{
 *   targetWidthPx: number,
 *   targetHeightPx: number,
 *   minKB?: number,
 *   maxKB: number,
 *   stamp?: { enabled?: boolean, candidateName?: string, dateText?: string, fontSizePx?: number },
 * }} config
 * @param {(id: string, patch: Record<string, unknown>) => void} onItemUpdate
 * @param {{ decode?: typeof decodeImageToSource, process?: typeof processImageToTargetJpg }} [deps]
 */
export async function runBatchResize(items, config, onItemUpdate, deps = {}) {
  const decode = deps.decode ?? decodeImageToSource;
  const processImg = deps.process ?? processImageToTargetJpg;
  const signal = deps.signal;

  const usedNames = new Set();

  for (const item of items) {
    if (signal?.aborted) {
      break;
    }
    onItemUpdate(item.id, { status: 'processing', error: '' });

    let decoded = null;
    try {
      decoded = await decode(item.file);
      if (signal?.aborted) {
        onItemUpdate(item.id, { status: 'cancelled', error: 'Batch cancelled.' });
        break;
      }
      const targetWidthPx = Math.round(item.override?.widthPx > 0 ? item.override.widthPx : config.targetWidthPx);
      const targetHeightPx = Math.round(item.override?.heightPx > 0 ? item.override.heightPx : config.targetHeightPx);
      const maxKB = item.override?.maxKB > 0 ? item.override.maxKB : config.maxKB;
      const result = await processImg({
        imageSrc: decoded.previewUrl,
        cropAreaPixels: null,
        rotationDeg: 0,
        targetWidthPx,
        targetHeightPx,
        minKB: config.minKB ?? 0,
        maxKB,
        stamp: config.stamp ?? { enabled: false },
      });
      if (result.canvas) {
        result.canvas.width = 0;
        result.canvas.height = 0;
      }
      if (signal?.aborted) {
        onItemUpdate(item.id, { status: 'cancelled', error: 'Batch cancelled.' });
        break;
      }

      const base = sanitizeFilename(item.name.replace(/\.[^.]+$/, ''), 'image');
      if (processImg === processImageToTargetJpg) {
        await verifyImage(result.blob,'jpeg',targetWidthPx,targetHeightPx);
        if (signal?.aborted) {
          onItemUpdate(item.id,{status:'cancelled',error:'Batch cancelled.'});
          break;
        }
        if (!result.inRange) throw new Error(result.message);
      }
      let outName = `${base}-${result.width}x${result.height}.jpg`;
      let suffix = 2;
      while (usedNames.has(outName)) {
        outName = `${base}-${result.width}x${result.height}-${suffix}.jpg`;
        suffix += 1;
      }
      usedNames.add(outName);

      const previewUrl =
        typeof URL.createObjectURL === 'function' ? URL.createObjectURL(result.blob) : '';

      onItemUpdate(item.id, {
        status: 'done',
        output: {
          blob: result.blob,
          previewUrl,
          width: result.width,
          height: result.height,
          sizeBytes: result.sizeBytes,
          actualKB: result.actualKB,
          inRange: result.inRange,
          message: result.message,
          outputFileName: outName,
        },
      });
    } catch (err) {
      onItemUpdate(item.id, {
        status: 'error',
        error: err instanceof Error ? err.message : 'Failed to process image.',
        output: null,
      });
    } finally {
      decoded?.revoke?.();
    }
    await new Promise((r) => setTimeout(r, 0));
  }
}

/**
 * Package successfully processed batch outputs into a ZIP archive using lazy-loaded JSZip.
 * @param {Array<{ output?: { blob: Blob, outputFileName: string } }>} items
 * @returns {Promise<{ blob: Blob, fileCount: number, sizeBytes: number }>}
 */
export async function createBatchZipBlob(items) {
  const validOutputs = items
    .map((item) => item?.output)
    .filter((out) => out && out.blob instanceof Blob);

  if (validOutputs.length === 0) {
    throw new Error('No processed images are available to package into a ZIP.');
  }

  const jsZipModule = await import('jszip');
  const JSZip = jsZipModule.default || jsZipModule;
  const zip = new JSZip();

  for (const out of validOutputs) {
    zip.file(out.outputFileName, out.blob);
  }

  const zipBlob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  return {
    blob: zipBlob,
    fileCount: validOutputs.length,
    sizeBytes: zipBlob.size,
  };
}
