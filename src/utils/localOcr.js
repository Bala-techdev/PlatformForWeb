import { OCR_PACK_INFO } from './offlineManager.js';

const unavailable = () => new Error(navigator.onLine === false
  ? 'OCR assets are unavailable offline. Reconnect and retry this language.'
  : 'Could not load the local OCR engine or language pack. Check connectivity and browser restrictions, then retry.');

export async function createLocalOcr(lang, signal, progress) {
  if (!/^(eng|tam|hin|eng\+tam|eng\+hin)$/.test(lang)) throw new Error('Unsupported OCR language.');
  signal?.throwIfAborted();
  // The first page may finish loading before its service worker takes control.
  const sw = navigator.serviceWorker;
  if (sw && !sw.controller && import.meta.env.PROD) {
    await Promise.race([sw.ready.catch(() => {}), new Promise(resolve => setTimeout(resolve, 2000))]);
    signal?.throwIfAborted();
  }
  if (sw?.controller) {
    const assets = performance.getEntriesByType('resource')
      .map(entry => new URL(entry.name))
      .filter(url => url.origin === location.origin && !url.search && url.pathname.startsWith('/assets/'))
      .map(url => url.pathname);
    sw.controller.postMessage({ type: 'CACHE_OCR_VIEW', assets });
  }
  const path = OCR_PACK_INFO.find(pack => pack.code === lang.split('+')[0]).source;
  let host;
  try {
    host = new Worker(path + 'session.js');
  } catch {
    throw unavailable();
  }
  let pending;
  let closed = false;

  function terminate(error = new DOMException('OCR cancelled', 'AbortError')) {
    if (closed) return;
    closed = true;
    signal?.removeEventListener('abort', abort);
    host.terminate();
    pending?.reject(error);
  }
  const abort = () => terminate();
  const failed = () => terminate(unavailable());
  signal?.addEventListener('abort', abort, { once: true });
  host.onerror = failed;
  host.onmessageerror = failed;
  host.onmessage = ({ data }) => {
    if (closed) return;
    if (data.failed) {
      if (pending?.recognizing) terminate(new Error('OCR could not read this image. Try a clearer PNG or JPEG.'));
      else failed();
    } else if (data.status) {
      progress?.(data.status, Math.round(100 * (data.progress || 0)));
    } else {
      pending?.resolve(data.result);
    }
  };

  async function send(message) {
    if (closed) throw new DOMException('OCR stopped', 'AbortError');
    const timer = setTimeout(failed, 120000);
    try {
      return await new Promise((resolve, reject) => {
        pending = { resolve, reject, recognizing: !!message.image };
        host.postMessage(message);
      });
    } finally {
      clearTimeout(timer);
      pending = null;
    }
  }

  try {
    await send({ lang });
  } catch (error) {
    terminate();
    throw error;
  }
  return {
    terminate,
    async recognize(source) {
      const image = source instanceof Blob ? source : await new Promise((resolve, reject) => {
        source.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not render the OCR image.')));
      });
      return { data: await send({ image }) };
    },
  };
}
