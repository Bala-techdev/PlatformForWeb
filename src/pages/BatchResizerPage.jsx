import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { BatchResizerTool } from '../components/BatchResizerTool.jsx';
import toolContent from '../data/toolContent.json';
import { SITE_ORIGIN } from '../config/siteConfig.js';

export default function BatchResizerPage() {
  return (
    <>
      <SeoHead
        title="Batch Image Resizer & ZIP Export | ExamSnap"
        description="Resize multiple exam photos or scans to uniform pixel dimensions and KB limits locally, then download all as ZIP."
        path="/batch-resizer"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Batch Image Resizer',
              item: `${SITE_ORIGIN}/batch-resizer`,
            },
          ],
        }}
      />
      <ToolPageLayout
        toolId="batch-resizer"
        canonicalPath="/batch-resizer"
        backTo="/"
        backLabel="Home"
        badgeCategory="Batch Processing"
        title="Batch Image Resizer & ZIP Export"
        subtitle="Apply uniform pixel sizes and KB bounds sequentially across multiple files locally with individual error isolation and single ZIP download."
        toolEditorial={toolContent.batchResizer}
        relatedToolLinks={[
          {
            to: '/custom-kb-resizer',
            label: 'Custom KB Resizer',
            description: 'Crop, rotate, and stamp single images interactively',
          },
          {
            to: '/preset-builder',
            label: 'Custom Preset Builder',
            description: 'Save, import, export, and share rule presets locally',
          },
          {
            to: '/image-to-pdf',
            label: 'Image to PDF',
            description: 'Bundle resized certificate pages into a compressed PDF',
          },
        ]}
      >
        <BatchResizerTool />
      </ToolPageLayout>
    </>
  );
}
