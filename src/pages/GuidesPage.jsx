import { DiscoveryLink as Link } from '../components/DiscoveryLink.jsx';
import { ArrowRight, BookOpen, Clock, ShieldCheck, UserCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import guidesData from '../data/guides.json';
import { CALCULATOR_GUIDES } from '../data/calculatorGuides.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';
import { useCopy } from '../locales/useCopy.js';

const EDITORIAL_AUTHOR = 'Bala S';

export default function GuidesPage() {
  const tr = useCopy();
  const guides = [...CALCULATOR_GUIDES, ...guidesData.guides];
  const title = 'Exam Document Prep Blog & Guides | Formzilo';
  const description =
    'Original practical guides on Indian exam eligibility, CGPA conversion, education loan planning, passport photos, handwritten signatures, and PDF tools.';

  return (
    <>
      <SeoHead
        title={title}
        description={description}
        path="/blog"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog & Guides', item: `${SITE_ORIGIN}/blog` },
          ],
        }}
      />

      <div className="space-y-8">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{tr('Formzilo Resource Library • {count} In-Depth Articles', { count: guides.length })}</span>
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {tr('Indian Exam Document Preparation Blog & Guides')}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {tr('Practical, fluff-free tutorials covering passport photo compression, signature background cleanup, 200 vs 300 DPI metadata, certificate PDF merging, and avoiding portal rejections.')}
          </p>

          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
            <p>{tr(guidesData.editorialVerificationNote)}</p>
          </div>
        </header>

        <AdSlot placement="guide-index" />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((guide) => (
            <article
              key={guide.slug}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {tr('guide-category:' + guide.category)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {tr('{minutes} min read', { minutes: guide.readingTime.replace(/\D/g, '') })}
                  </span>
                </div>

                <h2 className="text-base font-bold leading-snug text-slate-900 dark:text-white">
                  <Link
                    to={`/blog/${guide.slug}`}
                    className="hover:text-indigo-600 dark:hover:text-indigo-400"
                  >
                    {tr.route(`/blog/${guide.slug}`, guide.title)}
                  </Link>
                </h2>

                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {tr.hint({ route: `/blog/${guide.slug}`, shortDescription: guide.summary })}
                </p>

                <p className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <UserCheck className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                  <span>
                    {tr('By {author}', { author: guide.author || EDITORIAL_AUTHOR })}
                    {guide.publishedAtVerified ? ` · ${tr('Published {date}', { date: guide.publishedAt })}` : ''}
                  </span>
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                <Link
                  to={`/blog/${guide.slug}`}
                  className="inline-flex min-h-[38px] items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  <span>{tr('Read Full Article')}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
