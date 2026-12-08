import { BookOpen, CheckCircle2, HelpCircle, Info } from 'lucide-react';

/**
 * Reusable original editorial guide & FAQ block for standalone tool pages.
 * Renders What It Does, Step-by-Step instructions, Tips & Privacy, and FAQs.
 */
export function ToolEditorialSection({ content }) {
  if (!content) return null;

  return (
    <section className="space-y-6">
      {content.whatItDoes ? (
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <Info className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2>What This Tool Does</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {content.whatItDoes}
          </p>
        </article>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <BookOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2>{content.howToTitle}</h2>
          </div>
          <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {content.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h2>{content.guidanceTitle}</h2>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {content.guidancePoints.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </article>
      </div>

      {Array.isArray(content.faqs) && content.faqs.length > 0 ? (
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <HelpCircle className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2>Frequently Asked Questions</h2>
          </div>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            {content.faqs.map((faq) => {
              const question = faq.question || faq.q;
              const answer = faq.answer || faq.a;
              return (
                <div
                  key={question}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <dt className="text-sm font-semibold text-slate-900 dark:text-white">
                    {question}
                  </dt>
                  <dd className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {answer}
                  </dd>
                </div>
              );
            })}
          </dl>
        </article>
      ) : null}
    </section>
  );
}
