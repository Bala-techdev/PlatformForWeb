import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Calendar, CheckCircle2, Clock, ShieldCheck, UserCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { RelatedToolsBar } from '../components/RelatedToolsBar.jsx';
import { ToolFeedbackAndShare } from '../components/ToolFeedbackAndShare.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import guidesData from '../data/guides.json';
import { CALCULATOR_GUIDES } from '../data/calculatorGuides.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';
import NotFoundPage from './NotFoundPage.jsx';

const EDITORIAL_AUTHOR = 'Bala S';

const DANGLING_TITLE_WORDS = new Set([
  'to',
  'at',
  'on',
  'for',
  'in',
  'of',
  'with',
  'from',
  'by',
  'as',
  'or',
  'and',
  '&',
  'your',
  'a',
  'an',
  'the',
  'be',
  'will',
  'before',
  'without',
]);

export function renderParagraphWithLinks(text) {
  const source = String(text || '');
  const tokenRe = /\[([^\]]+)\]\((\/[a-zA-Z0-9\-_/?=&]+)\)|`([^`\n]+)`/g;
  const parts = [];
  let lastIndex = 0;
  let match;
  let keyIdx = 0;

  while ((match = tokenRe.exec(source)) !== null) {
    if (match.index > lastIndex) {
      parts.push(source.slice(lastIndex, match.index));
    }
    if (match[1] !== undefined && match[2] !== undefined) {
      parts.push(
        <Link
          key={`inl-${keyIdx++}`}
          to={match[2]}
          className="font-semibold text-indigo-600 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-700 hover:decoration-indigo-600 dark:text-indigo-400 dark:decoration-indigo-700 dark:hover:text-indigo-300"
        >
          {match[1]}
        </Link>
      );
    } else if (match[3] !== undefined) {
      parts.push(
        <code
          key={`code-${keyIdx++}`}
          className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.9em] text-slate-800 dark:bg-slate-800 dark:text-slate-200"
        >
          {match[3]}
        </code>
      );
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex === 0) return source;
  if (lastIndex < source.length) {
    parts.push(source.slice(lastIndex));
  }
  return parts;
}

export function htmlEncodedLength(text) {
  return String(text || '').replace(/&/g, '&amp;').replace(/'/g, '&#x27;').length;
}

export function buildGuideSeoTitle(title) {
  const suffix = ' | Formzilo';
  const raw = String(title || '').trim();
  const full = raw.endsWith('| Formzilo') ? raw : `${raw}${suffix}`;
  if (htmlEncodedLength(full) <= 60) return full;

  const baseTitle = raw.endsWith('| Formzilo') ? raw.slice(0, -suffix.length).trim() : raw;
  const maxHead = 60 - suffix.length;
  const words = baseTitle.split(/\s+/);
  const kept = [];
  for (const word of words) {
    const candidate = [...kept, word].join(' ');
    if (htmlEncodedLength(candidate) <= maxHead) {
      kept.push(word);
    } else {
      break;
    }
  }

  let head = kept.join(' ');
  const openParenIdx = head.lastIndexOf('(');
  if (openParenIdx !== -1 && head.indexOf(')', openParenIdx) === -1) {
    const beforeParen = head.slice(0, openParenIdx).trim();
    if (beforeParen.split(/\s+/).length >= 3) {
      head = beforeParen;
    }
  }

  const tokens = head.trim().split(/\s+/).filter(Boolean);
  while (tokens.length > 2) {
    const last = tokens[tokens.length - 1];
    const cleanLast = last.replace(/[&,\-:;]+$/g, '').toLowerCase();
    const prevRaw = tokens[tokens.length - 2].trim().toLowerCase();
    if (
      DANGLING_TITLE_WORDS.has(cleanLast) ||
      !cleanLast ||
      (cleanLast === 'official' && (prevRaw === '&' || prevRaw === 'and'))
    ) {
      tokens.pop();
    } else {
      break;
    }
  }

  const cleaned = tokens.join(' ').replace(/[&,\-:;(]+$/g, '').trim();
  if (cleaned && htmlEncodedLength(cleaned) <= maxHead) {
    return `${cleaned}${suffix}`;
  }
  return `${String(title || '').slice(0, maxHead).trim()}${suffix}`;
}

export default function GuideArticlePage() {
  const { slug } = useParams();
  const { pathname } = useLocation();
  const { lang } = useLanguage();
  const guide = [...guidesData.guides, ...CALCULATOR_GUIDES].find(
    (item) => item.slug === slug || (Array.isArray(item.aliases) && item.aliases.includes(slug))
  );
  const editorialVerificationNote = guide && CALCULATOR_GUIDES.includes(guide)
    ? 'This is general educational guidance, not an official rule or personal advice. Confirm current requirements, rates and calculations with the relevant institution or official notification.'
    : guidesData.editorialVerificationNote;

  if (!guide) {
    return <NotFoundPage />;
  }

  if (guide.slug !== slug) {
    const langMatch = String(pathname || '/').match(/^\/(ta|hi)(?=\/|$)/);
    const prefix = langMatch ? `/${langMatch[1]}` : '';
    return <Navigate to={`${prefix}/blog/${guide.slug}`} replace />;
  }

  const canonicalPath = `/blog/${guide.slug}`;
  const allGuides = [...guidesData.guides, ...CALCULATOR_GUIDES];
  const regionalSummary = (lang === 'ta' || lang === 'hi') ? guide.regionalSummaries?.[lang] : null;
  const relatedGuideObjects = Array.isArray(guide.relatedGuides)
    ? guide.relatedGuides
        .map((slugItem) => allGuides.find((g) => g.slug === slugItem))
        .filter(Boolean)
    : [];
  const calloutTool = guide.calloutTool || guide.relatedTools?.[0] || null;
  const calloutAfterIdx = guide.sections.length >= 3 ? 1 : 0;
  const seoTitle = buildGuideSeoTitle(guide.seoTitle || guide.title);
  const seoDescription =
    guide.summary.length <= 160 ? guide.summary : `${guide.summary.slice(0, 157).trim()}...`;

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog & Guides', item: `${SITE_ORIGIN}/blog` },
        {
          '@type': 'ListItem',
          position: 3,
          name: guide.title,
          item: `${SITE_ORIGIN}${canonicalPath}`,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.title,
      description: guide.summary,
      ...(guide.publishedAtVerified
        ? { datePublished: guide.publishedAt, dateModified: guide.publishedAt }
        : {}),
      author: {
        '@type': 'Organization',
        name: guide.author || EDITORIAL_AUTHOR,
        url: `${SITE_ORIGIN}/about`,
      },
      publisher: {
        '@type': 'Organization',
        name: 'Formzilo',
        url: `${SITE_ORIGIN}/`,
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': `${SITE_ORIGIN}${canonicalPath}`,
      },
    },
  ];

  return (
    <>
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        path={canonicalPath}
        structuredData={structuredData}
      />

      <article className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/blog"
            className="inline-flex min-h-[38px] items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to All Blog Guides</span>
          </Link>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
            {guide.category}
          </span>
        </div>

        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {guide.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            {guide.summary}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
              <UserCheck className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              {`By ${guide.author || EDITORIAL_AUTHOR}`}
            </span>
            {guide.publishedAtVerified ? (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                Published on {guide.publishedAt}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {guide.readingTime}
            </span>
          </div>
        </header>

        {regionalSummary ? (
          <section
            aria-label={regionalSummary.title}
            className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 dark:border-indigo-900/60 dark:bg-indigo-950/30 sm:p-6"
          >
            <h2 className="text-base font-bold text-indigo-950 dark:text-indigo-200 sm:text-lg">
              {regionalSummary.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {regionalSummary.summary}
            </p>
            {Array.isArray(regionalSummary.tips) && regionalSummary.tips.length > 0 ? (
              <ul className="mt-3 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                {regionalSummary.tips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ) : null}


        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          {guide.sections.map((section, sectionIdx) => (
            <div key={section.heading} className="space-y-6">
              <section className="space-y-3">
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
                  <BookOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0" aria-hidden="true" />
                  <span>{section.heading}</span>
                </h2>
                {section.paragraphs.map((para, idx) => (
                  <p
                    key={idx}
                    className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300"
                  >
                    {renderParagraphWithLinks(para)}
                  </p>
                ))}
              </section>

              {calloutTool && sectionIdx === calloutAfterIdx ? (
                <aside className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-900 dark:bg-indigo-950/40">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                        Recommended Browser Tool
                      </p>
                      <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                        {calloutTool.label}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                        {calloutTool.description || 'Runs 100% locally in your browser with zero server uploads.'}
                      </p>
                    </div>
                    <Link
                      to={calloutTool.to}
                      className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      Open Tool
                    </Link>
                  </div>
                </aside>
              ) : null}
            </div>
          ))}

          {Array.isArray(guide.checklist) && guide.checklist.length > 0 ? (
            <section className="mt-2 rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 dark:border-indigo-900 dark:bg-indigo-950/40">
              <h2 className="flex items-center gap-2 text-base font-bold text-indigo-900 dark:text-indigo-100">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <span>Quick Pre-Submission Checklist</span>
              </h2>
              <ul className="mt-3 space-y-2">
                {guide.checklist.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-sm leading-relaxed text-indigo-900/90 dark:text-indigo-100/90"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500 dark:text-indigo-400" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* How We Verify Box */}
          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
            <p>{editorialVerificationNote}</p>
          </div>
        </div>


        <ToolFeedbackAndShare
          toolId={`blog-${guide.slug}`}
          shareTitle={guide.title}
          sharePath={canonicalPath}
        />

        <RelatedToolsBar
          title="Open Matching Browser Tools"
          links={guide.relatedTools.map((t) => ({
            to: t.to,
            label: t.label,
            description: 'Runs 100% locally in your browser',
          }))}
        />

        {relatedGuideObjects.length > 0 ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Related Step-by-Step Guides
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {relatedGuideObjects.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`/blog/${rel.slug}`}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm font-semibold text-slate-800 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:text-indigo-300"
                >
                  {rel.title}
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </article>
    </>
  );
}
