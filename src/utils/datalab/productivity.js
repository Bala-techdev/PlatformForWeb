import { customerStorage } from '../customerSession.js';
/**
 * Formzilo V3 Level 15 / 25.3 — DataLab Productivity utilities.
 * Safe parsing guardrails, column profiling, data-type detection,
 * regex explanations, undo/redo history, reusable transforms,
 * cancellable worker execution, and validated device-local workspace presets.
 */
import {
  findAndReplaceCells,
  mergeCsvDatasets,
  parseCsvRfc4180,
  removeDuplicateRows,
  removeEmptyColumns,
  removeEmptyRows,
  serializeCsv,
  sortRowsByColumn,
  splitCsvByColumn,
} from './csvEngine.js';

export const DATALAB_PRESETS_KEY = 'formzilo.datalabPresets.v1';
export const DATALAB_PRESET_SCHEMA = 'formzilo.datalab.presets';
export const DATALAB_PRESET_VERSION = 1;
export const MAX_CUSTOM_PRESETS = 12;
export const MAX_PRESET_IMPORT_BYTES = 16384;

export const DATALAB_TRANSFORM_STEP_DEFS = Object.freeze([
  Object.freeze({ id: 'trim', label: 'Trim cell whitespace' }),
  Object.freeze({ id: 'removeEmptyRows', label: 'Remove empty rows' }),
  Object.freeze({ id: 'removeEmptyCols', label: 'Remove empty columns' }),
  Object.freeze({ id: 'removeDuplicates', label: 'Remove duplicate rows' }),
  Object.freeze({ id: 'sortAsc', label: 'Sort first column (A–Z)' }),
]);

export const ALLOWED_TRANSFORM_STEPS = Object.freeze(DATALAB_TRANSFORM_STEP_DEFS.map((s) => s.id));
const ALLOWED_STEP_SET = new Set(ALLOWED_TRANSFORM_STEPS);
const FORBIDDEN_DATASET_KEYS = new Set([
  'rows',
  'data',
  'dataset',
  'csv',
  'tsv',
  'content',
  'raw',
  'records',
  'body',
  'text',
  'values',
  'file',
  'cells',
  'sample',
  'preview',
]);

export const DATALAB_LIMITS = {
  maxInputChars: 2000000,
  maxPreviewRows: 500,
  maxRegexInputChars: 100000,
  maxRegexPatternChars: 300,
  maxXmlChars: 1000000,
  defaultTimeoutMs: 5000,
  workerTimeoutMs: 15000,
};

export const DATALAB_PRESETS = [
  { id: 'clean-csv', name: 'Clean CSV (Trim + Dedupe)', builtin: true, steps: ['trim', 'removeEmptyRows', 'removeEmptyCols', 'removeDuplicates'] },
  { id: 'compact-rows', name: 'Remove Blank Rows & Cols', builtin: true, steps: ['removeEmptyRows', 'removeEmptyCols'] },
  { id: 'trim-sort', name: 'Trim & Sort by First Column', builtin: true, steps: ['trim', 'removeEmptyRows', 'sortAsc'] },
];

const BUILTIN_PRESET_IDS = new Set(DATALAB_PRESETS.map((p) => p.id));

/**
 * Plain-English explanation of common regex tokens without executing the regex.
 */
