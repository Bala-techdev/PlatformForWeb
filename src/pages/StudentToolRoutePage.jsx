import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCopy } from '../locales/useCopy.js';
import { translateContent } from '../locales/translateContent.js';
import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { STUDENT_TOOLS_BY_PATH } from '../data/studentTools.js';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { STUDENT_TOOL_CONTENT } from '../data/studentToolContent.js';
import { getDocumentToolLink } from '../data/documentTools.js';
import { buildDocumentToolJsonLd } from '../utils/documentSeo.js';
import { ResumeMakerTool } from '../components/ResumeMakerTool.jsx';
import { ImageConverterTool } from '../components/ImageConverterTool.jsx';
import { PdfCompressorTool } from '../components/PdfCompressorTool.jsx';
import { CustomCompressor } from '../components/CustomCompressor.jsx';
import { PdfTool } from '../components/PdfTool.jsx';
import { QrGeneratorTool } from '../components/QrGeneratorTool.jsx';
import { TypingTestTool } from '../components/TypingTestTool.jsx';
import { TamilFontConverterTool } from '../components/TamilFontConverterTool.jsx';
import { WordCounterTool } from '../components/WordCounterTool.jsx';
import { StudentCalcSuiteTool } from '../components/StudentCalcSuiteTool.jsx';
import { StudyTimetableTool } from '../components/StudyTimetableTool.jsx';
import { ExamKitWorkspace } from '../components/ExamKitWorkspace.jsx';
import { findExamBySlug } from '../data/exams.js';
import verifiedRulesData from '../data/verifiedRules.json';
import { getSlotSafeMode } from '../utils/examSafeMode.js';

const EXAM_LINKS_LOOKUP = {
  '/tnpsc-photo-resizer': {
    to: '/tnpsc-photo-resizer',
    label: 'TNPSC Photo & Signature Kit',
    description: 'Resize TNPSC passport photos (Name & Date) and signatures.',
  },
  '/upsc-photo-resizer': {
    to: '/upsc-photo-resizer',
    label: 'UPSC Photo & Triple Signature Kit',
    description: 'Prepare UPSC OTR photo and triple signature specs.',
  },
  '/ssc-photo-signature': {
    to: '/ssc-photo-signature',
    label: 'SSC Photo & Signature Kit',
    description: 'Prepare SSC CGL/CHSL photo and signature JPGs locally.',
  },
  '/ibps-po-clerk-kit': {
    to: '/ibps-po-clerk-kit',
    label: 'IBPS PO / Clerk Kit',
    description: 'Photo, signature, and left thumb impression presets.',
  },
  '/sbi-po-clerk-kit': {
    to: '/sbi-po-clerk-kit',
    label: 'SBI PO / Clerk Kit',
    description: 'Prepare SBI photo, signature, and declaration uploads.',
  },
  '/neet-jee-photo': {
    to: '/neet-jee-photo',
    label: 'NEET UG & JEE Main Kit',
    description: 'Postcard 4x6, passport photo, and signature presets.',
  },
  '/gate-photo-resizer': {
    to: '/gate-photo-resizer',
    label: 'GATE GOAPS Kit',
    description: 'Resize GATE photograph and signature specifications.',
  },
};

