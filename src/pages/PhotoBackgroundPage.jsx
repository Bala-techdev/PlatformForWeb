import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PhotoBackgroundTool } from '../components/PhotoBackgroundTool.jsx';
import toolContent from '../data/toolContent.json';
import { SITE_ORIGIN } from '../config/siteConfig.js';

export default function PhotoBackgroundPage({ canonicalPath = '/photo-background' }) {
  return (
    <>
      <SeoHead
        title="Photo Background White & Blue Tool | Formzilo"
        description="Clean passport photo backgrounds to pure white, light grey, studio blue, or transparent PNG locally using Canvas ImageData."
        path={canonicalPath}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Photo Background Tools',
              item: `${SITE_ORIGIN}${canonicalPath}`,
            },
          ],
        }}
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
