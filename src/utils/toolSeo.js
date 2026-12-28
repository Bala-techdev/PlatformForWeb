import { SITE_ORIGIN } from '../config/siteConfig.js';

export function buildToolJsonLd({
  name,
  description,
  path,
  breadcrumbName,
  parentPath = null,
  parentName = null,
  faqs = [],
  translate = text => text,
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
      browserRequirements: translate('Requires JavaScript and HTML5 Canvas'),
      isAccessibleForFree: true,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
      featureList: [
        translate('Browser-local file processing'),
        translate('No account required'),
        translate('No server upload for supported document operations'),
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: translate('Home'), item: `${SITE_ORIGIN}/` },
        ...(parentPath
          ? [{ '@type': 'ListItem', position: 2, name: parentName || translate('Tools'), item: `${SITE_ORIGIN}${parentPath}` }]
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

  if (Array.isArray(faqs) && faqs.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs
        .map((faq) => {
          const question = faq?.question || faq?.q;
          const answer = faq?.answer || faq?.a;
          if (!question || !answer) return null;
          return {
            '@type': 'Question',
            name: question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: answer,
            },
          };
        })
        .filter(Boolean),
    });
  }

  return schemas;
}
