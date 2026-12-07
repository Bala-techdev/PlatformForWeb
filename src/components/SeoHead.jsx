import { Helmet } from 'react-helmet-async';
import { useLanguage } from '../hooks/useLanguage.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';

/**
 * Reusable SEO metadata wrapper using React Helmet Async.
 * Provides unique title, description, canonical URL, Open Graph tags,
 * and optional JSON-LD structured data per route.
 */
export function SeoHead({
  title,
  description,
  path = '/',
  noindex = false,
  structuredData = null,
}) {
  const { language } = useLanguage();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = `${SITE_ORIGIN}${normalizedPath === '/' ? '/' : normalizedPath}`;

  const ldItems = Array.isArray(structuredData)
    ? structuredData.filter(Boolean)
    : structuredData
      ? [structuredData]
      : [];

  return (
    <Helmet>
      <html lang={language} />
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />
      {noindex ? <meta name="robots" content="noindex, nofollow" /> : null}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="ExamSnap" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {ldItems.map((item, idx) => (
        <script key={idx} type="application/ld+json">
          {JSON.stringify(item)}
        </script>
      ))}
    </Helmet>
  );
}
