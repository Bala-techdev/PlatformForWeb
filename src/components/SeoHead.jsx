import { Helmet } from 'react-helmet-async';
import { useLanguage } from '../hooks/useLanguage.js';
import { stripLangPrefix, withLangPrefix } from '../context/LanguageContext.jsx';
import { LOCALE_INDEXING, LOCALE_INDEX_ALLOWLIST, SITE_ORIGIN } from '../config/siteConfig.js';
import {
  hasCompletePageContent,
  INDEXABLE_TOOL_ALLOWLIST,
  PAGE_CONTENT_BY_PATH,
  TOOL_SEO_PATHS,
} from '../data/pageContent/index.js';

export function normalizeSeoPath(rawPath = '/') {
  const withoutHash = String(rawPath || '/').split('#')[0];
  const withoutQuery = withoutHash.split('?')[0];
  const prefixed = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
  const collapsed = prefixed.replace(/\/{2,}/g, '/');
  if (collapsed.length > 1 && collapsed.endsWith('/')) {
    return collapsed.slice(0, -1);
  }
  return collapsed || '/';
}

/**
 * Reusable SEO metadata wrapper using React Helmet Async.
 * Provides unique title, description, canonical URL, Open Graph, Twitter,
 * hreflang links, and optional JSON-LD structured data per route.
 */
export function SeoHead({
  title,
  description,
  path = '/',
  noindex = false,
  bypassContentGate = false,
  structuredData = null,
}) {
  const { language } = useLanguage();
  const basePath = stripLangPrefix(normalizeSeoPath(path));
  const localizedPath = withLangPrefix(basePath, language);
  const canonicalUrl = `${SITE_ORIGIN}${localizedPath === '/' ? '/' : localizedPath}`;
  const canonicalBaseUrl = `${SITE_ORIGIN}${basePath === '/' ? '/' : basePath}`;
  const isLocalizedRoute = language === 'ta' || language === 'hi';
  const normalizedLocalizedPath = localizedPath === '/' ? '/' : localizedPath;
  const isAllowlistedLocale = isLocalizedRoute && LOCALE_INDEX_ALLOWLIST.includes(normalizedLocalizedPath);
  const localeIndexable = isLocalizedRoute ? Boolean(LOCALE_INDEXING[language]) || isAllowlistedLocale : true;
  const effectiveCanonical = isLocalizedRoute && localeIndexable ? canonicalUrl : canonicalBaseUrl;
  const contentRequiresCompletion = TOOL_SEO_PATHS.has(basePath);
  const incompleteToolContent =
    contentRequiresCompletion &&
    !bypassContentGate &&
    !INDEXABLE_TOOL_ALLOWLIST.has(basePath) &&
    !hasCompletePageContent(PAGE_CONTENT_BY_PATH[basePath]);
  const shouldNoindex = noindex || incompleteToolContent || !localeIndexable;

  const enUrl = `${SITE_ORIGIN}${basePath === '/' ? '/' : basePath}`;
  const taPath = withLangPrefix(basePath, 'ta');
  const hiPath = withLangPrefix(basePath, 'hi');
  const taUrl = `${SITE_ORIGIN}${taPath}`;
  const hiUrl = `${SITE_ORIGIN}${hiPath}`;
  const emitTaHreflang = Boolean(LOCALE_INDEXING.ta) || LOCALE_INDEX_ALLOWLIST.includes(taPath);
  const emitHiHreflang = Boolean(LOCALE_INDEXING.hi) || LOCALE_INDEX_ALLOWLIST.includes(hiPath);

  const ldItems = Array.isArray(structuredData)
    ? structuredData.filter(Boolean)
    : structuredData
      ? [structuredData]
      : [];
  const ogImage = `${SITE_ORIGIN}/og-image.png`;

  return (
    <Helmet>
      <html lang={language} />
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={shouldNoindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'} />
      <link rel="canonical" href={effectiveCanonical} />
      <link rel="alternate" hrefLang="en" href={enUrl} />
      {emitTaHreflang ? <link rel="alternate" hrefLang="ta" href={taUrl} /> : null}
      {emitHiHreflang ? <link rel="alternate" hrefLang="hi" href={hiUrl} /> : null}
      <link rel="alternate" hrefLang="x-default" href={enUrl} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Formzilo" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={effectiveCanonical} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:locale" content={language === 'hi' ? 'hi_IN' : language === 'ta' ? 'ta_IN' : 'en_IN'} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      {ldItems.map((item, idx) => (
        <script key={idx} type="application/ld+json">
          {JSON.stringify(item)}
        </script>
      ))}
    </Helmet>
  );
}
