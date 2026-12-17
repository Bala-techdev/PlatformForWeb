import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PdfTool } from '../components/PdfTool.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import toolContent from '../data/toolContent.json';
import pdfToolsContent from '../data/pageContent/pdf-tools.js';
import { buildToolJsonLd } from '../utils/toolSeo.js';

export default function PdfToolsPage({ canonicalPath = '/pdf-tools' }) {
  const { t } = useLanguage();
  const page = t.pages.pdfTools;
  const title =
    canonicalPath === '/pdf-compressor'
      ? 'PDF Compressor to Target KB | Formzilo'
      : page.seoTitle;
  const structuredData = buildToolJsonLd({
    name: canonicalPath === '/pdf-compressor' ? 'PDF Compressor' : 'PDF Tools',
    description: page.seoDescription,
    path: canonicalPath,
    steps: pdfToolsContent.steps || toolContent.pdfTools?.steps,
    faqs: pdfToolsContent.faqs || toolContent.pdfTools?.faqs,
    breadcrumbName: canonicalPath === '/pdf-compressor' ? 'PDF Compressor' : 'PDF Tools',
  });

  return (
    <>
      <SeoHead
        title={title}
        description={page.seoDescription}
        path={canonicalPath}
        structuredData={structuredData}
      />
      <ToolPageLayout
        toolId="pdf-tools"
        canonicalPath={canonicalPath}
        backTo="/"
        backLabel="Home"
        badgeCategory="PDF Utilities"
        title={canonicalPath === '/pdf-compressor' ? 'PDF Compressor & Image to PDF' : page.heading}
        subtitle="Compress certificate scans to exact KB caps, split page ranges, rotate sideways scans, remove blank pages, or merge multiple PDFs completely offline."
        pageContent={pdfToolsContent}
        toolEditorial={toolContent.pdfTools}
        relatedToolLinks={[
          {
            to: '/pdf-merger',
            label: 'PDF Merger',
            description: 'Drag-to-reorder and merge multiple existing PDF files',
          },
          {
            to: '/passport-photo-sheet',
            label: 'Passport Photo Sheet Maker',
            description: 'Create printable A4 or 4x6 inch photo sheets with cut guides',
          },
          {
            to: '/image-to-pdf',
            label: 'Image to PDF',
            description: 'Convert certificate scans directly to compact A4 PDFs',
          },
        ]}
      >
        <PdfTool />
      </ToolPageLayout>
    </>
  );
}
