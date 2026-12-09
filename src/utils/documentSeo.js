import { SITE_ORIGIN } from '../config/siteConfig.js';

/**
 * Builds the full JSON-LD structured data array (WebApplication, FAQPage, HowTo, BreadcrumbList)
 * for every Document Tool route.
 */
export function buildDocumentToolJsonLd({
  name,
  description,
  path,
  steps = [],
  faqs = [],
  breadcrumbName,
  parentPath = '/document-tools',
  parentName = 'Document Tools',
}) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${SITE_ORIGIN}${cleanPath}`;

  const webApp = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    url,
    description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'All',
    browserRequirements: 'Requires JavaScript and HTML5 Canvas / Web Workers',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
    featureList: '100% browser-local processing, zero server upload, offline-capable',
  };

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: parentName, item: `${SITE_ORIGIN}${parentPath}` },
      { '@type': 'ListItem', position: 3, name: breadcrumbName || name, item: url },
    ],
  };

  const schemas = [webApp, breadcrumb];

  if (Array.isArray(steps) && steps.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: `How to use ${name}`,
      description,
      step: steps.map((text, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        text,
      })),
    });
  }

  if (Array.isArray(faqs) && faqs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question || faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer || faq.a,
        },
      })),
    });
  }

  return schemas;
}