export function explainRegexPattern(pattern) {
  const src = String(pattern || '');
  if (!src) return [];
  const rules = [
    { re: /\^/, label: '^', desc: 'Start of string or line' },
    { re: /\$/, label: '$', desc: 'End of string or line' },
    { re: /\\d/, label: '\\d', desc: 'Any ASCII digit (0–9)' },
    { re: /\\w/, label: '\\w', desc: 'Word character (letter, digit, underscore)' },
    { re: /\\s/, label: '\\s', desc: 'Whitespace character (space, tab, newline)' },
    { re: /\./, label: '.', desc: 'Any single character except newline (unless /s flag)' },
    { re: /\+/, label: '+', desc: 'One or more of the preceding token' },
    { re: /\*/, label: '*', desc: 'Zero or more of the preceding token' },
    { re: /\?/, label: '?', desc: 'Optional (zero or one) or lazy quantifier' },
    { re: /\{\d+(?:,\d*)?\}/, label: '{m,n}', desc: 'Exact or ranged repetition count' },
    { re: /\[[^\]]+\]/, label: '[...]', desc: 'Character class matching any one listed character' },
    { re: /\([^)]*\)/, label: '(...)', desc: 'Capturing or non-capturing group' },
    { re: /\|/, label: '|', desc: 'Alternation (logical OR between branches)' },
  ];
  return rules.filter((r) => r.re.test(src)).map(({ label, desc }) => ({ token: label, description: desc }));
}

/**
 * Detects whether a string represents a date, email, URL, boolean, integer, number, or text.
 */
export function detectValueType(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return 'empty';
  if (/^(true|false|yes|no)$/i.test(s)) return 'boolean';
  if (/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(s)) return 'email';
  if (/^https?:\/\/\S+$/i.test(s)) return 'url';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s) || /^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(s)) return 'date';
  const numCandidate = s.replace(/,/g, '');
  if (/^-?\d+$/.test(numCandidate)) return 'integer';
  if (/^-?\d+\.\d+$/.test(numCandidate) && Number.isFinite(Number(numCandidate))) return 'number';
  return 'text';
}

/**
 * Profiles each column of a 2D dataset: inferred type, missing count/%, unique count,
 * duplicate count, and numeric min/max when applicable.
 */
export function profileDataColumns(rows = [], hasHeader = true) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  const header = hasHeader ? rows[0] : rows[0].map((_, i) => `Col ${i + 1}`);
  const body = hasHeader ? rows.slice(1) : rows;
  const colCount = Math.max(...rows.map((r) => (r || []).length));
  const totalRows = body.length;

  const profiles = [];
  for (let c = 0; c < colCount; c += 1) {
    let missingCount = 0;
    const typeCounts = new Map();
    const seen = new Set();
    let min = null;
    let max = null;
    const samples = [];

    for (let r = 0; r < totalRows; r += 1) {
      const val = String(body[r]?.[c] ?? '').trim();
      if (!val) {
        missingCount += 1;
        continue;
      }
      seen.add(val);
      if (samples.length < 3 && !samples.includes(val)) samples.push(val);
      const t = detectValueType(val);
      typeCounts.set(t, (typeCounts.get(t) || 0) + 1);
      if (t === 'integer' || t === 'number') {
        const n = Number(val.replace(/,/g, ''));
        if (Number.isFinite(n)) {
          if (min === null || n < min) min = n;
          if (max === null || n > max) max = n;
        }
      }
    }

    const nonEmptyCount = totalRows - missingCount;
    let inferredType = 'empty';
    if (nonEmptyCount > 0) {
      const sorted = Array.from(typeCounts.entries()).sort((a, b) => b[1] - a[1]);
      const [topType, topCount] = sorted[0];
      if (topCount / nonEmptyCount >= 0.8) inferredType = topType;
      else if (sorted.every(([k]) => k === 'integer' || k === 'number')) inferredType = 'number';
      else inferredType = 'mixed';
    }

    profiles.push({
      colIndex: c,
      name: String(header[c] || `Col ${c + 1}`),
      inferredType,
      totalRows,
      missingCount,
      missingPct: totalRows > 0 ? Math.round((missingCount / totalRows) * 1000) / 10 : 0,
      uniqueCount: seen.size,
      duplicateCount: Math.max(0, nonEmptyCount - seen.size),
      min,
      max,
      samples,
    });
  }

  return profiles;
}

/**
 * Immutable undo/redo history stack helpers.
 */
export function createHistoryStack(initialValue, maxDepth = 25) {
  return { past: [], present: initialValue, future: [], maxDepth };
}

