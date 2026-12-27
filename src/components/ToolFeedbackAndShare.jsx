import { useCopy } from '../locales/useCopy.js';
import { useEffect, useState } from 'react';
import { Check, Copy, Share2, ThumbsDown, ThumbsUp } from 'lucide-react';
import { loadToolRatings, saveToolRating } from '../utils/historyStore.js';
import { useLanguage } from '../hooks/useLanguage.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';

/**
 * Share widget (WhatsApp, Telegram, Copy Link) + localStorage "Was this helpful?" widget.
 */
export function ToolFeedbackAndShare({ toolId, shareTitle, sharePath = '/' }) {
  const tr = useCopy();
  const { t, language } = useLanguage();
  const ui = t.examUi || {};

  const [copied, setCopied] = useState(false);
  const [vote, setVote] = useState(() => loadToolRatings()?.[toolId]?.vote || null);

  useEffect(() => {
    setVote(loadToolRatings()?.[toolId]?.vote || null);
  }, [toolId]);

  const url = `${SITE_ORIGIN}${sharePath.startsWith('/') ? sharePath : `/${sharePath}`}`;
  const encodedUrl = encodeURIComponent(url);
  const shareMessage = language === 'ta'
    ? `${shareTitle} — Formzilo கருவி; உங்கள் உலாவியிலேயே இயங்குகிறது:`
    : `${shareTitle} — 100% browser-local Formzilo tool:`;
  const encodedText = encodeURIComponent(shareMessage);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleVote = (choice) => {
    saveToolRating(toolId, choice);
    setVote(choice);
  };

  return (
    <section
      data-no-print="true"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
      aria-label={tr("Share and Feedback")}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        {/* Helpful Rating */}
        <div className="space-y-2">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            {ui.helpfulQuestion || tr("Was this tool helpful?")}
          </p>
          {vote ? (
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {ui.helpfulThanks || tr("Thanks for your feedback (saved locally in your browser).")}
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleVote('yes')}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <ThumbsUp className="h-4 w-4" aria-hidden="true" />
                <span>{ui.helpfulYes || tr("Yes, worked cleanly")}</span>
              </button>
              <button
                type="button"
                onClick={() => handleVote('no')}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-amber-400 hover:bg-amber-50 hover:text-amber-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <ThumbsDown className="h-4 w-4" aria-hidden="true" />
                <span>{ui.helpfulNo || tr("Needs improvement")}</span>
              </button>
            </div>
          )}
        </div>

        {/* Share Buttons */}
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{ui.shareLabel || tr("Share this tool")}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href={`https://wa.me/?text=${encodedText}%20${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              WhatsApp
            </a>
            <a
              href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100 dark:border-sky-900 dark:bg-sky-950/60 dark:text-sky-300"
            >
              Telegram
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>{tr("Copied!")}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tr("Copy Link")}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
