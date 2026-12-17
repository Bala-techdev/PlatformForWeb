import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PresetBuilderTool } from '../components/PresetBuilderTool.jsx';
import toolContent from '../data/toolContent.json';
import { SITE_ORIGIN } from '../config/siteConfig.js';

export default function PresetBuilderPage() {
  return (
    <>
      <SeoHead
        title="Custom Preset Builder & Share | Formzilo"
        description="Create, save locally, import/export JSON, and share URL rules for custom exam photo and signature pixels, KB, DPI & strips."
        path="/preset-builder"
        noindex
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Custom Preset Builder',
              item: `${SITE_ORIGIN}/preset-builder`,
            },
          ],
        }}
      />
      <ToolPageLayout
        toolId="preset-builder"
        canonicalPath="/preset-builder"
        backTo="/"
        backLabel="Home"
        badgeCategory="Custom Rules"
        title="Custom Preset Builder"
        subtitle="Configure custom dimensions, min/max KB, DPI, JPG/PNG, and Name & Date stamping. Save locally, export JSON backups, or share rules via URL."
        toolEditorial={toolContent.presetBuilder}
        relatedToolLinks={[
          {
            to: '/custom-kb-resizer',
            label: 'Custom KB Resizer',
            description: 'Quick one-off target KB resizer and JPG converter',
          },
          {
            to: '/batch-resizer',
            label: 'Batch Image Resizer',
            description: 'Process folders of photos with saved common dimensions',
          },
          {
            to: '/exam-checklist',
            label: 'Exam Document Checklist',
            description: 'Generate printable preparation checklists for official portals',
          },
        ]}
      >
        <PresetBuilderTool />
      </ToolPageLayout>
    </>
  );
}
