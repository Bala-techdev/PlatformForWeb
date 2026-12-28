import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PdfTool } from '../components/PdfTool.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import toolContent from '../data/toolContent.json';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { buildToolJsonLd } from '../utils/toolSeo.js';
import { useCopy } from '../locales/useCopy.js';
import { translateContent } from '../locales/translateContent.js';

export default function ImageToPdfPage() {
  const { t } = useLanguage();
  const tr = useCopy();
  const page = t.pages.imageToPdf;
  const pageContent = PAGE_CONTENT_BY_PATH['/image-to-pdf'] || null;
  const structuredData = buildToolJsonLd({
    name: tr('Image to PDF'),
    description: tr(page.seoDescription),
    path: '/image-to-pdf',
    steps: translateContent(pageContent?.steps || toolContent.imageToPdf?.steps, tr),
    faqs: translateContent(pageContent?.faqs || toolContent.imageToPdf?.faqs, tr),
    breadcrumbName: tr('Image to PDF'),
    homeName: tr('Home'),
    parentPath: '/pdf-tools',
    parentName: tr('PDF Tools'),
  });

  return (
    <>
      <SeoHead
        title={tr(page.seoTitle)}
        description={tr(page.seoDescription)}
        path="/image-to-pdf"
        structuredData={structuredData}
      />
      <ToolPageLayout
        toolId="image-to-pdf"
        canonicalPath="/image-to-pdf"
        backTo="/"
        backLabel={tr('Home')}
        badgeCategory={tr('PDF Conversion')}
        title={tr(page.heading)}
        subtitle={tr(page.description)}
        localizePageContent
        toolEditorial={translateContent(toolContent.imageToPdf, tr)}
        pageContent={pageContent}
        relatedToolLinks={[
          {
            to: '/pdf-merger',
            label: tr('PDF Merger'),
            description: tr('Combine multiple local PDF documents cleanly in order'),
          },
          {
            to: '/pdf-tools',
            label: tr('PDF Tools & Split/Rotate'),
            description: tr('Extract ranges, rotate sideways PDFs, or strip locks'),
          },
          {
            to: '/exam-checklist',
            label: tr('Exam Document Checklist'),
            description: tr('Check required files and export an A4 checklist PDF'),
          },
        ]}
      >
        <PdfTool initialTab="imageToPdf" />
      </ToolPageLayout>
    </>
  );
}
