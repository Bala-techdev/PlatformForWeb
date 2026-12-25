/**
 * Formzilo V3 Level 15 — DataLab Productivity utilities.
 * Safe parsing guardrails, column profiling, data-type detection,
 * regex explanations, undo/redo history, reusable transforms,
 * cancellable execution, and device-local workspace presets.
 */
import {
  removeDuplicateRows,
  removeEmptyColumns,
  removeEmptyRows,
  sortRowsByColumn,
} from './csvEngine.js';

export const DATALAB_PRESETS_KEY = 'formzilo.datalabPresets.v1';

export const DATALAB_LIMITS = {
  maxInputChars: 2000000,
  maxPreviewRows: 500,
  maxRegexInputChars: 100000,
  maxRegexPatternChars: 300,
  maxXmlChars: 1000000,
  defaultTimeoutMs: 5000,
};

export const DATALAB_PRESETS = [
  { id: 'clean-csv', name: 'Clean CSV (Trim + Dedupe)', steps: ['trim', 'removeEmptyRows', 'removeEmptyCols', 'removeDuplicates'] },
  { id: 'compact-rows', name: 'Remove Blank Rows & Cols', steps: ['removeEmptyRows', 'removeEmptyCols'] },
  { id: 'trim-sort', name: 'Trim & Sort by First Column', steps: ['trim', 'removeEmptyRows', 'sortAsc'] },
];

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

// Local workspace presets
export function loadDataLabPresets() {
  if (typeof window === 'undefined') return [...DATALAB_PRESETS];
  try {
    const raw = window.localStorage.getItem(DATALAB_PRESETS_KEY);
    const custom = raw ? JSON.parse(raw) : [];
    return Array.isArray(custom) ? [...DATALAB_PRESETS, ...custom] : [...DATALAB_PRESETS];
  } catch {
    return [...DATALAB_PRESETS];
  }
}

export function saveDataLabPreset(name, steps = []) {
  if (typeof window === 'undefined') return { ok: false, error: 'Storage unavailable outside browser.' };
  try {
    const raw = window.localStorage.getItem(DATALAB_PRESETS_KEY);
    const custom = raw ? JSON.parse(raw) : [];
    const entry = {
      id: `dl-${Date.now()}`,
      name: String(name || 'Custom Transform').trim().slice(0, 60),
      steps: Array.isArray(steps) ? steps.filter((s) => typeof s === 'string') : [],
    };
    const next = [...(Array.isArray(custom) ? custom : []), entry].slice(-12);
    window.localStorage.setItem(DATALAB_PRESETS_KEY, JSON.stringify(next));
    return { ok: true, presets: [...DATALAB_PRESETS, ...next], entry };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to save preset.' };
  }
}

export function deleteDataLabPreset(id) {
  if (typeof window === 'undefined') return { ok: false, error: 'Storage unavailable outside browser.' };
  try {
    const raw = window.localStorage.getItem(DATALAB_PRESETS_KEY);
    const custom = raw ? JSON.parse(raw) : [];
    const next = (Array.isArray(custom) ? custom : []).filter((p) => p.id !== id);
    window.localStorage.setItem(DATALAB_PRESETS_KEY, JSON.stringify(next));
    return { ok: true, presets: [...DATALAB_PRESETS, ...next] };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to delete preset.' };
  }
}
