import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowLeftRight, Copy, Download, FileText, RotateCcw } from 'lucide-react';
import { DocumentPrivacyBanner, DocumentToolErrorBoundary } from './DocumentToolShell.jsx';
import {
  TAMIL99_KEYS,
  transliteratePhoneticTamil,
  unicodeToBamini,
  unicodeToTam,
} from '../utils/tamilFontConverter.js';
import {
  analyzeTamilConversionQuality,
  convertTamilPreservingEnglish,
  recoverTamilDocument,
  suggestTamilEncoding,
} from '../utils/languageProductivity.js';
import { TAMIL_CONVERSION_TEST_SAMPLES } from '../data/tamilFonts/index.js';
import { generateFormattedDocxFromText } from '../utils/docxFormatter.js';
import { triggerBlobDownload } from '../utils/download.js';

const CONVERSION_MODES = [
  { id: 'bamini-to-unicode', label: 'Bamini -> Unicode' },
  { id: 'unicode-to-bamini', label: 'Unicode -> Bamini' },
  { id: 'tam-to-unicode', label: 'TAM / TAB / Shree -> Unicode' },
  { id: 'unicode-to-tam', label: 'Unicode -> TAM / TAB' },
  { id: 'phonetic-typing', label: 'Phonetic Tamil Typing (Online)' },
  { id: 'tamil99-typing', label: 'Tamil99 Keyboard Pad' },
];

export function TamilFontConverterTool({ defaultMode = 'bamini-to-unicode' }) {
  const [mode, setMode] = useState(defaultMode);
  const [inputText, setInputText] = useState(
    defaultMode === 'bamini-to-unicode'
      ? 'tzf;fk;'
      : defaultMode === 'phonetic-typing'
        ? 'vanakkam thamizh'
        : 'வணக்கம் தமிழ்'
  );
  const [tamil99Buffer, setTamil99Buffer] = useState('');
  const [preserveEnglish, setPreserveEnglish] = useState(true);
  const [recoveryNote, setRecoveryNote] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode]);

  const suggestion = useMemo(() => suggestTamilEncoding(inputText), [inputText]);

  const outputText = useMemo(() => {
    if (mode === 'bamini-to-unicode' || mode === 'unicode-to-bamini' || mode === 'tam-to-unicode' || mode === 'unicode-to-tam') {
      return convertTamilPreservingEnglish(inputText, mode, preserveEnglish);
    }
    if (mode === 'phonetic-typing') return transliteratePhoneticTamil(inputText);
    return tamil99Buffer;
  }, [mode, inputText, tamil99Buffer, preserveEnglish]);

  const quality = useMemo(
    () => analyzeTamilConversionQuality(inputText, outputText, mode),
    [inputText, outputText, mode]
  );

  const handleCopy = async () => {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  return (
    <DocumentToolErrorBoundary>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <DocumentPrivacyBanner />

        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>
            <strong>Mapping Verification Notice:</strong> Legacy Tamil font tables (Bamini, TAM, TAB, Shree-Tam, Vanavil) are marked <em>needs verification</em>. Remember that legacy fonts must be installed on your computer to display glyphs in Word/PageMaker.
          </span>
        </div>

        {/* Mode Selector */}
        <div className="flex flex-wrap items-center gap-2">
          {CONVERSION_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`min-h-[42px] rounded-xl border px-3 text-xs font-semibold ${
                mode === m.id
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/40">
          <div className="space-y-0.5">
            <p className="text-slate-700 dark:text-slate-200">
              <strong>Detected:</strong> {suggestion.encoding} — {suggestion.reason}
            </p>
            {quality.warnings.map((w, idx) => (
              <p key={idx} className="text-amber-700 dark:text-amber-300">Warning: {w}</p>
            ))}
            {recoveryNote ? (
              <p className="text-emerald-700 dark:text-emerald-300">{recoveryNote}</p>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={preserveEnglish}
                onChange={(e) => setPreserveEnglish(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600"
              />
              Preserve URLs, emails &amp; numbers
            </label>
            <button
              type="button"
              onClick={() => {
                const rec = recoverTamilDocument(inputText, { preservePatterns: preserveEnglish });
                if (rec.appliedMode === 'bamini-to-unicode' || rec.appliedMode === 'tam-to-unicode') {
                  setMode(rec.appliedMode);
                }
                setRecoveryNote(
                  `Document Recovery ran (${rec.detectedEncoding}): ${rec.metrics.graphemes} graphemes, ${rec.metrics.utf8Bytes} UTF-8 bytes.`
                );
              }}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-800 dark:bg-indigo-600"
            >
              Recover Tamil Document
            </button>
          </div>
        </div>

        {mode === 'tamil99-typing' ? (
          <div className="space-y-3">
            <textarea
              aria-label="Tamil99 output box"
              rows={5}
              value={tamil99Buffer}
              onChange={(e) => setTamil99Buffer(e.target.value)}
              placeholder="Tap Tamil99 keys below or type Tamil Unicode..."
              className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
            <div className="flex flex-wrap gap-1.5">
              {TAMIL99_KEYS.map((item) => {
                const insertChar = item.tamil.split('/')[0].trim().replace(/\s*\(.*\)/, '');
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTamil99Buffer((prev) => prev + insertChar)}
                    className="min-h-[40px] rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-xs font-semibold hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800"
                  >
                    {insertChar} <span className="text-[10px] text-slate-400">({item.key})</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="tamil-conv-in" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Source Input
              </label>
              <textarea
                id="tamil-conv-in"
                rows={7}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tamil-conv-out" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Converted Output
              </label>
              <textarea
                id="tamil-conv-out"
                rows={7}
                readOnly
                value={outputText}
                className="w-full rounded-xl border border-indigo-200 bg-slate-50 p-3 text-sm dark:border-indigo-900 dark:bg-slate-950"
              />
            </div>
          </div>
        )}

        {/* Quick Sample Words */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-600 dark:text-slate-300">Test Samples:</span>
          {TAMIL_CONVERSION_TEST_SAMPLES.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                if (mode === 'bamini-to-unicode') setInputText(unicodeToBamini(s.unicode));
                else if (mode === 'tam-to-unicode') setInputText(unicodeToTam(s.unicode));
                else setInputText(s.unicode);
              }}
              className="min-h-[34px] rounded-lg border border-slate-300 bg-white px-2.5 font-medium hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900"
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            {copied ? 'Copied!' : 'Copy Output'}
          </button>
          <button
            type="button"
            onClick={() =>
              triggerBlobDownload(new Blob([outputText], { type: 'text/plain;charset=utf-8' }), 'tamil-converted.txt')
            }
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <Download className="h-4 w-4" aria-hidden="true" /> Download .txt
          </button>
          <button
            type="button"
            onClick={async () => {
              const res = await generateFormattedDocxFromText(outputText || ' ', {
                fontFamily: 'Nirmala UI',
                alignment: 'left',
                firstLineIndentIn: 0,
              });
              triggerBlobDownload(res.blob, 'tamil-converted.docx');
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <FileText className="h-4 w-4" aria-hidden="true" /> Download .docx
          </button>
          {(mode === 'bamini-to-unicode' || mode === 'unicode-to-bamini') ? (
            <button
              type="button"
              onClick={() => {
                setInputText(outputText);
                setMode(mode === 'bamini-to-unicode' ? 'unicode-to-bamini' : 'bamini-to-unicode');
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
            >
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" /> Swap
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => {
              setInputText('');
              setTamil99Buffer('');
            }}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
          </button>
        </div>
      </div>
    </DocumentToolErrorBoundary>
  );
}
