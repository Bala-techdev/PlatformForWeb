import { SITE_ORIGIN } from '../config/siteConfig.js';

export function buildToolJsonLd({
  name,
  description,
  path,
  steps = [],
  faqs = [],
  breadcrumbName,
  parentPath = null,
  parentName = null,
}) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${SITE_ORIGIN}${cleanPath}`;
  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name,
      url,
      description,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript and HTML5 Canvas',
      isAccessibleForFree: true,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
      featureList: [
        'Browser-local file processing',
        'No account required',
        'No server upload for supported document operations',
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        ...(parentPath
          ? [{ '@type': 'ListItem', position: 2, name: parentName || 'Tools', item: `${SITE_ORIGIN}${parentPath}` }]
          : []),
        {
          '@type': 'ListItem',
          position: parentPath ? 3 : 2,
          name: breadcrumbName || name,
          item: url,
        },
      ],
    },
  ];

  if (Array.isArray(steps) && steps.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: `How to use ${name}`,
      description,
      step: steps.map((text, index) => ({
        '@type': 'HowToStep',
        position: index + 1,
        name: `Step ${index + 1}`,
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
