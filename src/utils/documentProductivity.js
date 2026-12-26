import { customerStorage } from './customerSession.js';
/**
 * Formzilo V3 Level 14 — Document Productivity utilities.
 * Reuses dataCleaner.js and preserves original inputs, leading zeros,
 * ambiguous dates, and conflicting records without silent destructive edits.
 */
import {
  groupRowsByColumn,
  loadXlsx,
  normalizeIndianNumber,
  parseDelimitedText,
} from './dataCleaner.js';

export const CLEANING_RECIPES_KEY = 'formzilo.cleaningRecipes.v1';

export const DATA_CLEANING_RECIPES = [
  {
    id: 'student-roll-list',
    name: 'Student Roll List',
    description: 'Trim spaces, remove blank rows, preserve leading-zero IDs/phones, and warn on ambiguous dates.',
    options: { trimSpaces: true, removeBlankRows: true, fixNumbers: false, fixDates: false, preserveLeadingZeros: true },
  },
  {
    id: 'fee-ledger-in',
    name: 'Indian Fee / Amount Ledger',
    description: 'Normalize Indian comma-grouped amounts (₹1,25,000) while keeping dates for review.',
    options: { trimSpaces: true, removeBlankRows: true, fixNumbers: true, fixDates: false, preserveLeadingZeros: true },
  },
  {
    id: 'contact-directory',
    name: 'WhatsApp / Contact Directory',
    description: 'Clean copied contacts, preserve +91 phone strings, and flag duplicate phone/email entries.',
    options: { trimSpaces: true, removeBlankRows: true, fixNumbers: false, fixDates: false, preserveLeadingZeros: true },
  },
];

export const SHEET_SPLIT_TEMPLATES = [
  { id: 'department', label: 'Department-wise export', hint: 'Choose Department / Branch column.' },
  { id: 'section', label: 'Section / Batch split', hint: 'Choose Section, Batch, or Semester column.' },
  { id: 'status', label: 'Status-wise split', hint: 'Choose Paid / Pending / Verified column.' },
];

export const UNIVERSITY_FORMATTING_PRESETS = [
  {
    id: 'standard-assignment',
    name: 'Standard Academic Assignment (Editable)',
    fontFamily: 'Times New Roman',
    fontSizePt: 12,
    lineSpacing: 1.5,
    marginIn: 1,
    alignment: 'justify',
    pageNumbers: true,
    verified: false,
    note: 'Starting template only — confirm your department/university handbook before submission.',
  },
  {
    id: 'compact-lab-report',
    name: 'Compact Lab / Record Report (Editable)',
    fontFamily: 'Calibri',
    fontSizePt: 11,
    lineSpacing: 1.15,
    marginIn: 0.75,
    alignment: 'left',
    pageNumbers: true,
    verified: false,
    note: 'Starting template only — confirm your department/university handbook before submission.',
  },
  {
    id: 'thesis-draft',
    name: 'Project / Thesis Draft (Editable)',
    fontFamily: 'Times New Roman',
    fontSizePt: 12,
    lineSpacing: 2.0,
    marginIn: 1.25,
    alignment: 'justify',
    pageNumbers: true,
    verified: false,
    note: 'Starting template only — confirm your institution’s binding margin and citation rules.',
  },
];

/**
 * Recognizes WhatsApp copied lists (timestamps + sender, dash-separated rows)
 * and falls back cleanly to parseDelimitedText for CSV/TSV/pipe tables.
 */