export function pushHistory(stack, nextValue) {
  const past = [...stack.past, stack.present].slice(-stack.maxDepth);
  return { ...stack, past, present: nextValue, future: [] };
}

export function undoHistory(stack) {
  if (!stack.past.length) return stack;
  const previous = stack.past[stack.past.length - 1];
  return {
    ...stack,
    past: stack.past.slice(0, -1),
    present: previous,
    future: [stack.present, ...stack.future],
  };
}

export function redoHistory(stack) {
  if (!stack.future.length) return stack;
  const next = stack.future[0];
  return {
    ...stack,
    past: [...stack.past, stack.present].slice(-stack.maxDepth),
    present: next,
    future: stack.future.slice(1),
  };
}

/**
 * Applies a composable, non-mutating CSV transform recipe reusing csvEngine helpers.
 */
export function applyCsvTransformRecipe(rows = [], steps = [], { hasHeader = true } = {}) {
  let current = (rows || []).map((r) => [...r]);
  for (const step of steps) {
    if (step === 'trim') {
      current = current.map((r) => r.map((c) => String(c ?? '').trim()));
    } else if (step === 'removeEmptyRows') {
      current = removeEmptyRows(current);
    } else if (step === 'removeEmptyCols') {
      current = removeEmptyColumns(current);
    } else if (step === 'removeDuplicates') {
      current = removeDuplicateRows(current, hasHeader);
    } else if (step === 'sortAsc') {
      current = sortRowsByColumn(current, 0, { hasHeader, descending: false });
    }
  }
  return current;
}

/**
 * Races an async or sync task against an AbortSignal and timeout so stale/expired
 * work cannot overwrite newer DataLab inputs.
 */
