import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { DiscoveryLink } from '../components/DiscoveryLink.jsx';
import { translateContent } from '../locales/translateContent.js';
import { buildDocumentToolJsonLd } from '../utils/documentSeo.js';

describe('localized internal links and document breadcrumbs', () => {
  it('does not translate structural destination fields in page content', () => {
    const source = { featuredGuides: [{ to: '/blog/difference-between-dpi-and-pixels', label: 'DPI guide' }] };
    const translated = translateContent(source, (text) => `தமிழ் ${text}`);

    expect(translated.featuredGuides[0].to).toBe('/blog/difference-between-dpi-and-pixels');
    expect(translated.featuredGuides[0].label).toBe('தமிழ் DPI guide');
  });

  it('preserves explicit localized links while prefixing ordinary links', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <LanguageProvider initialLanguage="en">
          <DiscoveryLink to="/ta/compress-pdf-to-100kb">Tamil version</DiscoveryLink>
          <DiscoveryLink to="/document-tools">Document tools</DiscoveryLink>
        </LanguageProvider>
      </MemoryRouter>
    );

    expect(html).toContain('href="/ta/compress-pdf-to-100kb"');
    expect(html).toContain('href="/document-tools"');
  });

  it('emits localized breadcrumb names and URLs for the Tamil pilot', () => {
    const [, breadcrumb] = buildDocumentToolJsonLd({
      name: '100 KB PDF சுருக்கி – இலவசம்',
      description: 'Tamil description',
      path: '/ta/compress-pdf-to-100kb',
      breadcrumbName: '100 KB PDF சுருக்கி – இலவசம்',
      homePath: '/ta',
      homeName: 'முகப்பு',
      parentPath: '/ta/document-tools',
      parentName: 'ஆவணக் கருவிகள்',
    });

    expect(breadcrumb.itemListElement.map((item) => [item.name, item.item])).toEqual([
      ['முகப்பு', 'https://formzilo.in/ta'],
      ['ஆவணக் கருவிகள்', 'https://formzilo.in/ta/document-tools'],
      ['100 KB PDF சுருக்கி – இலவசம்', 'https://formzilo.in/ta/compress-pdf-to-100kb'],
    ]);
  });
});
