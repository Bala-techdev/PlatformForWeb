import { cleanTabularData, parseDelimitedText } from '../utils/dataCleaner.js';

self.onmessage = (event) => {
  const { id, task, payload } = event.data || {};
  try {
    if (task === 'parseText') {
      const rows = parseDelimitedText(payload.text, payload.delimiter);
      self.postMessage({ id, ok: true, result: { rows } });
      return;
    }
    if (task === 'cleanData') {
      const res = cleanTabularData(payload.rows, payload.options);
      self.postMessage({ id, ok: true, result: res });
      return;
    }
    throw new Error(`Unknown data worker task: ${task}`);
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: err instanceof Error ? err.message : 'Data worker failed.',
    });
  }
};
