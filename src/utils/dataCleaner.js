import { destroyPdfJsDocument, loadPdfJs, parsePageRangeString } from './pdfJsLoader.js';

let xlsxPromise = null;

export async function loadXlsx() {
  if (!xlsxPromise) {
    xlsxPromise = import('xlsx');
  }
  return xlsxPromise;
}

/**
 * Auto-detect delimiter in pasted messy text: tab, pipe, semicolon, comma, or multi-space.
 */
export function detectDelimiter(text) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 20);

  if (lines.length === 0) return ',';

  const candidates = ['\t', '|', ';', ','];
  let best = { delim: ',', score: -1 };

  for (const delim of candidates) {
    const counts = lines.map((l) => l.split(delim).length);
    const avg = counts.reduce((a, b) => a + b, 0) / counts.length;
    if (avg <= 1.2) continue;
    const consistent = counts.filter((c) => Math.abs(c - Math.round(avg)) <= 1).length / counts.length;
    const score = avg * consistent;
    if (score > best.score) {
      best = { delim, score };
    }
  }

  if (best.score > 1) return best.delim;

  // Check multiple spaces (2+ spaces)
  const multiSpaceCounts = lines.map((l) => l.split(/\s{2,}/).length);
  const avgMulti = multiSpaceCounts.reduce((a, b) => a + b, 0) / multiSpaceCounts.length;
  if (avgMulti >= 2) return 'multi-space';

  return ',';
}

function splitCsvLine(line, delim) {
  const cells = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delim && !inQuotes) {
      cells.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current);
  return cells;
}

/**
 * Parse raw messy text into a rectangular 2D string array.
 */
export function parseDelimitedText(text, delimiter = 'auto') {
  const chosen = delimiter === 'auto' ? detectDelimiter(text) : delimiter;
  const rawLines = String(text || '').split(/\r?\n/);
  const rows = [];

  for (const line of rawLines) {
    if (!line.trim()) {
      rows.push(['']);
      continue;
    }
    if (chosen === 'multi-space') {
      rows.push(line.trim().split(/\s{2,}/));
    } else {
      rows.push(splitCsvLine(line, chosen));
    }
  }

  const maxCols = Math.max(1, ...rows.map((r) => r.length));
  return rows.map((r) => {
    const padded = [...r];
    while (padded.length < maxCols) padded.push('');
    return padded;
  });
}

/**
 * Detect whether the first non-empty row looks like a header row.
 */
export function detectHeaderRow(rows) {
  if (!Array.isArray(rows) || rows.length < 2) return false;
  const first = rows[0] || [];
  const second = rows[1] || [];
  const firstTextCount = first.filter((c) => Number.isNaN(Number(String(c).replace(/,/g, ''))) && String(c).trim() !== '').length;
  const secondNumCount = second.filter((c) => !Number.isNaN(Number(String(c).replace(/,/g, ''))) && String(c).trim() !== '').length;
  return firstTextCount >= Math.ceil(first.length * 0.6) && (secondNumCount > 0 || first.every((c) => String(c).trim().length <= 40));
}

/**
 * Normalize Indian grouped numbers like "1,00,000", "2,50,000.50", "Rs. 1,20,000", "₹45,000".
 */
export function normalizeIndianNumber(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return null;
  const cleaned = raw.replace(/^(?:Rs\.?|INR|₹)\s*/i, '').trim();
  // Match standard or Indian comma grouping: e.g. 1,00,000.50 or 12,345.67
  if (!/^-?\d{1,3}(?:,\d{2,3})+(?:\.\d+)?$/.test(cleaned) && !/^-?\d+(?:\.\d+)?$/.test(cleaned)) {
    return null;
  }
  const plain = cleaned.replace(/,/g, '');
  const num = Number(plain);
  return Number.isFinite(num) ? plain : null;
}

/**
 * Normalize Indian dd/mm/yyyy or dd-mm-yyyy dates to YYYY-MM-DD (or DD/MM/YYYY).
 */
export function normalizeDateValue(value, outputFormat = 'iso') {
  const raw = String(value ?? '').trim();
  const match = raw.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{2,4})$/);
  if (!match) return null;
  const day = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  let year = Number.parseInt(match[3], 10);
  if (year < 100) year += year >= 50 ? 1900 : 2000;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');
  const yyyy = String(year);
  return outputFormat === 'dmy' ? `${dd}/${mm}/${yyyy}` : `${yyyy}-${mm}-${dd}`;
}

function toTitleCase(str) {
  return str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase());
}

/**
 * Detect column types ('number' | 'date' | 'text') skipping header row when hasHeader=true.
 */
