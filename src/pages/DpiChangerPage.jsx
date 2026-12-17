import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { DpiChangerTool } from '../components/DpiChangerTool.jsx';
import toolContent from '../data/toolContent.json';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { buildToolJsonLd } from '../utils/toolSeo.js';

export default function DpiChangerPage() {
  const pageContent = PAGE_CONTENT_BY_PATH['/dpi-changer'] || null;
  const structuredData = buildToolJsonLd({
    name: 'JPEG DPI Changer',
    description: 'Update JPEG JFIF APP0 density headers to 200 or 300 DPI locally in your browser.',
    path: '/dpi-changer',
    steps: pageContent?.steps || toolContent.dpiChanger?.steps,
    faqs: pageContent?.faqs || toolContent.dpiChanger?.faqs,
    breadcrumbName: 'JPEG DPI Changer',
  });

  return (
    <>
      <SeoHead
        title="JPEG DPI Changer (200 / 300 DPI) | Formzilo"
        description="Update JPEG JFIF APP0 density headers to 200 or 300 DPI locally in your browser while preserving original pixel dimensions and image quality."
        path="/dpi-changer"
        structuredData={structuredData}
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
        pageContent={pageContent}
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
