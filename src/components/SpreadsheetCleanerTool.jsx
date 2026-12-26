import { useActiveWork } from '../hooks/useActiveWork.js';
import { createOutputZip } from '../utils/batchExport.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../hooks/useLanguage.js';
import { getLocaleMessages } from '../utils/i18nHelpers.js';
import {
  Archive,
  CheckCircle2,
  Download,
  Redo2,
  Sparkles,
  Split,
  Table2,
  Trash2,
  Undo2,
} from 'lucide-react';
import { FileDropZone } from './FileDropZone.jsx';
import {
  DocumentPrivacyBanner,
  DocumentToolErrorBoundary,
  LargeFileWarning,
  ProcessingProgressBar,
  ToolErrorAlert,
} from './DocumentToolShell.jsx';
import {
  cleanTabularData,
  detectColumnTypes,
  detectDelimiter,
  detectHeaderRow,
  exportToCsvString,
  exportToXlsxBytes,
  extractPdfTableRows,
  groupRowsByColumn,
  mergeSheetTables,
  mergeTwoColumns,
  parseDelimitedText,
  parseSpreadsheetFile,
  splitColumnBySeparator,
} from '../utils/dataCleaner.js';
import { triggerBlobDownload } from '../utils/download.js';
import {
  DATA_CLEANING_RECIPES,
  loadCleaningRecipes,
  saveCleaningRecipe,
  detectAmbiguousDates,
  findPossibleDuplicatesAndConflicts,
  flagPdfTableUncertainty,
  inspectIdentifierAndFormatColumns,
  parseWhatsappOrCopiedTable,
} from '../utils/documentProductivity.js';

const ROW_HEIGHT_PX = 36;
const VISIBLE_WINDOW = 18;

const SPREADSHEET_MODE_META = {
  paste: {
    inputMode: 'text-file',
    label: 'Text / Delimited to Excel',
    guidance: 'Paste WhatsApp, tab, pipe, or comma-separated text and click Parse into Grid.',
  },
  pdf: {
    inputMode: 'pdf',
    label: 'PDF Table to Excel',
    guidance: 'Drop a text-based PDF to extract tabular rows and adjust column split boundaries.',
  },
  clean: {
    inputMode: 'text-file',
    label: 'CSV & Spreadsheet Cleaner',
    guidance: 'Upload or paste CSV/XLSX data, pick a cleaning recipe, and export a clean file.',
  },
  dedupe: {
    inputMode: 'text-file',
    label: 'Duplicate Row Remover',
    guidance: 'Load your CSV/XLSX file, select the key columns to deduplicate, and run Apply Cleanup & Deduplicate.',
  },
  merge: {
    inputMode: 'merge',
    label: 'Merge Multiple Spreadsheets',
    guidance: 'Drop two or more CSV/XLSX files together to combine them into a single table.',
  },
  'convert-xlsx': {
    inputMode: 'text-file',
    label: 'CSV to Excel (.xlsx) Converter',
    guidance: 'Upload a CSV or paste delimited text, verify leading zeros and UTF-8 text, then export as .xlsx.',
  },
  'convert-csv': {
    inputMode: 'text-file',
    label: 'Excel (.xlsx) to CSV Converter',
    guidance: 'Upload an Excel workbook, select the sheet you want, then export as UTF-8 .csv.',
  },
  split: {
    inputMode: 'text-file',
    label: 'Split Sheet by Column',
    guidance: 'Upload a CSV/XLSX file, pick the grouping column, and download one file per group in a ZIP archive.',
  },
};

