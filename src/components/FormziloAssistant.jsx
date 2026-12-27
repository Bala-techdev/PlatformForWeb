import { useEffect, useState } from 'react';
import { DiscoveryLink as Link } from './DiscoveryLink.jsx';
import {
  ArrowRight,
  Bot,
  MessageSquare,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  X,
} from 'lucide-react';
import {
  ASSISTANT_AI_ENABLED,
  ASSISTANT_API_ENDPOINT,
  ASSISTANT_GUIDED_ENABLED,
} from '../config/assistantConfig.js';
import {
  runGuidedAssistant,
  sanitizeUserQueryForAi,
  saveAssistantFeedback,
} from '../utils/assistantEngine.js';
import { RuleVerificationBadge } from './RuleVerificationBadge.jsx';
import { readCompatStorage, writeCompatStorage } from '../utils/localStorageCompat.js';

const OPEN_STATE_KEY = 'formzilo.assistantOpen.v1';
const LEGACY_OPEN_STATE_KEY = 'examsnap.assistantOpen.v1';

const QUICK_ACTIONS = [
  { label: 'Resize my photo', query: 'Resize my photo for exam' },
  { label: 'Compress a PDF', query: 'Compress PDF under 200 KB' },
  { label: 'Which size does TNPSC need?', query: 'Which size does tnpsc need?' },
  { label: 'Scan a document', query: 'Scan a document to PDF' },
  { label: 'Set exam reminder', query: 'Set exam deadline reminder' },
  { label: 'Report a problem', query: 'contact report wrong rule' },
];

import { useCopy } from '../locales/useCopy.js';

