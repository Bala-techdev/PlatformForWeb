import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { CustomCompressor } from '../components/CustomCompressor.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import toolContent from '../data/toolContent.json';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { buildToolJsonLd } from '../utils/toolSeo.js';

export default function CustomKbResizerPage() {
  const { t } = useLanguage();
  const page = t.pages.customKbResizer;
  const pageContent = PAGE_CONTENT_BY_PATH['/custom-kb-resizer'] || null;
  const structuredData = buildToolJsonLd({
    name: 'Custom KB Resizer',
    description: page.seoDescription,
    path: '/custom-kb-resizer',
    steps: pageContent?.steps || toolContent.customKbResizer?.steps,
    faqs: pageContent?.faqs || toolContent.customKbResizer?.faqs,
    breadcrumbName: 'Custom KB Resizer',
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
        subtitle="Convert JPG, PNG, WebP, or HEIC/HEIF photos locally into standard .jpg files with custom pixel dimensions, Name & Date stamping, and exact min/max KB verification."
        toolEditorial={toolContent.customKbResizer}
        pageContent={pageContent}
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
          {
            to: '/tnpsc-photo-resizer',
            label: 'TNPSC Photo & Signature Kit',
            description: 'Manual workspace for TNPSC OTR uploads — confirm active notice',
          },
          {
            to: '/upsc-photo-resizer',
            label: 'UPSC Photo & Signature Kit',
            description: 'Manual workspace for UPSC OTR uploads — confirm active notice',
          },
          {
            to: '/ssc-photo-signature',
            label: 'SSC Photo & Signature Kit',
            description: 'Manual workspace for SSC uploads — confirm active notice',
          },
        ]}
      >
        <CustomCompressor />
      </ToolPageLayout>
    </>
  );
}
