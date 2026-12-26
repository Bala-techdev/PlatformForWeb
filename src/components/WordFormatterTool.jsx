import { useActiveWork } from '../hooks/useActiveWork.js';
import { useEffect, useState } from 'react';
import { Download, FileText, Save, Sparkles } from 'lucide-react';
import { FileDropZone } from './FileDropZone.jsx';
import {
  BeforeAfterSizeBar,
  DocumentPrivacyBanner,
  DocumentToolErrorBoundary,
  LargeFileWarning,
  ToolErrorAlert,
  formatBytesCompact,
} from './DocumentToolShell.jsx';
import wordPresetsData from '../data/wordPresets.json';
import {
  formatDocxInPlace,
  generateFormattedDocxFromText,
} from '../utils/docxFormatter.js';
import { analyzeTextScripts, convertDocxToPdf, convertPlainTextToPdf, INDIC_VISUAL_FALLBACK_LIMITATION, loadMammoth } from '../utils/wordToPdf.js';
import { triggerBlobDownload } from '../utils/download.js';
import { readCompatStorage, writeCompatStorage } from '../utils/localStorageCompat.js';
import {
  analyzeWordFormattingLossWarnings,
  buildDocumentBeforeAfterPreview,
  detectParagraphsAndHeadings,
} from '../utils/documentProductivity.js';

const LOCAL_PRESETS_KEY = 'formzilo-word-presets-v1';
const LEGACY_LOCAL_PRESETS_KEY = 'examsnap-word-presets-v1';

