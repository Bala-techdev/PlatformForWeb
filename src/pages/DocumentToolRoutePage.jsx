import { SeoHead } from '../components/SeoHead.jsx';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage.js';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { getDocumentToolLink, DOCUMENT_TOOLS_BY_PATH } from '../data/documentTools.js';
import { DOCUMENT_TOOL_CONTENT } from '../data/documentToolContent.js';
import { buildDocumentToolJsonLd } from '../utils/documentSeo.js';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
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

function renderWorkspace(tool, defaultTargetKb) {
  switch (tool.id) {
    case 'pdf-compressor':
    case 'compress-pdf-to-200kb':
    case 'compress-pdf-to-100kb':
    case 'compress-pdf-to-50kb':
      return <PdfCompressorTool defaultTargetKb={defaultTargetKb || tool.defaultTargetKb || 200} />;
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
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { language } = useLanguage();
  const tool = DOCUMENT_TOOLS_BY_PATH[toolPath];
  if (!tool) return null;
  const hashParams = new URLSearchParams(String(location?.hash || '').replace(/^#/, ''));
  const rawSize = searchParams.get('size') || searchParams.get('target') || hashParams.get('size') || hashParams.get('target') || '';
  const sizeMatch = String(rawSize).trim().match(/^(\d+)\s*(kb)?$/i);
  const queryTargetKb = sizeMatch ? Number(sizeMatch[1]) : NaN;
  const defaultTargetKb = [50, 100, 200, 500, 1024, 2048].includes(queryTargetKb)
    ? queryTargetKb
    : tool.defaultTargetKb || 200;

  const editorial = DOCUMENT_TOOL_CONTENT[tool.id] || null;
  const canonicalPath = tool.canonicalPath || tool.path;
  const pageContent = PAGE_CONTENT_BY_PATH[canonicalPath] || null;
  const schemas = buildDocumentToolJsonLd({
    name: tool.h1,
    description: tool.seoDescription,
    path: canonicalPath,
    breadcrumbName: tool.h1,
  });
  const faqList = pageContent?.faqs?.length ? pageContent.faqs : editorial?.faqs || [];
  if (faqList.length) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqList.map((faq) => ({
        '@type': 'Question',
        name: faq.question || faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer || faq.a },
      })),
    });
  }

  const relatedLinks = [
    ...(tool.relatedPaths || [])
      .map((p) => {
        const docToolLink = getDocumentToolLink(p);
        if (docToolLink) return docToolLink;
        const toolPath = p.split('?')[0];
        return RELATED_LOOKUP[toolPath] || null;
      })
      .filter(Boolean),
    ...(tool.id === 'compress-pdf-to-100kb' && language !== 'ta'
      ? [
          {
            to: '/ta/compress-pdf-to-100kb',
            label: '100 KB PDF சுருக்கி (தமிழ்)',
            description: 'தமிழ் பதிப்பில் 100 KB PDF சுருக்கி கருவியைப் பயன்படுத்தவும்.',
          },
        ]
      : []),
  ];

  // TODO(human-review): Native Tamil speaker must review /ta/compress-pdf-to-100kb metadata before deploying.
  const isTamil100KbPilot = language === 'ta' && tool.id === 'compress-pdf-to-100kb';
  const effectiveSeoTitle = isTamil100KbPilot
    ? '100 KB PDF சுருக்கி – இலவசம் (தமிழ்) | Formzilo'
    : tool.seoTitle;
  const effectiveSeoDescription = isTamil100KbPilot
    ? 'உங்கள் உலாவியிலேயே PDF கோப்புகளை 100 KB-க்குள் இலவசமாக சுருக்கவும். சர்வர் பதிவேற்றம் இல்லை, QR மற்றும் எழுத்து தெளிவு சரிபார்ப்பு.'
    : tool.seoDescription;

  return (
    <>
      <SeoHead
        title={effectiveSeoTitle}
        description={effectiveSeoDescription}
        path={canonicalPath}
        structuredData={schemas}
      />
      <ToolPageLayout
        toolId={tool.id}
        canonicalPath={canonicalPath}
        backTo="/document-tools"
        backLabel="Document Tools"
        badgeCategory={tool.badge}
        title={tool.h1}
        subtitle={tool.subtitle}
        lastVerified={tool.lastVerified}
        toolEditorial={editorial}
        pageContent={pageContent}
        relatedToolLinks={relatedLinks}
      >
        {renderWorkspace(tool, defaultTargetKb)}
      </ToolPageLayout>
    </>
  );
}
