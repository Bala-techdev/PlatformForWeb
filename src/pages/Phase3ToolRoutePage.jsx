import { Suspense, lazy } from 'react';
import { useParams } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { findPhase3ToolByPath } from '../data/phase3Tools.js';
import { PHASE3_TOOL_CONTENT } from '../data/phase3ToolContent.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';
import NotFoundPage from './NotFoundPage.jsx';

const PhotoCheckerTool = lazy(() =>
  import('../components/PhotoCheckerTool.jsx').then((m) => ({ default: m.PhotoCheckerTool }))
);
const SignPdfTool = lazy(() =>
  import('../components/SignPdfTool.jsx').then((m) => ({ default: m.SignPdfTool }))
);
const DocumentScannerTool = lazy(() =>
  import('../components/DocumentScannerTool.jsx').then((m) => ({ default: m.DocumentScannerTool }))
);
const OcrTool = lazy(() =>
  import('../components/OcrTool.jsx').then((m) => ({ default: m.OcrTool }))
);
const DocumentPackTool = lazy(() =>
  import('../components/DocumentPackTool.jsx').then((m) => ({ default: m.DocumentPackTool }))
);

function ToolSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      Loading local browser tool...
    </div>
  );
}

export default function Phase3ToolRoutePage({ toolPath }) {
  const { exam: routeExamSlug } = useParams();
  const tool = findPhase3ToolByPath(toolPath);
  if (!tool) return <NotFoundPage />;

  const editorial = PHASE3_TOOL_CONTENT[tool.id] || null;
  const effectivePath = routeExamSlug ? `/document-pack/${routeExamSlug}` : tool.path;

  const relatedToolLinks = (tool.relatedPaths || []).map((p) => {
    const match = findPhase3ToolByPath(p);
    return {
      to: p,
      label: match ? match.name : p.replace(/^\//, '').replace(/-/g, ' '),
      description: match ? match.subtitle : 'Open local browser utility.',
    };
  });

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: tool.name,
      url: `${SITE_ORIGIN}${effectivePath}`,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any (Browser-Local)',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: tool.name, item: `${SITE_ORIGIN}${effectivePath}` },
      ],
    },
    ...(editorial?.faqs?.length
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: editorial.faqs.map((f) => ({
              '@type': 'Question',
              name: f.question,
              acceptedAnswer: { '@type': 'Answer', text: f.answer },
            })),
          },
        ]
      : []),
  ];

  const renderTool = () => {
    if (tool.kind === 'photo-checker') {
      return <PhotoCheckerTool />;
    }
    if (tool.kind === 'sign-pdf') {
      return <SignPdfTool />;
    }
    if (tool.kind === 'document-scanner') {
      return <DocumentScannerTool />;
    }
    if (tool.kind === 'ocr') {
      return <OcrTool defaultLang={tool.defaultLang || 'eng'} />;
    }
    if (tool.kind === 'document-pack') {
      return <DocumentPackTool defaultExamSlug={routeExamSlug || 'tnpsc'} />;
    }
    return null;
  };

  return (
    <>
      <SeoHead
        title={tool.seoTitle}
        description={tool.seoDescription}
        path={effectivePath}
        structuredData={structuredData}
      />

      <ToolPageLayout
        toolId={`phase3-${tool.id}`}
        canonicalPath={effectivePath}
        backTo="/document-tools"
        backLabel="Document & Photo Tools"
        badgeCategory={tool.badge}
        title={tool.h1}
        subtitle={tool.subtitle}
        toolEditorial={editorial}
        relatedToolLinks={relatedToolLinks}
      >
        <Suspense fallback={<ToolSkeleton />}>{renderTool()}</Suspense>
      </ToolPageLayout>
    </>
  );
}