const EXTRA_TOOL_LOOKUP = {
  '/custom-kb-resizer': {
    to: '/custom-kb-resizer',
    label: 'Custom KB Resizer',
    description: 'Resize JPG/PNG photos to custom pixels and KB limits.',
  },
  '/image-to-pdf': {
    to: '/image-to-pdf',
    label: 'Image to PDF',
    description: 'Convert certificate scans into A4 PDFs under target KB.',
  },
  '/pdf-merger': {
    to: '/pdf-merger',
    label: 'PDF Merger',
    description: 'Combine multiple PDFs cleanly in your browser.',
  },
  '/signature-cleaner': {
    to: '/signature-cleaner',
    label: 'Signature Background Cleaner',
    description: 'Whiten scanned paper and auto-crop ink signatures.',
  },
  '/photo-name-date-strip': {
    to: '/photo-name-date-strip',
    label: 'Photo + Name & Date Strip',
    description: 'Add uppercase candidate name and photo date strip.',
  },
  '/photo-background': {
    to: '/photo-background',
    label: 'Photo Background Tools',
    description: 'Replace photo background with white, blue, or transparent PNG.',
  },
  '/batch-resizer': {
    to: '/batch-resizer',
    label: 'Batch Image Resizer',
    description: 'Resize multiple photos at once and export ZIP.',
  },
  '/exam-checklist': {
    to: '/exam-checklist',
    label: 'Exam Document Checklist',
    description: 'Application & exam-day printable checklist.',
  },
  '/exam-notifications': {
    to: '/exam-notifications',
    label: 'Exam Notifications Directory',
    description: 'Browse official portal links and status notes.',
  },
  '/cgpa-to-percentage-calculator': {
    to: '/cgpa-to-percentage-calculator',
    label: 'CGPA to Percentage Converter',
    description: 'Convert CGPA with university formula presets.',
  },
  '/age-eligibility-calculator': {
    to: '/age-eligibility-calculator',
    label: 'Exam Age Eligibility Calculator',
    description: 'Check age on cut-off dates for competitive exams.',
  },
};

