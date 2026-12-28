import { translateContent } from '../locales/translateContent.js';
import { useCopy } from '../locales/useCopy.js';
import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { SignatureCleanerTool } from '../components/SignatureCleanerTool.jsx';
import toolContent from '../data/toolContent.json';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { buildToolJsonLd } from '../utils/toolSeo.js';

export default function SignatureCleanerPage() {
  const tr = useCopy();
  const pageContent = PAGE_CONTENT_BY_PATH['/signature-cleaner'] || null;
  const structuredData = buildToolJsonLd({
    name: tr('Signature Background Cleaner'),
    description: tr('Clean scanned signature backgrounds to pure white or transparent PNG locally.'),
    path: '/signature-cleaner',
    faqs: translateContent(pageContent?.faqs || toolContent.signatureCleaner?.faqs, tr),
    translate: tr,
    breadcrumbName: tr('Signature Cleaner'),
  });

  return (
    <>
      <SeoHead
        title={tr('Signature Background Cleaner | Formzilo')}
        description={tr('Clean scanned handwritten signature backgrounds to pure white or transparent PNG while keeping thin dark ink strokes crisp locally in-browser.')}
        path="/signature-cleaner"
        structuredData={structuredData}
      />
      <ToolPageLayout
        toolId="signature-cleaner"
        canonicalPath="/signature-cleaner"
        backTo="/"
        backLabel={tr('Home')}
        badgeCategory={tr('Signature Studio')}
        title={tr('Signature Background Cleaner')}
        subtitle={tr('Whiten uneven grey phone scans into crisp #FFFFFF white or transparent PNG while protecting delicate cursive pen strokes.')}
        localizePageContent
        toolEditorial={toolContent.signatureCleaner}
        pageContent={pageContent}
        relatedToolLinks={[
          {
            to: '/thumb-impression-cleaner',
            label: 'Thumb Impression Cleaner',
            description: tr('Clean and resize 240×240 IBPS/SBI thumb scans'),
          },
          {
            to: '/photo-signature-joiner',
            label: 'Photo + Signature Joiner',
            description: tr('Combine cleaned signature with your passport photograph'),
          },
          {
            to: '/ssc-photo-signature',
            label: 'SSC Photo & Signature Kit',
            description: tr('Resize cleaned signature to 10–20 KB SSC bounds'),
          },
        ]}
      >
        <SignatureCleanerTool />
      </ToolPageLayout>
    </>
  );
}
