import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { SignatureCleanerTool } from '../components/SignatureCleanerTool.jsx';
import toolContent from '../data/toolContent.json';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { buildToolJsonLd } from '../utils/toolSeo.js';

export default function SignatureCleanerPage() {
  const pageContent = PAGE_CONTENT_BY_PATH['/signature-cleaner'] || null;
  const structuredData = buildToolJsonLd({
    name: 'Signature Background Cleaner',
    description: 'Clean scanned signature backgrounds to pure white or transparent PNG locally.',
    path: '/signature-cleaner',
    steps: pageContent?.steps || toolContent.signatureCleaner?.steps,
    faqs: pageContent?.faqs || toolContent.signatureCleaner?.faqs,
    breadcrumbName: 'Signature Cleaner',
  });

  return (
    <>
      <SeoHead
        title="Signature Background Cleaner | Formzilo"
        description="Clean scanned handwritten signature backgrounds to pure white or transparent PNG while keeping thin dark ink strokes crisp locally in-browser."
        path="/signature-cleaner"
        structuredData={structuredData}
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
        pageContent={pageContent}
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
