import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PhotoSignatureJoinerTool } from '../components/PhotoSignatureJoinerTool.jsx';
import toolContent from '../data/toolContent.json';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { buildToolJsonLd } from '../utils/toolSeo.js';

export default function PhotoSignatureJoinerPage() {
  const pageContent = PAGE_CONTENT_BY_PATH['/photo-signature-joiner'] || null;
  const structuredData = buildToolJsonLd({
    name: 'Photo + Signature Joiner',
    description: 'Merge a passport photo and handwritten signature into a single JPG locally.',
    path: '/photo-signature-joiner',
    steps: pageContent?.steps || toolContent.photoSignatureJoiner?.steps,
    faqs: pageContent?.faqs || toolContent.photoSignatureJoiner?.faqs,
    breadcrumbName: 'Photo + Signature Joiner',
  });

  return (
    <>
      <SeoHead
        title="Photo + Signature Joiner | Formzilo"
        description="Merge a passport photo and handwritten signature vertically or horizontally into a single JPG locally in your browser with zero file uploads."
        path="/photo-signature-joiner"
        structuredData={structuredData}
      />
      <ToolPageLayout
        toolId="photo-signature-joiner"
        canonicalPath="/photo-signature-joiner"
        backTo="/"
        backLabel="Home"
        badgeCategory="Composite Studio"
        title="Photo + Signature Joiner"
        subtitle="Combine a portrait photograph and signature cleanly vertically or horizontally with custom spacing, margins, and output dimensions."
        pageContent={pageContent}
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
