import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { DOCUMENT_TOOLS_BY_PATH } from '../data/documentTools.js';
import { DOCUMENT_TOOL_CONTENT } from '../data/documentToolContent.js';
import { buildDocumentToolJsonLd } from '../utils/documentSeo.js';
import { PdfCompressorTool } from '../components/PdfCompressorTool.jsx';
import { WordToPdfTool } from '../components/WordToPdfTool.jsx';
import { PdfToWordTool } from '../components/PdfToWordTool.jsx';
import { SpreadsheetCleanerTool } from '../components/SpreadsheetCleanerTool.jsx';
import { WordFormatterTool } from '../components/WordFormatterTool.jsx';
import { PdfToImagesTool } from '../components/PdfToImagesTool.jsx';
import { PdfPageNumbersTool } from '../components/PdfPageNumbersTool.jsx';
import { PdfWatermarkTool } from '../components/PdfWatermarkTool.jsx';
import { PdfUnlockTool } from '../components/PdfUnlockTool.jsx';
import { WordCounterTool } from '../components/WordCounterTool.jsx';

const RELATED_LOOKUP = {
  '/pdf-merger': {
    to: '/pdf-merger',
    label: 'PDF Merger',
    description: 'Drag-to-reorder and combine multiple PDFs offline.',
  },
  '/image-to-pdf': {
    to: '/image-to-pdf',
    label: 'Image to PDF',
    description: 'Convert JPG & PNG scans into compact A4 PDFs.',
  },
  '/pdf-tools': {
    to: '/pdf-tools',
    label: 'PDF Split & Rotate',
    description: 'Split page ranges, rotate scans, and remove blank pages.',
  },
  '/custom-kb-resizer': {
    to: '/custom-kb-resizer',
    label: 'Custom KB Image Resizer',
    description: 'Resize JPG/PNG photos & signatures to exact KB limits.',
  },
};

function renderWorkspace(tool) {
  switch (tool.id) {
    case 'pdf-compressor':
    case 'compress-pdf-to-200kb':
    case 'compress-pdf-to-100kb':
    case 'compress-pdf-to-50kb':
      return <PdfCompressorTool defaultTargetKb={tool.defaultTargetKb || 200} />;
    case 'word-to-pdf':
      return <WordToPdfTool />;
    case 'pdf-to-word':
      return <PdfToWordTool />;
    case 'text-to-excel':
    case 'pdf-table-to-excel':
    case 'csv-cleaner':
    case 'remove-duplicates-excel':
    case 'excel-csv-merger':
    case 'csv-to-excel':
    case 'excel-to-csv':
    case 'split-sheet-by-column':
      return <SpreadsheetCleanerTool defaultTab={tool.defaultTab || 'paste'} />;
    case 'word-document-formatter':
    case 'justify-text-online':
    case 'assignment-format-tool':
      return <WordFormatterTool defaultPresetId={tool.defaultPresetId || 'assignment-thesis'} />;
    case 'pdf-to-jpg':
      return <PdfToImagesTool />;
    case 'add-page-numbers-pdf':
      return <PdfPageNumbersTool />;
    case 'watermark-pdf':
      return <PdfWatermarkTool />;
    case 'unlock-pdf':
      return <PdfUnlockTool />;
    case 'word-counter':
      return <WordCounterTool />;
    default:
      return null;
  }
}

export default function DocumentToolRoutePage({ toolPath }) {
  const tool = DOCUMENT_TOOLS_BY_PATH[toolPath];
  if (!tool) return null;

  const editorial = DOCUMENT_TOOL_CONTENT[tool.id] || null;
  const schemas = buildDocumentToolJsonLd({
    name: tool.h1,
    description: tool.seoDescription,
    path: tool.path,
    steps: editorial?.steps || [],
    faqs: editorial?.faqs || [],
    breadcrumbName: tool.name,
  });

  const relatedLinks = (tool.relatedPaths || [])
    .map((p) => {
      const docTool = DOCUMENT_TOOLS_BY_PATH[p];
      if (docTool) {
        return { to: docTool.path, label: docTool.name, description: docTool.subtitle };
      }
      return RELATED_LOOKUP[p] || null;
    })
    .filter(Boolean);

  return (
    <>
      <SeoHead
        title={tool.seoTitle}
        description={tool.seoDescription}
        path={tool.path}
        structuredData={schemas}
      />
      <ToolPageLayout
        toolId={tool.id}
        canonicalPath={tool.path}
        backTo="/document-tools"
        backLabel="Document Tools"
        badgeCategory={tool.badge}
        title={tool.h1}
        subtitle={tool.subtitle}
        lastVerified={tool.lastVerified}
        toolEditorial={editorial}
        relatedToolLinks={relatedLinks}
      >
        {renderWorkspace(tool)}
      </ToolPageLayout>
    </>
  );
}
