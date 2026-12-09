import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PhotoSheetMakerTool } from '../components/PhotoSheetMakerTool.jsx';
import toolContent from '../data/toolContent.json';
import { SITE_ORIGIN } from '../config/siteConfig.js';

export default function PhotoSheetMakerPage() {
  return (
    <>
      <SeoHead
        title="Passport Photo Sheet Maker (A4 & 4x6) | Formzilo"
        description="Create printable A4 or 4x6 inch passport photo sheets with cut guides, custom copies, margins, and 200-600 DPI locally."
        path="/passport-photo-sheet"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Passport Photo Sheet Maker',
              item: `${SITE_ORIGIN}/passport-photo-sheet`,
            },
          ],
        }}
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
