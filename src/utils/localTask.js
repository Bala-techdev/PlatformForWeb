// Engines keep their native outputs. Only the surrounding lifecycle is shared.
// A non-interruptible decoder may finish after cancellation. Never publish that result.
export async function runLocalTask(process, { signal, onProgress, fallback = 'Processing failed.' } = {}) {
  const cancelled = () => ({ status: 'cancelled', progress: 0, error: 'Cancelled by user.' });
  if (signal?.aborted) return cancelled();
  let progress = 0;
  let active = true;
  function report(value) {
    if (!active || signal?.aborted || !Number.isFinite(value)) return;
    const next = Math.min(99, Math.round(value));
    if (next <= progress) return;
    progress = next;
    onProgress?.(progress);
  }
  try {
    const output = await process({ signal, onProgress: report });
    if (signal?.aborted) return cancelled();
    return { status: 'done', progress: 100, error: '', output };
  } catch (error) {
    if (signal?.aborted || error?.name === 'AbortError') return cancelled();
    return { status: 'error', progress: 0, error: error?.message || fallback };
  } finally {
    active = false;
  }
}

// One owner per mounted workspace. Reset invalidates pending reads and tasks together.
export function createLocalWorkspace() {
  const urls = new Set();
  const tasks = new Map();
  let lifetime = new AbortController();

  function release(url) {
    if (urls.delete(url)) URL.revokeObjectURL(url);
  }
  function cancel(id) {
    tasks.get(id)?.abort();
    tasks.delete(id);
  }
  return {
    get signal() { return lifetime.signal; },
    preview(blob) {
      const url = URL.createObjectURL(blob);
      urls.add(url);
      return url;
    },
    release,
    cancel,
    begin(id) {
      cancel(id);
      const controller = new AbortController();
      tasks.set(id, controller);
      return controller;
    },
    finish(id, controller) {
      if (tasks.get(id) === controller) tasks.delete(id);
    },
    reset() {
      lifetime.abort();
      for (const id of tasks.keys()) cancel(id);
      urls.forEach(release);
      lifetime = new AbortController();
    },
  };
}
