import { useCopy } from '../locales/useCopy.js';
import { translateContent } from '../locales/translateContent.js';
import { DiscoveryLink } from './DiscoveryLink.jsx';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Info,
  Scale,
  ShieldCheck,
} from 'lucide-react';

/**
 * Safely renders inline Markdown backtick spans as React <code> elements
 * without dangerouslySetInnerHTML, preserving functional code examples and links.
 */
export function renderInlineCode(text) {
  const source = String(text || '');
  const codeRe = /`([^`\n]+)`/g;
  const parts = [];
  let lastIndex = 0;
  let match;
  let keyIdx = 0;

  while ((match = codeRe.exec(source)) !== null) {
    if (match.index > lastIndex) {
      parts.push(source.slice(lastIndex, match.index));
    }
    parts.push(
      <code
        key={`inline-code-${keyIdx++}`}
        className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.9em] text-slate-800 dark:bg-slate-800 dark:text-slate-200"
      >
        {match[1]}
      </code>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex === 0) return source;
  if (lastIndex < source.length) {
    parts.push(source.slice(lastIndex));
  }
  return parts;
}

/**
 * Reusable original editorial guide & FAQ block for standalone tool pages.
 * Renders What It Does, Step-by-Step instructions, Honest Limitations,
 * Mode Comparison table, Tips & Privacy, and an accessible FAQ Accordion.
 */
export function ToolEditorialSection({ content: sourceContent, localize = false }) {
  const tr = useCopy();
  const tx = localize ? tr : text => text;
  const content = localize ? translateContent(sourceContent, tr) : sourceContent;
  const InternalLink = localize ? DiscoveryLink : Link;
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  if (!content) return null;

  return (
    <section data-seo-content className="space-y-6">
      {content.whyAndWhen || content.whatItDoes ? (
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <Info className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2>{content.whyAndWhen ? tx("Why & When to Use This Tool") : tx("What This Tool Does")}</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {renderInlineCode(content.whyAndWhen || content.whatItDoes)}
          </p>
        </article>
      ) : null}

      {Array.isArray(content.formatComparison) && content.formatComparison.length > 0 ? (
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <Scale className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2>{content.comparisonTitle || tx('Format & Feature Comparison')}</h2>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[460px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2.5 pr-4 font-semibold">{tx("Feature")}</th>
                  <th className="py-2.5 pr-4 font-semibold">{content.inputLabel || tx('Input')}</th>
                  <th className="py-2.5 font-semibold">{content.outputLabel || tx('Output')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {content.formatComparison.map((row) => (
                  <tr key={row.aspect}>
                    <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                      {row.aspect}
                    </td>
                    <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">{row.inputValue}</td>
                    <td className="py-3 text-slate-700 dark:text-slate-300">{row.outputValue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        {Array.isArray(content.steps) && content.steps.length > 0 ? (
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <BookOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <h2>{content.howToTitle}</h2>
            </div>
            <ol className="workspace-steps mt-4 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {content.steps.map((step) => (
                <li key={step}>{renderInlineCode(step)}</li>
              ))}
            </ol>
          </article>
        ) : null}

        {Array.isArray(content.guidancePoints) && content.guidancePoints.length > 0 ? (
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <h2>{content.guidanceTitle}</h2>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {content.guidancePoints.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                  <span>{renderInlineCode(point)}</span>
                </li>
              ))}
            </ul>
          </article>
        ) : null}
      </div>

      {Array.isArray(content.commonMistakes) && content.commonMistakes.length > 0 ? (
        <article className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5 shadow-sm dark:border-rose-900/50 dark:bg-rose-950/20 sm:p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-rose-950 dark:text-rose-200">
            <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            <h2>{tx("Common Mistakes to Avoid")}</h2>
          </div>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-rose-900/90 dark:text-rose-200/90">
            {content.commonMistakes.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                <span>{renderInlineCode(item)}</span>
              </li>
            ))}
          </ul>
        </article>
      ) : null}

      {Array.isArray(content.limitations) && content.limitations.length > 0 ? (
        <article className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 shadow-sm dark:border-amber-900/60 dark:bg-amber-950/20 sm:p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-amber-950 dark:text-amber-200">
            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <h2>{content.limitationsTitle || tx('Honest Limitations & Quality Notes')}</h2>
          </div>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-amber-900/90 dark:text-amber-200/90">
            {content.limitations.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                <span>{renderInlineCode(item)}</span>
              </li>
            ))}
          </ul>
        </article>
      ) : null}

      {Array.isArray(content.modeComparison) && content.modeComparison.length > 0 ? (
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <Scale className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2>{tx("When to Use Which Mode")}</h2>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[460px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2.5 pr-4 font-semibold">{tx("Mode")}</th>
                  <th className="py-2.5 pr-4 font-semibold">{tx("Best For")}</th>
                  <th className="py-2.5 font-semibold">{tx("Tradeoff")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {content.modeComparison.map((row) => (
                  <tr key={row.mode}>
                    <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                      {row.mode}
                    </td>
                    <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">{row.bestFor}</td>
                    <td className="py-3 text-slate-600 dark:text-slate-400">{row.tradeoff}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      ) : null}

      {content.privacyExplanation ? (
        <article className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 shadow-sm dark:border-emerald-900/60 dark:bg-emerald-950/20 sm:p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-emerald-900 dark:text-emerald-200">
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h2>{tx("100% Browser-Local Privacy")}</h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-emerald-900/90 dark:text-emerald-200/90">
            {renderInlineCode(content.privacyExplanation)}
          </p>
        </article>
      ) : null}

      {content.flowBanner ? (
        <article className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 shadow-sm dark:border-indigo-900/60 dark:bg-indigo-950/30">
          <div className="space-y-1">
            <p className="text-sm font-bold text-indigo-950 dark:text-indigo-200">{tx("Need to process mixed images and PDFs together?") + " "}</p>
            <p className="text-xs text-indigo-900/80 dark:text-indigo-300/90">{tx("Try Formzilo Flow to crop, resize, convert, merge PDFs, and export a single ZIP privately in your browser.") + " "}</p>
          </div>
          <InternalLink
            to="/flow"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            <span>{tx("Try Formzilo Flow — Browser File Workspace")}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </InternalLink>
        </article>
      ) : null}

      {Array.isArray(content.faqs) && content.faqs.length > 0 ? (
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <HelpCircle className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2>{tx("Frequently Asked Questions")}</h2>
          </div>
          <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
            {content.faqs.map((faq, idx) => {
              const question = faq.question || faq.q;
              const answer = faq.answer || faq.a;
              const isOpen = openFaqIdx === idx;
              return (
                <div key={question} className="py-2">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="flex min-h-[44px] w-full items-center justify-between gap-3 py-2 text-left text-sm font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                  >
                    <span>{question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                        isOpen ? 'rotate-180 text-indigo-600' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <p
                    hidden={!isOpen}
                    className="pb-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300"
                  >
                    {renderInlineCode(answer)}
                  </p>
                </div>
              );
            })}
          </div>
        </article>
      ) : null}
    </section>
  );
}