export function SpreadsheetCleanerTool({ defaultTab = 'paste' }) {
  const { language } = useLanguage();
  const localeMsg = getLocaleMessages(language);
  const modeMeta = SPREADSHEET_MODE_META[defaultTab] || SPREADSHEET_MODE_META.paste;
  const [inputMode, setInputMode] = useState(modeMeta.inputMode);

  useEffect(() => {
    const nextMeta = SPREADSHEET_MODE_META[defaultTab] || SPREADSHEET_MODE_META.paste;
    setInputMode(nextMeta.inputMode);
  }, [defaultTab]);
  const [rawText, setRawText] = useState('');
  const [delimiter, setDelimiter] = useState('auto');
  const [hasHeader, setHasHeader] = useState(true);

  const [rows, setRows] = useState([]);
  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);
  const [cleanReport, setCleanReport] = useState(null);

  // Sheet workbook tabs (for multi-sheet xlsx)
  const [sheetsMap, setSheetsMap] = useState({});
  const [activeSheet, setActiveSheet] = useState('');
  const [maxFileBytes, setMaxFileBytes] = useState(0);

  // PDF table extraction state
  const [pdfBytes, setPdfBytes] = useState(null);
  const [pdfPageRange, setPdfPageRange] = useState('');
  const [pdfColumnXsInput, setPdfColumnXsInput] = useState('');

  // Cleanup options
  const [trimSpaces, setTrimSpaces] = useState(true);
  const [removeBlankRows, setRemoveBlankRows] = useState(true);
  const [fixNumbers, setFixNumbers] = useState(false);
  const [fixDates, setFixDates] = useState(false);
  const [caseMode, setCaseMode] = useState('none');
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [recipes, setRecipes] = useState(DATA_CLEANING_RECIPES);
  const [recipeName, setRecipeName] = useState('');
  const [recipeStatus, setRecipeStatus] = useState('');
  useEffect(() => {
    setRecipes(loadCleaningRecipes().filter(recipe => recipe?.options && typeof recipe.name === 'string'));
  }, []);

  function saveOptions() {
    const saved = saveCleaningRecipe({
      name: recipeName.trim(),
      options: { trimSpaces, removeBlankRows, fixNumbers, fixDates },
    });
    if (!saved.ok) return setRecipeStatus('Could not save settings. Check browser storage.');
    setRecipes(previous => [...previous.slice(0, DATA_CLEANING_RECIPES.length),
      ...previous.slice(DATA_CLEANING_RECIPES.length).slice(-11), saved.entry]);
    setRecipeName('');
    setRecipeStatus('Cleaning settings saved.');
  }

  const [dedupeCols, setDedupeCols] = useState([]);

  // Split/Merge columns & Split sheet by column
  const [splitColIdx, setSplitColIdx] = useState(0);
  const [splitSep, setSplitSep] = useState(' ');
  const [mergeColA, setMergeColA] = useState(0);
  const [mergeColB, setMergeColB] = useState(1);
  const [groupSplitColIdx, setGroupSplitColIdx] = useState(0);
  const [groupSplitFormat, setGroupSplitFormat] = useState('xlsx');

  // Virtual grid scroll
  const [scrollTop, setScrollTop] = useState(0);

  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [error, setError] = useState('');
  const abortRef = useRef(null);
  useActiveWork(
    'spreadsheet-cleaner',
    Boolean(processing || rows.length > 0 || pdfBytes || findText.trim() || replaceText.trim()),
    processing ? 'processing' : 'spreadsheet-edit'
  );

  const pushRows = (nextRows, report = null) => {
    setHistory((prev) => [...prev.slice(-15), rows]);
    setFuture([]);
    setRows(nextRows);
    if (report) setCleanReport(report);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setFuture((f) => [rows, ...f]);
    setHistory((h) => h.slice(0, -1));
    setRows(prev);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setHistory((h) => [...h, rows]);
    setFuture((f) => f.slice(1));
    setRows(next);
  };

  const handleParseText = (textOverride) => {
    setError('');
    const source = typeof textOverride === 'string' ? textOverride : rawText;
    if (!source.trim()) {
      setError('Paste some messy text or upload a file first.');
      return;
    }
    const parsed =
      delimiter === 'auto'
        ? parseWhatsappOrCopiedTable(source).rows
        : parseDelimitedText(source, delimiter);
    setHasHeader(detectHeaderRow(parsed));
    setCleanReport(null);
    pushRows(parsed);
  };

  const handleFilesSelected = async (incoming) => {
    setError('');
    setCleanReport(null);
    if (!incoming || incoming.length === 0) return;
    setMaxFileBytes(incoming.reduce((m, f) => Math.max(m, f.size), 0));

    try {
      if (inputMode === 'pdf' || incoming[0].name.toLowerCase().endsWith('.pdf')) {
        const pdfFile = incoming[0];
        const buf = await pdfFile.arrayBuffer();
        const bytes = new Uint8Array(buf);
        setPdfBytes(bytes);
        setInputMode('pdf');
        await runPdfExtraction(bytes, pdfPageRange, null);
        return;
      }

      if (inputMode === 'merge' || incoming.length > 1) {
        const tables = [];
        for (const f of incoming) {
          const parsed = await parseSpreadsheetFile(f);
          const firstSheet = parsed.sheetNames[0];
          if (firstSheet) tables.push(parsed.sheetsData[firstSheet]);
        }
        const merged = mergeSheetTables(tables, { alignByHeader: true });
        pushRows(merged);
        return;
      }

      const parsed = await parseSpreadsheetFile(incoming[0]);
      setSheetsMap(parsed.sheetsData);
      const first = parsed.sheetNames[0] || 'Sheet1';
      setActiveSheet(first);
      pushRows(parsed.sheetsData[first] || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read uploaded file.');
    }
  };

  const runPdfExtraction = async (bytesOverride, rangeStr, customXs) => {
    const targetBytes = bytesOverride || pdfBytes;
    if (!targetBytes) return;
    setError('');
    setProcessing(true);
    setProgress(15);
    setStatusText('Clustering PDF text coordinates...');
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const parsedXs =
        typeof customXs === 'string' && customXs.trim()
          ? customXs
              .split(',')
              .map((n) => Number.parseFloat(n.trim()))
              .filter((n) => Number.isFinite(n) && n > 0)
          : null;

      const out = await extractPdfTableRows(targetBytes, {
        pageRange: rangeStr,
        customColumnXs: parsedXs,
        signal: controller.signal,
        onProgress: (p, txt) => {
          setProgress(p);
          if (txt) setStatusText(txt);
        },
      });
      setPdfColumnXsInput(out.columnXs.join(', '));
      pushRows(out.rows);
    } catch (err) {
      if (err?.name === 'AbortError') setError('PDF table extraction cancelled.');
      else setError(err instanceof Error ? err.message : 'Failed to extract table from PDF.');
    } finally {
      setProcessing(false);
      abortRef.current = null;
    }
  };

  const handleApplyClean = () => {
    if (rows.length === 0) return;
    const { rows: cleaned, report } = cleanTabularData(rows, {
      hasHeader,
      trimSpaces,
      removeBlankRows,
      fixNumbers,
      fixDates,
      caseMode,
      findText,
      replaceText,
      dedupeColumns: dedupeCols,
    });
    pushRows(cleaned, report);
  };

  const handleCellEdit = (rIdx, cIdx, value) => {
    const next = rows.map((row, i) =>
      i === rIdx ? row.map((cell, j) => (j === cIdx ? value : cell)) : row
    );
    setRows(next);
  };

  const handleExportXlsx = async () => {
    if (rows.length === 0) return;
    const bytes = await exportToXlsxBytes(rows);
    triggerBlobDownload(
      new Blob([bytes], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }),
      'formzilo-cleaned-data.xlsx'
    );
  };

  const handleExportCsv = () => {
    if (rows.length === 0) return;
    const csv = exportToCsvString(rows, { includeBom: true });
    triggerBlobDownload(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'formzilo-cleaned-data.csv');
  };

  const handleSplitAndDownloadZip = async () => {
    if (rows.length === 0) return;
    setError('');
    try {
      const groups = groupRowsByColumn(rows, groupSplitColIdx, hasHeader);
      if (!groups.size) throw new Error('There are no data rows to split.');
      const zip = await createOutputZip();
      for (const [key, groupRows] of groups) {
        const stem = key.replace(/[^a-z0-9_-]+/gi, '_').slice(0, 40) || 'group';
        if (groupSplitFormat === 'csv') {
          zip.add(`${stem}.csv`, exportToCsvString(groupRows));
        } else {
          const bytes = await exportToXlsxBytes(groupRows, { sheetName: stem });
          zip.add(`${stem}.xlsx`, bytes);
        }
      }
      triggerBlobDownload(await zip.finish(), 'formzilo-split-sheets.zip');
    } catch (err) {
      setError(err.message || 'Unable to export split sheets.');
    }
  };

  const colTypes = useMemo(() => detectColumnTypes(rows, hasHeader), [rows, hasHeader]);
  const colHeaders = useMemo(() => {
    const count = rows[0]?.length || 0;
    return Array.from({ length: count }, (_, idx) =>
      hasHeader && rows[0]?.[idx] ? String(rows[0][idx]) : `Column ${idx + 1}`
    );
  }, [rows, hasHeader]);

  // Virtualised rows slice
  const startRow = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT_PX) - 2);
  const endRow = Math.min(rows.length, startRow + VISIBLE_WINDOW + 4);
  const visibleRows = rows.slice(startRow, endRow);

  const resetAll = () => {
    setRawText('');
    setRows([]);
    setHistory([]);
    setFuture([]);
    setCleanReport(null);
    setPdfBytes(null);
    setSheetsMap({});
    setError('');
  };

  return (
    <DocumentToolErrorBoundary>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <DocumentPrivacyBanner />
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5 text-xs text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200"
        >
          <span>
            <strong>Active mode: {modeMeta.label}</strong> — {modeMeta.guidance}
          </span>
          <span className="text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
            {localeMsg.selectFileLabel}
          </span>
        </div>
        {inputMode==='pdf' && rows.length>0 && <p role="status" className="text-sm">
          Review {rows.length} extracted rows before exporting. {rows.filter(row=>row.length!==rows[0].length || row.some(cell=>!String(cell??'').trim())).length} rows have empty cells or inconsistent column counts. Compare totals, decimal points and wrapped labels with the PDF. Adjust column splits or edit cells below.
        </p>}

        {/* Input Mode Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'text-file', label: 'Paste Text / Upload CSV or XLSX' },
            { id: 'pdf', label: 'Extract Table from PDF' },
            { id: 'merge', label: 'Merge Multiple Sheets' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setInputMode(tab.id)}
              className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                inputMode === tab.id
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Upload DropZone */}
        <FileDropZone
          accept={
            inputMode === 'pdf'
              ? '.pdf,application/pdf'
              : '.csv,.txt,.tsv,.xlsx,.xls,.pdf'
          }
          multiple={inputMode === 'merge'}
          enablePaste={false}
          onFiles={handleFilesSelected}
          label={
            inputMode === 'pdf'
              ? 'Drop a text-based PDF here to extract tables'
              : inputMode === 'merge'
                ? 'Drop 2 or more CSV / XLSX files to merge'
                : 'Drop .csv, .txt, .xlsx, or .pdf file here'
          }
          hint="100% client-side parsing via SheetJS & pdf.js"
        />

        <LargeFileWarning fileSizeBytes={maxFileBytes} />

        {/* Paste Messy Text Box */}
        {inputMode === 'text-file' ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="messy-paste-input" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Or paste messy text (WhatsApp, web table, CSV, tab/pipe-separated)
              </label>
              <div className="flex items-center gap-2">
                <label htmlFor="delim-select" className="text-xs text-slate-500">
                  Delimiter:
                </label>
                <select
                  id="delim-select"
                  value={delimiter}
                  onChange={(e) => setDelimiter(e.target.value)}
                  className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="auto">Auto-Detect</option>
                  <option value=",">Comma (,)</option>
                  <option value={'\t'}>Tab</option>
                  <option value="|">Pipe (|)</option>
                  <option value=";">Semicolon (;)</option>
                  <option value="multi-space">Multiple Spaces</option>
                </select>
              </div>
            </div>
            <textarea
              id="messy-paste-input"
              rows={5}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={'Name | Amount | Date\nArun Kumar | 1,25,000 | 05/03/2026\nPriya S | 45,500 | 12/04/2026'}
              className="w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            />
            <button
              type="button"
              onClick={() => handleParseText()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Table2 className="h-4 w-4" aria-hidden="true" />
              Parse into Grid
            </button>
          </div>
        ) : null}

        {/* PDF Column Boundary Tuning */}
        {inputMode === 'pdf' && pdfBytes ? (
          <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-800/40">
            <div>
              <label htmlFor="pdf-tbl-pages" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Page Range (optional)
              </label>
              <input
                id="pdf-tbl-pages"
                type="text"
                value={pdfPageRange}
                onChange={(e) => setPdfPageRange(e.target.value)}
                placeholder="e.g. 1-3, 5 (blank = all)"
                className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="pdf-tbl-cols" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Column Split X-Positions (pt)
              </label>
              <input
                id="pdf-tbl-cols"
                type="text"
                value={pdfColumnXsInput}
                onChange={(e) => setPdfColumnXsInput(e.target.value)}
                placeholder="e.g. 140, 290, 420"
                className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={() => runPdfExtraction(pdfBytes, pdfPageRange, pdfColumnXsInput)}
                className="min-h-[42px] w-full rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Re-extract with Boundaries
              </button>
            </div>
          </div>
        ) : null}

        {processing ? (
          <ProcessingProgressBar
            progress={progress}
            statusText={statusText}
            onCancel={() => abortRef.current?.abort()}
          />
        ) : null}

        <ToolErrorAlert error={error} />

        {/* Multi-sheet selector */}
        {Object.keys(sheetsMap).length > 1 ? (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Workbook Sheet:</span>
            {Object.keys(sheetsMap).map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => {
                  setActiveSheet(name);
                  pushRows(sheetsMap[name]);
                }}
                className={`min-h-[38px] rounded-lg border px-3 py-1 font-medium ${
                  activeSheet === name
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        ) : null}

        {rows.length > 0 ? (
          <div className="space-y-4">
            {/* Cleaning Toolbox */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                  Cleanup &amp; Formatting Pipeline
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={history.length === 0}
                    onClick={handleUndo}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Undo2 className="h-3.5 w-3.5" aria-hidden="true" /> Undo
                  </button>
                  <button
                    type="button"
                    disabled={future.length === 0}
                    onClick={handleRedo}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Redo2 className="h-3.5 w-3.5" aria-hidden="true" /> Redo
                  </button>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-slate-900 dark:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Process another file
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 text-xs">
                <label className="inline-flex min-h-[36px] items-center gap-1.5">
                  <input type="checkbox" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} />
                  <span>First row is header</span>
                </label>
                <label className="inline-flex min-h-[36px] items-center gap-1.5">
                  <input type="checkbox" checked={trimSpaces} onChange={(e) => setTrimSpaces(e.target.checked)} />
                  <span>Trim extra spaces</span>
                </label>
                <label className="inline-flex min-h-[36px] items-center gap-1.5">
                  <input type="checkbox" checked={removeBlankRows} onChange={(e) => setRemoveBlankRows(e.target.checked)} />
                  <span>Remove blank rows</span>
                </label>
                <label className="inline-flex min-h-[36px] items-center gap-1.5">
                  <input type="checkbox" checked={fixNumbers} onChange={(e) => setFixNumbers(e.target.checked)} />
                  <span>Fix Indian numbers (1,00,000)</span>
                </label>
                <label className="inline-flex min-h-[36px] items-center gap-1.5">
                  <input type="checkbox" checked={fixDates} onChange={(e) => setFixDates(e.target.checked)} />
                  <span>Standardize dd/mm/yyyy dates</span>
                </label>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-3">
                <select
                  aria-label="Standardize text case"
                  value={caseMode}
                  onChange={(e) => setCaseMode(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="none">Case: Keep original</option>
                  <option value="title">Case: Title Case</option>
                  <option value="upper">Case: UPPERCASE</option>
                  <option value="lower">Case: lowercase</option>
                </select>
                <input
                  type="text"
                  value={findText}
                  onChange={(e) => setFindText(e.target.value)}
                  placeholder="Find text..."
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={replaceText}
                  onChange={(e) => setReplaceText(e.target.value)}
                  placeholder="Replace with..."
                  className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              {/* Deduplicate by column */}
              <div
                className={`space-y-1.5 rounded-xl p-2 ${
                  defaultTab === 'dedupe'
                    ? 'border border-indigo-300 bg-indigo-50/60 dark:border-indigo-700 dark:bg-indigo-950/30'
                    : ''
                }`}
              >
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Remove Duplicates by Column(s):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {colHeaders.map((h, idx) => {
                    const active = dedupeCols.includes(idx);
                    return (
                      <button
                        key={`${h}-${idx}`}
                        type="button"
                        onClick={() =>
                          setDedupeCols((prev) =>
                            prev.includes(idx) ? prev.filter((c) => c !== idx) : [...prev, idx]
                          )
                        }
                        className={`min-h-[34px] rounded-lg border px-2.5 text-xs font-medium ${
                          active
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                        }`}
                      >
                        {h}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleApplyClean}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Apply Cleanup &amp; Deduplicate
                </button>
                <label>Recipe name
                  <input className="block min-h-11 rounded border dark:bg-slate-900" maxLength={60} value={recipeName} onChange={event => setRecipeName(event.target.value)} />
                </label>
                <button type="button" disabled={!recipeName.trim()} className="min-h-11 underline" onClick={saveOptions}>Save cleaning settings</button>
                <p className="w-full text-xs">Saves the name and trim, blank-row, number and date options locally. Leave personal data out of the name. The latest 12 recipes are retained in personal mode.</p>
                <p role="status">{recipeStatus}</p>
                {recipes.map((recipe) => (
                  <button
                    key={recipe.id}
                    type="button"
                    onClick={() => {
                      setRecipeStatus('Loaded ' + recipe.name + '. Review settings before applying.');
                      setTrimSpaces(Boolean(recipe.options.trimSpaces));
                      setRemoveBlankRows(Boolean(recipe.options.removeBlankRows));
                      setFixNumbers(Boolean(recipe.options.fixNumbers));
                      setFixDates(Boolean(recipe.options.fixDates));
                    }}
                    title={recipe.description}
                    className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-3 text-[11px] font-semibold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {recipe.name}
                  </button>
                ))}
              </div>

              {rows.length > 0 ? (() => {
                const ambiguousDates = detectAmbiguousDates(rows, hasHeader);
                const idCols = inspectIdentifierAndFormatColumns(rows, hasHeader);
                const dupReview = findPossibleDuplicatesAndConflicts(rows, 0, hasHeader);
                const pdfFlags = inputMode === 'pdf' ? flagPdfTableUncertainty(rows) : { uncertainCount: 0 };
                return (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[11px] text-amber-900 space-y-1 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                    <p><strong>Safety Review:</strong> CSV exports protect against formula injection (<code>=</code>, <code>+</code>, <code>-</code>, <code>@</code>). Ambiguous dates and leading-zero IDs are never modified silently.</p>
                    {ambiguousDates.length > 0 ? (
                      <p>Ambiguous dates found: <strong>{ambiguousDates.length}</strong> (e.g. {ambiguousDates[0].value} — confirm DD/MM vs MM/DD).</p>
                    ) : null}
                    {idCols.length > 0 ? (
                      <p>Leading-zero / phone columns detected: <strong>{idCols.map((c) => c.header).join(', ')}</strong> (preserve as text).</p>
                    ) : null}
                    {dupReview.totalFlagged > 0 ? (
                      <p>Possible duplicates flagged (Col 1): <strong>{dupReview.exactDuplicates.length}</strong> exact, <strong>{dupReview.conflictingDuplicates.length}</strong> conflicting.</p>
                    ) : null}
                    {pdfFlags.uncertainCount > 0 ? (
                      <p>PDF table alignment warnings: <strong>{pdfFlags.uncertainCount}</strong> row(s) may need column split tuning.</p>
                    ) : null}
                  </div>
                );
              })() : null}

              {/* Column Split / Merge */}
              {colHeaders.length >= 1 ? (
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3 text-xs dark:border-slate-700">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Split Col:</span>
                  <select
                    aria-label="Column to split"
                    value={splitColIdx}
                    onChange={(e) => setSplitColIdx(Number(e.target.value))}
                    className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-2 dark:border-slate-700 dark:bg-slate-900"
                  >
                    {colHeaders.map((h, i) => (
                      <option key={i} value={i}>{h}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    aria-label="Split separator"
                    value={splitSep}
                    onChange={(e) => setSplitSep(e.target.value)}
                    className="min-h-[36px] w-14 rounded-lg border border-slate-300 bg-white px-2 text-center dark:border-slate-700 dark:bg-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => pushRows(splitColumnBySeparator(rows, splitColIdx, splitSep || ' ', hasHeader))}
                    className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-2.5 font-semibold hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900"
                  >
                    Split
                  </button>

                  {colHeaders.length >= 2 ? (
                    <>
                      <span className="ml-2 font-semibold text-slate-700 dark:text-slate-300">Merge:</span>
                      <select
                        aria-label="First column to merge"
                        value={mergeColA}
                        onChange={(e) => setMergeColA(Number(e.target.value))}
                        className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-2 dark:border-slate-700 dark:bg-slate-900"
                      >
                        {colHeaders.map((h, i) => (
                          <option key={i} value={i}>{h}</option>
                        ))}
                      </select>
                      <select
                        aria-label="Second column to merge"
                        value={mergeColB}
                        onChange={(e) => setMergeColB(Number(e.target.value))}
                        className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-2 dark:border-slate-700 dark:bg-slate-900"
                      >
                        {colHeaders.map((h, i) => (
                          <option key={i} value={i}>{h}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          if (mergeColA !== mergeColB) pushRows(mergeTwoColumns(rows, mergeColA, mergeColB, ' '));
                        }}
                        className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-2.5 font-semibold hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900"
                      >
                        Merge
                      </button>
                    </>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/* Clean Report */}
            {cleanReport ? (
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>
                  <strong>Clean Report:</strong> {cleanReport.originalRows} &rarr; {cleanReport.finalRows} rows • Blank rows removed: <strong>{cleanReport.blankRowsRemoved}</strong> • Duplicates removed: <strong>{cleanReport.duplicatesRemoved}</strong> • Spaces trimmed: <strong>{cleanReport.cellsTrimmed}</strong> • Numbers fixed: <strong>{cleanReport.numbersFixed}</strong> • Dates fixed: <strong>{cleanReport.datesFixed}</strong>
                </span>
              </div>
            ) : null}

            {/* Virtualised Editable Grid */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>
                  Editable Preview ({rows.length} rows &times; {colHeaders.length} columns)
                </span>
                <span>Click any cell to edit</span>
              </div>

              <div
                onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
                className="max-h-[420px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800"
              >
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-800">
                    <tr>
                      <th className="w-10 border-b border-r border-slate-200 px-2 py-2 text-center text-slate-500 dark:border-slate-700">
                        #
                      </th>
                      {colHeaders.map((h, cIdx) => (
                        <th
                          key={cIdx}
                          className="min-w-[130px] border-b border-r border-slate-200 px-2.5 py-2 font-semibold text-slate-800 dark:border-slate-700 dark:text-slate-100"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="truncate">{h}</span>
                            <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-medium uppercase text-indigo-600 dark:bg-slate-900 dark:text-indigo-400">
                              {colTypes[cIdx] || 'text'}
                            </span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {startRow > 0 ? (
                      <tr style={{ height: startRow * ROW_HEIGHT_PX }}>
                        <td colSpan={colHeaders.length + 1} />
                      </tr>
                    ) : null}

                    {visibleRows.map((row, offset) => {
                      const rIdx = startRow + offset;
                      return (
                        <tr
                          key={rIdx}
                          style={{ height: ROW_HEIGHT_PX }}
                          className={
                            hasHeader && rIdx === 0
                              ? 'bg-indigo-50/40 font-semibold dark:bg-indigo-950/30'
                              : 'odd:bg-white even:bg-slate-50/50 dark:odd:bg-slate-900 dark:even:bg-slate-900/60'
                          }
                        >
                          <td className="border-b border-r border-slate-200 px-2 text-center text-[11px] text-slate-400 dark:border-slate-800">
                            {rIdx + 1}
                          </td>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="border-b border-r border-slate-200 p-0 dark:border-slate-800"
                            >
                              <input
                                type="text"
                                aria-label={`Row ${rIdx + 1} Column ${cIdx + 1}`}
                                value={cell}
                                onChange={(e) => handleCellEdit(rIdx, cIdx, e.target.value)}
                                className="h-9 w-full bg-transparent px-2 text-xs text-slate-800 focus:bg-indigo-50/60 focus:outline-none dark:text-slate-200 dark:focus:bg-indigo-950/50"
                              />
                            </td>
                          ))}
                        </tr>
                      );
                    })}

                    {endRow < rows.length ? (
                      <tr style={{ height: (rows.length - endRow) * ROW_HEIGHT_PX }}>
                        <td colSpan={colHeaders.length + 1} />
                      </tr>
                    ) : null}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Export & Split-by-column actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleExportXlsx}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download Excel (.xlsx)
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download CSV (.csv)
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/40">
                <Split className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                <span>Split by:</span>
                <select
                  aria-label="Column to split sheet by"
                  value={groupSplitColIdx}
                  onChange={(e) => setGroupSplitColIdx(Number(e.target.value))}
                  className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-2 dark:border-slate-700 dark:bg-slate-900"
                >
                  {colHeaders.map((h, i) => (
                    <option key={i} value={i}>{h}</option>
                  ))}
                </select>
                <select
                  aria-label="Split export format"
                  value={groupSplitFormat}
                  onChange={(e) => setGroupSplitFormat(e.target.value)}
                  className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-2 dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="xlsx">.xlsx ZIP</option>
                  <option value="csv">.csv ZIP</option>
                </select>
                <button
                  type="button"
                  onClick={handleSplitAndDownloadZip}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-indigo-600 px-3 font-semibold text-white hover:bg-indigo-700"
                >
                  <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                  Split ZIP
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </DocumentToolErrorBoundary>
  );
}