export async function runCancellableTask(taskFn, { signal, timeoutMs = DATALAB_LIMITS.defaultTimeoutMs } = {}) {
  if (signal?.aborted) {
    return { status: 'cancelled', value: null, error: 'Task cancelled.' };
  }
  let timer = null;
  const abortPromise = new Promise((_, reject) => {
    const onAbort = () => reject(new DOMException('Cancelled', 'AbortError'));
    signal?.addEventListener('abort', onAbort, { once: true });
    if (timeoutMs > 0) {
      timer = setTimeout(() => reject(new Error(`Operation timed out after ${timeoutMs} ms.`)), timeoutMs);
    }
  });
  try {
    const value = await Promise.race([Promise.resolve().then(() => taskFn(signal)), abortPromise]);
    if (signal?.aborted) {
      return { status: 'cancelled', value: null, error: 'Task cancelled.' };
    }
    return { status: 'done', value, error: '' };
  } catch (err) {
    if (err?.name === 'AbortError' || signal?.aborted) {
      return { status: 'cancelled', value: null, error: 'Task cancelled.' };
    }
    return { status: 'error', value: null, error: err?.message || 'Processing failed.' };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function executeTaskInline(task, payload = {}) {
  switch (task) {
    case 'parseCsv':
      return parseCsvRfc4180(payload.text, payload.delimiter);
    case 'applyRecipe':
      return {
        rows: applyCsvTransformRecipe(payload.rows, payload.steps, {
          hasHeader: payload.hasHeader,
        }),
      };
    case 'transformRows': {
      const { op, rows, hasHeader = true } = payload;
      if (op === 'dedupe') return { rows: removeDuplicateRows(rows, hasHeader) };
      if (op === 'removeEmptyRows') return { rows: removeEmptyRows(rows) };
      if (op === 'removeEmptyCols') return { rows: removeEmptyColumns(rows) };
      if (op === 'sortAsc') return { rows: sortRowsByColumn(rows, payload.colIndex ?? 0, { hasHeader }) };
      if (op === 'findReplace') return { rows: findAndReplaceCells(rows, payload.findTxt, payload.replaceTxt) };
      if (op === 'mergeCsv') {
        const parsedB = parseCsvRfc4180(payload.textB || '');
        return { rows: mergeCsvDatasets(rows, parsedB.rows, { hasHeaderB: hasHeader }) };
      }
      throw new Error(`Unknown DataLab transform op: ${op}`);
    }
    case 'splitByColumn': {
      const groups = splitCsvByColumn(payload.rows, payload.colIndex ?? 0, {
        hasHeader: payload.hasHeader,
      });
      const files = Object.entries(groups).map(([key, groupRows]) => ({
        key,
        stem: key.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 80) || 'group',
        csv: serializeCsv(groupRows, ','),
      }));
      return { files };
    }
    case 'profileColumns':
      return { profiles: profileDataColumns(payload.rows, payload.hasHeader) };
    default:
      throw new Error(`Unknown data task: ${task}`);
  }
}

let workerRequestSeq = 0;

/**
 * Executes a DataLab operation inside a dedicated Web Worker when available.
 * Calling AbortController.abort() immediately terminates the Worker so no CPU
 * work continues and no stale result can ever commit back to React state.
 */
export async function runDataLabWorkerTask(
  task,
  payload,
  { signal, timeoutMs = DATALAB_LIMITS.workerTimeoutMs, workerFactory } = {}
) {
  if (signal?.aborted) {
    return { status: 'cancelled', value: null, error: 'Task cancelled.' };
  }

  const canUseWorker = typeof workerFactory === 'function' || typeof Worker !== 'undefined';
  if (!canUseWorker) {
    return runCancellableTask(() => executeTaskInline(task, payload), { signal, timeoutMs });
  }

  return new Promise((resolve) => {
    const requestId = `dl-${Date.now()}-${++workerRequestSeq}`;
    let settled = false;
    let worker = null;
    let timer = null;

    const cleanup = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      signal?.removeEventListener('abort', handleAbort);
      if (worker) {
        worker.onmessage = null;
        worker.onerror = null;
        try {
          worker.terminate();
        } catch {
          // Ignore terminate errors during teardown.
        }
        worker = null;
      }
    };

    const finish = (outcome) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(outcome);
    };

    const handleAbort = () => {
      finish({ status: 'cancelled', value: null, error: 'Task cancelled.' });
    };

    signal?.addEventListener('abort', handleAbort, { once: true });

    if (timeoutMs > 0) {
      timer = setTimeout(() => {
        finish({
          status: 'error',
          value: null,
          error: `Operation timed out after ${timeoutMs} ms. Worker terminated.`,
        });
      }, timeoutMs);
    }

    try {
      worker =
        typeof workerFactory === 'function'
          ? workerFactory()
          : new Worker(new URL('../../workers/dataWorker.js', import.meta.url), { type: 'module' });
    } catch {
      // Fallback cleanly if Worker creation is blocked by host/CSP quirks.
      cleanup();
      runCancellableTask(() => executeTaskInline(task, payload), { signal, timeoutMs }).then(resolve);
      return;
    }

    worker.onmessage = (event) => {
      const msg = event.data || {};
      if (msg.id !== requestId) return;
      if (msg.ok) {
        finish({ status: 'done', value: msg.result, error: '' });
      } else {
        finish({ status: 'error', value: null, error: msg.error || 'Data worker failed.' });
      }
    };

    worker.onerror = (event) => {
      finish({
        status: 'error',
        value: null,
        error: event?.message || 'DataLab background worker encountered an error.',
      });
    };

    try {
      worker.postMessage({ id: requestId, task, payload });
    } catch (err) {
      finish({
        status: 'error',
        value: null,
        error: err?.message || 'Failed to dispatch DataLab task to worker.',
      });
    }
  });
}

function getPresetStorage() {
  if (typeof window === 'undefined') return null;
  try {
    return customerStorage(DATALAB_PRESETS_KEY);
  } catch {
    return null;
  }
}

