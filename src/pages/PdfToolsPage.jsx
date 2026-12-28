import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PdfTool } from '../components/PdfTool.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import toolContent from '../data/toolContent.json';
import pdfToolsContent from '../data/pageContent/pdf-tools.js';
import { buildToolJsonLd } from '../utils/toolSeo.js';
import { useCopy } from '../locales/useCopy.js';
import { translateContent } from '../locales/translateContent.js';

export default function PdfToolsPage({ canonicalPath = '/pdf-tools' }) {
  const { t } = useLanguage();
  const tr = useCopy();
  const page = t.pages.pdfTools;
  const title =
    canonicalPath === '/pdf-compressor'
      ? tr('PDF Compressor to Target KB | Formzilo')
      : tr(page.seoTitle);
  const structuredData = buildToolJsonLd({
    name: canonicalPath === '/pdf-compressor' ? tr('PDF Compressor') : tr('PDF Tools'),
    description: tr(page.seoDescription),
    path: canonicalPath,
    steps: translateContent(pdfToolsContent.steps || toolContent.pdfTools?.steps, tr),
    faqs: translateContent(pdfToolsContent.faqs || toolContent.pdfTools?.faqs, tr),
    breadcrumbName: canonicalPath === '/pdf-compressor' ? tr('PDF Compressor') : tr('PDF Tools'),
    homeName: tr('Home'),
  });

  return (
    <>
      <SeoHead
        title={title}
        description={tr(page.seoDescription)}
        path={canonicalPath}
        structuredData={structuredData}
      />
      <ToolPageLayout
        toolId="pdf-tools"
        canonicalPath={canonicalPath}
        backTo="/"
        backLabel={tr('Home')}
        badgeCategory={tr('PDF Utilities')}
        title={canonicalPath === '/pdf-compressor' ? tr('PDF Compressor & Image to PDF') : tr(page.heading)}
        subtitle={tr('Compress certificate scans to exact KB caps, split page ranges, rotate sideways scans, remove blank pages, or merge multiple PDFs completely offline.')}
        localizePageContent
        pageContent={pdfToolsContent}
        toolEditorial={translateContent(toolContent.pdfTools, tr)}
        relatedToolLinks={[
          {
            to: '/pdf-merger',
            label: tr('PDF Merger'),
            description: tr('Drag-to-reorder and merge multiple existing PDF files'),
          },
          {
            to: '/passport-photo-sheet',
            label: tr('Passport Photo Sheet Maker'),
            description: tr('Create printable A4 or 4x6 inch photo sheets with cut guides'),
          },
          {
            to: '/image-to-pdf',
            label: tr('Image to PDF'),
            description: tr('Convert certificate scans directly to compact A4 PDFs'),
          },
        ]}
      >
        <PdfTool />
      </ToolPageLayout>
    </>
  );
}
