import { translateContent } from '../locales/translateContent.js';
import { useCopy } from '../locales/useCopy.js';
import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PhotoSignatureJoinerTool } from '../components/PhotoSignatureJoinerTool.jsx';
import toolContent from '../data/toolContent.json';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { buildToolJsonLd } from '../utils/toolSeo.js';

export default function PhotoSignatureJoinerPage() {
  const tr = useCopy();
  const pageContent = PAGE_CONTENT_BY_PATH['/photo-signature-joiner'] || null;
  const structuredData = buildToolJsonLd({
    name: tr('Photo + Signature Joiner'),
    description: tr('Merge a passport photo and handwritten signature into a single JPG locally.'),
    path: '/photo-signature-joiner',
    faqs: translateContent(pageContent?.faqs || toolContent.photoSignatureJoiner?.faqs, tr),
    translate: tr,
    breadcrumbName: tr('Photo + Signature Joiner'),
  });

  return (
    <>
      <SeoHead
        title={tr('Photo + Signature Joiner | Formzilo')}
        description={tr('Merge a passport photo and handwritten signature vertically or horizontally into a single JPG locally in your browser with zero file uploads.')}
        path="/photo-signature-joiner"
        structuredData={structuredData}
      />
      <ToolPageLayout
        toolId="photo-signature-joiner"
        canonicalPath="/photo-signature-joiner"
        backTo="/"
        backLabel={tr('Home')}
        badgeCategory={tr('Composite Studio')}
        title={tr('Photo + Signature Joiner')}
        subtitle={tr('Combine a portrait photograph and signature cleanly vertically or horizontally with custom spacing, margins, and output dimensions.')}
        pageContent={pageContent}
        localizePageContent
        toolEditorial={toolContent.photoSignatureJoiner}
        relatedToolLinks={[
          {
            to: '/signature-cleaner',
            label: 'Signature Background Cleaner',
            description: tr('Clean grey paper cast off your signature before joining'),
          },
          {
            to: '/custom-kb-resizer',
            label: 'Custom KB Resizer',
            description: tr('Compress combined output precisely inside KB bounds'),
          },
          {
            to: '/passport-photo-sheet',
            label: 'Passport Photo Sheet Maker',
            description: tr('Tile passport portraits onto printable A4 or 4x6 sheets'),
          },
        ]}
      >
        <PhotoSignatureJoinerTool />
      </ToolPageLayout>
    </>
  );
}