export function parseWhatsappOrCopiedTable(rawText) {
  const raw = String(rawText || '').trim();
  if (!raw) return { rows: [[]], detectedFormat: 'empty' };

  const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  // Pattern 1: WhatsApp export "[12/05/26, 10:15 AM] Sender: Message" or "12/05/26, 10:15 - Sender: Message"
  const waRe = /^(?:\[)?(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s+([\d:]+(?:\s*[APMapm]{2})?)(?:\])?\s*(?:-\s*)?([^:]+):\s*(.*)$/;
  const waMatches = lines.filter((l) => waRe.test(l));
  if (waMatches.length >= 2) {
    const rows = [['Date', 'Time', 'Sender', 'Message']];
    for (const line of lines) {
      const m = line.match(waRe);
      if (m) rows.push([m[1], m[2], m[3].trim(), m[4].trim()]);
      else rows[rows.length - 1][3] += ` ${line}`;
    }
    return { rows, detectedFormat: 'whatsapp-chat' };
  }

  // Pattern 2: Dash-separated copied list ("Arun - 9876543210 - CSE")
  const dashCounts = lines.map((l) => l.split(/\s+-\s+/).length);
  if (dashCounts.length >= 2 && dashCounts.every((c) => c >= 2)) {
    const rows = lines.map((l) => l.split(/\s+-\s+/).map((cell) => cell.trim()));
    const maxCols = Math.max(...rows.map((r) => r.length));
    return {
      rows: rows.map((r) => [...r, ...Array(maxCols - r.length).fill('')]),
      detectedFormat: 'dash-list',
    };
  }

  return { rows: parseDelimitedText(raw, 'auto'), detectedFormat: 'delimited' };
}

/**
 * Finds exact and normalized possible duplicates plus conflicting field records
 * so tools never silently discard ambiguous rows.
 */
export function findPossibleDuplicatesAndConflicts(rows = [], keyColIndex = 0, hasHeader = true) {
  const start = hasHeader && rows.length > 1 ? 1 : 0;
  const seen = new Map();
  const exactDuplicates = [];
  const conflictingDuplicates = [];

  for (let r = start; r < rows.length; r += 1) {
    const row = rows[r] || [];
    const rawKey = String(row[keyColIndex] ?? '').trim();
    if (!rawKey) continue;
    const normKey = rawKey.toLowerCase().replace(/\s+/g, '');
    if (!seen.has(normKey)) {
      seen.set(normKey, { firstRowIndex: r, row });
    } else {
      const first = seen.get(normKey);
      const exactMatch =
        row.length === first.row.length &&
        row.every((cell, idx) => String(cell ?? '').trim() === String(first.row[idx] ?? '').trim());
      if (exactMatch) {
        exactDuplicates.push({ rowIndex: r, matchesRowIndex: first.firstRowIndex, key: rawKey });
      } else {
        conflictingDuplicates.push({
          rowIndex: r,
          matchesRowIndex: first.firstRowIndex,
          key: rawKey,
          originalRow: first.row,
          duplicateRow: row,
        });
      }
    }
  }

  return {
    exactDuplicates,
    conflictingDuplicates,
    totalFlagged: exactDuplicates.length + conflictingDuplicates.length,
  };
}

/**
 * Detects columns containing leading-zero IDs, student register numbers, PIN codes, or phone numbers
 * so exports preserve them as literal text rather than numeric values.
 */
export function inspectIdentifierAndFormatColumns(rows = [], hasHeader = true) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  const start = hasHeader && rows.length > 1 ? 1 : 0;
  const colCount = Math.max(...rows.map((r) => (r || []).length));
  const findings = [];

  for (let c = 0; c < colCount; c += 1) {
    let leadingZeroCount = 0;
    let phoneLikeCount = 0;
    for (let r = start; r < rows.length; r += 1) {
      const val = String(rows[r]?.[c] ?? '').trim();
      if (/^0\d+$/.test(val)) leadingZeroCount += 1;
      if (/^(?:\+91[\s-]?)?[6-9]\d{9}$/.test(val.replace(/[\s-]/g, ''))) phoneLikeCount += 1;
    }
    if (leadingZeroCount > 0 || phoneLikeCount > 0) {
      findings.push({
        colIndex: c,
        header: hasHeader ? String(rows[0]?.[c] || `Column ${c + 1}`) : `Column ${c + 1}`,
        leadingZeroCount,
        phoneLikeCount,
        preserveAsText: true,
      });
    }
  }
  return findings;
}

/**
 * Detects ambiguous dates like "05/06/2026" where both parts are <= 12.
 * Tools must warn instead of silently swapping DD/MM vs MM/DD.
 */