export default function StudentToolRoutePage({ toolPath }) {
  const tr = useCopy();
  const [typingRunning, setTypingRunning] = useState(false);
  const [searchParams] = useSearchParams();
  const tool = STUDENT_TOOLS_BY_PATH[toolPath];
  if (!tool) return null;

  const isLocalizedRoute = Boolean(
    tool.toFormat ||
    tool.docKind === 'pdf-compress' ||
    tool.docKind === 'image-kb' ||
    tool.docKind === 'image-to-pdf'
  );
  const tx = isLocalizedRoute ? tr : (text) => text;

  const editorial = STUDENT_TOOL_CONTENT[tool.id] || null;
  const canonicalPath = tool.canonicalPath || tool.path;
  const pageContent = PAGE_CONTENT_BY_PATH[canonicalPath] || null;
  const requestedTargetKb = Number(searchParams.get('target'));
  const targetKb = [50, 100, 200, 500, 1024, 2048].includes(requestedTargetKb)
    ? requestedTargetKb
    : tool.defaultTargetKb || 200;
  const schemas = buildDocumentToolJsonLd({
    name: tx(tool.h1),
    description: tx(tool.seoDescription),
    path: canonicalPath,
    steps: (pageContent?.steps || editorial?.steps || []).map((s) => (isLocalizedRoute ? translateContent(s, tx) : s)),
    faqs: (pageContent?.faqs || editorial?.faqs || []).map((f) => (isLocalizedRoute ? translateContent(f, tx) : f)),
    breadcrumbName: tx(tool.name),
    homeName: tx('Home'),
    parentPath: '/student-tools',
    parentName: tx('Student Tools'),
  });
  const faqList = pageContent?.faqs?.length ? pageContent.faqs : editorial?.faqs || [];
  if (faqList.length) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqList
        .map((faq) => {
          const question = faq?.question || faq?.q;
          const answer = faq?.answer || faq?.a;
          if (!question || !answer) return null;
          return {
            '@type': 'Question',
            name: tx(question),
            acceptedAnswer: { '@type': 'Answer', text: tx(answer) },
          };
        })
        .filter(Boolean),
    });
  }

  const relatedLinks = [...(tool.relatedPaths || []), ...(tool.relatedExamPaths || [])]
    .map((p) => {
      const st = STUDENT_TOOLS_BY_PATH[p];
      if (st) return { to: st.path, label: tx(st.name), description: tx(st.subtitle) };
      const dtLink = getDocumentToolLink(p);
      if (dtLink) return isLocalizedRoute ? { ...dtLink, label: tx(dtLink.label), description: tx(dtLink.description) } : dtLink;
      const fallbackLink = EXAM_LINKS_LOOKUP[p] || EXTRA_TOOL_LOOKUP[p] || null;
      return fallbackLink && isLocalizedRoute
        ? { ...fallbackLink, label: tx(fallbackLink.label), description: tx(fallbackLink.description) }
        : fallbackLink;
    })
    .filter(Boolean);

  const renderWorkspace = () => {
    if (tool.id === 'resume-maker' || tool.id === 'resume-maker-for-freshers' || tool.id === 'ats-friendly-resume-builder') {
      return <ResumeMakerTool defaultPreset={tool.defaultPreset || 'campus'} />;
    }
    if (tool.toFormat) {
      return <ImageConverterTool defaultToFormat={tool.toFormat} />;
    }
    if (tool.docKind === 'pdf-compress') {
      return <PdfCompressorTool defaultTargetKb={targetKb} />;
    }
    if (tool.docKind === 'image-kb') {
      if (tool.examSlug && tool.slotType) {
        const exam = findExamBySlug(tool.examSlug);
        const slot = exam?.slots?.find((s) => s.documentType === tool.slotType);
        if (exam && slot) {
          const singleSlotPreset = { ...exam, slots: [slot] };
          return <ExamKitWorkspace preset={singleSlotPreset} />;
        }
      }
      return (
        <CustomCompressor
          defaultWidthPx={tool.defaultWidth}
          defaultHeightPx={tool.defaultHeight}
          defaultMinKB={tool.defaultMinKb}
          defaultMaxKB={tool.defaultMaxKb}
        />
      );
    }
    if (tool.docKind === 'image-to-pdf') {
      return <PdfTool />;
    }
    if (tool.defaultQrType) {
      return <QrGeneratorTool defaultType={tool.defaultQrType} />;
    }
    if (tool.defaultLang) {
      return (
        <TypingTestTool
          defaultLang={tool.defaultLang}
          examMode={Boolean(tool.examMode)}
          onTestRunningChange={setTypingRunning}
        />
      );
    }
    if (tool.category === 'typing' && tool.defaultMode) {
      return <TamilFontConverterTool defaultMode={tool.defaultMode} />;
    }
    if (tool.category === 'text') {
      return <WordCounterTool defaultMode={tool.defaultMode || 'words'} />;
    }
    if (tool.calcType) {
      return <StudentCalcSuiteTool calcType={tool.calcType} />;
    }
    if (tool.id === 'study-timetable-maker' || tool.id === 'exam-study-planner') {
      return <StudyTimetableTool />;
    }
    return null;
  };

  const examSlotSafety =
    tool.examSlug && tool.slotType
      ? getSlotSafeMode(
          tool.examSlug,
          { id: tool.slotType, documentType: tool.slotType },
          verifiedRulesData
        )
      : null;
  const effectiveLastVerified =
    tool.examSlug && !examSlotSafety?.allowAutoPrefill ? null : tool.lastVerified;

  return (
    <>
      <SeoHead
        title={tx(tool.seoTitle)}
        description={tx(tool.seoDescription)}
        path={canonicalPath}
        structuredData={schemas}
      />
      <ToolPageLayout
        toolId={tool.id}
        canonicalPath={canonicalPath}
        backTo="/student-tools"
        backLabel={tx('Student Tools')}
        badgeCategory={tx(tool.badge)}
        title={tx(tool.h1)}
        subtitle={tx(tool.subtitle)}
        lastVerified={effectiveLastVerified}
        localizePageContent={isLocalizedRoute}
        toolEditorial={editorial && isLocalizedRoute ? translateContent(editorial, tx) : editorial}
        pageContent={pageContent}
        relatedToolLinks={relatedLinks}
        showAds={!typingRunning}
      >
        {renderWorkspace()}
      </ToolPageLayout>
    </>
  );
}