export function detectColumnTypes(rows, hasHeader = true) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  const colCount = rows[0]?.length || 0;
  const startIdx = hasHeader && rows.length > 1 ? 1 : 0;
  const types = [];

  for (let c = 0; c < colCount; c += 1) {
    let nonEmpty = 0;
    let numHits = 0;
    let dateHits = 0;
    for (let r = startIdx; r < Math.min(rows.length, startIdx + 200); r += 1) {
      const val = String(rows[r]?.[c] ?? '').trim();
      if (!val) continue;
      nonEmpty += 1;
      if (normalizeIndianNumber(val) !== null) numHits += 1;
      else if (normalizeDateValue(val) !== null) dateHits += 1;
    }
    if (nonEmpty === 0) types.push('text');
    else if (numHits / nonEmpty >= 0.75) types.push('number');
    else if (dateHits / nonEmpty >= 0.75) types.push('date');
    else types.push('text');
  }
  return types;
}

/**
 * Clean 2D tabular data and return { rows, report }.
 */
export function cleanTabularData(inputRows, options = {}) {
  const {
    hasHeader = true,
    trimSpaces = true,
    removeBlankRows = true,
    fixNumbers = false,
    fixDates = false,
    dateOutputFormat = 'iso',
    caseMode = 'none', // 'none' | 'lower' | 'upper' | 'title'
    findText = '',
    replaceText = '',
    dedupeColumns = [], // array of column indices; empty = no dedupe
    dedupeIgnoreCase = true,
  } = options;

  const report = {
    originalRows: inputRows.length,
    blankRowsRemoved: 0,
    duplicatesRemoved: 0,
    cellsTrimmed: 0,
    numbersFixed: 0,
    datesFixed: 0,
    replacementsMade: 0,
    finalRows: 0,
  };

  let working = inputRows.map((row) => [...row]);

  // 1. Cell-level cleanups
  working = working.map((row, rIdx) => {
    const isHeaderRow = hasHeader && rIdx === 0;
    return row.map((cell) => {
      let val = String(cell ?? '');

      if (trimSpaces) {
        const trimmed = val.trim().replace(/\s{2,}/g, ' ');
        if (trimmed !== val) {
          report.cellsTrimmed += 1;
          val = trimmed;
        }
      }

      if (findText) {
        const updated = val.split(findText).join(replaceText);
        if (updated !== val) {
          report.replacementsMade += 1;
          val = updated;
        }
      }

      if (!isHeaderRow && fixNumbers) {
        const normNum = normalizeIndianNumber(val);
        if (normNum !== null && normNum !== val) {
          report.numbersFixed += 1;
          val = normNum;
        }
      }

      if (!isHeaderRow && fixDates) {
        const normDate = normalizeDateValue(val, dateOutputFormat);
        if (normDate !== null && normDate !== val) {
          report.datesFixed += 1;
          val = normDate;
        }
      }

      if (!isHeaderRow && caseMode !== 'none' && val) {
        if (caseMode === 'lower') val = val.toLowerCase();
        else if (caseMode === 'upper') val = val.toUpperCase();
        else if (caseMode === 'title') val = toTitleCase(val);
      }

      return val;
    });
  });

  // 2. Remove blank rows
  if (removeBlankRows) {
    const before = working.length;
    working = working.filter((row) => row.some((c) => String(c ?? '').trim() !== ''));
    report.blankRowsRemoved = before - working.length;
  }

  // 3. Deduplicate by selected columns
  if (Array.isArray(dedupeColumns) && dedupeColumns.length > 0 && working.length > 0) {
    const seen = new Set();
    const deduped = [];
    working.forEach((row, idx) => {
      if (hasHeader && idx === 0) {
        deduped.push(row);
        return;
      }
      const key = dedupeColumns
        .map((colIdx) => {
          const v = String(row[colIdx] ?? '').trim();
          return dedupeIgnoreCase ? v.toLowerCase() : v;
        })
        .join('\u0001');
      if (seen.has(key)) {
        report.duplicatesRemoved += 1;
      } else {
        seen.add(key);
        deduped.push(row);
      }
    });
    working = deduped;
  }

  report.finalRows = working.length;
  return { rows: working, report };
}

/**
 * Split a column at colIndex into two columns by separator.
 */
export function splitColumnBySeparator(rows, colIndex, separator = ' ', hasHeader = true) {
  return rows.map((row, rIdx) => {
    const val = String(row[colIndex] ?? '');
    if (hasHeader && rIdx === 0) {
      return [
        ...row.slice(0, colIndex),
        `${val || 'Col'} (1)`,
        `${val || 'Col'} (2)`,
        ...row.slice(colIndex + 1),
      ];
    }
    const idx = val.indexOf(separator);
    const part1 = idx === -1 ? val : val.slice(0, idx).trim();
    const part2 = idx === -1 ? '' : val.slice(idx + separator.length).trim();
    return [...row.slice(0, colIndex), part1, part2, ...row.slice(colIndex + 1)];
  });
}

