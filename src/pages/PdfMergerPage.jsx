import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PdfMergerTool } from '../components/PdfMergerTool.jsx';
import toolContent from '../data/toolContent.json';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { buildToolJsonLd } from '../utils/toolSeo.js';

export default function PdfMergerPage() {
  const pageContent = PAGE_CONTENT_BY_PATH['/pdf-merger'] || null;
  const structuredData = buildToolJsonLd({
    name: 'PDF Merger',
    description: 'Merge multiple exam certificate PDFs into one verified document in your browser.',
    path: '/pdf-merger',
    steps: pageContent?.steps || toolContent.pdfMerger?.steps,
    faqs: pageContent?.faqs || toolContent.pdfMerger?.faqs,
    breadcrumbName: 'PDF Merger',
    parentPath: '/pdf-tools',
    parentName: 'PDF Tools',
  });

  return (
    <>
      <SeoHead
        title="PDF Merger — Combine PDFs Locally | Formzilo"
        description="Merge multiple exam certificate PDFs into one verified document cleanly ordered locally in your browser using PDF-Lib with zero server uploads."
        path="/pdf-merger"
        structuredData={structuredData}
      />
      <ToolPageLayout
        toolId="pdf-merger"
        canonicalPath="/pdf-merger"
        backTo="/pdf-tools"
        backLabel="PDF Tools"
        badgeCategory="PDF Utilities"
        title="PDF Merger"
        subtitle="Drag to reorder multiple local certificate PDFs, verify total page counts, and combine them into a single clean PDF without uploading files."
        pageContent={pageContent}
        toolEditorial={toolContent.pdfMerger}
        relatedToolLinks={[
          {
            to: '/image-to-pdf',
            label: 'Image to PDF & Compressor',
            description: 'Convert scanned mark sheets to A4 PDF before merging',
          },
          {
            to: '/pdf-tools',
            label: 'PDF Tools (Split & Rotate)',
            description: 'Extract ranges, rotate sideways PDFs, or delete blank pages',
          },
          {
            to: '/exam-checklist',
            label: 'Exam Document Checklist',
            description: 'Check required files & download an A4 checklist PDF',
          },
        ]}
      >
        <PdfMergerTool />
      </ToolPageLayout>
    </>
  );
}
