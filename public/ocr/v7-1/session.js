// A disposable parent worker lets cancellation stop Tesseract even before
// createWorker resolves. Only Blob inputs and local engine resources are used.
importScripts('./tesseract.min.js');
let engine;
self.onmessage = async ({ data }) => {
  try {
    if (data.lang) {
      const base = new URL('.', self.location.href).href;
      engine = await Tesseract.createWorker(data.lang, 1, {
        workerBlobURL: false,
        workerPath: base + 'worker.min.js',
        corePath: base + 'core.wasm.js',
        langPath: base.slice(0, -1),
        cacheMethod: 'none', // versioned service-worker cache only
        logger: ({ status, progress }) => self.postMessage({ status, progress }),
        errorHandler: () => self.postMessage({ failed: true }),
      });
      self.postMessage({ ready: true });
    } else if (data.image instanceof Blob) {
      const { data: result } = await engine.recognize(data.image, {}, { text: true, blocks: true });
      const words = (result.blocks || []).flatMap(b => b.paragraphs.flatMap(p => p.lines.flatMap(l => l.words)));
      self.postMessage({ result: { text: result.text, confidence: result.confidence, words } });
    }
  } catch {
    self.postMessage({ failed: true });
  }
};