function sanitizePresetName(name) {
  return String(name ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
}

function sanitizePresetId(rawId, fallbackPrefix = 'dl') {
  const cleaned = String(rawId ?? '')
    .replace(/[^A-Za-z0-9_-]/g, '')
    .slice(0, 48);
  if (cleaned && !BUILTIN_PRESET_IDS.has(cleaned)) return cleaned;
  return `${fallbackPrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function readCustomPresetsFromStorage() {
  const store = getPresetStorage();
  if (!store) return [];
  try {
    const raw = store.getItem(DATALAB_PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = [];
    for (const item of parsed) {
      const checked = validatePresetEntry(item);
      if (checked.valid) valid.push(checked.entry);
    }
    return valid.slice(-MAX_CUSTOM_PRESETS);
  } catch {
    return [];
  }
}

function writeCustomPresetsToStorage(customPresets) {
  const store = getPresetStorage();
  if (!store) {
    return { ok: false, error: 'Local storage is unavailable in this browser context.' };
  }
  try {
    const sanitized = customPresets
      .map((entry) => validatePresetEntry(entry))
      .filter((res) => res.valid)
      .map((res) => ({ id: res.entry.id, name: res.entry.name, steps: res.entry.steps }))
      .slice(-MAX_CUSTOM_PRESETS);
    store.setItem(DATALAB_PRESETS_KEY, JSON.stringify(sanitized));
    return { ok: true, custom: sanitized, presets: [...DATALAB_PRESETS, ...sanitized] };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to save presets to local storage.' };
  }
}

/**
 * Strictly validates a transformation preset entry and rejects any object
 * carrying raw user dataset keys (rows, data, csv, content, etc.).
 */
export function validatePresetEntry(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, error: 'Preset must be a JSON object.' };
  }

  for (const key of Object.keys(raw)) {
    if (FORBIDDEN_DATASET_KEYS.has(key.toLowerCase())) {
      return {
        valid: false,
        error: `Preset cannot contain raw dataset field "${key}". Only transformation steps are allowed.`,
      };
    }
  }

  const name = sanitizePresetName(raw.name);
  if (!name) {
    return { valid: false, error: 'Preset name is required.' };
  }

  if (!Array.isArray(raw.steps) || raw.steps.length === 0) {
    return { valid: false, error: 'Select at least one transformation step.' };
  }

  const steps = [];
  for (const step of raw.steps) {
    if (typeof step !== 'string' || !ALLOWED_STEP_SET.has(step)) {
      return {
        valid: false,
        error: `Unsupported transformation step "${String(step)}".`,
      };
    }
    if (!steps.includes(step)) steps.push(step);
  }

  if (steps.length === 0) {
    return { valid: false, error: 'Select at least one supported transformation step.' };
  }

  return {
    valid: true,
    entry: {
      id: sanitizePresetId(raw.id),
      name,
      steps,
    },
  };
}

// Local workspace presets (step names only — never raw dataset values)
export function loadDataLabPresets() {
  return [...DATALAB_PRESETS, ...readCustomPresetsFromStorage()];
}

export function saveDataLabPreset(name, steps = []) {
  const checked = validatePresetEntry({ id: `dl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name, steps });
  if (!checked.valid) {
    return { ok: false, error: checked.error };
  }
  const existing = readCustomPresetsFromStorage();
  const next = [...existing, checked.entry].slice(-MAX_CUSTOM_PRESETS);
  const written = writeCustomPresetsToStorage(next);
  if (!written.ok) return written;
  return { ok: true, presets: written.presets, entry: checked.entry };
}

