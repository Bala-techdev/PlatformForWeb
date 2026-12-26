import { DataTable, Input } from '../ui/index.jsx';
import { createOutputZip } from '../../utils/batchExport.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Braces,
  Code2,
  Database,
  Download,
  FileCode2,
  FileSpreadsheet,
  Loader2,
  Pencil,
  Redo2,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  Wrench,
  XCircle,
} from 'lucide-react';
import {
  csvRowsToJsonObjects,
  detectMissingValues,
  filterCsvRows,
  findAndReplaceCells,
  mergeCsvDatasets,
  parseCsvRfc4180,
  removeDuplicateRows,
  removeEmptyColumns,
  removeEmptyRows,
  serializeCsv,
  sortRowsByColumn,
  splitCsvByColumn,
  validateEmailColumn,
} from '../../utils/datalab/csvEngine.js';
import {
  diffJsonValues,
  formatJsonText,
  jsonArrayToCsvString,
  jsonToTypeScript,
  minifyJsonText,
  parseJsonWithLocation,
  queryJsonPath,
  validateJsonSchemaSubset,
} from '../../utils/datalab/jsonEngine.js';
import {
  formatXmlText,
  jsonToXmlText,
  parseYamlSafe,
  stringifyYamlSafe,
  xmlToJsonObject,
} from '../../utils/datalab/xmlYamlEngine.js';
import {
  SQL_DIALECTS,
  SQL_KEYWORDS,
  decodeBase64Utf8,
  diffTextLines,
  encodeBase64Utf8,
  formatSqlText,
  minifySqlText,
  parseMarkdownSafeBlocks,
  testRegexSafe,
  tokenizeSqlForHighlight,
  validateSqlBasic,
} from '../../utils/datalab/devToolsEngine.js';
import { analyzeTextStats, cleanExtraSpacesText } from '../../utils/wordCounter.js';
import { triggerBlobDownload } from '../../utils/download.js';
import { DataChartPanel } from './DataChartPanel.jsx';
import {
  DATALAB_PRESETS,
  DATALAB_TRANSFORM_STEP_DEFS,
  createHistoryStack,
  deleteDataLabPreset,
  explainRegexPattern,
  exportDataLabPresetsJson,
  importDataLabPresetsJson,
  loadDataLabPresets,
  profileDataColumns,
  pushHistory,
  redoHistory,
  renameDataLabPreset,
  runDataLabWorkerTask,
  saveDataLabPreset,
  undoHistory,
} from '../../utils/datalab/productivity.js';

const SAMPLE_CSV = `Region,Category,Revenue,Email\nNorth,Electronics,12400,north@example.org\nSouth,Books,6800,south@example.org\nNorth,Books,4200,invalid-email\nWest,Electronics,15900,west@example.org\nNorth,Electronics,12400,north@example.org`;

const SAMPLE_JSON = `{
  "platform": "Formzilo",
  "privacy": "browser-local",
  "features": [
    { "name": "Flow", "status": "active", "files": 12 },
    { "name": "DataLab", "status": "active", "files": 8 }
  ]
}`;

const SAMPLE_XML = `<dataset name="orders"><order id="101"><customer>Asha</customer><total>450</total></order></dataset>`;
const SAMPLE_YAML = `platform: Formzilo\nprivacy: local\ntools:\n  - Flow\n  - DataLab`;
const SAMPLE_SQL = `select id, customer_name, total_amount from orders where status = 'paid' and total_amount >= 500 order by total_amount desc limit 20;`;

