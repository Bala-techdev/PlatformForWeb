import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { BatchResizerTool } from '../components/BatchResizerTool.jsx';
import toolContent from '../data/toolContent.json';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { buildToolJsonLd } from '../utils/toolSeo.js';
import { useCopy } from '../locales/useCopy.js';
import { translateContent } from '../locales/translateContent.js';

export default function BatchResizerPage() {
  const tr = useCopy();
  const pageContent = PAGE_CONTENT_BY_PATH['/batch-resizer'] || null;
  const localizedContent = pageContent ? translateContent(pageContent, tr) : null;
  const description =
    tr('Resize multiple exam photos or scanned images to uniform pixel dimensions and KB limits locally in your browser, then download all as a ZIP.');
  const structuredData = buildToolJsonLd({
    name: tr('Batch Image Resizer & ZIP Export'),
    description,
    path: '/batch-resizer',
    steps: localizedContent?.steps,
    faqs: localizedContent?.faqs || toolContent.batchResizer?.faqs,
    breadcrumbName: tr('Batch Image Resizer & ZIP Export'),
  });

  return (
    <>
      <SeoHead
        title={tr('Batch Image Resizer & ZIP Export | Formzilo')}
        description={description}
        path="/batch-resizer"
        structuredData={structuredData}
      />
      <ToolPageLayout
        toolId="batch-resizer"
        canonicalPath="/batch-resizer"
        backTo="/"
        backLabel="Home"
        badgeCategory="Batch Processing"
        title={tr('Batch Image Resizer & ZIP Export')}
        subtitle={tr('Apply uniform pixel sizes and KB bounds sequentially across multiple files locally with individual error isolation and single ZIP download.')}
        toolEditorial={toolContent.batchResizer}
        pageContent={pageContent}
        relatedToolLinks={[
          {
            to: '/custom-kb-resizer',
            label: 'Custom KB Resizer',
            description: tr('Crop, rotate, and stamp single images interactively'),
          },
          {
            to: '/preset-builder',
            label: 'Custom Preset Builder',
            description: tr('Save, import, export, and share rule presets locally'),
          },
          {
            to: '/image-to-pdf',
            label: 'Image to PDF',
            description: tr('Bundle resized certificate pages into a compressed PDF'),
          },
        ]}
      >
        <BatchResizerTool />
      </ToolPageLayout>
    </>
  );
}
