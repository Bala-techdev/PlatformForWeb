import { SeoHead } from '../components/SeoHead.jsx';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage.js';
import { useCopy } from '../locales/useCopy.js';
import { translateContent } from '../locales/translateContent.js';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { getDocumentToolLink, DOCUMENT_TOOLS_BY_PATH } from '../data/documentTools.js';
import { DOCUMENT_TOOL_CONTENT } from '../data/documentToolContent.js';
import { buildDocumentToolJsonLd } from '../utils/documentSeo.js';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import compressPdf100kbTa from '../data/pageContent/compress-pdf-to-100kb.ta.js';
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

function renderWorkspace(tool, defaultTargetKb, isTamil100KbPilot = false) {
  switch (tool.id) {
    case 'pdf-compressor':
    case 'compress-pdf-to-200kb':
    case 'compress-pdf-to-100kb':
    case 'compress-pdf-to-50kb':
      return (
        <PdfCompressorTool
          defaultTargetKb={defaultTargetKb || tool.defaultTargetKb || 200}
          tamil={isTamil100KbPilot}
        />
      );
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

const LOCALIZED_DOC_TOOL_IDS = new Set([
  'pdf-compressor',
  'compress-pdf-to-50kb',
  'compress-pdf-to-100kb',
  'word-to-pdf',
  'pdf-to-word',
  'pdf-to-jpg',
  'add-page-numbers-pdf',
  'watermark-pdf',
  'unlock-pdf',
]);

export default function DocumentToolRoutePage({ toolPath }) {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { language } = useLanguage();
  const tr = useCopy();
  const tool = DOCUMENT_TOOLS_BY_PATH[toolPath];
  if (!tool) return null;
  const hashParams = new URLSearchParams(String(location?.hash || '').replace(/^#/, ''));
  const rawSize = searchParams.get('size') || searchParams.get('target') || hashParams.get('size') || hashParams.get('target') || '';
  const sizeMatch = String(rawSize).trim().match(/^(\d+)\s*(kb)?$/i);
  const queryTargetKb = sizeMatch ? Number(sizeMatch[1]) : NaN;
  const defaultTargetKb = [50, 100, 200, 500, 1024, 2048].includes(queryTargetKb)
    ? queryTargetKb
    : tool.defaultTargetKb || 200;

  // TODO(human-review): Native Tamil speaker must review /ta/compress-pdf-to-100kb metadata, headings, and content.
  const isTamil100KbPilot = language === 'ta' && tool.id === 'compress-pdf-to-100kb';
  const localizeDocRoute = !isTamil100KbPilot && LOCALIZED_DOC_TOOL_IDS.has(tool.id);
  const tx = localizeDocRoute ? tr : (text) => text;
  const editorial = DOCUMENT_TOOL_CONTENT[tool.id] || null;
  const canonicalPath = tool.canonicalPath || tool.path;
  const pageContent = isTamil100KbPilot
    ? compressPdf100kbTa
    : PAGE_CONTENT_BY_PATH[canonicalPath] || null;
  const effectiveSeoTitle = isTamil100KbPilot
    ? '100 KB PDF சுருக்கி – இலவசம் (தமிழ்) | Formzilo'
    : tx(tool.seoTitle);
  const effectiveSeoDescription = isTamil100KbPilot
    ? 'உங்கள் உலாவியிலேயே PDF கோப்புகளை 100 KB இலக்கில் இலவசமாகச் சுருக்கவும். சர்வர் பதிவேற்றம் இல்லை; எழுத்து மற்றும் QR தெளிவைச் சரிபார்க்கவும்.'
    : tx(tool.seoDescription);
  const effectiveTitle = isTamil100KbPilot ? '100 KB PDF சுருக்கி – இலவசம்' : tx(tool.h1);
  const effectiveSubtitle = isTamil100KbPilot
    ? '1–2 பக்க சான்றிதழ்கள், PAN/ஆதார் KYC மற்றும் உதவித்தொகை விண்ணப்பங்களுக்கான PDF கோப்புகளை 100 KB இலக்கில் உலாவியிலேயே சுருக்கலாம். இறுதி அளவு மூல ஆவணம், தரம் மற்றும் பக்க எண்ணிக்கையைப் பொறுத்தது.'
    : tx(tool.subtitle);
  const schemas = buildDocumentToolJsonLd({
    name: effectiveTitle,
    description: effectiveSeoDescription,
    path: isTamil100KbPilot ? `/ta${canonicalPath}` : canonicalPath,
    breadcrumbName: effectiveTitle,
    ...(isTamil100KbPilot
      ? { homePath: '/ta', homeName: 'முகப்பு', parentPath: '/ta/document-tools', parentName: 'ஆவணக் கருவிகள்' }
      : { homeName: tx('Home'), parentName: tx('Document Tools') }),
  });
  const faqList = pageContent?.faqs?.length ? pageContent.faqs : editorial?.faqs || [];
  if (faqList.length) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqList.map((faq) => ({
        '@type': 'Question',
        name: tx(faq.question || faq.q),
        acceptedAnswer: { '@type': 'Answer', text: tx(faq.answer || faq.a) },
      })),
    });
  }

  const taRelatedLookup = {
    '/compress-pdf-to-50kb': {
      to: '/compress-pdf-to-50kb',
      label: '50 KB PDF சுருக்கி',
      description: '1 பக்க உறுதிமொழி அல்லது ரசீதை 50 KB-க்குள் சுருக்கவும்.',
    },
    '/pdf-compressor': {
      to: '/pdf-compressor',
      label: 'முழு PDF சுருக்கி',
      description: '50 KB, 100 KB, 200 KB அல்லது தனிப்பயன் KB இலக்கில் PDF சுருக்கவும்.',
    },
    '/blog/light-vs-strong-pdf-compression': {
      to: '/blog/light-vs-strong-pdf-compression',
      label: 'Light vs Strong PDF சுருக்கம்',
      description: 'தெளிவு மற்றும் அளவுக் குறைப்புக்கான சரியான பயன்முறை வழிகாட்டி.',
    },
    '/blog/make-pdf-under-200kb': {
      to: '/blog/make-pdf-under-200kb',
      label: '200 KB-க்குள் PDF சுருக்கும் வழிகாட்டி',
      description: 'மதிப்பெண் பட்டியல்களைத் தெளிவாகச் சுருக்கும் நடைமுறை குறிப்புகள்.',
    },
  };

  const relatedLinks = isTamil100KbPilot
    ? (tool.relatedPaths || []).map((p) => taRelatedLookup[p]).filter(Boolean)
    : [
        ...(tool.relatedPaths || [])
          .map((p) => {
            const docToolLink = getDocumentToolLink(p);
            if (docToolLink) return { ...docToolLink, label: tx(docToolLink.label), description: tx(docToolLink.description) };
            const toolPath = p.split('?')[0];
            const found = RELATED_LOOKUP[toolPath] || null;
            return found ? { ...found, label: tx(found.label), description: tx(found.description) } : null;
          })
          .filter(Boolean),
        ...(tool.id === 'compress-pdf-to-100kb' && language !== 'ta'
          ? [
              {
                to: '/ta/compress-pdf-to-100kb',
                label: '100 KB PDF சுருக்கி (தமிழ்)',
                description: tx('தமிழ் பதிப்பில் 100 KB PDF சுருக்கி கருவியைப் பயன்படுத்தவும்.'),
              },
            ]
          : []),
      ];

  const taLayoutLabels = isTamil100KbPilot
    ? {
        home: 'முகப்பு',
        badgeCategory: '100 KB PDF கருவி',
        trustPill: '100% சாதனத்திலேயே — கோப்புகள் உலாவியை விட்டு வெளியேறாது',
        relatedInCategory: 'இந்தப் பிரிவின் பிற கருவிகள்',
        hide: 'மறை',
        show: 'காட்டு',
        relatedUtilities: 'தொடர்புடைய கருவிகள்',
      }
    : null;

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
        backLabel={isTamil100KbPilot ? 'ஆவணக் கருவிகள்' : tx('Document Tools')}
        badgeCategory={tx(tool.badge)}
        title={effectiveTitle}
        subtitle={effectiveSubtitle}
        lastVerified={tool.lastVerified}
        localizePageContent={localizeDocRoute}
        toolEditorial={editorial && localizeDocRoute ? translateContent(editorial, tx) : editorial}
        pageContent={pageContent}
        relatedToolLinks={relatedLinks}
        layoutLabels={taLayoutLabels}
      >
        {renderWorkspace(tool, defaultTargetKb, isTamil100KbPilot)}
      </ToolPageLayout>
    </>
  );
}
