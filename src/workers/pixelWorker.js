import { cleanSignatureImageData } from '../utils/signatureCleaner.js';
import { replacePhotoBackground } from '../utils/photoBackground.js';

self.onmessage = (event) => {
  const { id, task, payload } = event.data || {};
  try {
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
