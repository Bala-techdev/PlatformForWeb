import { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Download, Keyboard, RotateCcw } from 'lucide-react';
import { DocumentPrivacyBanner, DocumentToolErrorBoundary } from './DocumentToolShell.jsx';
import {
  ENGLISH_PASSAGES,
  EXAM_TYPING_PRESETS,
  HINDI_PASSAGES,
  TAMIL_PASSAGES,
} from '../data/typingPassages.js';
import {
  evaluateTypingSession,
  generateTypingResultPdf,
  generateTypingResultPngBlob,
  segmentGraphemes,
} from '../utils/typingEngine.js';
import { triggerBlobDownload } from '../utils/download.js';
import { readCompatStorage, writeCompatStorage } from '../utils/localStorageCompat.js';

const HISTORY_KEY = 'formzilo.typing.history.v1';
const LEGACY_HISTORY_KEY = 'examsnap.typing.history.v1';

export function TypingTestTool({ defaultLang = 'en', examMode = false, onTestRunningChange }) {
  const [lang, setLang] = useState(defaultLang);
  const [durationMin, setDurationMin] = useState(examMode ? 10 : 1);
  const [backspaceEnabled, setBackspaceEnabled] = useState(true);
  const [selectedPresetId, setSelectedPresetId] = useState(EXAM_TYPING_PRESETS[0].id);
  const [customPassage, setCustomPassage] = useState('');
  const [useCustom, setUseCustom] = useState(false);
  const [passageIdx, setPassageIdx] = useState(0);
  const [showKeyboardHint, setShowKeyboardHint] = useState(defaultLang !== 'en');

  const [typedText, setTypedText] = useState('');
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState((examMode ? 10 : 1) * 60);

  const [history, setHistory] = useState(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = readCompatStorage(HISTORY_KEY, LEGACY_HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const timerRef = useRef(null);

  useEffect(() => {
    setLang(defaultLang);
    setShowKeyboardHint(defaultLang !== 'en');
  }, [defaultLang]);

  useEffect(() => {
    onTestRunningChange?.(running);
    return () => onTestRunningChange?.(false);
  }, [running, onTestRunningChange]);

  const passages =
    lang === 'ta' ? TAMIL_PASSAGES : lang === 'hi' ? HINDI_PASSAGES : ENGLISH_PASSAGES;
  const targetText = useCustom && customPassage.trim()
    ? customPassage.trim()
    : passages[passageIdx % passages.length];

  const totalDurationSec = Math.max(60, Number(durationMin) * 60);
  const elapsedSec = Math.max(1, totalDurationSec - secondsLeft);

  const stats = useMemo(
    () => evaluateTypingSession({ targetText, typedText, elapsedSeconds: elapsedSec }),
    [targetText, typedText, elapsedSec]
  );

  const finishSession = (finalStats) => {
    setRunning(false);
    setFinished(true);
    clearInterval(timerRef.current);
    const entry = {
      id: Date.now(),
      lang,
      netWpm: finalStats.netWpm,
      accuracy: finalStats.accuracy,
      date: new Date().toLocaleDateString(),
    };
    setHistory((prev) => {
      const next = [entry, ...prev].slice(0, 12);
      writeCompatStorage(HISTORY_KEY, JSON.stringify(next), LEGACY_HISTORY_KEY);
      return next;
    });
  };

  useEffect(() => {
    if (!running) return undefined;
    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          finishSession(
            evaluateTypingSession({
              targetText,
              typedText,
              elapsedSeconds: totalDurationSec,
            })
          );
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const resetTest = (newDurationMin = durationMin) => {
    clearInterval(timerRef.current);
    setRunning(false);
    setFinished(false);
    setTypedText('');
    setSecondsLeft(Math.max(60, Number(newDurationMin) * 60));
  };

  const handleInputChange = (e) => {
    if (finished) return;
    const val = e.target.value;
    if (!running && val.length > 0) {
      setRunning(true);
    }
    setTypedText(val);
    const nextStats = evaluateTypingSession({
      targetText,
      typedText: val,
      elapsedSeconds: elapsedSec,
    });
    if (nextStats.completed) {
      finishSession(nextStats);
    }
  };

  const handleKeyDown = (e) => {
    if (!backspaceEnabled && (e.key === 'Backspace' || e.key === 'Delete')) {
      e.preventDefault();
    }
  };

  const targetGraphemes = useMemo(() => segmentGraphemes(targetText), [targetText]);
  const typedGraphemes = useMemo(() => segmentGraphemes(typedText), [typedText]);

  const activePreset =
    EXAM_TYPING_PRESETS.find((p) => p.id === selectedPresetId) || EXAM_TYPING_PRESETS[0];

  const langLabel = lang === 'ta' ? 'Tamil Unicode' : lang === 'hi' ? 'Hindi Unicode' : 'English';

  return (
    <DocumentToolErrorBoundary>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <DocumentPrivacyBanner />

        {/* Exam Preset Selector */}
        {examMode ? (
          <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs dark:border-amber-900/60 dark:bg-amber-950/30">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-amber-950 dark:text-amber-200">
                Exam Skill-Test Practice Preset (Verify with official notification)
              </span>
              <select
                aria-label="Exam typing preset"
                value={selectedPresetId}
                onChange={(e) => {
                  const p = EXAM_TYPING_PRESETS.find((x) => x.id === e.target.value);
                  setSelectedPresetId(e.target.value);
                  if (p) {
                    setDurationMin(p.durationMinutes);
                    resetTest(p.durationMinutes);
                  }
                }}
                className="min-h-[38px] rounded-lg border border-amber-300 bg-white px-2.5 text-xs dark:border-amber-800 dark:bg-slate-900"
              >
                {EXAM_TYPING_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-amber-900 dark:text-amber-200">
              Benchmark placeholder: <strong>{activePreset.targetWpm} WPM</strong> ({activePreset.keyDepressionsPerHour} KDPH) • Error tolerance {activePreset.maxErrorPercent}% — <em>{activePreset.note}</em>
            </p>
          </div>
        ) : null}

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Typing language"
              value={lang}
              onChange={(e) => {
                setLang(e.target.value);
                setPassageIdx(0);
                resetTest();
              }}
              className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="en">English (20 Passages)</option>
              <option value="ta">Tamil Unicode (10 Passages)</option>
              <option value="hi">Hindi Unicode (10 Passages)</option>
            </select>

            {[1, 3, 5, 10].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setDurationMin(m);
                  resetTest(m);
                }}
                className={`min-h-[42px] rounded-xl border px-3 text-xs font-semibold ${
                  durationMin === m
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {m} min
              </button>
            ))}

            <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 px-3 text-xs font-medium dark:border-slate-700">
              <input
                type="checkbox"
                checked={backspaceEnabled}
                onChange={(e) => setBackspaceEnabled(e.target.checked)}
              />
              <span>Backspace {backspaceEnabled ? 'ON' : 'OFF'}</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setUseCustom((v) => !v)}
              className="min-h-[42px] rounded-xl border border-slate-300 px-3 text-xs font-semibold dark:border-slate-700"
            >
              {useCustom ? 'Use Bank Passage' : 'Custom Text'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPassageIdx((i) => i + 1);
                resetTest();
              }}
              className="min-h-[42px] rounded-xl border border-slate-300 px-3 text-xs font-semibold dark:border-slate-700"
            >
              Next Passage
            </button>
          </div>
        </div>

        {useCustom ? (
          <textarea
            rows={3}
            value={customPassage}
            onChange={(e) => setCustomPassage(e.target.value)}
            placeholder="Paste your custom practice paragraph here..."
            className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-950"
          />
        ) : null}

        {/* Live Metrics */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            {
              label: 'Time Left',
              value: `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`,
            },
            { label: 'Net WPM', value: stats.netWpm },
            { label: 'Gross WPM', value: stats.grossWpm },
            { label: 'Accuracy', value: `${stats.accuracy}%` },
            { label: 'Errors', value: stats.errors },
          ].map((m) => (
            <div
              key={m.label}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-800/40"
            >
              <div className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{m.value}</div>
              <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">{m.label}</div>
            </div>
          ))}
        </div>

        {/* Passage Display */}
        <div
          aria-label="Target passage"
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm leading-relaxed tracking-wide dark:border-slate-800 dark:bg-slate-950"
        >
          {targetGraphemes.map((g, idx) => {
            let cls = 'text-slate-600 dark:text-slate-400';
            if (idx < typedGraphemes.length) {
              cls =
                typedGraphemes[idx] === g
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300';
            } else if (idx === typedGraphemes.length) {
              cls = 'bg-indigo-100 text-indigo-900 underline dark:bg-indigo-900 dark:text-white';
            }
            return (
              <span key={idx} className={cls}>
                {g}
              </span>
            );
          })}
        </div>

        {/* Typing Input */}
        <textarea
          aria-label="Type the passage here"
          rows={4}
          disabled={finished}
          value={typedText}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Click here and start typing — timer starts automatically on your first keystroke..."
          className="w-full rounded-xl border-2 border-indigo-200 bg-white p-3.5 text-sm leading-relaxed focus:border-indigo-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
        />

        {/* Keyboard layout hint toggle for Tamil / Hindi */}
        {lang !== 'en' ? (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setShowKeyboardHint((v) => !v)}
              className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-indigo-600"
            >
              <Keyboard className="h-4 w-4" aria-hidden="true" />
              {showKeyboardHint ? 'Hide Keyboard Layout Hints' : 'Show Keyboard Layout Hints'}
            </button>
            {showKeyboardHint ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
                {lang === 'ta' ? (
                  <p>
                    <strong>Tamil99 Hint:</strong> Vowels sit on left keys (<code>a=அ, q=ஆ, s=இ, w=ஈ, d=உ, e=ஊ, g=எ, t=ஏ, r=ஐ</code>), Pulli <code>் = f</code>, and common consonants sit on <code>h=க, j=ப, k=ம, l=த, ;=ந, n=ல, m=ர</code>.
                  </p>
                ) : (
                  <p>
                    <strong>Hindi Inscript Hint:</strong> Matras sit on the left hand (<code>e=ा, f=ि, r=ी, g=ु, t=ू, s=े, w=ै, d=्</code>) and consonants sit on the right hand (<code>k=क, i=ग, p=च, l=त, n=ल, m=स</code>).
                  </p>
                )}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => resetTest()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset Test
          </button>

          {finished || typedText.length > 10 ? (
            <>
              <button
                type="button"
                onClick={async () => {
                  const blob = await generateTypingResultPngBlob({
                    languageLabel: langLabel,
                    durationMin,
                    stats,
                  });
                  if (blob) triggerBlobDownload(blob, 'formzilo-typing-result.png');
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" aria-hidden="true" /> Result PNG
              </button>
              <button
                type="button"
                onClick={async () => {
                  const bytes = await generateTypingResultPdf({
                    languageLabel: langLabel,
                    durationMin,
                    stats,
                  });
                  triggerBlobDownload(
                    new Blob([bytes], { type: 'application/pdf' }),
                    'formzilo-typing-result.pdf'
                  );
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Award className="h-4 w-4" aria-hidden="true" /> Result PDF
              </button>
            </>
          ) : null}
        </div>

        {/* Local Progress Chart */}
        {history.length > 0 ? (
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Recent Local Typing Progress ({history.length} saved)
            </h3>
            <div className="flex h-24 items-end gap-2">
              {history.slice(0, 10).reverse().map((h) => (
                <div key={h.id} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-[10px] font-bold text-indigo-600">{h.netWpm}</span>
                  <div
                    className="w-full max-w-[28px] rounded-t bg-indigo-500"
                    style={{ height: `${Math.max(12, Math.min(72, h.netWpm))}px` }}
                    title={`${h.netWpm} WPM (${h.accuracy}%)`}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </DocumentToolErrorBoundary>
  );
}
