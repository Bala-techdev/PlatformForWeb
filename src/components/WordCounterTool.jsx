import { useActiveWork } from '../hooks/useActiveWork.js';
import { useMemo, useState } from 'react';
import { Copy, Download, RotateCcw } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage.js';
import { getLocaleMessages } from '../utils/i18nHelpers.js';
import { DocumentPrivacyBanner, DocumentToolErrorBoundary } from './DocumentToolShell.jsx';
import {
  analyzeTextStats,
  cleanExtraSpacesText,
  convertTextCase,
  extractEmailsFromText,
  extractNumbersFromText,
  fixPdfLineBreaksText,
  removeBlankLinesText,
  removeDuplicateLinesText,
  sortLinesText,
} from '../utils/wordCounter.js';
import { triggerBlobDownload } from '../utils/download.js';
import {
  APPLICATION_TEXT_LIMITS,
  analyzeUnicodeMetrics,
  cleanTextWithPreview,
} from '../utils/languageProductivity.js';

const WORD_MODE_META = {
  words: {
    label: 'Word & Paragraph Counter',
    guidance: 'Count words, characters, sentences, paragraphs, and reading time locally.',
  },
  characters: {
    label: 'Character & UTF-8 Byte Counter',
    guidance: 'Characters, grapheme clusters, UTF-16 units, and UTF-8 bytes are highlighted for form limits.',
  },
  cleaner: {
    label: 'Text Cleaner',
    guidance: 'Use Clean Extra Spaces, Remove Blank Lines, Remove Duplicate Lines, or Preview Safe Cleanup below.',
  },
  case: {
    label: 'Case Converter',
    guidance: 'Switch your text between Sentence case, Title Case, UPPERCASE, and lowercase in one click.',
  },
  'line-breaks': {
    label: 'Remove PDF & Manual Line Breaks',
    guidance: 'Use Fix PDF Line Breaks to rejoin wrapped lines while keeping real paragraphs intact.',
  },
};