export function FormziloAssistant() {
  const tr = useCopy();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('guided'); // guided | ai
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState(() => runGuidedAssistant(''));
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [feedbackSent, setFeedbackSent] = useState('');

  useEffect(() => {
    try {
      const saved = readCompatStorage(OPEN_STATE_KEY, LEGACY_OPEN_STATE_KEY);
      if (saved === 'true') setOpen(true);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    writeCompatStorage(OPEN_STATE_KEY, String(open), LEGACY_OPEN_STATE_KEY);
  }, [open]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && open) setOpen(false);
    };
    const onOpenEvent = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('formzilo:open-assistant', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('formzilo:open-assistant', onOpenEvent);
    };
  }, [open]);

  if (!ASSISTANT_GUIDED_ENABLED && !ASSISTANT_AI_ENABLED) {
    return null;
  }

  const askGuided = (text) => {
    setQuery(text);
    setFeedbackSent('');
    setAiError('');
    setResponse(runGuidedAssistant(text));
  };

  const askAssistant = async (e) => {
    e?.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    if (mode !== 'ai' || !ASSISTANT_AI_ENABLED) {
      askGuided(trimmed);
      return;
    }

    setAiLoading(true);
    setAiError('');
    setFeedbackSent('');
    const guidedContext = runGuidedAssistant(trimmed);
    const cleanedQuestion = sanitizeUserQueryForAi(trimmed);

    try {
      const res = await fetch(ASSISTANT_API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: cleanedQuestion,
          contextSnippets: [
            guidedContext.reply,
            ...(guidedContext.actions || []).map((a) => `${a.label}: ${a.to}`),
          ],
          verifiedOnly: Boolean(guidedContext.verification?.status === 'verified'),
        }),
      });
      const data = await res.json();
      if (!res.ok || data?.fallbackToGuided) {
        setAiError(data?.error || 'AI service unavailable; switched to Guided Mode.');
        setMode('guided');
        setResponse(guidedContext);
      } else {
        setResponse({
          mode: 'ai',
          title: 'AI Assistant Answer',
          reply: data.answer || guidedContext.reply,
          actions: guidedContext.actions || [],
          guides: guidedContext.guides || [],
          verification: guidedContext.verification,
          sources: data.sources || [],
          understood: true,
        });
      }
    } catch {
      setAiError('Could not reach AI assistant; using offline Guided Mode.');
      setMode('guided');
      setResponse(guidedContext);
    } finally {
      setAiLoading(false);
    }
  };

  const handleFeedback = (vote) => {
    saveAssistantFeedback(query || response.title, vote);
    setFeedbackSent(vote);
  };

  return (
    <>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={tr("Open Formzilo Assistant")}
          title={tr("Formzilo Assistant")}
          className="fixed bottom-5 right-5 z-[44] hidden h-12 w-12 items-center justify-center rounded-full border border-indigo-200 bg-indigo-600 text-white shadow-lg transition-transform hover:scale-105 hover:bg-indigo-700 md:inline-flex"
        >
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </button>
      ) : null}

      {open ? (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={tr("Formzilo Assistant")}
          className="fixed inset-x-0 bottom-0 z-[55] max-h-[82vh] overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-slate-900 md:inset-x-auto md:bottom-5 md:right-5 md:w-[400px] md:rounded-2xl"
        >
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {tr("Formzilo Assistant")}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {mode === 'ai' ? tr('AI-assisted (verified context only)') : tr('Guided Mode · Works Offline')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {ASSISTANT_AI_ENABLED ? (
                <button
                  type="button"
                  onClick={() => setMode((m) => (m === 'guided' ? 'ai' : 'guided'))}
                  className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  {mode === 'ai' ? tr('Switch to Guided') : tr('Try AI Mode')}
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={tr("Close Formzilo Assistant")}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {/* Quick-action chips */}
            <div className="flex flex-wrap gap-1.5">
              {QUICK_ACTIONS.map((qa) => (
                <button
                  key={qa.label}
                  type="button"
                  onClick={() => askGuided(qa.query)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {tr(qa.label)}
                </button>
              ))}
            </div>

            <form onSubmit={askAssistant} className="flex gap-2">
              <div className="relative flex-1">
                <MessageSquare className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={tr("Ask in English, Tamil, Hindi, Tanglish...")}
                  aria-label={tr("Ask Formzilo Assistant")}
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <button
                type="submit"
                disabled={aiLoading}
                className="min-h-[42px] rounded-xl bg-indigo-600 px-3.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {aiLoading ? '...' : tr('Ask')}
              </button>
            </form>

            {mode === 'ai' ? (
              <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                {tr("AI can make mistakes. Never type Aadhaar, phone, or personal data. Always confirm on the official site.")}
              </p>
            ) : null}
            {aiError ? <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300">{tr(aiError)}</p> : null}

            {/* Response Card */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40 space-y-2.5">
              {response.mode === 'ai' ? (
                <span className="inline-block rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
                  {tr("AI-generated")}
                </span>
              ) : null}

              {response.title ? (
                <p className="text-xs font-bold text-slate-900 dark:text-white">{tr(response.title)}</p>
              ) : null}

              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                {response.mode === 'ai' ? response.reply : tr(response.reply)}
              </p>

              {response.verification ? (
                <RuleVerificationBadge
                  status={response.verification.status}
                  sourceUrl={response.verification.sourceUrl}
                  notificationYear={response.verification.notificationYear}
                  rulesLastVerified={response.verification.rulesLastVerified}
                  monitorLastChecked={response.verification.monitorLastChecked}
                  compact
                />
              ) : null}

              {response.actions?.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {response.actions.map((act) => (
                    <Link
                      key={act.to}
                      to={act.to}
                      onClick={() => setOpen(false)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-700"
                    >
                      <span>{tr.route(act.to, act.label)}</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              ) : null}

              {response.guides?.length > 0 ? (
                <div className="border-t border-slate-200 pt-2 text-[11px] dark:border-slate-700">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">{tr('Related:')} </span>
                  {response.guides.map((g, idx) => (
                    <span key={g.to}>
                      {idx > 0 ? ' • ' : ''}
                      <Link
                        to={g.to}
                        onClick={() => setOpen(false)}
                        className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        {tr.route(g.to, g.label)}
                      </Link>
                    </span>
                  ))}
                </div>
              ) : null}

              <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-[11px] text-slate-500 dark:border-slate-700 dark:text-slate-400">
                <span>{tr('Was this helpful?')}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleFeedback('up')}
                    aria-label={tr("Thumbs up")}
                    className={`rounded p-1 hover:bg-slate-200 dark:hover:bg-slate-700 ${
                      feedbackSent === 'up' ? 'text-emerald-600' : ''
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFeedback('down')}
                    aria-label={tr("Thumbs down")}
                    className={`rounded p-1 hover:bg-slate-200 dark:hover:bg-slate-700 ${
                      feedbackSent === 'down' ? 'text-rose-600' : ''
                    }`}
                  >
                    <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
