import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PdfTool } from '../components/PdfTool.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import toolContent from '../data/toolContent.json';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { buildToolJsonLd } from '../utils/toolSeo.js';

export default function ImageToPdfPage() {
  const { t } = useLanguage();
  const page = t.pages.imageToPdf;
  const pageContent = PAGE_CONTENT_BY_PATH['/image-to-pdf'] || null;
  const structuredData = buildToolJsonLd({
    name: 'Image to PDF',
    description: page.seoDescription,
    path: '/image-to-pdf',
    steps: pageContent?.steps || toolContent.imageToPdf?.steps,
    faqs: pageContent?.faqs || toolContent.imageToPdf?.faqs,
    breadcrumbName: 'Image to PDF',
    parentPath: '/pdf-tools',
    parentName: 'PDF Tools',
  });

  return (
    <>
      <SeoHead
        title={page.seoTitle}
        description={page.seoDescription}
        path="/image-to-pdf"
        structuredData={structuredData}
      />
      <ToolPageLayout
        toolId="image-to-pdf"
        canonicalPath="/image-to-pdf"
        backTo="/"
        backLabel="Home"
        badgeCategory="PDF Conversion"
        title={page.heading}
        subtitle={page.description}
        toolEditorial={toolContent.imageToPdf}
        pageContent={pageContent}
        relatedToolLinks={[
          {
            to: '/pdf-merger',
            label: 'PDF Merger',
            description: 'Combine multiple local PDF documents cleanly in order',
          },
          {
            to: '/pdf-tools',
            label: 'PDF Tools & Split/Rotate',
            description: 'Extract ranges, rotate sideways PDFs, or strip locks',
          },
          {
            to: '/exam-checklist',
            label: 'Exam Document Checklist',
            description: 'Check required files and export an A4 checklist PDF',
          },
        ]}
      >
        <PdfTool initialTab="imageToPdf" />
      </ToolPageLayout>
    </>
  );
}