function JsonTreeNode({ label, value, query = '', depth = 0 }) {
  const [open, setOpen] = useState(depth < 2);
  const isObj = value !== null && typeof value === 'object';
  const match =
    query &&
    (String(label).toLowerCase().includes(query.toLowerCase()) ||
      (!isObj && String(value).toLowerCase().includes(query.toLowerCase())));

  if (!isObj) {
    return (
      <div className={`pl-4 text-xs font-mono ${match ? 'bg-amber-100 dark:bg-amber-900/50' : ''}`}>
        <span className="text-indigo-700 dark:text-indigo-300">{String(label)}:</span>{' '}
        <span className="text-emerald-700 dark:text-emerald-300">{JSON.stringify(value)}</span>
      </div>
    );
  }
  const entries = Array.isArray(value) ? value.map((v, i) => [String(i), v]) : Object.entries(value);
  return (
    <div className="pl-3 text-xs font-mono">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="text-left font-semibold text-slate-800 hover:text-indigo-600 dark:text-slate-200"
      >
        {open ? '▼' : '▶'} {label} ({Array.isArray(value) ? `[${entries.length}]` : `{${entries.length}}`})
      </button>
      {open ? (
        <div className="border-l border-slate-200 pl-2 dark:border-slate-700">
          {entries.slice(0, 100).map(([k, v]) => (
            <JsonTreeNode key={k} label={k} value={v} query={query} depth={depth + 1} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function DataLabWorkspace() {
  const fileRef = useRef(null);
  const mergeFileRef = useRef(null);
  const presetImportRef = useRef(null);
  const activeTaskRef = useRef(null);
  const taskSeqRef = useRef(0);
  const lastRetryRef = useRef(null);
  const [tab, setTab] = useState('csv'); // csv | json | xmlyaml | sql | dev
  const [historyLog, setHistoryLog] = useState([]);

  // CSV State (managed with productivity.js undo/redo history stack)
  const [csvRaw, setCsvRaw] = useState(SAMPLE_CSV);
  const [csvDelimiter, setCsvDelimiter] = useState('auto');
  const [hasHeader, setHasHeader] = useState(true);
  const [csvHistory, setCsvHistory] = useState(() =>
    createHistoryStack(parseCsvRfc4180(SAMPLE_CSV).rows, 25)
  );
  const csvRows = csvHistory.present;
  const [csvPage, setCsvPage] = useState(0);
  const [filterQuery, setFilterQuery] = useState('');
  const [findTxt, setFindTxt] = useState('');
  const [replaceTxt, setReplaceTxt] = useState('');
  const [sortCol, setSortCol] = useState(0);
  const [emailCol, setEmailCol] = useState(3);
  const [csvReport, setCsvReport] = useState('');
  const [csvError, setCsvError] = useState('');
  const [activeTask, setActiveTask] = useState(null);
  const [canRetry, setCanRetry] = useState(false);

  // Reusable transformation presets (loaded post-mount to keep SSR hydration deterministic)
  const [presets, setPresets] = useState(() => [...DATALAB_PRESETS]);
  const [selectedSteps, setSelectedSteps] = useState(['trim', 'removeEmptyRows', 'removeDuplicates']);
  const [newPresetName, setNewPresetName] = useState('');
  const [renamingId, setRenamingId] = useState('');
  const [renameDraft, setRenameDraft] = useState('');
  const [presetMessage, setPresetMessage] = useState('');
  const [presetError, setPresetError] = useState('');

  useEffect(() => {
    setPresets(loadDataLabPresets());
    return () => {
      if (activeTaskRef.current) {
        activeTaskRef.current.controller.abort();
        activeTaskRef.current = null;
      }
    };
  }, []);

  // JSON State
  const [jsonInput, setJsonInput] = useState(SAMPLE_JSON);
  const [jsonCompare, setJsonCompare] = useState(SAMPLE_JSON);
  const [jsonSchemaText, setJsonSchemaText] = useState(
    '{\n  "type": "object",\n  "required": ["platform", "features"]\n}'
  );
  const [jsonPath, setJsonPath] = useState('$.features[0].name');
  const [jsonTreeSearch, setJsonTreeSearch] = useState('');
  const [jsonResult, setJsonResult] = useState('');
  const [jsonError, setJsonError] = useState('');

  // XML/YAML State
  const [xmlText, setXmlText] = useState(SAMPLE_XML);
  const [yamlText, setYamlText] = useState(SAMPLE_YAML);
  const [xmlYamlOutput, setXmlYamlOutput] = useState('');
  const [xmlYamlError, setXmlYamlError] = useState('');

  // SQL State
  const [sqlDialect, setSqlDialect] = useState('generic');
  const [sqlText, setSqlText] = useState(SAMPLE_SQL);
  const [sqlCompareText, setSqlCompareText] = useState(SAMPLE_SQL);
  const [sqlStatus, setSqlStatus] = useState('');

  // Dev Tools State
  const [regexPattern, setRegexPattern] = useState('\\b[A-Z][a-z]+\\b');
  const [regexFlags, setRegexFlags] = useState('g');
  const [regexInput, setRegexInput] = useState('Formzilo Flow and DataLab run in Your Browser.');
  const [devTextA, setDevTextA] = useState('Hello Formzilo\nLocal Processing');
  const [devTextB, setDevTextB] = useState('Hello Formzilo\nGlobal Platform');
  const [encodeInput, setEncodeInput] = useState('https://formzilo.in/datalab?mode=local');
  const [encodeOutput, setEncodeOutput] = useState('');
  const [mdInput, setMdInput] = useState('# Formzilo DataLab\n\n- Zero uploads\n- Safe **Markdown** preview\n\n> Local browser execution');

  const logOp = (msg) => setHistoryLog((prev) => [`${new Date().toLocaleTimeString()}: ${msg}`, ...prev].slice(0, 8));

  const commitCsvChange = (nextRows, note) => {
    setCsvHistory((prev) => pushHistory(prev, nextRows));
    setCsvPage(0);
    setCsvError('');
    setCanRetry(false);
    if (note) {
      setCsvReport(note);
      logOp(note);
    }
  };

  const cancelActiveTask = (reason) => {
    const running = activeTaskRef.current;
    if (!running) return;
    taskSeqRef.current += 1;
    running.controller.abort();
    activeTaskRef.current = null;
    setActiveTask(null);
    setCsvError('');
    setCsvReport(reason || `Cancelled: ${running.label}. Previous dataset preserved.`);
    setCanRetry(Boolean(lastRetryRef.current));
    logOp(`Cancelled: ${running.label}`);
  };

  const runCsvTask = async (label, task, payload, onResult) => {
    if (activeTaskRef.current) {
      activeTaskRef.current.controller.abort();
    }
    const taskId = ++taskSeqRef.current;
    const controller = new AbortController();
    activeTaskRef.current = { id: taskId, controller, label };
    lastRetryRef.current = () => runCsvTask(label, task, payload, onResult);
    setActiveTask({ label });
    setCsvError('');
    setCsvReport('');
    setCanRetry(false);

    const outcome = await runDataLabWorkerTask(task, payload, { signal: controller.signal });

    if (taskSeqRef.current !== taskId || controller.signal.aborted) {
      return;
    }

    activeTaskRef.current = null;
    setActiveTask(null);

    if (outcome.status === 'cancelled') {
      setCsvReport(`Cancelled: ${label}. Previous dataset preserved.`);
      setCanRetry(true);
      logOp(`Cancelled: ${label}`);
      return;
    }

    if (outcome.status === 'error') {
      setCsvError(`${label} failed: ${outcome.error}`);
      setCanRetry(true);
      logOp(`Failed: ${label}`);
      return;
    }

    onResult(outcome.value);
  };

  const handleLoadCsv = (text) => {
    setCsvRaw(text);
    if (text.length > 2000000) {
      setCsvError('Input exceeds the 2,000,000-character DataLab safety limit.');
      setCanRetry(false);
      return;
    }
    runCsvTask(
      'Parse CSV/TSV',
      'parseCsv',
      { text, delimiter: csvDelimiter },
      (parsed) => {
        commitCsvChange(parsed.rows, `Loaded ${parsed.rows.length} row(s).`);
      }
    );
  };

  const handleApplyPreset = (preset) => {
    if (!preset?.steps?.length) return;
    runCsvTask(
      `Apply preset "${preset.name}"`,
      'applyRecipe',
      { rows: csvRows, steps: preset.steps, hasHeader },
      (result) => {
        commitCsvChange(
          result.rows,
          `Applied preset "${preset.name}" (${result.rows.length} row(s)).`
        );
      }
    );
  };

  const handleToggleStep = (stepId) => {
    setSelectedSteps((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId]
    );
  };

  const handleSavePreset = () => {
    setPresetMessage('');
    setPresetError('');
    const res = saveDataLabPreset(newPresetName, selectedSteps);
    if (!res.ok) {
      setPresetError(res.error);
      return;
    }
    setPresets(res.presets);
    setNewPresetName('');
    setPresetMessage(`Saved preset "${res.entry.name}" (steps only — no dataset rows stored).`);
    logOp(`Saved preset: ${res.entry.name}`);
  };

  const handleRenamePreset = (id) => {
    setPresetMessage('');
    setPresetError('');
    const res = renameDataLabPreset(id, renameDraft);
    if (!res.ok) {
      setPresetError(res.error);
      return;
    }
    setPresets(res.presets);
    setRenamingId('');
    setRenameDraft('');
    setPresetMessage(`Renamed preset to "${res.entry.name}".`);
  };

  const handleDeletePreset = (preset) => {
    setPresetMessage('');
    setPresetError('');
    const res = deleteDataLabPreset(preset.id);
    if (!res.ok) {
      setPresetError(res.error);
      return;
    }
    setPresets(res.presets);
    setPresetMessage(`Deleted preset "${preset.name}".`);
    logOp(`Deleted preset: ${preset.name}`);
  };

  const handleExportPresets = () => {
    setPresetMessage('');
    setPresetError('');
    const customOnly = presets.filter((p) => !p.builtin);
    if (customOnly.length === 0) {
      setPresetError('Save at least one custom preset before exporting.');
      return;
    }
    const json = exportDataLabPresetsJson(customOnly);
    triggerBlobDownload(
      new Blob([json], { type: 'application/json;charset=utf-8' }),
      'formzilo-datalab-presets.json'
    );
    setPresetMessage(`Exported ${customOnly.length} preset(s) without any dataset rows.`);
  };

  const handleImportPresets = async (file) => {
    if (!file) return;
    setPresetMessage('');
    setPresetError('');
    if (file.size > 32 * 1024) {
      setPresetError('Preset file exceeds the 16 KB safety limit.');
      return;
    }
    const text = await file.text();
    const res = importDataLabPresetsJson(text);
    if (!res.ok) {
      setPresetError(res.error);
      return;
    }
    setPresets(res.presets);
    setPresetMessage(`Imported ${res.importedCount} validated preset(s).`);
    logOp(`Imported ${res.importedCount} preset(s)`);
  };

  const handleFileUpload = async (file) => {
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      setCsvError('File exceeds 25 MB DataLab safety limit.');
      return;
    }
    const text = await file.text();
    const lower = file.name.toLowerCase();
    if (lower.endsWith('.json')) {
      setJsonInput(text);
      setTab('json');
      logOp(`Loaded JSON (${file.name})`);
    } else if (lower.endsWith('.xml')) {
      setXmlText(text);
      setTab('xmlyaml');
      logOp(`Loaded XML (${file.name})`);
    } else if (lower.endsWith('.yml') || lower.endsWith('.yaml')) {
      setYamlText(text);
      setTab('xmlyaml');
      logOp(`Loaded YAML (${file.name})`);
    } else if (lower.endsWith('.sql')) {
      setSqlText(text);
      setTab('sql');
      logOp(`Loaded SQL (${file.name})`);
    } else {
      handleLoadCsv(text);
      setTab('csv');
    }
  };

  const filteredCsvRows = useMemo(
    () => (filterQuery ? filterCsvRows(csvRows, { query: filterQuery, hasHeader }) : csvRows),
    [csvRows, filterQuery, hasHeader]
  );

  const pageSize = 50;
  const pageCount = Math.max(1, Math.ceil(Math.max(0, filteredCsvRows.length - (hasHeader ? 1 : 0)) / pageSize));
  const visibleBodyRows = useMemo(() => {
    const body = hasHeader ? filteredCsvRows.slice(1) : filteredCsvRows;
    return body.slice(csvPage * pageSize, (csvPage + 1) * pageSize);
  }, [filteredCsvRows, hasHeader, csvPage]);

  const parsedJson = useMemo(() => parseJsonWithLocation(jsonInput), [jsonInput]);
  const sqlTokens = useMemo(() => tokenizeSqlForHighlight(sqlText), [sqlText]);
  const regexRes = useMemo(() => testRegexSafe(regexPattern, regexFlags, regexInput), [regexPattern, regexFlags, regexInput]);
  const mdBlocks = useMemo(() => parseMarkdownSafeBlocks(mdInput), [mdInput]);
  const textStats = useMemo(() => analyzeTextStats(mdInput), [mdInput]);

  return (
    <div className="space-y-6">
      {/* Top Upload & Sample Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Processed on your device — zero dataset uploads</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Supports CSV, TSV, JSON, XML, YAML, SQL, and text/Markdown (up to 25 MB).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.tsv,.txt,.json,.xml,.yaml,.yml,.sql,.md"
              className="sr-only"
              onChange={(e) => {
                handleFileUpload(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Upload Dataset
            </button>
            <button
              type="button"
              onClick={() => {
                handleLoadCsv(SAMPLE_CSV);
                setJsonInput(SAMPLE_JSON);
                setXmlText(SAMPLE_XML);
                setYamlText(SAMPLE_YAML);
                setSqlText(SAMPLE_SQL);
                logOp('Loaded sample datasets');
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              Load Samples
            </button>
          </div>
        </div>
        {historyLog.length > 0 ? (
          <p className="mt-3 truncate text-[11px] text-slate-500 dark:text-slate-400">
            Session log: {historyLog[0]}
          </p>
        ) : null}
      </div>

      {/* Workspace Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800" role="tablist" aria-label="DataLab Workspaces">
        {[
          { id: 'csv', label: 'CSV / TSV & Charts', Icon: FileSpreadsheet },
          { id: 'json', label: 'JSON Workspace', Icon: Braces },
          { id: 'xmlyaml', label: 'XML & YAML', Icon: FileCode2 },
          { id: 'sql', label: 'SQL Developer', Icon: Database },
          { id: 'dev', label: 'Regex, Diff & Dev Tools', Icon: Wrench },
        ].map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              tab === id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* 1. CSV / TSV WORKSPACE */}
      {tab === 'csv' ? (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="grid gap-4 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-2">
                <label htmlFor="dl-csv-paste" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Paste CSV / TSV Data
                </label>
                <textarea
                  id="dl-csv-paste"
                  rows={5}
                  value={csvRaw}
                  onChange={(e) => setCsvRaw(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
                <div className="flex flex-wrap gap-2">
                  <select
                    aria-label="CSV Delimiter"
                    value={csvDelimiter}
                    onChange={(e) => setCsvDelimiter(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  >
                    <option value="auto">Auto Delimiter</option>
                    <option value=",">Comma (,)</option>
                    <option value={'\t'}>Tab (TSV)</option>
                    <option value=";">Semicolon (;)</option>
                    <option value="|">Pipe (|)</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleLoadCsv(csvRaw)}
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Parse Data
                  </button>
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                    <input type="checkbox" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} />
                    First row header
                  </label>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Cleaning &amp; Transformation Actions ({csvRows.length} rows &times; {csvRows[0]?.length || 0} cols)
                </p>
                <div className="flex flex-wrap gap-2 text-xs">
                  <button
                    type="button"
                    disabled={Boolean(activeTask)}
                    onClick={() =>
                      runCsvTask(
                        'Deduplicate rows',
                        'transformRows',
                        { op: 'dedupe', rows: csvRows, hasHeader },
                        (res) => commitCsvChange(res.rows, `Removed duplicate rows (${res.rows.length} remaining).`)
                      )
                    }
                    className="min-h-[40px] rounded-lg border border-slate-300 px-3 py-1.5 font-semibold disabled:opacity-50 dark:border-slate-700"
                  >
                    Deduplicate Rows
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(activeTask)}
                    onClick={() =>
                      runCsvTask(
                        'Remove empty rows',
                        'transformRows',
                        { op: 'removeEmptyRows', rows: csvRows, hasHeader },
                        (res) => commitCsvChange(res.rows, `Removed empty rows (${res.rows.length} remaining).`)
                      )
                    }
                    className="min-h-[40px] rounded-lg border border-slate-300 px-3 py-1.5 font-semibold disabled:opacity-50 dark:border-slate-700"
                  >
                    Remove Empty Rows
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(activeTask)}
                    onClick={() =>
                      runCsvTask(
                        'Remove empty columns',
                        'transformRows',
                        { op: 'removeEmptyCols', rows: csvRows, hasHeader },
                        (res) => commitCsvChange(res.rows, 'Removed empty columns.')
                      )
                    }
                    className="min-h-[40px] rounded-lg border border-slate-300 px-3 py-1.5 font-semibold disabled:opacity-50 dark:border-slate-700"
                  >
                    Remove Empty Cols
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const mv = detectMissingValues(csvRows, { hasHeader });
                      setCsvReport(`Missing values: ${mv.missingCount}/${mv.totalCells} cells (${mv.byColumn.map((c) => `${c.column}: ${c.missing}`).join(', ')})`);
                    }}
                    className="min-h-[40px] rounded-lg border border-slate-300 px-3 py-1.5 font-semibold dark:border-slate-700"
                  >
                    Detect Missing
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const res = validateEmailColumn(csvRows, emailCol, { hasHeader });
                      setCsvReport(`Email check on Col ${emailCol + 1}: ${res.valid} valid, ${res.invalid} invalid.`);
                    }}
                    className="min-h-[40px] rounded-lg border border-slate-300 px-3 py-1.5 font-semibold dark:border-slate-700"
                  >
                    Validate Emails
                  </button>
                  <input
                    ref={mergeFileRef}
                    type="file"
                    accept=".csv,.tsv,.txt"
                    className="sr-only"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const textB = await f.text();
                      runCsvTask(
                        `Merge ${f.name}`,
                        'transformRows',
                        { op: 'mergeCsv', rows: csvRows, textB, hasHeader },
                        (res) => commitCsvChange(res.rows, `Merged ${f.name} (${res.rows.length} rows).`)
                      );
                      e.target.value = '';
                    }}
                  />
                  <button type="button" disabled={Boolean(activeTask)} onClick={() => mergeFileRef.current?.click()} className="min-h-[40px] rounded-lg border border-slate-300 px-3 py-1.5 font-semibold disabled:opacity-50 dark:border-slate-700">
                    Merge CSV
                  </button>
                  <button
                    type="button"
                    disabled={csvHistory.past.length === 0 || Boolean(activeTask)}
                    onClick={() => {
                      setCsvHistory((prev) => undoHistory(prev));
                      setCsvPage(0);
                      setCsvReport('Undid last transformation.');
                      logOp('Undo');
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-amber-300 px-3 py-1.5 font-semibold text-amber-800 disabled:opacity-40 dark:border-amber-800 dark:text-amber-300"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Undo{csvHistory.past.length > 0 ? ` (${csvHistory.past.length})` : ''}
                  </button>
                  <button
                    type="button"
                    disabled={csvHistory.future.length === 0 || Boolean(activeTask)}
                    onClick={() => {
                      setCsvHistory((prev) => redoHistory(prev));
                      setCsvPage(0);
                      setCsvReport('Redid transformation.');
                      logOp('Redo');
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-indigo-300 px-3 py-1.5 font-semibold text-indigo-800 disabled:opacity-40 dark:border-indigo-800 dark:text-indigo-300"
                  >
                    <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Redo{csvHistory.future.length > 0 ? ` (${csvHistory.future.length})` : ''}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Input type="text" aria-label="Filter rows" placeholder="Filter rows..." value={filterQuery} onChange={(e) => { setFilterQuery(e.target.value); setCsvPage(0); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
                  <input type="text" placeholder="Find" value={findTxt} onChange={(e) => setFindTxt(e.target.value)} className="w-24 rounded-lg border border-slate-300 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
                  <input type="text" placeholder="Replace" value={replaceTxt} onChange={(e) => setReplaceTxt(e.target.value)} className="w-24 rounded-lg border border-slate-300 px-2 py-1.5 dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
                  <button
                    type="button"
                    disabled={Boolean(activeTask)}
                    onClick={() =>
                      runCsvTask(
                        `Replace "${findTxt}"`,
                        'transformRows',
                        { op: 'findReplace', rows: csvRows, findTxt, replaceTxt, hasHeader },
                        (res) => commitCsvChange(res.rows, `Replaced "${findTxt}".`)
                      )
                    }
                    className="min-h-[40px] rounded-lg border border-slate-300 px-2.5 py-1.5 font-semibold disabled:opacity-50 dark:border-slate-700"
                  >
                    Replace All
                  </button>
                  <select aria-label="Sort or Email column" value={sortCol} onChange={(e) => { const idx = Number(e.target.value); setSortCol(idx); setEmailCol(idx); }} className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-950 dark:text-white">
                    {(csvRows[0] || []).map((h, i) => (
                      <option key={i} value={i}>{h || `Col ${i + 1}`}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={Boolean(activeTask)}
                    onClick={() =>
                      runCsvTask(
                        `Sort by Col ${sortCol + 1}`,
                        'transformRows',
                        { op: 'sortAsc', rows: csvRows, colIndex: sortCol, hasHeader },
                        (res) => commitCsvChange(res.rows, `Sorted by Col ${sortCol + 1}.`)
                      )
                    }
                    className="min-h-[40px] rounded-lg border border-slate-300 px-2.5 py-1.5 font-semibold disabled:opacity-50 dark:border-slate-700"
                  >
                    Sort A-Z
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => triggerBlobDownload(new Blob([serializeCsv(filteredCsvRows, ',')], { type: 'text/csv;charset=utf-8' }), 'formzilo-datalab-cleaned.csv')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const json = JSON.stringify(csvRowsToJsonObjects(filteredCsvRows, { hasHeader }), null, 2);
                      triggerBlobDownload(new Blob([json], { type: 'application/json' }), 'formzilo-datalab-export.json');
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    Export JSON
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(activeTask)}
                    onClick={() =>
                      runCsvTask(
                        'Split CSV by column',
                        'splitByColumn',
                        { rows: filteredCsvRows, colIndex: sortCol, hasHeader },
                        async (result) => {
                          if (!result?.files?.length) {
                            setCsvError('There are no matching rows to split.');
                            return;
                          }
                          try {
                            const zip = await createOutputZip();
                            for (const file of result.files) {
                              zip.add(`${file.stem}.csv`, file.csv);
                            }
                            triggerBlobDownload(await zip.finish(), 'formzilo-split-datasets.zip');
                            setCsvReport(`Exported ${result.files.length} grouped CSV file(s) as ZIP.`);
                          } catch (err) {
                            setCsvError(err?.message || 'Unable to export split CSV files.');
                          }
                        }
                      )
                    }
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200"
                  >
                    Split by Col (ZIP)
                  </button>
                </div>

                {activeTask ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200"
                  >
                    <span className="inline-flex items-center gap-2 font-semibold">
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Processing: {activeTask.label}…
                    </span>
                    <button
                      type="button"
                      onClick={() => cancelActiveTask()}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-700 dark:bg-slate-900 dark:text-rose-300"
                    >
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Cancel
                    </button>
                  </div>
                ) : null}

                {csvError ? (
                  <div
                    role="alert"
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200"
                  >
                    <span>{csvError}</span>
                    {canRetry && lastRetryRef.current ? (
                      <button
                        type="button"
                        onClick={() => lastRetryRef.current?.()}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-300 bg-white px-2.5 py-1 font-semibold text-rose-800 dark:border-rose-700 dark:bg-slate-900 dark:text-rose-200"
                      >
                        Retry
                      </button>
                    ) : null}
                  </div>
                ) : null}

                {csvReport ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p role="status" className="text-xs font-medium text-indigo-700 dark:text-indigo-300">{csvReport}</p>
                    {canRetry && !activeTask && lastRetryRef.current ? (
                      <button
                        type="button"
                        onClick={() => lastRetryRef.current?.()}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-indigo-300 bg-white px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-300"
                      >
                        Retry
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>

            {/* Editable Paginated Grid */}
            <DataTable label="CSV preview">
                {hasHeader && filteredCsvRows[0] ? (
                  <thead className="bg-slate-50 dark:bg-slate-950">
                    <tr>
                      {filteredCsvRows[0].map((h, cIdx) => (
                        <th scope="col" key={cIdx} className="px-3 py-2 text-left font-bold text-slate-800 dark:text-slate-200">
                          {h || `Column ${cIdx + 1}`}
                        </th>
                      ))}
                    </tr>
                  </thead>
                ) : null}
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {visibleBodyRows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-3 py-1.5 font-mono text-slate-700 dark:text-slate-300">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </DataTable>
            {pageCount > 1 ? (
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>Page {csvPage + 1} of {pageCount}</span>
                <div className="flex gap-2">
                  <button type="button" disabled={csvPage === 0} onClick={() => setCsvPage((p) => p - 1)} className="rounded border px-2.5 py-1 disabled:opacity-40">Prev</button>
                  <button type="button" disabled={csvPage + 1 >= pageCount} onClick={() => setCsvPage((p) => p + 1)} className="rounded border px-2.5 py-1 disabled:opacity-40">Next</button>
                </div>
              </div>
            ) : null}
          </div>

          {csvRows.length > 0 ? (() => {
            const profiles = profileDataColumns(csvRows, hasHeader);
            return (
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Column Profile &amp; Reusable Transformation Presets
                    </h3>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      Presets store only transformation step names — never your CSV rows or cell values.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <input
                      ref={presetImportRef}
                      type="file"
                      accept=".json,application/json"
                      aria-label="Import DataLab presets JSON"
                      className="sr-only"
                      onChange={async (e) => {
                        await handleImportPresets(e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => presetImportRef.current?.click()}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      Import Presets
                    </button>
                    <button
                      type="button"
                      onClick={handleExportPresets}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Export Presets
                    </button>
                  </div>
                </div>

                {/* Reusable Recipe Builder */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2.5 dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
                    {DATALAB_TRANSFORM_STEP_DEFS.map((step) => (
                      <label key={step.id} className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={selectedSteps.includes(step.id)}
                          onChange={() => handleToggleStep(step.id)}
                        />
                        <span>{step.label}</span>
                      </label>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <input
                      type="text"
                      aria-label="New preset name"
                      placeholder="Preset name (e.g. Monthly Clean)"
                      value={newPresetName}
                      onChange={(e) => setNewPresetName(e.target.value)}
                      className="min-h-[40px] flex-1 min-w-[180px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={handleSavePreset}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 font-semibold text-white hover:bg-indigo-700"
                    >
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                      Save Preset
                    </button>
                  </div>
                  {presetError ? <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{presetError}</p> : null}
                  {presetMessage ? <p role="status" className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{presetMessage}</p> : null}
                </div>

                {/* Preset List (Built-in + Saved Custom) */}
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {presets.map((preset) => {
                    const isEditing = renamingId === preset.id;
                    return (
                      <div
                        key={preset.id}
                        className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-950"
                      >
                        {isEditing ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              aria-label="Rename preset"
                              value={renameDraft}
                              onChange={(e) => setRenameDraft(e.target.value)}
                              className="min-h-[38px] w-full rounded-lg border border-indigo-400 px-2.5 py-1 dark:bg-slate-900 dark:text-white"
                            />
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleRenamePreset(preset.id)}
                                className="min-h-[36px] rounded-lg bg-indigo-600 px-2.5 py-1 font-semibold text-white"
                              >
                                Save Name
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRenamingId('');
                                  setRenameDraft('');
                                }}
                                className="min-h-[36px] rounded-lg border border-slate-300 px-2.5 py-1 font-semibold dark:border-slate-700"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-semibold text-slate-900 dark:text-white break-words">{preset.name}</p>
                              {preset.builtin ? (
                                <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                  Built-in
                                </span>
                              ) : null}
                            </div>
                            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                              Steps: {preset.steps.join(' → ')}
                            </p>
                          </div>
                        )}
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            disabled={Boolean(activeTask)}
                            onClick={() => handleApplyPreset(preset)}
                            className="min-h-[36px] rounded-lg border border-indigo-300 bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-800 hover:bg-indigo-100 disabled:opacity-50 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200"
                          >
                            Apply
                          </button>
                          {!preset.builtin ? (
                            <>
                              <button
                                type="button"
                                aria-label={`Rename ${preset.name}`}
                                onClick={() => {
                                  setRenamingId(preset.id);
                                  setRenameDraft(preset.name);
                                }}
                                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-300 px-2 py-1 font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                              >
                                <Pencil className="h-3 w-3" aria-hidden="true" />
                                Rename
                              </button>
                              <button
                                type="button"
                                aria-label={`Delete ${preset.name}`}
                                onClick={() => handleDeletePreset(preset)}
                                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-200 px-2 py-1 font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                                Delete
                              </button>
                            </>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] text-slate-500 dark:border-slate-700">
                        <th className="py-1.5 pr-3">Column</th>
                        <th className="py-1.5 pr-3">Type</th>
                        <th className="py-1.5 pr-3">Missing</th>
                        <th className="py-1.5 pr-3">Unique</th>
                        <th className="py-1.5 pr-3">Duplicates</th>
                        <th className="py-1.5">Range</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profiles.map((p) => (
                        <tr key={p.colIndex} className="border-b border-slate-100 dark:border-slate-800">
                          <td className="py-1 pr-3 font-medium">{p.name}</td>
                          <td className="py-1 pr-3">{p.inferredType}</td>
                          <td className="py-1 pr-3">{p.missingCount} ({p.missingPct}%)</td>
                          <td className="py-1 pr-3">{p.uniqueCount}</td>
                          <td className="py-1 pr-3">{p.duplicateCount}</td>
                          <td className="py-1">{p.min !== null ? `${p.min} – ${p.max}` : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })() : null}

          <DataChartPanel rows={csvRows} hasHeader={hasHeader} />
        </div>
      ) : null}

      {/* 2. JSON WORKSPACE */}
      {tab === 'json' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">JSON Editor &amp; Tools</h3>
            <textarea
              aria-label="JSON Input"
              rows={10}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            {!parsedJson.valid ? (
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                {parsedJson.error} {parsedJson.line ? `(Line ${parsedJson.line}, Col ${parsedJson.column})` : ''}
              </p>
            ) : (
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Valid JSON</p>
            )}
            <div className="flex flex-wrap gap-2 text-xs">
              <button type="button" onClick={() => { const r = formatJsonText(jsonInput, 2); if (r.valid) { setJsonInput(r.output); setJsonError(''); } else setJsonError(r.error); }} className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white">Format</button>
              <button type="button" onClick={() => { const r = minifyJsonText(jsonInput); if (r.valid) { setJsonInput(r.output); setJsonError(''); } else setJsonError(r.error); }} className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold dark:border-slate-700">Minify</button>
              <button type="button" onClick={() => { if (parsedJson.valid) setJsonResult(jsonToTypeScript(parsedJson.value, 'RootData')); }} className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold dark:border-slate-700">To TypeScript</button>
              <button type="button" onClick={() => { try { const arr = Array.isArray(parsedJson.value) ? parsedJson.value : parsedJson.value?.features; setJsonResult(jsonArrayToCsvString(arr)); setJsonError(''); } catch (e) { setJsonError(e.message); } }} className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold dark:border-slate-700">To CSV</button>
              <button
                type="button"
                onClick={() => {
                  const s = parseJsonWithLocation(jsonSchemaText);
                  if (!parsedJson.valid || !s.valid) { setJsonError('Both JSON and Schema must be valid JSON.'); return; }
                  const errs = validateJsonSchemaSubset(parsedJson.value, s.value);
                  setJsonResult(errs.length ? `Schema errors:\n${errs.join('\n')}` : 'Schema Draft-07 subset validation PASSED.');
                  setJsonError('');
                }}
                className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold dark:border-slate-700"
              >
                Validate Schema
              </button>
              <button
                type="button"
                onClick={() => {
                  const b = parseJsonWithLocation(jsonCompare);
                  if (!parsedJson.valid || !b.valid) { setJsonError('Both JSON documents must be valid.'); return; }
                  const d = diffJsonValues(parsedJson.value, b.value);
                  setJsonResult(d.length ? JSON.stringify(d, null, 2) : 'No structural differences.');
                }}
                className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold dark:border-slate-700"
              >
                Diff JSON
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <textarea aria-label="JSON Schema (Draft-07 subset)" rows={3} value={jsonSchemaText} onChange={(e) => setJsonSchemaText(e.target.value)} className="rounded-xl border border-slate-300 p-2 font-mono text-[11px] dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
              <textarea aria-label="Comparison JSON" rows={3} value={jsonCompare} onChange={(e) => setJsonCompare(e.target.value)} className="rounded-xl border border-slate-300 p-2 font-mono text-[11px] dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
            </div>
            {jsonError ? <p className="text-xs text-rose-600">{jsonError}</p> : null}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Tree Explorer, JSONPath &amp; Output</h3>
            <div className="flex flex-wrap gap-2 text-xs">
              <input type="text" placeholder="JSONPath e.g. $.features[0].name" value={jsonPath} onChange={(e) => setJsonPath(e.target.value)} className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
              <button
                type="button"
                onClick={() => {
                  if (!parsedJson.valid) return;
                  const q = queryJsonPath(parsedJson.value, jsonPath);
                  setJsonResult(q.found ? JSON.stringify(q.result, null, 2) : 'Path not found.');
                }}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white"
              >
                Query Path
              </button>
              <input type="text" placeholder="Search tree..." value={jsonTreeSearch} onChange={(e) => setJsonTreeSearch(e.target.value)} className="rounded-lg border border-slate-300 px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
            </div>
            {parsedJson.valid ? (
              <div className="max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <JsonTreeNode label="$" value={parsedJson.value} query={jsonTreeSearch} />
              </div>
            ) : null}
            {jsonResult ? (
              <pre className="max-h-48 overflow-auto rounded-xl border border-slate-200 bg-slate-900 p-3 font-mono text-xs text-slate-100">
                {jsonResult}
              </pre>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* 3. XML & YAML */}
      {tab === 'xmlyaml' ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">XML Workspace</h3>
            <textarea aria-label="XML Input" rows={7} value={xmlText} onChange={(e) => setXmlText(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
            <div className="flex flex-wrap gap-2 text-xs">
              <button type="button" onClick={() => { const r = formatXmlText(xmlText); if (r.valid) { setXmlText(r.output); setXmlYamlOutput(r.output); setXmlYamlError(''); } else setXmlYamlError(r.error); }} className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white">Format / Validate XML</button>
              <button type="button" onClick={() => { const r = xmlToJsonObject(xmlText); if (r.valid) { setXmlYamlOutput(JSON.stringify(r.value, null, 2)); setXmlYamlError(''); } else setXmlYamlError(r.error); }} className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold dark:border-slate-700">XML &rarr; JSON</button>
              <button type="button" onClick={() => { const p = parseJsonWithLocation(xmlYamlOutput || jsonInput); if (p.valid) { setXmlYamlOutput(jsonToXmlText(p.value)); setXmlYamlError(''); } else setXmlYamlError('Provide valid JSON in output or JSON tab first.'); }} className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold dark:border-slate-700">JSON &rarr; XML</button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">YAML Workspace</h3>
            <textarea aria-label="YAML Input" rows={7} value={yamlText} onChange={(e) => setYamlText(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
            <div className="flex flex-wrap gap-2 text-xs">
              <button type="button" onClick={() => { const r = parseYamlSafe(yamlText); if (r.valid) { const out = stringifyYamlSafe(r.value); setYamlText(out); setXmlYamlOutput(out); setXmlYamlError(''); } else setXmlYamlError(r.error); }} className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white">Format / Validate YAML</button>
              <button type="button" onClick={() => { const r = parseYamlSafe(yamlText); if (r.valid) { setXmlYamlOutput(JSON.stringify(r.value, null, 2)); setXmlYamlError(''); } else setXmlYamlError(r.error); }} className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold dark:border-slate-700">YAML &rarr; JSON</button>
              <button type="button" onClick={() => { const p = parseJsonWithLocation(xmlYamlOutput || jsonInput); if (p.valid) { setXmlYamlOutput(stringifyYamlSafe(p.value)); setXmlYamlError(''); } else setXmlYamlError('Provide valid JSON first.'); }} className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold dark:border-slate-700">JSON &rarr; YAML</button>
            </div>
          </div>

          {xmlYamlError ? <p className="lg:col-span-2 text-xs font-semibold text-rose-600">{xmlYamlError}</p> : null}
          {xmlYamlOutput ? (
            <pre className="lg:col-span-2 max-h-60 overflow-auto rounded-2xl bg-slate-900 p-4 font-mono text-xs text-slate-100">
              {xmlYamlOutput}
            </pre>
          ) : null}
        </div>
      ) : null}

      {/* 4. SQL DEVELOPER */}
      {tab === 'sql' ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">SQL Formatter, Tokenizer &amp; Basic Validator</h3>
            <select aria-label="SQL Dialect" value={sqlDialect} onChange={(e) => setSqlDialect(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white">
              {SQL_DIALECTS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
            </select>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <textarea aria-label="SQL Input" rows={7} value={sqlText} onChange={(e) => setSqlText(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
            <pre className="max-h-56 overflow-auto rounded-xl bg-slate-900 p-3 font-mono text-xs leading-relaxed text-slate-100">
              {sqlTokens.map((tok, i) => (
                <span key={i} className={tok.type === 'keyword' ? 'font-bold text-indigo-300' : tok.type === 'string' ? 'text-emerald-300' : tok.type === 'number' ? 'text-amber-300' : ''}>
                  {tok.value}
                </span>
              ))}
            </pre>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <button type="button" onClick={() => setSqlText(formatSqlText(sqlText))} className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white">Format SQL</button>
            <button type="button" onClick={() => setSqlText(minifySqlText(sqlText))} className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold dark:border-slate-700">Minify SQL</button>
            <button
              type="button"
              onClick={() => {
                const v = validateSqlBasic(sqlText, sqlDialect);
                setSqlStatus(v.valid ? `Basic ${v.dialect} structure looks valid (balanced delimiters & command keyword).` : v.errors.join(' '));
              }}
              className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold dark:border-slate-700"
            >
              Validate Structure
            </button>
          </div>
          {sqlStatus ? <p className="text-xs font-medium text-indigo-700 dark:text-indigo-300">{sqlStatus}</p> : null}
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Note: Structural checks verify balanced quotes/parentheses and starting command for {sqlDialect.toUpperCase()} — never executes SQL remotely or validates full DB-specific table schemas. Keywords: {SQL_KEYWORDS.slice(0, 14).join(', ')}...
          </p>
        </div>
      ) : null}

      {/* 5. DEVELOPER UTILITIES */}
      {tab === 'dev' ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Regex Tester */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Regex Tester</h3>
            <div className="flex gap-2">
              <input aria-label="Regex Pattern" value={regexPattern} onChange={(e) => setRegexPattern(e.target.value)} className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
              <input aria-label="Regex Flags" value={regexFlags} onChange={(e) => setRegexFlags(e.target.value)} className="w-16 rounded-lg border border-slate-300 px-2 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
            </div>
            <textarea aria-label="Regex Test String" rows={3} value={regexInput} onChange={(e) => setRegexInput(e.target.value)} className="w-full rounded-xl border border-slate-300 p-2.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
            {regexRes.error ? (
              <p className="text-xs text-rose-600">{regexRes.error}</p>
            ) : (
              <div className="rounded-xl bg-slate-50 p-3 font-mono text-xs dark:bg-slate-950">
                {regexRes.segments.map((seg, i) =>
                  seg.match ? <mark key={i} className="rounded bg-amber-200 px-0.5 text-slate-900">{seg.text}</mark> : <span key={i}>{seg.text}</span>
                )}
                <p className="mt-2 text-[11px] text-slate-500">{regexRes.matches.length} match(es)</p>
              </div>
            )}
            {(() => {
              const explained = explainRegexPattern(regexPattern);
              return explained.length > 0 ? (
                <ul className="flex flex-wrap gap-1.5 text-[11px]">
                  {explained.map((item) => (
                    <li key={item.token} className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 dark:border-slate-700 dark:bg-slate-800">
                      <code>{item.token}</code>: {item.description}
                    </li>
                  ))}
                </ul>
              ) : null;
            })()}
          </div>

          {/* URL & Base64 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">URL &amp; Base64 Encoder / Decoder</h3>
            <textarea aria-label="Encoder Input" rows={3} value={encodeInput} onChange={(e) => setEncodeInput(e.target.value)} className="w-full rounded-xl border border-slate-300 p-2.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
            <div className="flex flex-wrap gap-2 text-xs">
              <button type="button" onClick={() => setEncodeOutput(encodeURIComponent(encodeInput))} className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white">URL Encode</button>
              <button type="button" onClick={() => { try { setEncodeOutput(decodeURIComponent(encodeInput)); } catch { setEncodeOutput('Invalid URL encoding'); } }} className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold dark:border-slate-700">URL Decode</button>
              <button type="button" onClick={() => setEncodeOutput(encodeBase64Utf8(encodeInput))} className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold dark:border-slate-700">Base64 Encode</button>
              <button type="button" onClick={() => { try { setEncodeOutput(decodeBase64Utf8(encodeInput)); } catch { setEncodeOutput('Invalid Base64 input'); } }} className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold dark:border-slate-700">Base64 Decode</button>
            </div>
            {encodeOutput ? <pre className="overflow-x-auto rounded-xl bg-slate-900 p-3 font-mono text-xs text-slate-100">{encodeOutput}</pre> : null}
          </div>

          {/* Text Diff */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Line-by-Line Text Diff</h3>
            <div className="grid grid-cols-2 gap-2">
              <textarea aria-label="Original Text" rows={4} value={devTextA} onChange={(e) => setDevTextA(e.target.value)} className="rounded-xl border border-slate-300 p-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
              <textarea aria-label="Modified Text" rows={4} value={devTextB} onChange={(e) => setDevTextB(e.target.value)} className="rounded-xl border border-slate-300 p-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
            </div>
            <div className="max-h-36 overflow-y-auto rounded-xl border border-slate-200 p-2 font-mono text-xs dark:border-slate-800">
              {diffTextLines(devTextA, devTextB).map((row) => (
                <div key={row.line} className={row.status === 'same' ? 'text-slate-500' : 'bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200'}>
                  L{row.line} [{row.status}]: {row.left} &rarr; {row.right}
                </div>
              ))}
            </div>
          </div>

          {/* Safe Markdown & Word Counter */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Safe Markdown Preview &amp; Word Counter</h3>
              <button type="button" onClick={() => setMdInput(cleanExtraSpacesText(mdInput))} className="text-xs font-semibold text-indigo-600 hover:underline">Clean Spaces</button>
            </div>
            <textarea aria-label="Markdown Input" rows={4} value={mdInput} onChange={(e) => setMdInput(e.target.value)} className="w-full rounded-xl border border-slate-300 p-2.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {textStats.words} words &bull; {textStats.characters} chars &bull; {textStats.lines} lines
            </p>
            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950">
              {mdBlocks.map((b, i) =>
                b.type === 'h1' ? <p key={i} className="text-base font-bold">{b.text}</p>
                : b.type === 'h2' ? <p key={i} className="text-sm font-bold">{b.text}</p>
                : b.type === 'h3' ? <p key={i} className="text-xs font-bold">{b.text}</p>
                : b.type === 'quote' ? <blockquote key={i} className="border-l-2 border-indigo-400 pl-2 italic text-slate-600 dark:text-slate-300">{b.text}</blockquote>
                : b.type === 'code' ? <pre key={i} className="rounded bg-slate-900 p-2 font-mono text-slate-100">{b.text}</pre>
                : b.type === 'li' ? <p key={i}>&bull; {b.text}</p>
                : <p key={i}>{b.text}</p>
              )}
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
        <Link to="/flow" className="hover:underline">Open Formzilo Flow &rarr;</Link>
        <Link to="/all-tools" className="hover:underline">Browse All Tools &rarr;</Link>
      </div>
    </div>
  );
}
