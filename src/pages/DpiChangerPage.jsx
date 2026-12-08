import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { DpiChangerTool } from '../components/DpiChangerTool.jsx';
import toolContent from '../data/toolContent.json';
import { SITE_ORIGIN } from '../config/siteConfig.js';

export default function DpiChangerPage() {
  return (
    <>
      <SeoHead
        title="JPEG DPI Changer (200 / 300 DPI) | ExamSnap"
        description="Update JPEG JFIF APP0 density headers to 200 or 300 DPI locally in your browser while preserving pixel dimensions."
        path="/dpi-changer"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'JPEG DPI Changer',
              item: `${SITE_ORIGIN}/dpi-changer`,
            },
          ],
        }}
      />
      <ToolPageLayout
        toolId="dpi-changer"
        canonicalPath="/dpi-changer"
        backTo="/"
        backLabel="Home"
        badgeCategory="JPEG Metadata"
        title="JPEG DPI Changer (200 / 300 DPI)"
        subtitle="Losslessly read and patch JFIF APP0 DPI headers (200 DPI, 300 DPI, or custom) without re-encoding image pixels."
        toolEditorial={toolContent.dpiChanger}
        relatedToolLinks={[
          {
            to: '/custom-kb-resizer',
            label: 'Custom KB Resizer',
            description: 'Resize pixels and target KB with automatic DPI tagging',
          },
          {
            to: '/passport-photo-sheet',
            label: 'Passport Photo Sheet Maker',
            description: 'Print sheets calibrated at 200–600 DPI onto A4 or 4x6',
          },
          {
            to: '/blog/difference-between-dpi-and-pixels',
            label: 'Guide: Pixels vs DPI Explained',
            description: 'Learn what exam portals actually inspect in JPEG headers',
          },
        ]}
      >
        <DpiChangerTool />
      </ToolPageLayout>
    </>
  );
}
