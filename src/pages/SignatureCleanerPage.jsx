import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { SignatureCleanerTool } from '../components/SignatureCleanerTool.jsx';
import toolContent from '../data/toolContent.json';
import { SITE_ORIGIN } from '../config/siteConfig.js';

export default function SignatureCleanerPage() {
  return (
    <>
      <SeoHead
        title="Signature Background Cleaner | Formzilo"
        description="Clean scanned signature backgrounds to pure white or transparent PNG while keeping thin dark ink strokes crisp locally."
        path="/signature-cleaner"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Signature Cleaner',
              item: `${SITE_ORIGIN}/signature-cleaner`,
            },
          ],
        }}
      />
      <ToolPageLayout
        toolId="signature-cleaner"
        canonicalPath="/signature-cleaner"
        backTo="/"
        backLabel="Home"
        badgeCategory="Signature Studio"
        title="Signature Background Cleaner"
        subtitle="Whiten uneven grey phone scans into crisp #FFFFFF white or transparent PNG while protecting delicate cursive pen strokes."
        toolEditorial={toolContent.signatureCleaner}
        relatedToolLinks={[
          {
            to: '/thumb-impression-cleaner',
            label: 'Thumb Impression Cleaner',
            description: 'Clean and resize 240×240 IBPS/SBI thumb scans',
          },
          {
            to: '/photo-signature-joiner',
            label: 'Photo + Signature Joiner',
            description: 'Combine cleaned signature with your passport photograph',
          },
          {
            to: '/ssc-photo-signature',
            label: 'SSC Photo & Signature Kit',
            description: 'Resize cleaned signature to 10–20 KB SSC bounds',
          },
        ]}
      >
        <SignatureCleanerTool />
      </ToolPageLayout>
    </>
  );
}