export function renameDataLabPreset(id, nextName) {
  if (BUILTIN_PRESET_IDS.has(id)) {
    return { ok: false, error: 'Built-in presets cannot be renamed.' };
  }
  const name = sanitizePresetName(nextName);
  if (!name) {
    return { ok: false, error: 'Preset name cannot be empty.' };
  }
  const existing = readCustomPresetsFromStorage();
  const idx = existing.findIndex((p) => p.id === id);
  if (idx === -1) {
    return { ok: false, error: 'Preset not found.' };
  }
  const updated = existing.map((p) => (p.id === id ? { ...p, name } : p));
  const written = writeCustomPresetsToStorage(updated);
  if (!written.ok) return written;
  return { ok: true, presets: written.presets, entry: updated[idx] };
}

export function deleteDataLabPreset(id) {
  if (BUILTIN_PRESET_IDS.has(id)) {
    return { ok: false, error: 'Built-in presets cannot be deleted.' };
  }
  const existing = readCustomPresetsFromStorage();
  const next = existing.filter((p) => p.id !== id);
  const written = writeCustomPresetsToStorage(next);
  if (!written.ok) return written;
  return { ok: true, presets: written.presets };
}

export function exportDataLabPresetsJson(customPresets = null) {
  const source = Array.isArray(customPresets)
    ? customPresets.filter((p) => p && !BUILTIN_PRESET_IDS.has(p.id) && !p.builtin)
    : readCustomPresetsFromStorage();
  const normalized = source
    .map((item) => validatePresetEntry(item))
    .filter((res) => res.valid)
    .map(({ entry }) => ({
      id: entry.id,
      name: entry.name,
      steps: entry.steps,
    }));

  return JSON.stringify(
    {
      schema: DATALAB_PRESET_SCHEMA,
      version: DATALAB_PRESET_VERSION,
      presets: normalized,
    },
    null,
    2
  );
}

export function importDataLabPresetsJson(jsonText) {
  const raw = String(jsonText ?? '');
  if (!raw.trim()) {
    return { ok: false, error: 'Preset file is empty.' };
  }
  if (raw.length > MAX_PRESET_IMPORT_BYTES) {
    return {
      ok: false,
      error: `Preset file exceeds the ${Math.round(MAX_PRESET_IMPORT_BYTES / 1024)} KB safety limit.`,
    };
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'Invalid JSON in preset file.' };
  }

  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    for (const key of Object.keys(parsed)) {
      if (FORBIDDEN_DATASET_KEYS.has(key.toLowerCase())) {
        return {
          ok: false,
          error: `Preset file cannot contain raw dataset field "${key}".`,
        };
      }
    }
  }

  let candidates = [];
  if (Array.isArray(parsed)) {
    candidates = parsed;
  } else if (parsed && typeof parsed === 'object' && Array.isArray(parsed.presets)) {
    if (parsed.schema && parsed.schema !== DATALAB_PRESET_SCHEMA) {
      return { ok: false, error: 'Unrecognized DataLab preset schema.' };
    }
    candidates = parsed.presets;
  } else if (parsed && typeof parsed === 'object' && 'steps' in parsed) {
    candidates = [parsed];
  } else {
    return { ok: false, error: 'Expected a DataLab preset export JSON file.' };
  }

  if (candidates.length === 0) {
    return { ok: false, error: 'No presets found in the selected file.' };
  }

  const imported = [];
  for (let i = 0; i < candidates.length; i += 1) {
    const checked = validatePresetEntry(candidates[i]);
    if (!checked.valid) {
      return { ok: false, error: `Preset ${i + 1}: ${checked.error}` };
    }
    imported.push(checked.entry);
  }

  const existing = readCustomPresetsFromStorage();
  const usedIds = new Set([...BUILTIN_PRESET_IDS, ...existing.map((p) => p.id)]);
  const merged = [...existing];
  for (const entry of imported) {
    let nextId = entry.id;
    if (usedIds.has(nextId)) {
      nextId = `dl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    }
    usedIds.add(nextId);
    merged.push({ ...entry, id: nextId });
  }

  const written = writeCustomPresetsToStorage(merged);
  if (!written.ok) return written;
  return {
    ok: true,
    importedCount: imported.length,
    presets: written.presets,
  };
}
