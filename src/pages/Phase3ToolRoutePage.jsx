import { useCopy } from '../locales/useCopy.js';
import { lazy } from 'react';
import { ClientSuspense } from '../components/ClientSuspense.jsx';
import { useParams } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { findPhase3ToolByPath } from '../data/phase3Tools.js';
import { PHASE3_TOOL_CONTENT } from '../data/phase3ToolContent.js';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { findExamBySlug } from '../data/exams.js';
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

function ToolSkeleton({ label }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {label}
    </div>
  );
}

export default function Phase3ToolRoutePage({ toolPath }) {
  const tr = useCopy();
  const { exam: routeExamSlug } = useParams();
  const tool = findPhase3ToolByPath(toolPath);
  if (!tool) return <NotFoundPage />;

  const localizePhase3 = tool.kind === 'photo-checker' || tool.kind === 'sign-pdf' || tool.kind === 'document-scanner';
  const tx = localizePhase3 ? tr : text => text;
  const editorial = PHASE3_TOOL_CONTENT[tool.id] || null;
  const effectivePath = routeExamSlug ? `/document-pack/${routeExamSlug}` : tool.path;
  const pageContent = PAGE_CONTENT_BY_PATH[effectivePath] || null;
  const faqList = pageContent?.faqs?.length ? pageContent.faqs : editorial?.faqs || [];
  const exam = routeExamSlug ? findExamBySlug(routeExamSlug) : null;
  if (routeExamSlug && !exam) return <NotFoundPage />;

  const visibleTitle = exam
    ? `${exam.name} Document Pack`
    : tx(tool.h1);
  const seoTitle = exam
    ? `${exam.name} Document Pack ZIP Maker | Formzilo`
    : tx(tool.seoTitle);
  const seoDescription = exam
    ? `Prepare a browser-local ${exam.name} document pack with checklists and downloadable files. Files remain on your device.`
    : tx(tool.seoDescription);

  const relatedToolLinks = (tool.relatedPaths || []).map((p) => {
    const match = findPhase3ToolByPath(p);
    return {
      to: p,
      label: match ? match.name : p.replace(/^\//, '').replace(/-/g, ' '),
      description: match ? tx(match.subtitle) : tx('Open local browser utility.'),
    };
  });

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: visibleTitle,
      url: `${SITE_ORIGIN}${effectivePath}`,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: tx('Any (Browser-Local)'),
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: tx('Home'), item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: tx('Document & Photo Tools'), item: `${SITE_ORIGIN}/document-tools` },
        { '@type': 'ListItem', position: 3, name: visibleTitle, item: `${SITE_ORIGIN}${effectivePath}` },
      ],
    },
    ...(faqList.length
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqList.map((f) => ({
              '@type': 'Question',
              name: tx(f.question),
              acceptedAnswer: { '@type': 'Answer', text: tx(f.answer) },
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
        title={seoTitle}
        description={seoDescription}
        path={effectivePath}
        noindex={tool.kind === 'document-pack'}
        structuredData={structuredData}
      />

      <ToolPageLayout
        toolId={`phase3-${tool.id}`}
        canonicalPath={effectivePath}
        backTo="/document-tools"
        backLabel={tx('Document & Photo Tools')}
        badgeCategory={tx(tool.badge)}
        title={visibleTitle}
        subtitle={exam
          ? `Build and download a local ${exam.name} document preparation pack.`
          : tx(tool.subtitle)}
        localizePageContent={localizePhase3}
        toolEditorial={editorial}
        pageContent={pageContent}
        relatedToolLinks={relatedToolLinks}
      >
        <ClientSuspense fallback={<ToolSkeleton label={tx('Loading local browser tool...')} />}>{renderTool()}</ClientSuspense>
      </ToolPageLayout>
    </>
  );
}