/**
 * Merge two columns into one joined by separator.
 */
export function mergeTwoColumns(rows, colA, colB, separator = ' ') {
  const first = Math.min(colA, colB);
  const second = Math.max(colA, colB);
  return rows.map((row) => {
    const merged = [row[first], row[second]].filter((v) => String(v ?? '').trim() !== '').join(separator);
    return row
      .map((cell, idx) => (idx === first ? merged : cell))
      .filter((_, idx) => idx !== second);
  });
}

/**
 * Extract tabular rows from a text-based PDF using pdf.js coordinate clustering.
 * Supports custom column split X-positions so users can drag/adjust boundaries.
 */
export async function extractPdfTableRows(
  pdfBytes,
  { pageRange = '', customColumnXs = null, signal, onProgress } = {}
) {
  const pdfjs = await loadPdfJs();
  const loadingTask = pdfjs.getDocument({ data: pdfBytes.slice() });
  const allItems = [];
  let maxPageWidth = 595;
  let pdfDoc, total;
  try {
    pdfDoc = await loadingTask.promise;
    if (await pdfDoc.getPermissions()) throw new Error('Open a permitted copy with the current password first.');
    total = pdfDoc.numPages;
    const pages = parsePageRangeString(pageRange, total);

    for (let i = 0; i < pages.length; i += 1) {
      if (signal?.aborted) throw new DOMException('Cancelled', 'AbortError');
      const p = pages[i];
      const page = await pdfDoc.getPage(p);
      const vp = page.getViewport({ scale: 1 });
      maxPageWidth = Math.max(maxPageWidth, vp.width);
      const content = await page.getTextContent();

      for (const item of content.items) {
        const str = String(item.str || '').trim();
        if (!str) continue;
        const tx = item.transform || [1, 0, 0, 10, 0, 0];
        allItems.push({
          page: p,
          x: Number(tx[4]) || 0,
          y: Number(tx[5]) || 0,
          str,
        });
      }
      onProgress?.(Math.round(((i + 1) / pages.length) * 80), `Reading PDF page ${p}`);
    }
  } finally {
    await destroyPdfJsDocument(pdfDoc, loadingTask);
  }

  if (allItems.length === 0) {
    throw new Error(
      'No selectable text coordinates found in this PDF. Scanned image PDFs require OCR (use PDF to Word with OCR first).'
    );
  }

  // Group into rows by (page, y rounded to ~5pt)
  const sorted = [...allItems].sort((a, b) => a.page - b.page || b.y - a.y || a.x - b.x);
  const rowBuckets = [];
  for (const item of sorted) {
    const last = rowBuckets[rowBuckets.length - 1];
    if (last && last.page === item.page && Math.abs(last.y - item.y) <= 5) {
      last.items.push(item);
    } else {
      rowBuckets.push({ page: item.page, y: item.y, items: [item] });
    }
  }

  // Auto-detect column X split boundaries if not overridden
  let columnXs = Array.isArray(customColumnXs) && customColumnXs.length > 0 ? [...customColumnXs].sort((a, b) => a - b) : null;
  if (!columnXs) {
    const xs = allItems.map((i) => Math.round(i.x / 12) * 12).sort((a, b) => a - b);
    const clusters = [];
    for (const x of xs) {
      if (clusters.length === 0 || x - clusters[clusters.length - 1] > 28) {
        clusters.push(x);
      }
    }
    // Boundaries sit halfway between cluster starts (skip first cluster start)
    columnXs = clusters.slice(1).map((c, idx) => Math.round((clusters[idx] + c) / 2));
  }

  const colCount = columnXs.length + 1;
  const rows = rowBuckets.map((bucket) => {
    const cells = Array.from({ length: colCount }, () => '');
    bucket.items.sort((a, b) => a.x - b.x);
    for (const item of bucket.items) {
      let colIdx = columnXs.findIndex((boundary) => item.x < boundary);
      if (colIdx === -1) colIdx = colCount - 1;
      cells[colIdx] = cells[colIdx] ? `${cells[colIdx]} ${item.str}` : item.str;
    }
    return cells;
  });

  onProgress?.(100, 'Table extracted');
  return { rows, columnXs, pageWidth: maxPageWidth, pageCount: total };
}

/**
 * Parse a .xlsx or .csv/.txt File into { sheetNames, sheetsData: { name: rows[][] } }.
 */
