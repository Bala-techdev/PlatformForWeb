/**
 * Formzilo DataLab RFC-4180 CSV/TSV Parser, Transformer & Exporter.
 * Handles quoted commas, escaped quotes (""), embedded newlines, and Unicode.
 */

export function detectCsvDelimiter(text) {
  const sample = String(text || '').slice(0, 8192);
  const lines = sample.split(/\r?\n/).filter((l) => l.trim()).slice(0, 15);
  if (lines.length === 0) return ',';
  const candidates = ['\t', ',', ';', '|'];
  let best = { delim: ',', score: -1 };
  for (const d of candidates) {
    let total = 0;
    const counts = [];
    for (const line of lines) {
      let inQuotes = false;
      let count = 1;
      for (let i = 0; i < line.length; i += 1) {
        if (line[i] === '"') inQuotes = !inQuotes;
        else if (line[i] === d && !inQuotes) count += 1;
      }
      counts.push(count);
      total += count;
    }
    const avg = total / lines.length;
    if (avg <= 1.1) continue;
    const consistent = counts.filter((c) => c === counts[0]).length / counts.length;
    const score = avg * (0.5 + consistent);
    if (score > best.score) best = { delim: d, score };
  }
  return best.delim;
}

export function parseCsvRfc4180(text, delimiter = 'auto') {
  const clean = String(text || '').replace(/^\uFEFF/, '');
  if (!clean.trim()) return { delimiter: ',', rows: [] };
  const delim = delimiter === 'auto' ? detectCsvDelimiter(clean) : delimiter;

  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      row.push(cell);
      cell = '';
    } else if (ch === '\r') {
      if (clean[i + 1] === '\n') i += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  const maxCols = rows.reduce((m, r) => Math.max(m, r.length), 0);
  const normalized = rows.map((r) =>
    r.length < maxCols ? [...r, ...Array(maxCols - r.length).fill('')] : r
  );

  return { delimiter: delim, rows: normalized };
}

export function serializeCsv(rows, delimiter = ',') {
  return (rows || [])
    .map((r) =>
      r
        .map((cell) => {
          const s = String(cell ?? '');
          if (s.includes('"') || s.includes(delimiter) || s.includes('\n') || s.includes('\r')) {
            return `"${s.replace(/"/g, '""')}"`;
          }
          return s;
        })
        .join(delimiter)
    )
    .join('\n');
}

export function removeEmptyRows(rows) {
  return (rows || []).filter((r) => r.some((c) => String(c ?? '').trim() !== ''));
}

export function removeDuplicateRows(rows, hasHeader = true) {
  if (!rows?.length) return [];
  const start = hasHeader ? 1 : 0;
  const out = hasHeader ? [rows[0]] : [];
  const seen = new Set();
  for (let i = start; i < rows.length; i += 1) {
    const key = JSON.stringify(rows[i]);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(rows[i]);
    }
  }
  return out;
}

export function removeEmptyColumns(rows) {
  if (!rows?.length) return [];
  const colCount = rows[0].length;
  const keep = [];
  for (let c = 0; c < colCount; c += 1) {
    const hasData = rows.slice(1).some((r) => String(r[c] ?? '').trim() !== '');
    if (hasData || (rows.length === 1 && String(rows[0][c] ?? '').trim() !== '')) {
      keep.push(c);
    }
  }
  if (keep.length === 0) return rows;
  return rows.map((r) => keep.map((c) => r[c] ?? ''));
}

export function findAndReplaceCells(rows, findText, replaceText, { caseSensitive = false } = {}) {
  if (!findText) return rows;
  const escaped = findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(escaped, caseSensitive ? 'g' : 'gi');
  return rows.map((r) => r.map((cell) => String(cell ?? '').replace(re, replaceText)));
}

