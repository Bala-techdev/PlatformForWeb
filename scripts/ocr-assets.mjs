// Keep the large model files out of the entry graph and service worker install.
import { readFileSync } from 'node:fs';

export function ocrAssets() {
  const files = new Map();
  const add = (name, source) => files.set('ocr/v7-1/' + name, source);
  for (const name of ['worker.min.js','tesseract.min.js']) {
    for (const suffix of ['', '.LICENSE.txt']) {
      add(name + suffix, 'node_modules/tesseract.js/dist/' + name + suffix);
    }
  }
  for (const [pkg, license] of [['tesseract.js','LICENSE.md'],['tesseract.js-core','LICENSE']]) {
    const {version} = JSON.parse(readFileSync('node_modules/' + pkg + '/package.json'));
    if (version !== '7.0.0') throw new Error('Review OCR asset version before updating ' + pkg);
    add(pkg + '-LICENSE.txt', 'node_modules/' + pkg + '/' + license);
  }
  // Portable LSTM build includes the WASM bytes. No runtime SIMD probe/download.
  add('core.wasm.js', 'node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js');
  for (const code of ['eng','tam','hin']) {
    const name = code + '.traineddata.gz';
    add(name, 'node_modules/@tesseract.js-data/' + code + '/4.0.0_best_int/' + name);
  }
  return {
    name: 'local-ocr-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const file = files.get(req.url.slice(1));
        if (!file) return next();
        res.setHeader('Content-Type', file.endsWith('.js') ? 'text/javascript' : 'application/octet-stream');
        res.end(readFileSync(file));
      });
    },
    generateBundle() {
      for (const [fileName, file] of files) {
        this.emitFile({ type: 'asset', fileName, source: readFileSync(file) });
      }
    },
  };
}
