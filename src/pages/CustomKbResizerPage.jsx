import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { CustomCompressor } from '../components/CustomCompressor.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import toolContent from '../data/toolContent.json';
import { SITE_ORIGIN } from '../config/siteConfig.js';

export default function CustomKbResizerPage() {
  const { t } = useLanguage();
  const page = t.pages.customKbResizer;

  return (
    <>
      <SeoHead
        title={page.seoTitle}
        description={page.seoDescription}
        path="/custom-kb-resizer"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Custom KB Resizer',
              item: `${SITE_ORIGIN}/custom-kb-resizer`,
            },
          ],
        }}
      />
      <ToolPageLayout
        toolId="custom-kb-resizer"
        canonicalPath="/custom-kb-resizer"
        backTo="/"
        backLabel="Home"
        badgeCategory="Image Compression"
        title={page.heading}
        subtitle="Convert JPG, PNG, WebP, or HEIC/HEIF photos locally into standard .jpg files with custom pixel dimensions, Name & Date stamping, and exact min/max KB verification."
        toolEditorial={toolContent.customKbResizer}
        relatedToolLinks={[
          {
            to: '/batch-resizer',
            label: 'Batch Image Resizer',
            description: 'Apply shared dimensions & KB limits across multiple images',
          },
          {
            to: '/preset-builder',
            label: 'Custom Preset Builder',
            description: 'Save reusable custom configurations locally',
          },
          {
            to: '/photo-background',
            label: 'Photo Background Tools',
            description: 'Whiten or clean plain photo backgrounds before resizing',
          },
        ]}
      >
        <CustomCompressor />
      </ToolPageLayout>
    </>
  );
}