export function sortRowsByColumn(rows, colIdx, { hasHeader = true, descending = false } = {}) {
  if (!rows?.length) return [];
  const header = hasHeader ? [rows[0]] : [];
  const body = [...(hasHeader ? rows.slice(1) : rows)];
  body.sort((a, b) => {
    const va = String(a[colIdx] ?? '').trim();
    const vb = String(b[colIdx] ?? '').trim();
    const na = Number(va.replace(/,/g, ''));
    const nb = Number(vb.replace(/,/g, ''));
    let cmp;
    if (va !== '' && vb !== '' && Number.isFinite(na) && Number.isFinite(nb)) {
      cmp = na - nb;
    } else {
      cmp = va.localeCompare(vb, undefined, { numeric: true, sensitivity: 'base' });
    }
    return descending ? -cmp : cmp;
  });
  return [...header, ...body];
}

export function filterCsvRows(rows, { colIdx = -1, query = '', hasHeader = true } = {}) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return rows;
  const header = hasHeader && rows.length ? [rows[0]] : [];
  const body = (hasHeader ? rows.slice(1) : rows).filter((r) => {
    if (colIdx >= 0) return String(r[colIdx] ?? '').toLowerCase().includes(q);
    return r.some((cell) => String(cell ?? '').toLowerCase().includes(q));
  });
  return [...header, ...body];
}

export function selectAndReorderColumns(rows, colIndices) {
  if (!rows?.length || !colIndices?.length) return rows;
  return rows.map((r) => colIndices.map((idx) => r[idx] ?? ''));
}

export function renameColumnHeader(rows, colIdx, newName) {
  if (!rows?.length) return rows;
  const next = rows.map((r) => [...r]);
  next[0][colIdx] = newName;
  return next;
}

export function mergeCsvDatasets(rowsA, rowsB, { hasHeaderB = true } = {}) {
  if (!rowsA?.length) return rowsB || [];
  if (!rowsB?.length) return rowsA;
  const bodyB = hasHeaderB ? rowsB.slice(1) : rowsB;
  const maxCols = Math.max(rowsA[0].length, rowsB[0].length);
  const pad = (r) => (r.length < maxCols ? [...r, ...Array(maxCols - r.length).fill('')] : r);
  return [...rowsA.map(pad), ...bodyB.map(pad)];
}

export function splitCsvByColumn(rows, colIdx, { hasHeader = true } = {}) {
  if (!rows?.length) return {};
  const header = hasHeader ? rows[0] : null;
  const body = hasHeader ? rows.slice(1) : rows;
  const groups = Object.create(null);
  for (const r of body) {
    const key = String(r[colIdx] ?? '').trim() || '(empty)';
    if (!groups[key]) groups[key] = header ? [header] : [];
    groups[key].push(r);
  }
  return groups;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmailColumn(rows, colIdx, { hasHeader = true } = {}) {
  const body = hasHeader ? rows.slice(1) : rows;
  let valid = 0;
  let invalid = 0;
  const invalidRows = [];
  body.forEach((r, idx) => {
    const val = String(r[colIdx] ?? '').trim();
    if (!val || !EMAIL_RE.test(val)) {
      invalid += 1;
      invalidRows.push({ rowNumber: idx + (hasHeader ? 2 : 1), value: val || '(empty)' });
    } else {
      valid += 1;
    }
  });
  return { total: body.length, valid, invalid, invalidRows: invalidRows.slice(0, 25) };
}

export function detectMissingValues(rows, { hasHeader = true } = {}) {
  if (!rows?.length) return { totalCells: 0, missingCount: 0, byColumn: [] };
  const headers = hasHeader ? rows[0] : rows[0].map((_, i) => `Column ${i + 1}`);
  const body = hasHeader ? rows.slice(1) : rows;
  const byColumn = headers.map((name, c) => {
    let missing = 0;
    for (const r of body) {
      if (String(r[c] ?? '').trim() === '') missing += 1;
    }
    return { column: name || `Column ${c + 1}`, missing };
  });
  const missingCount = byColumn.reduce((s, x) => s + x.missing, 0);
  return { totalCells: body.length * headers.length, missingCount, byColumn };
}

export function csvRowsToJsonObjects(rows, { hasHeader = true } = {}) {
  if (!rows?.length) return [];
  const headers = hasHeader
    ? rows[0].map((h, i) => String(h || '').trim() || `column_${i + 1}`)
    : rows[0].map((_, i) => `column_${i + 1}`);
  const body = hasHeader ? rows.slice(1) : rows;
  return body.map((r) => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = r[i] ?? '';
    });
    return obj;
  });
}
