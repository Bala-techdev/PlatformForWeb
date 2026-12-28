import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PresetBuilderTool } from '../components/PresetBuilderTool.jsx';
import toolContent from '../data/toolContent.json';
import { SITE_ORIGIN } from '../config/siteConfig.js';
import { useCopy } from '../locales/useCopy.js';
import { translateContent } from '../locales/translateContent.js';

export default function PresetBuilderPage() {
  const tr = useCopy();
  const title = tr('Custom Preset Builder');
  const homeLabel = tr('Home');
  return (
    <>
      <SeoHead
        title={tr('Custom Preset Builder & Share | Formzilo')}
        description={tr('Create, save locally, import/export JSON, and share URL rules for custom exam photo and signature pixels, KB, DPI & strips.')}
        path="/preset-builder"
        noindex
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: homeLabel, item: `${SITE_ORIGIN}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: title,
              item: `${SITE_ORIGIN}/preset-builder`,
            },
          ],
        }}
      />
      <ToolPageLayout
        toolId="preset-builder"
        canonicalPath="/preset-builder"
        backTo="/"
        backLabel={homeLabel}
        badgeCategory={tr('Custom Rules')}
        title={title}
        subtitle={tr('Configure custom dimensions, min/max KB, DPI, JPG/PNG, and Name & Date stamping. Save locally, export JSON backups, or share rules via URL.')}
        toolEditorial={translateContent(toolContent.presetBuilder, tr)}
        relatedToolLinks={[
          {
            to: '/custom-kb-resizer',
            label: tr('Custom KB Resizer'),
            description: tr('Quick one-off target KB resizer and JPG converter'),
          },
          {
            to: '/batch-resizer',
            label: tr('Batch Image Resizer'),
            description: tr('Process folders of photos with saved common dimensions'),
          },
          {
            to: '/exam-checklist',
            label: tr('Exam Document Checklist'),
            description: tr('Generate printable preparation checklists for official portals'),
          },
        ]}
      >
        <PresetBuilderTool />
      </ToolPageLayout>
    </>
  );
}
