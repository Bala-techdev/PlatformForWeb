import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PhotoSignatureJoinerTool } from '../components/PhotoSignatureJoinerTool.jsx';
import toolContent from '../data/toolContent.json';
import { SITE_ORIGIN } from '../config/siteConfig.js';

export default function PhotoSignatureJoinerPage() {
  return (
    <>
      <SeoHead
        title="Photo + Signature Joiner | Formzilo"
        description="Merge a passport photo and handwritten signature vertically or horizontally into a single JPG locally in your browser."
        path="/photo-signature-joiner"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Photo + Signature Joiner',
              item: `${SITE_ORIGIN}/photo-signature-joiner`,
            },
          ],
        }}
      />
      <ToolPageLayout
        toolId="photo-signature-joiner"
        canonicalPath="/photo-signature-joiner"
        backTo="/"
        backLabel="Home"
        badgeCategory="Composite Studio"
        title="Photo + Signature Joiner"
        subtitle="Combine a portrait photograph and signature cleanly vertically or horizontally with custom spacing, margins, and output dimensions."
        toolEditorial={toolContent.photoSignatureJoiner}
        relatedToolLinks={[
          {
            to: '/signature-cleaner',
            label: 'Signature Background Cleaner',
            description: 'Clean grey paper cast off your signature before joining',
          },
          {
            to: '/custom-kb-resizer',
            label: 'Custom KB Resizer',
            description: 'Compress combined output precisely inside KB bounds',
          },
          {
            to: '/passport-photo-sheet',
            label: 'Passport Photo Sheet Maker',
            description: 'Tile passport portraits onto printable A4 or 4x6 sheets',
          },
        ]}
      >
        <PhotoSignatureJoinerTool />
      </ToolPageLayout>
    </>
  );
}
