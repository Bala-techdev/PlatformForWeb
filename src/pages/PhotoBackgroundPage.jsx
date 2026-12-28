import { translateContent } from '../locales/translateContent.js';
import { useCopy } from '../locales/useCopy.js';
import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PhotoBackgroundTool } from '../components/PhotoBackgroundTool.jsx';
import toolContent from '../data/toolContent.json';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { buildToolJsonLd } from '../utils/toolSeo.js';

export default function PhotoBackgroundPage({ canonicalPath = '/photo-background' }) {
  const tr = useCopy();
  const pageContent = PAGE_CONTENT_BY_PATH['/photo-background'] || null;
  const description =
    tr('Clean passport and exam photo backgrounds to pure white, light grey, studio blue, or transparent PNG locally in your browser without uploads.');
  const structuredData = buildToolJsonLd({
    name: tr('Photo Background Tools'),
    description,
    path: canonicalPath,
    faqs: translateContent(pageContent?.faqs || toolContent.photoBackground?.faqs, tr),
    translate: tr,
    breadcrumbName: tr('Photo Background Tools'),
  });

  return (
    <>
      <SeoHead
        title={tr('Photo Background White & Blue Tool | Formzilo')}
        description={description}
        path={canonicalPath}
        structuredData={structuredData}
      />
      <ToolPageLayout
        toolId="photo-background"
        canonicalPath={canonicalPath}
        backTo="/"
        backLabel={tr('Home')}
        badgeCategory={tr('Backdrop Studio')}
        title={tr('Photo Background Tools')}
        subtitle={tr('Clean uneven bedroom wall backdrops to crisp Pure White, Light Grey, Studio Sky Blue, or Transparent PNG with manual brush touch-ups.')}
        localizePageContent
        toolEditorial={toolContent.photoBackground}
        pageContent={pageContent}
        relatedToolLinks={[
          {
            to: '/custom-kb-resizer',
            label: 'Custom KB Resizer',
            description: tr('Crop and compress your cleaned portrait to 20–50 KB JPG'),
          },
          {
            to: '/photo-name-date-strip',
            label: 'Photo + Name & Date Strip',
            description: tr('Add required uppercase name & capture date strip cleanly'),
          },
          {
            to: '/signature-cleaner',
            label: 'Signature Background Cleaner',
            description: tr('Remove shadows from handwritten signatures on paper'),
          },
        ]}
      >
        <PhotoBackgroundTool />
      </ToolPageLayout>
    </>
  );
}
