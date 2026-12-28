import { useCopy } from '../locales/useCopy.js';
import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { ThumbCleanerTool } from '../components/ThumbCleanerTool.jsx';
import toolContent from '../data/toolContent.json';
import { SITE_ORIGIN } from '../config/siteConfig.js';

export default function ThumbCleanerPage() {
  const tr = useCopy();
  const title = tr('Thumb Impression Cleaner & Resizer | Formzilo');
  const description =
    tr('Clean scanned left thumb impressions onto pure white paper while keeping ridges crisp. Resize 240x240 px locally.');

  return (
    <>
      <SeoHead
        title={title}
        description={description}
        path="/thumb-impression-cleaner"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: tr('Home'), item: `${SITE_ORIGIN}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: tr('Thumb Impression Cleaner'),
              item: `${SITE_ORIGIN}/thumb-impression-cleaner`,
            },
          ],
        }}
      />
      <ToolPageLayout
        toolId="thumb-impression-cleaner"
        canonicalPath="/thumb-impression-cleaner"
        backTo="/exam-kits"
        backLabel={tr('All Exam Kits')}
        badgeCategory={tr('Biometric Cleanup')}
        title={tr('Left Thumb Impression Cleaner & Resizer')}
        subtitle={tr('Whiten dim phone paper shadows without erasing ink ridges, then resize cleanly into IBPS, SBI, LIC, or NTA JPG limits.')}
        localizePageContent
        toolEditorial={toolContent.thumbImpressionCleaner}
        relatedToolLinks={[
          {
            to: '/ibps-po-clerk-kit',
            label: 'IBPS PO / Clerk Kit',
            description: tr('Full 3-slot IBPS photo, signature & thumb kit'),
          },
          {
            to: '/sbi-po-clerk-kit',
            label: 'SBI PO / Clerk Kit',
            description: tr('Prepare SBI photo, signature & left thumb scan'),
          },
          {
            to: '/signature-cleaner',
            label: 'Signature Background Cleaner',
            description: tr('Whiten scanned ink signatures on white paper'),
          },
        ]}
      >
        <ThumbCleanerTool />
      </ToolPageLayout>
    </>
  );
}
