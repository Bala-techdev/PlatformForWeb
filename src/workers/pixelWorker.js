import { cleanSignatureImageData } from '../utils/signatureCleaner.js';
import { replacePhotoBackground } from '../utils/photoBackground.js';

self.onmessage = async (event) => {
  const { id, task, payload } = event.data || {};
  try {
    if (task === 'compressOffscreen') {
      if (typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap !== 'function') {
        self.postMessage({ id, ok: false, error: 'OffscreenCanvas unsupported in worker.' });
        return;
      }
      const { buffer, mimeType, width, height, quality } = payload;
      const srcBlob = new Blob([buffer], { type: mimeType || 'image/jpeg' });
      const bitmap = await createImageBitmap(srcBlob);
      try {
        const canvas = new OffscreenCanvas(width, height);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(bitmap, 0, 0, width, height);
        const outBlob = await canvas.convertToBlob({
          type: 'image/jpeg',
          quality: Math.max(0.1, Math.min(1, quality || 0.85)),
        });
        const outBuf = await outBlob.arrayBuffer();
        self.postMessage({ id, ok: true, result: { buffer: outBuf, sizeBytes: outBuf.byteLength } }, [outBuf]);
      } finally {
        bitmap.close();
      }
      return;
    }

    if (task === 'cleanSignature') {
      const result = cleanSignatureImageData(payload.imageData, payload.options);
      const copy = new Uint8ClampedArray(result.data);
      self.postMessage(
        { id, ok: true, result: { width: result.width, height: result.height, data: copy.buffer } },
        [copy.buffer]
      );
      return;
    }

    if (task === 'replaceBackground') {
      const result = replacePhotoBackground(payload.imageData, payload.options);
      const copy = new Uint8ClampedArray(result.imageData.data);
      self.postMessage(
        {
          id,
          ok: true,
          result: {
            width: result.imageData.width,
            height: result.imageData.height,
            data: copy.buffer,
            stats: result.stats,
          },
        },
        [copy.buffer]
      );
      return;
    }

    self.postMessage({ id, ok: false, error: `Unknown worker task: ${task}` });
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: err instanceof Error ? err.message : 'Worker processing failed.',
    });
  }
};