export function detectAmbiguousDates(rows = [], hasHeader = true) {
  const start = hasHeader && rows.length > 1 ? 1 : 0;
  const ambiguous = [];

  for (let r = start; r < rows.length; r += 1) {
    const row = rows[r] || [];
    for (let c = 0; c < row.length; c += 1) {
      const raw = String(row[c] ?? '').trim();
      const m = raw.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{2,4})$/);
      if (!m) continue;
      const p1 = Number(m[1]);
      const p2 = Number(m[2]);
      if (p1 >= 1 && p1 <= 12 && p2 >= 1 && p2 <= 12 && p1 !== p2) {
        ambiguous.push({
          rowIndex: r,
          colIndex: c,
          value: raw,
          reason: `Could be ${m[1]}/${m[2]} (DD/MM) or ${m[2]}/${m[1]} (MM/DD). Not modified automatically.`,
        });
      }
    }
  }
  return ambiguous;
}

/**
 * Formats a numeric cell using Indian digit grouping (e.g. 123456.5 -> "1,23,456.5").
 */
export function formatIndianNumberCell(value) {
  const normalized = normalizeIndianNumber(value);
  if (normalized === null) return String(value ?? '');
  const num = Number(normalized);
  if (!Number.isFinite(num)) return String(value ?? '');
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(num);
}

/**
 * Highlights PDF-extracted table rows with uncertain alignment (empty gaps or merged long cells).
 */
export function flagPdfTableUncertainty(rows = []) {
  const uncertainRows = [];
  if (!Array.isArray(rows) || rows.length === 0) return { uncertainRows, uncertainCount: 0 };
  const expectedCols = Math.max(...rows.map((r) => (r || []).length));

  rows.forEach((row, idx) => {
    const cells = row || [];
    const emptyCount = cells.filter((c) => !String(c ?? '').trim()).length;
    const veryLongCell = cells.some((c) => String(c ?? '').trim().length > 90);
    const reasons = [];
    if (expectedCols >= 3 && emptyCount >= Math.ceil(expectedCols / 2)) {
      reasons.push('Multiple empty cells — verify column alignment.');
    }
    if (veryLongCell) {
      reasons.push('Very long cell — two columns may have merged.');
    }
    if (reasons.length > 0) {
      uncertainRows.push({ rowIndex: idx, reasons });
    }
  });

  return { uncertainRows, uncertainCount: uncertainRows.length };
}

/**
 * Builds department/group export summary reusing dataCleaner.groupRowsByColumn.
 */
export function buildDepartmentSplitPlan(rows = [], colIndex = 0, hasHeader = true) {
  const groups = groupRowsByColumn(rows, colIndex, hasHeader);
  const summary = Array.from(groups.entries()).map(([label, groupRows]) => ({
    label,
    rowCount: hasHeader ? Math.max(0, groupRows.length - 1) : groupRows.length,
    rows: groupRows,
  }));
  return { groupCount: summary.length, groups, summary };
}

/**
 * Exports multiple named sheets to one .xlsx workbook while forcing identifier/leading-zero
 * values to stay literal string cells (t: 's').
 */
export async function exportWorkbookMultiSheetXlsx(sheetsMap = {}) {
  const XLSX = await loadXlsx();
  const wb = XLSX.utils.book_new();
  const names = Object.keys(sheetsMap);
  const safeNames = names.length > 0 ? names : ['Sheet1'];

  for (const rawName of safeNames) {
    const rows = Array.isArray(sheetsMap[rawName]) && sheetsMap[rawName].length > 0 ? sheetsMap[rawName] : [['']];
    const ws = XLSX.utils.aoa_to_sheet(rows);

    // Explicitly preserve leading-zero strings & phone numbers as text cells
    for (let r = 0; r < rows.length; r += 1) {
      for (let c = 0; c < (rows[r] || []).length; c += 1) {
        const val = String(rows[r][c] ?? '');
        if (/^0\d+$/.test(val.trim()) || /^\+\d/.test(val.trim())) {
          const ref = XLSX.utils.encode_cell({ r, c });
          ws[ref] = { t: 's', v: val };
        }
      }
    }

    const sheetName = String(rawName).replace(/[\\/?*[\]:]/g, ' ').trim().slice(0, 31) || 'Sheet';
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  }

  return new Uint8Array(XLSX.write(wb, { bookType: 'xlsx', type: 'array' }));
}

