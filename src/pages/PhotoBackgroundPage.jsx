import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PhotoBackgroundTool } from '../components/PhotoBackgroundTool.jsx';
import toolContent from '../data/toolContent.json';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { buildToolJsonLd } from '../utils/toolSeo.js';

export default function PhotoBackgroundPage({ canonicalPath = '/photo-background' }) {
  const pageContent = PAGE_CONTENT_BY_PATH['/photo-background'] || null;
  const description =
    'Clean passport and exam photo backgrounds to pure white, light grey, studio blue, or transparent PNG locally in your browser without uploads.';
  const structuredData = buildToolJsonLd({
    name: 'Photo Background Tools',
    description,
    path: canonicalPath,
    steps: pageContent?.steps,
    faqs: pageContent?.faqs || toolContent.photoBackground?.faqs,
    breadcrumbName: 'Photo Background Tools',
  });

  return (
    <>
      <SeoHead
        title="Photo Background White & Blue Tool | Formzilo"
        description={description}
        path={canonicalPath}
        structuredData={structuredData}
      />
      <ToolPageLayout
        toolId="photo-background"
        canonicalPath={canonicalPath}
        backTo="/"
        backLabel="Home"
        badgeCategory="Backdrop Studio"
        title="Photo Background Tools"
        subtitle="Clean uneven bedroom wall backdrops to crisp Pure White, Light Grey, Studio Sky Blue, or Transparent PNG with manual brush touch-ups."
        toolEditorial={toolContent.photoBackground}
        pageContent={pageContent}
        relatedToolLinks={[
          {
            to: '/custom-kb-resizer',
            label: 'Custom KB Resizer',
            description: 'Crop and compress your cleaned portrait to 20–50 KB JPG',
          },
          {
            to: '/photo-name-date-strip',
            label: 'Photo + Name & Date Strip',
            description: 'Add required uppercase name & capture date strip cleanly',
          },
          {
            to: '/signature-cleaner',
            label: 'Signature Background Cleaner',
            description: 'Remove shadows from handwritten signatures on paper',
          },
        ]}
      >
        <PhotoBackgroundTool />
      </ToolPageLayout>
    </>
  );
}
