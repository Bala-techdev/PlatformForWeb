import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PdfMergerTool } from '../components/PdfMergerTool.jsx';
import toolContent from '../data/toolContent.json';
import { SITE_ORIGIN } from '../config/siteConfig.js';

export default function PdfMergerPage() {
  return (
    <>
      <SeoHead
        title="PDF Merger — Combine PDFs Locally | ExamSnap"
        description="Merge multiple exam certificate PDFs into one verified document cleanly ordered in your browser using PDF-Lib."
        path="/pdf-merger"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'PDF Merger',
              item: `${SITE_ORIGIN}/pdf-merger`,
            },
          ],
        }}
      />
      <ToolPageLayout
        toolId="pdf-merger"
        canonicalPath="/pdf-merger"
        backTo="/pdf-tools"
        backLabel="PDF Tools"
        badgeCategory="PDF Utilities"
        title="PDF Merger"
        subtitle="Drag to reorder multiple local certificate PDFs, verify total page counts, and combine them into a single clean PDF without uploading files."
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
            to: '/document-checklist',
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