export async function parseSpreadsheetFile(file) {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.csv') || lower.endsWith('.txt') || lower.endsWith('.tsv')) {
    const text = await file.text();
    return {
      sheetNames: ['Sheet1'],
      sheetsData: { Sheet1: parseDelimitedText(text, 'auto') },
    };
  }

  const XLSX = await loadXlsx();
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const sheetsData = {};
  for (const name of wb.SheetNames) {
    const ws = wb.Sheets[name];
    const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
    const maxCols = Math.max(1, ...aoa.map((r) => r.length));
    sheetsData[name] = aoa.map((r) => {
      const padded = r.map((c) => String(c ?? ''));
      while (padded.length < maxCols) padded.push('');
      return padded;
    });
  }
  return { sheetNames: wb.SheetNames, sheetsData };
}

/**
 * Export 2D rows to a styled .xlsx Uint8Array with auto column widths.
 */
export async function exportToXlsxBytes(rows, { sheetName = 'Formzilo_Data' } = {}) {
  const XLSX = await loadXlsx();
  const safeRows = rows.length > 0 ? rows : [['']];
  const ws = XLSX.utils.aoa_to_sheet(safeRows);

  const colCount = Math.max(1, ...safeRows.map((r) => r.length));
  const cols = [];
  for (let c = 0; c < colCount; c += 1) {
    let maxLen = 10;
    for (let r = 0; r < Math.min(safeRows.length, 500); r += 1) {
      const len = String(safeRows[r]?.[c] ?? '').length;
      if (len > maxLen) maxLen = len;
    }
    cols.push({ wch: Math.min(50, maxLen + 3) });
  }
  ws['!cols'] = cols;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, String(sheetName).slice(0, 31) || 'Sheet1');
  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new Uint8Array(out);
}

/**
 * Export 2D rows to RFC-4180 CSV string (with optional UTF-8 BOM and formula injection protection).
 */
export function exportToCsvString(rows, { includeBom = true, protectFormulas = true } = {}) {
  const neutralizeFormula = (str) => {
    if (!protectFormulas || !str) return str;
    // Leave ordinary signed numbers (e.g. -125.50, +91 9876543210) untouched
    if (/^[+-]\d[\d\s.,/-]*$/.test(str.trim())) return str;
    if (/^[=+\-@\t\r]/.test(str)) {
      return `'${str}`;
    }
    return str;
  };
  const escapeCell = (val) => {
    const str = neutralizeFormula(String(val ?? ''));
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const body = rows.map((row) => row.map(escapeCell).join(',')).join('\r\n');
  return includeBom ? `\uFEFF${body}` : body;
}

/**
 * Merge multiple parsed sheets by header name (or direct row append).
 */
export function mergeSheetTables(tables, { alignByHeader = true } = {}) {
  if (!Array.isArray(tables) || tables.length === 0) return [[]];
  if (!alignByHeader) {
    const maxCols = Math.max(1, ...tables.flat().map((r) => r.length));
    return tables.flat().map((r) => {
      const copy = [...r];
      while (copy.length < maxCols) copy.push('');
      return copy;
    });
  }

  const headers = [];
  const seenHeaders = new Set();
  for (const tbl of tables) {
    const firstRow = tbl[0] || [];
    for (const h of firstRow) {
      const clean = String(h || '').trim() || `Column_${headers.length + 1}`;
      if (!seenHeaders.has(clean)) {
        seenHeaders.add(clean);
        headers.push(clean);
      }
    }
  }

  const merged = [headers];
  for (const tbl of tables) {
    const tblHeaders = (tbl[0] || []).map((h, i) => String(h || '').trim() || `Column_${i + 1}`);
    let lastNonEmpty = tbl.length - 1;
    while (lastNonEmpty >= 1 && (tbl[lastNonEmpty] || []).every((c) => !String(c ?? '').trim())) {
      lastNonEmpty -= 1;
    }
    for (let r = 1; r <= lastNonEmpty; r += 1) {
      const row = tbl[r];
      const outRow = Array(headers.length).fill('');
      tblHeaders.forEach((h, cIdx) => {
        const targetIdx = headers.indexOf(h);
        if (targetIdx !== -1) outRow[targetIdx] = String(row[cIdx] ?? '');
      });
      merged.push(outRow);
    }
  }
  return merged;
}

/**
 * Group rows by a chosen column index for Split Sheet by Column Value.
 */
export function groupRowsByColumn(rows, colIndex, hasHeader = true) {
  const header = hasHeader && rows.length > 0 ? rows[0] : null;
  const start = hasHeader && rows.length > 0 ? 1 : 0;
  const groups = new Map();

  for (let r = start; r < rows.length; r += 1) {
    const keyRaw = String(rows[r]?.[colIndex] ?? '').trim();
    const key = keyRaw || 'Uncategorized';
    if (!groups.has(key)) {
      groups.set(key, header ? [header] : []);
    }
    groups.get(key).push(rows[r]);
  }
  return groups;
}
