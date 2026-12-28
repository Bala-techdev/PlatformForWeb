import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { CustomCompressor } from '../components/CustomCompressor.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import toolContent from '../data/toolContent.json';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { buildToolJsonLd } from '../utils/toolSeo.js';
import { useCopy } from '../locales/useCopy.js';
import { translateContent } from '../locales/translateContent.js';

export default function CustomKbResizerPage() {
  const tr = useCopy();
  const { t } = useLanguage();
  const page = t.pages.customKbResizer;
  const pageContent = PAGE_CONTENT_BY_PATH['/custom-kb-resizer'] || null;
  const localizedContent = pageContent ? translateContent(pageContent, tr) : null;
  const structuredData = buildToolJsonLd({
    name: page.heading,
    description: page.seoDescription,
    path: '/custom-kb-resizer',
    steps: localizedContent?.steps || toolContent.customKbResizer?.steps,
    faqs: localizedContent?.faqs || toolContent.customKbResizer?.faqs,
    breadcrumbName: page.heading,
  });

  return (
    <>
      <SeoHead
        title={page.seoTitle}
        description={page.seoDescription}
        path="/custom-kb-resizer"
        structuredData={structuredData}
      />
      <ToolPageLayout
        toolId="custom-kb-resizer"
        canonicalPath="/custom-kb-resizer"
        backTo="/"
        backLabel="Home"
        badgeCategory="Image Compression"
        title={page.heading}
        subtitle={tr('Convert JPG, PNG, WebP, or HEIC/HEIF photos locally into standard .jpg files with custom pixel dimensions, Name & Date stamping, and exact min/max KB verification.')}
        toolEditorial={toolContent.customKbResizer}
        pageContent={pageContent}
        relatedToolLinks={[
          {
            to: '/batch-resizer',
            label: 'Batch Image Resizer',
            description: tr('Apply shared dimensions & KB limits across multiple images'),
          },
          {
            to: '/preset-builder',
            label: 'Custom Preset Builder',
            description: tr('Save reusable custom configurations locally'),
          },
          {
            to: '/photo-background',
            label: 'Photo Background Tools',
            description: tr('Whiten or clean plain photo backgrounds before resizing'),
          },
          {
            to: '/tnpsc-photo-resizer',
            label: 'TNPSC Photo & Signature Kit',
            description: tr('Manual workspace for TNPSC OTR uploads — confirm active notice'),
          },
          {
            to: '/upsc-photo-resizer',
            label: 'UPSC Photo & Signature Kit',
            description: tr('Manual workspace for UPSC OTR uploads — confirm active notice'),
          },
          {
            to: '/ssc-photo-signature',
            label: 'SSC Photo & Signature Kit',
            description: tr('Manual workspace for SSC uploads — confirm active notice'),
          },
        ]}
      >
        <CustomCompressor />
      </ToolPageLayout>
    </>
  );
}
