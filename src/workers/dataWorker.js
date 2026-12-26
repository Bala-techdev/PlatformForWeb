import { cleanTabularData, parseDelimitedText } from '../utils/dataCleaner.js';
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
} from '../utils/datalab/csvEngine.js';
import { applyCsvTransformRecipe, profileDataColumns } from '../utils/datalab/productivity.js';

function runWorkerTask(task, payload = {}) {
  switch (task) {
    case 'parseText':
      return { rows: parseDelimitedText(payload.text, payload.delimiter) };
    case 'cleanData':
      return cleanTabularData(payload.rows, payload.options);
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
      throw new Error(`Unknown data worker task: ${task}`);
  }
}

self.onmessage = (event) => {
  const { id, task, payload } = event.data || {};
  try {
    self.postMessage({ id, ok: true, result: runWorkerTask(task, payload) });
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      error: err instanceof Error ? err.message : 'Data worker failed.',
    });
  }
};
