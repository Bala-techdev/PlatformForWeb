import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PdfTool } from '../components/PdfTool.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import toolContent from '../data/toolContent.json';
import { SITE_ORIGIN } from '../config/siteConfig.js';

export default function PdfToolsPage({ canonicalPath = '/pdf-tools' }) {
  const { t } = useLanguage();
  const page = t.pages.pdfTools;
  const title =
    canonicalPath === '/pdf-compressor'
      ? 'PDF Compressor to Target KB | Formzilo'
      : page.seoTitle;

  return (
    <>
      <SeoHead
        title={title}
        description={page.seoDescription}
        path={canonicalPath}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: canonicalPath === '/pdf-compressor' ? 'PDF Compressor' : 'PDF Tools',
              item: `${SITE_ORIGIN}${canonicalPath}`,
            },
          ],
        }}
      />
      <ToolPageLayout
        toolId="pdf-tools"
        canonicalPath={canonicalPath}
        backTo="/"
        backLabel="Home"
        badgeCategory="PDF Utilities"
        title={canonicalPath === '/pdf-compressor' ? 'PDF Compressor & Image to PDF' : page.heading}
        subtitle="Compress certificate scans to exact KB caps, split page ranges, rotate sideways scans, remove blank pages, or merge multiple PDFs completely offline."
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