export function WordFormatterTool({ defaultPresetId = 'assignment-thesis' }) {
  const [savedPresets, setSavedPresets] = useState(() => {
    const builtIn = wordPresetsData.presets || [];
    if (typeof window === 'undefined') return builtIn;
    try {
      const raw = readCompatStorage(LOCAL_PRESETS_KEY, LEGACY_LOCAL_PRESETS_KEY);
      if (!raw) return builtIn;
      const custom = JSON.parse(raw);
      return Array.isArray(custom) ? [...builtIn, ...custom] : builtIn;
    } catch {
      return builtIn;
    }
  });

  const initialPreset =
    savedPresets.find((p) => p.id === defaultPresetId) || savedPresets[0] || {};

  const [selectedPresetId, setSelectedPresetId] = useState(initialPreset.id || 'assignment-thesis');
  const [alignment, setAlignment] = useState(initialPreset.alignment || 'justify');
  const [fontFamily, setFontFamily] = useState(initialPreset.fontFamily || 'Times New Roman');
  const [fontSizePt, setFontSizePt] = useState(initialPreset.fontSizePt || 12);
  const [lineSpacing, setLineSpacing] = useState(initialPreset.lineSpacing || 1.5);
  const [spaceAfterPt, setSpaceAfterPt] = useState(initialPreset.spaceAfterPt ?? 8);
  const [firstLineIndentIn, setFirstLineIndentIn] = useState(
    initialPreset.firstLineIndentIn ?? 0.5
  );
  const [marginIn, setMarginIn] = useState(initialPreset.marginIn ?? 1);
  const [pageNumbers, setPageNumbers] = useState(Boolean(initialPreset.pageNumbers));
  const [cleanExtraSpaces, setCleanExtraSpaces] = useState(true);
  const [cleanBlankLines, setCleanBlankLines] = useState(true);

  const [file, setFile] = useState(null);
  const [docxBuffer, setDocxBuffer] = useState(null);
  const [rawText, setRawText] = useState('');
  const [beforeText, setBeforeText] = useState('');
  const [afterText, setAfterText] = useState('');
  const [resultBlob, setResultBlob] = useState(null);
  const [stats, setStats] = useState(null);
  const [customPresetName, setCustomPresetName] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [pdfNotice, setPdfNotice] = useState('');
  useActiveWork(
    'word-formatter',
    Boolean(processing || file || rawText.trim() || resultBlob),
    processing ? 'processing' : 'retained-result'
  );

  useEffect(() => {
    const match = savedPresets.find((p) => p.id === defaultPresetId);
    if (match) applyPreset(match);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultPresetId]);

  const applyPreset = (preset) => {
    setSelectedPresetId(preset.id);
    setAlignment(preset.alignment || 'justify');
    setFontFamily(preset.fontFamily || 'Times New Roman');
    setFontSizePt(preset.fontSizePt || 12);
    setLineSpacing(preset.lineSpacing || 1.5);
    setSpaceAfterPt(preset.spaceAfterPt ?? 8);
    setFirstLineIndentIn(preset.firstLineIndentIn ?? 0);
    setMarginIn(preset.marginIn ?? 1);
    setPageNumbers(Boolean(preset.pageNumbers));
    setCleanExtraSpaces(preset.cleanExtraSpaces !== false);
    setCleanBlankLines(preset.cleanBlankLines !== false);
  };

  const handleFilesSelected = async (incoming) => {
    setError('');
    setResultBlob(null);
    const chosen = incoming[0];
    if (!chosen) return;
    if (!chosen.name.toLowerCase().endsWith('.docx')) {
      setError('Please upload a .docx file or paste plain text below.');
      return;
    }
    setFile(chosen);
    const buf = await chosen.arrayBuffer();
    setDocxBuffer(buf);
    try {
      const mammoth = await loadMammoth();
      const { value } = await mammoth.extractRawText({ arrayBuffer: buf });
      setBeforeText(value || '');
    } catch {
      setBeforeText('');
    }
  };

  const handleSaveCustomPreset = () => {
    const name = customPresetName.trim();
    if (!name) return;
    const newPreset = {
      id: `custom-${Date.now()}`,
      name,
      description: `${fontFamily} ${fontSizePt}pt, ${lineSpacing}x, ${alignment}`,
      fontFamily,
      fontSizePt: Number(fontSizePt),
      lineSpacing: Number(lineSpacing),
      spaceAfterPt: Number(spaceAfterPt),
      alignment,
      firstLineIndentIn: Number(firstLineIndentIn),
      marginIn: Number(marginIn),
      pageNumbers,
      cleanExtraSpaces,
      cleanBlankLines,
    };
    const next = [...savedPresets, newPreset];
    setSavedPresets(next);
    setSelectedPresetId(newPreset.id);
    setCustomPresetName('');
    const customOnly = next.filter(
      (p) => !(wordPresetsData.presets || []).some((b) => b.id === p.id)
    );
    writeCompatStorage(LOCAL_PRESETS_KEY, JSON.stringify(customOnly), LEGACY_LOCAL_PRESETS_KEY);
  };

  const getCurrentOptions = () => ({
    alignment,
    fontFamily,
    fontSizePt: Number(fontSizePt) || 12,
    lineSpacing: Number(lineSpacing) || 1.5,
    spaceAfterPt: Number(spaceAfterPt) || 0,
    firstLineIndentIn: Number(firstLineIndentIn) || 0,
    marginIn: Number(marginIn) || 1,
    pageNumbers,
    cleanExtraSpaces,
    cleanBlankLines,
  });

  const handleFormat = async () => {
    setError('');
    if (!docxBuffer && !rawText.trim()) {
      setError('Please upload a .docx file or paste text to format.');
      return;
    }
    setProcessing(true);
    try {
      const opts = getCurrentOptions();
      if (docxBuffer) {
        const res = await formatDocxInPlace(docxBuffer, opts);
        setResultBlob(res.blob);
        setAfterText(res.afterText);
        setStats(res.stats);
      } else {
        setBeforeText(rawText);
        const res = await generateFormattedDocxFromText(rawText, opts);
        setResultBlob(res.blob);
        setAfterText(res.afterText);
        setStats(res.stats);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Formatting failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadPdf = async () => {
    setError('');
    setPdfNotice('');
    try {
      const opts = getCurrentOptions();
      const mappedFont =
        fontFamily.includes('Times') || fontFamily.includes('Georgia') ? 'times' : 'helvetica';
      let pdfBytes;
      if (resultBlob) {
        const out = await convertDocxToPdf(await resultBlob.arrayBuffer(), {
          pageSize: 'a4',
          marginPt: Math.round(opts.marginIn * 72),
          fontFamily: mappedFont,
          fontSizePt: opts.fontSizePt,
          lineHeightRatio: opts.lineSpacing,
          alignment: opts.alignment,
        });
        pdfBytes = out.pdfBytes;
        if (out.renderMode === 'visual-fallback') {
          setPdfNotice(out.limitations || INDIC_VISUAL_FALLBACK_LIMITATION);
        }
      } else {
        const sourceText = afterText || rawText;
        const scriptInfo = analyzeTextScripts(sourceText);
        pdfBytes = await convertPlainTextToPdf(sourceText, {
          pageSize: 'a4',
          marginPt: Math.round(opts.marginIn * 72),
          fontFamily: mappedFont,
          fontSizePt: opts.fontSizePt,
          lineHeightRatio: opts.lineSpacing,
          alignment: opts.alignment,
        });
        if (scriptInfo.needsVisualIndicRendering) {
          setPdfNotice(INDIC_VISUAL_FALLBACK_LIMITATION);
        }
      }
      const base = file ? file.name.replace(/\.docx$/i, '') : 'formatted-document';
      triggerBlobDownload(new Blob([pdfBytes], { type: 'application/pdf' }), `${base}.pdf`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF export failed.');
    }
  };

  const resetAll = () => {
    setFile(null);
    setDocxBuffer(null);
    setRawText('');
    setBeforeText('');
    setAfterText('');
    setResultBlob(null);
    setStats(null);
    setError('');
    setPdfNotice('');
  };

  return (
    <DocumentToolErrorBoundary>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <DocumentPrivacyBanner />

        {/* Presets */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Formatting Presets
          </span>
          <div className="flex flex-wrap gap-2">
            {savedPresets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  selectedPresetId === preset.id
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        {/* Upload DOCX or Paste Text */}
        <FileDropZone
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          multiple={false}
          enablePaste={false}
          onFiles={handleFilesSelected}
          label="Drop a .docx file here (preserves images) or paste text below"
          hint="Edits DOCX XML locally via JSZip • Falls back cleanly for plain text"
        />

        <LargeFileWarning fileSizeBytes={file?.size} />

        {file ? (
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/50">
            <span className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
              <FileText className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              {file.name} ({formatBytesCompact(file.size)})
            </span>
            <button type="button" onClick={resetAll} className="font-semibold text-rose-600">
              Clear
            </button>
          </div>
        ) : (
          <div>
            <label htmlFor="wf-paste-text" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Or paste raw document text
            </label>
            <textarea
              id="wf-paste-text"
              rows={5}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste your essay, assignment, or formal letter text here..."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-3 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            />
          </div>
        )}

        {/* Controls Grid */}
        <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div>
            <label htmlFor="wf-align" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Alignment
            </label>
            <select
              id="wf-align"
              value={alignment}
              onChange={(e) => setAlignment(e.target.value)}
              className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="justify">Justify (Both Edges)</option>
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </div>

          <div>
            <label htmlFor="wf-font" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Font Family
            </label>
            <select
              id="wf-font"
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
              className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="Times New Roman">Times New Roman</option>
              <option value="Calibri">Calibri</option>
              <option value="Arial">Arial</option>
              <option value="Georgia">Georgia</option>
              <option value="Nirmala UI">Nirmala UI (Tamil/Hindi)</option>
              <option value="Latha">Latha (Tamil)</option>
            </select>
          </div>

          <div>
            <label htmlFor="wf-size" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Font Size (pt)
            </label>
            <input
              id="wf-size"
              type="number"
              min={8}
              max={24}
              step={0.5}
              value={fontSizePt}
              onChange={(e) => setFontSizePt(e.target.value)}
              className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div>
            <label htmlFor="wf-linespacing" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Line Spacing
            </label>
            <select
              id="wf-linespacing"
              value={lineSpacing}
              onChange={(e) => setLineSpacing(Number(e.target.value))}
              className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <option value={1}>1.0 (Single)</option>
              <option value={1.15}>1.15</option>
              <option value={1.5}>1.5 (Academic)</option>
              <option value={2}>2.0 (Double)</option>
            </select>
          </div>

          <div>
            <label htmlFor="wf-spaceafter" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Paragraph After (pt)
            </label>
            <input
              id="wf-spaceafter"
              type="number"
              min={0}
              max={24}
              value={spaceAfterPt}
              onChange={(e) => setSpaceAfterPt(e.target.value)}
              className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div>
            <label htmlFor="wf-indent" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              First-Line Indent (in)
            </label>
            <select
              id="wf-indent"
              value={firstLineIndentIn}
              onChange={(e) => setFirstLineIndentIn(Number(e.target.value))}
              className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <option value={0}>None (0 in)</option>
              <option value={0.25}>0.25 in</option>
              <option value={0.5}>0.5 in (Standard)</option>
            </select>
          </div>

          <div>
            <label htmlFor="wf-margin" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Page Margins (in)
            </label>
            <select
              id="wf-margin"
              value={marginIn}
              onChange={(e) => setMarginIn(Number(e.target.value))}
              className="mt-1 min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <option value={0.5}>Narrow (0.5 in)</option>
              <option value={0.75}>Moderate (0.75 in)</option>
              <option value={1}>Normal (1.0 in)</option>
              <option value={1.25}>Wide (1.25 in)</option>
            </select>
          </div>

          <div className="flex flex-col justify-center gap-1.5 text-xs">
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={pageNumbers} onChange={(e) => setPageNumbers(e.target.checked)} />
              <span>Add Page Numbers</span>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={cleanExtraSpaces} onChange={(e) => setCleanExtraSpaces(e.target.checked)} />
              <span>Remove Extra Spaces</span>
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input type="checkbox" checked={cleanBlankLines} onChange={(e) => setCleanBlankLines(e.target.checked)} />
              <span>Remove Blank Lines</span>
            </label>
          </div>
        </div>

        {/* Save Custom Preset */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <input
            type="text"
            value={customPresetName}
            onChange={(e) => setCustomPresetName(e.target.value)}
            placeholder="Custom preset name (saved locally)..."
            className="min-h-[40px] flex-1 rounded-xl border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-900"
          />
          <button
            type="button"
            onClick={handleSaveCustomPreset}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            Save Preset
          </button>
        </div>

        <button
          type="button"
          disabled={processing}
          onClick={handleFormat}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {processing ? 'Formatting Document...' : 'Apply Formatting'}
        </button>

        <ToolErrorAlert error={error} />

        {resultBlob ? (
          <div className="space-y-4">
            <BeforeAfterSizeBar
              originalBytes={file?.size}
              resultBytes={resultBlob.size}
              extraLabel={
                stats
                  ? `Cleaned ${stats.spacesCleaned} space runs • Removed ${stats.blankRemoved} blank lines`
                  : undefined
              }
              onReset={resetAll}
            />

            {/* Before / After Text Preview */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
                <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Before (Raw)
                </p>
                <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap text-xs text-slate-600 dark:text-slate-400">
                  {beforeText.slice(0, 1800) || '(Uploaded DOCX)'}
                </pre>
              </div>
              <div className="rounded-xl border border-indigo-200 bg-white p-3 dark:border-indigo-900 dark:bg-slate-900">
                <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  After ({fontFamily} {fontSizePt}pt • {alignment})
                </p>
                <div
                  style={{
                    fontFamily,
                    textAlign: alignment === 'justify' ? 'justify' : alignment,
                    lineHeight: lineSpacing,
                  }}
                  className="max-h-48 overflow-y-auto whitespace-pre-wrap text-xs text-slate-800 dark:text-slate-200"
                >
                  {afterText.slice(0, 1800)}
                </div>
              </div>
            </div>

            {(() => {
              const docSummary = buildDocumentBeforeAfterPreview(beforeText, afterText);
              const { headings } = detectParagraphsAndHeadings(afterText);
              const lossWarnings = analyzeWordFormattingLossWarnings({
                fromPlainText: !docxBuffer,
                fontFamily,
              });
              return (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs space-y-1 dark:border-slate-800 dark:bg-slate-800/40">
                  <p className="text-slate-700 dark:text-slate-200">
                    <strong>Summary:</strong> {docSummary.wordsBefore} → {docSummary.wordsAfter} words &middot; {docSummary.paragraphsAfter} paragraph(s) &middot; {headings.length} heading(s) detected
                  </p>
                  {headings.length > 0 ? (
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                      Outline: {headings.slice(0, 6).map((h) => h.title).join(' · ')}
                    </p>
                  ) : null}
                  {lossWarnings.map((w, idx) => (
                    <p key={idx} className="text-[11px] text-amber-700 dark:text-amber-300">
                      Note: {w}
                    </p>
                  ))}
                </div>
              );
            })()}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  const base = file ? file.name.replace(/\.docx$/i, '') : 'formatted-document';
                  triggerBlobDownload(resultBlob, `${base}-formatted.docx`);
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Formatted DOCX
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download as PDF
              </button>
            </div>
            {pdfNotice ? (
              <p
                role="note"
                className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100"
              >
                {pdfNotice}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </DocumentToolErrorBoundary>
  );
}