export function WordCounterTool({ defaultMode = 'words' }) {
  const { language } = useLanguage();
  const localeMsg = getLocaleMessages(language);
  const modeMeta = WORD_MODE_META[defaultMode] || WORD_MODE_META.words;
  const [text, setText] = useState('');
  const [wordLimit, setWordLimit] = useState('');
  const [appPresetId, setAppPresetId] = useState('none');
  const [cleanupPreview, setCleanupPreview] = useState(null);
  const [extractedList, setExtractedList] = useState(null);
  const [copied, setCopied] = useState(false);
  useActiveWork('word-counter', Boolean(text.trim()), 'unsaved-input');

  const stats = useMemo(() => analyzeTextStats(text), [text]);
  const unicodeMetrics = useMemo(() => analyzeUnicodeMetrics(text), [text]);
  const appPreset = APPLICATION_TEXT_LIMITS.find((p) => p.id === appPresetId) || APPLICATION_TEXT_LIMITS[0];
  const presetActual = appPreset.unit === 'bytes' ? unicodeMetrics.utf8Bytes : unicodeMetrics.graphemes;
  const limitNum = Number.parseInt(wordLimit, 10);
  const hasLimit = Number.isFinite(limitNum) && limitNum > 0;

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <DocumentToolErrorBoundary>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <DocumentPrivacyBanner />
        <div
          role="status"
          className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5 text-xs text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200"
        >
          <strong>Active mode: {modeMeta.label}</strong> — {modeMeta.guidance}
        </div>

        {/* Live Counters (grapheme-aware via Intl.Segmenter) */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Words', value: stats.words },
            { label: 'Characters', value: stats.charactersWithSpaces },
            { label: 'No Spaces', value: stats.charactersNoSpaces },
            { label: 'Sentences', value: stats.sentences },
            { label: 'Paragraphs', value: stats.paragraphs },
            { label: 'Read Time', value: `${stats.readingMinutes} min` },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`rounded-xl border p-3 text-center ${
                defaultMode === 'characters' && stat.label.startsWith('Char')
                  ? 'border-indigo-400 bg-indigo-50/70 dark:border-indigo-700 dark:bg-indigo-950/40'
                  : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/50'
              }`}
            >
              <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                {stat.value}
              </div>
              <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Unicode / Byte Metrics & Application Limit Preset */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex flex-wrap gap-3 text-slate-700 dark:text-slate-200">
            <span>Graphemes: <strong>{unicodeMetrics.graphemes}</strong></span>
            <span>UTF-16 Units: <strong>{unicodeMetrics.utf16Units}</strong></span>
            <span>UTF-8 Bytes: <strong>{unicodeMetrics.utf8Bytes}</strong></span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="wc-app-limit" className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
              App Limit:
            </label>
            <select
              id="wc-app-limit"
              value={appPresetId}
              onChange={(e) => setAppPresetId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
            >
              {APPLICATION_TEXT_LIMITS.map((p) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
            {appPreset.max > 0 ? (
              <span className={`text-[11px] font-semibold ${presetActual > appPreset.max ? 'text-rose-600' : 'text-emerald-600'}`}>
                {presetActual}/{appPreset.max} {appPreset.unit}
              </span>
            ) : null}
          </div>
        </div>

        {/* Optional Target Word Limit */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label htmlFor="wc-limit" className="font-semibold text-slate-700 dark:text-slate-300">
            Target Word Limit (optional):
          </label>
          <input
            id="wc-limit"
            type="number"
            min={1}
            value={wordLimit}
            onChange={(e) => setWordLimit(e.target.value)}
            placeholder="e.g. 500"
            className="min-h-[40px] w-28 rounded-lg border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-900"
          />
          {hasLimit ? (
            <span
              className={`font-semibold ${
                stats.words > limitNum ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {stats.words > limitNum
                ? `${stats.words - limitNum} words over limit`
                : `${limitNum - stats.words} words remaining`}
            </span>
          ) : null}
        </div>

        <textarea
          aria-label="Enter or paste text to count and clean"
          rows={9}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setExtractedList(null);
          }}
          placeholder="Type or paste English, Tamil, or Hindi text here..."
          className="w-full rounded-xl border border-slate-300 bg-white p-4 text-sm leading-relaxed text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
        />

        {/* Keyword Density */}
        {stats.topKeywords.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-600 dark:text-slate-300">Top Keywords:</span>
            {stats.topKeywords.map((kw) => (
              <span
                key={kw.word}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 dark:border-slate-700 dark:bg-slate-800"
              >
                {kw.word}: <strong>{kw.count}</strong> ({kw.percent}%)
              </span>
            ))}
          </div>
        ) : null}

        {/* Quick Cleaner & Case Actions */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setText((t) => cleanExtraSpacesText(t))}
            className={`min-h-[44px] rounded-xl border px-3.5 text-xs font-semibold hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 ${
              defaultMode === 'cleaner'
                ? 'border-indigo-500 bg-indigo-50 text-indigo-800 dark:border-indigo-600 dark:bg-indigo-950/40'
                : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700'
            }`}
          >
            Clean Extra Spaces
          </button>
          <button
            type="button"
            onClick={() => setText((t) => removeBlankLinesText(t))}
            className={`min-h-[44px] rounded-xl border px-3.5 text-xs font-semibold hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 ${
              defaultMode === 'cleaner' || defaultMode === 'line-breaks'
                ? 'border-indigo-500 bg-indigo-50 text-indigo-800 dark:border-indigo-600 dark:bg-indigo-950/40'
                : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700'
            }`}
          >
            Remove Blank Lines
          </button>
          <button
            type="button"
            onClick={() => setText((t) => removeDuplicateLinesText(t))}
            className={`min-h-[44px] rounded-xl border px-3.5 text-xs font-semibold hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 ${
              defaultMode === 'cleaner'
                ? 'border-indigo-500 bg-indigo-50 text-indigo-800 dark:border-indigo-600 dark:bg-indigo-950/40'
                : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700'
            }`}
          >
            Remove Duplicate Lines
          </button>
          <button
            type="button"
            onClick={() => setText((t) => sortLinesText(t, false))}
            className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            Sort Lines A–Z
          </button>
          <button
            type="button"
            onClick={() => setText((t) => fixPdfLineBreaksText(t))}
            className={`min-h-[44px] rounded-xl border px-3.5 text-xs font-semibold hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 ${
              defaultMode === 'line-breaks'
                ? 'border-indigo-500 bg-indigo-50 text-indigo-800 dark:border-indigo-600 dark:bg-indigo-950/40'
                : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700'
            }`}
          >
            Fix PDF Line Breaks
          </button>
          <button
            type="button"
            onClick={() => setText((t) => convertTextCase(t, 'sentence'))}
            className={`min-h-[44px] rounded-xl border px-3.5 text-xs font-semibold hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 ${
              defaultMode === 'case'
                ? 'border-indigo-500 bg-indigo-50 text-indigo-800 dark:border-indigo-600 dark:bg-indigo-950/40'
                : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700'
            }`}
          >
            Sentence case
          </button>
          <button
            type="button"
            onClick={() => setText((t) => convertTextCase(t, 'title'))}
            className={`min-h-[44px] rounded-xl border px-3.5 text-xs font-semibold hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 ${
              defaultMode === 'case'
                ? 'border-indigo-500 bg-indigo-50 text-indigo-800 dark:border-indigo-600 dark:bg-indigo-950/40'
                : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700'
            }`}
          >
            Title Case
          </button>
          <button
            type="button"
            onClick={() => setText((t) => convertTextCase(t, 'upper'))}
            className={`min-h-[44px] rounded-xl border px-3.5 text-xs font-semibold hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 ${
              defaultMode === 'case'
                ? 'border-indigo-500 bg-indigo-50 text-indigo-800 dark:border-indigo-600 dark:bg-indigo-950/40'
                : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700'
            }`}
          >
            UPPERCASE
          </button>
          <button
            type="button"
            onClick={() => setText((t) => convertTextCase(t, 'lower'))}
            className={`min-h-[44px] rounded-xl border px-3.5 text-xs font-semibold hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 ${
              defaultMode === 'case'
                ? 'border-indigo-500 bg-indigo-50 text-indigo-800 dark:border-indigo-600 dark:bg-indigo-950/40'
                : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700'
            }`}
          >
            lowercase
          </button>
          <button
            type="button"
            onClick={() => setCleanupPreview(cleanTextWithPreview(text))}
            className="min-h-[44px] rounded-xl border border-indigo-300 bg-indigo-50 px-3.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200"
          >
            Preview Safe Cleanup
          </button>
          <button
            type="button"
            onClick={() =>
              setExtractedList({ label: 'Extracted Emails', items: extractEmailsFromText(text) })
            }
            className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            Extract Emails
          </button>
          <button
            type="button"
            onClick={() =>
              setExtractedList({ label: 'Extracted Numbers', items: extractNumbersFromText(text) })
            }
            className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            Extract Numbers
          </button>
        </div>

        {cleanupPreview ? (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 text-xs space-y-2 dark:border-indigo-900 dark:bg-indigo-950/30">
            <p className="font-semibold text-indigo-900 dark:text-indigo-200">
              Safe Cleanup Preview (preserves paragraphs &amp; abbreviations): {cleanupPreview.changed ? `${cleanupPreview.charsDelta >= 0 ? '+' : ''}${cleanupPreview.charsDelta} chars, ${cleanupPreview.linesBefore} → ${cleanupPreview.linesAfter} lines` : 'No changes needed'}
            </p>
            {cleanupPreview.changed ? (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setText(cleanupPreview.after);
                    setCleanupPreview(null);
                  }}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700"
                >
                  Apply Cleanup
                </button>
                <button
                  type="button"
                  onClick={() => setCleanupPreview(null)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  Dismiss
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {extractedList ? (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 text-xs dark:border-indigo-900 dark:bg-indigo-950/30">
            <p className="font-semibold text-indigo-900 dark:text-indigo-200">
              {extractedList.label} ({extractedList.items.length}):
            </p>
            <p className="mt-1 break-all text-slate-700 dark:text-slate-300">
              {extractedList.items.length > 0 ? extractedList.items.join(', ') : 'None found.'}
            </p>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={!text}
            onClick={handleCopy}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            {copied ? 'Copied!' : 'Copy Text'}
          </button>
          <button
            type="button"
            disabled={!text}
            onClick={() =>
              triggerBlobDownload(new Blob([text], { type: 'text/plain;charset=utf-8' }), 'cleaned-text.txt')
            }
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download .txt
          </button>
          <button
            type="button"
            onClick={() => {
              setText('');
              setExtractedList(null);
            }}
            aria-label={localeMsg.clearSessionLabel}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>
    </DocumentToolErrorBoundary>
  );
}
