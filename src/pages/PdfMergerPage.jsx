import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PdfMergerTool } from '../components/PdfMergerTool.jsx';
import toolContent from '../data/toolContent.json';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { buildToolJsonLd } from '../utils/toolSeo.js';
import { useCopy } from '../locales/useCopy.js';
import { translateContent } from '../locales/translateContent.js';

export default function PdfMergerPage() {
  const tr = useCopy();
  const pageContent = PAGE_CONTENT_BY_PATH['/pdf-merger'] || null;
  const structuredData = buildToolJsonLd({
    name: tr('PDF Merger'),
    description: tr('Merge multiple exam certificate PDFs into one verified document in your browser.'),
    path: '/pdf-merger',
    steps: translateContent(pageContent?.steps || toolContent.pdfMerger?.steps, tr),
    faqs: translateContent(pageContent?.faqs || toolContent.pdfMerger?.faqs, tr),
    breadcrumbName: tr('PDF Merger'),
    homeName: tr('Home'),
    parentPath: '/pdf-tools',
    parentName: tr('PDF Tools'),
  });

  return (
    <>
      <SeoHead
        title={tr('PDF Merger — Combine PDFs Locally | Formzilo')}
        description={tr('Merge multiple exam certificate PDFs into one verified document cleanly ordered locally in your browser using PDF-Lib with zero server uploads.')}
        path="/pdf-merger"
        structuredData={structuredData}
      />
      <ToolPageLayout
        toolId="pdf-merger"
        canonicalPath="/pdf-merger"
        backTo="/pdf-tools"
        backLabel={tr('PDF Tools')}
        badgeCategory={tr('PDF Utilities')}
        title={tr('PDF Merger')}
        subtitle={tr('Drag to reorder multiple local certificate PDFs, verify total page counts, and combine them into a single clean PDF without uploading files.')}
        localizePageContent
        pageContent={pageContent}
        toolEditorial={translateContent(toolContent.pdfMerger, tr)}
        relatedToolLinks={[
          {
            to: '/image-to-pdf',
            label: tr('Image to PDF & Compressor'),
            description: tr('Convert scanned mark sheets to A4 PDF before merging'),
          },
          {
            to: '/pdf-tools',
            label: tr('PDF Tools (Split & Rotate)'),
            description: tr('Extract ranges, rotate sideways PDFs, or delete blank pages'),
          },
          {
            to: '/exam-checklist',
            label: tr('Exam Document Checklist'),
            description: tr('Check required files & download an A4 checklist PDF'),
          },
        ]}
      >
        <PdfMergerTool />
      </ToolPageLayout>
    </>
  );
}