// Local cleaning recipes storage
export function loadCleaningRecipes() {
  if (typeof window === 'undefined') return [...DATA_CLEANING_RECIPES];
  try {
    const raw = customerStorage().getItem(CLEANING_RECIPES_KEY);
    const custom = raw ? JSON.parse(raw) : [];
    return Array.isArray(custom) ? [...DATA_CLEANING_RECIPES, ...custom] : [...DATA_CLEANING_RECIPES];
  } catch {
    return [...DATA_CLEANING_RECIPES];
  }
}

export function saveCleaningRecipe(recipe) {
  if (typeof window === 'undefined') return { ok: false, error: 'Storage unavailable outside browser.' };
  try {
    const raw = customerStorage().getItem(CLEANING_RECIPES_KEY);
    const custom = raw ? JSON.parse(raw) : [];
    const entry = {
      id: `recipe-${Date.now()}`,
      name: String(recipe?.name || 'Custom Recipe').trim().slice(0, 60),
      description: String(recipe?.description || 'Saved cleaning recipe').slice(0, 140),
      options: recipe?.options || {},
    };
    const next = [...(Array.isArray(custom) ? custom : []), entry].slice(-12);
    customerStorage().setItem(CLEANING_RECIPES_KEY, JSON.stringify(next));
    return { ok: true, recipes: [...DATA_CLEANING_RECIPES, ...next], entry };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to save recipe.' };
  }
}

/**
 * Detects likely section headings and body paragraphs in plain document text.
 */
export function detectParagraphsAndHeadings(text = '') {
  const blocks = String(text || '')
    .split(/\r?\n{2,}|\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const headings = [];
  const paragraphs = [];

  blocks.forEach((line, idx) => {
    const isNumberedHeading = /^(?:\d+\.\d+(?:\.\d+)*[.)]?\s+|\d+[.)]\s+|chapter\s+\d+|section\s+\d+)/i.test(line) && line.length <= 90;
    const isAllCapsHeading = line.length >= 4 && line.length <= 60 && line === line.toUpperCase() && /[A-Z]/.test(line);
    if (isNumberedHeading || isAllCapsHeading) {
      headings.push({ index: idx, title: line, level: /^\d+\.\d+/.test(line) ? 2 : 1 });
    } else {
      paragraphs.push({ index: idx, text: line });
    }
  });

  return { headings, paragraphs };
}

export function buildTableOfContents(headings = []) {
  return headings.map((h, i) => ({
    order: i + 1,
    level: h.level || 1,
    title: h.title,
  }));
}

/**
 * Warns about potential Word formatting trade-offs before export.
 */
export function analyzeWordFormattingLossWarnings({ fromPlainText = false, fontFamily = '', hasComplexTables = false } = {}) {
  const warnings = [];
  if (fromPlainText) {
    warnings.push('Generating DOCX from plain text cannot retain original embedded images, tracked changes, or comments.');
  }
  if (fontFamily && !['Times New Roman', 'Calibri', 'Arial', 'Nirmala UI'].includes(fontFamily)) {
    warnings.push(`Font "${fontFamily}" may substitute on computers where it is not installed.`);
  }
  if (hasComplexTables) {
    warnings.push('Complex merged cells or nested tables should be visually checked in Word or LibreOffice.');
  }
  return warnings;
}

/**
 * Computes concise before/after summary metrics for document preview.
 */
export function buildDocumentBeforeAfterPreview(beforeText = '', afterText = '') {
  const countWords = (s) => (String(s || '').trim() ? String(s).trim().split(/\s+/).length : 0);
  const countParas = (s) =>
    String(s || '').trim()
      ? String(s).trim().split(/\n{2,}/).filter((p) => p.trim()).length
      : 0;
  return {
    wordsBefore: countWords(beforeText),
    wordsAfter: countWords(afterText),
    paragraphsBefore: countParas(beforeText),
    paragraphsAfter: countParas(afterText),
    charsDelta: String(afterText || '').length - String(beforeText || '').length,
  };
}
