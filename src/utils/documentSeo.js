import { SITE_ORIGIN } from '../config/siteConfig.js';

/**
 * Builds the WebApplication and BreadcrumbList structured data for a document tool.
 */
export function buildDocumentToolJsonLd({
  name,
  description,
  path,
  breadcrumbName,
  parentPath = '/document-tools',
  parentName = 'Document Tools',
  homePath = '/',
  homeName = 'Home',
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
        { '@type': 'ListItem', position: 1, name: homeName, item: `${SITE_ORIGIN}${homePath}` },
      { '@type': 'ListItem', position: 2, name: parentName, item: `${SITE_ORIGIN}${parentPath}` },
      { '@type': 'ListItem', position: 3, name: breadcrumbName || name, item: url },
    ],
  };

  return [webApp, breadcrumb];
}
