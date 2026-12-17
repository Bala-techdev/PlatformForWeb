import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PhotoSheetMakerTool } from '../components/PhotoSheetMakerTool.jsx';
import toolContent from '../data/toolContent.json';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { buildToolJsonLd } from '../utils/toolSeo.js';

export default function PhotoSheetMakerPage() {
  const pageContent = PAGE_CONTENT_BY_PATH['/passport-photo-sheet'] || null;
  const description =
    'Create printable A4 or 4x6 inch passport photo sheets with cut guides, custom copies, margins, and 200 to 600 DPI resolution locally in-browser.';
  const structuredData = buildToolJsonLd({
    name: 'Passport Photo Sheet Maker',
    description,
    path: '/passport-photo-sheet',
    steps: pageContent?.steps,
    faqs: pageContent?.faqs || toolContent.photoSheetMaker?.faqs,
    breadcrumbName: 'Passport Photo Sheet Maker',
  });

  return (
    <>
      <SeoHead
        title="Passport Photo Sheet Maker (A4 & 4x6) | Formzilo"
        description={description}
        path="/passport-photo-sheet"
        structuredData={structuredData}
      />
      <ToolPageLayout
        toolId="passport-photo-sheet"
        canonicalPath="/passport-photo-sheet"
        backTo="/"
        backLabel="Home"
        badgeCategory="Print Layout"
        title="Passport Photo Sheet Maker (A4 & 4x6)"
        subtitle="Generate clean printable multi-copy PDF sheets with thin cut guides, exact millimeter sizing, and preserved aspect ratios."
        toolEditorial={toolContent.photoSheetMaker}
        pageContent={pageContent}
        relatedToolLinks={[
          {
            to: '/photo-background',
            label: 'Photo Background Tools',
            description: 'Whiten your passport photo background before printing sheets',
          },
          {
            to: '/dpi-changer',
            label: 'JPEG DPI Changer (200 / 300)',
            description: 'Patch 300 DPI metadata into standalone JPG portraits',
          },
          {
            to: '/visa-photo-resizer',
            label: 'Visa Photo Presets',
            description: 'Crop exact 2x2 US or 35x45mm Schengen portraits first',
          },
        ]}
      >
        <PhotoSheetMakerTool />
      </ToolPageLayout>
    </>
  );
}
