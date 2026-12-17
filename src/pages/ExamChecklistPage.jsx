import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { ExamChecklistTool } from '../components/ExamChecklistTool.jsx';
import toolContent from '../data/toolContent.json';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { buildToolJsonLd } from '../utils/toolSeo.js';

export default function ExamChecklistPage({ canonicalPath = '/exam-checklist' }) {
  const pageContent = PAGE_CONTENT_BY_PATH['/exam-checklist'] || null;
  const description =
    'Track required Indian exam photos, signatures, formats, KB caps, official portal links, and download a printable A4 checklist PDF in your browser.';
  const structuredData = buildToolJsonLd({
    name: 'Exam Document Checklist Generator',
    description,
    path: canonicalPath,
    steps: pageContent?.steps,
    faqs: pageContent?.faqs || toolContent.examChecklist?.faqs,
    breadcrumbName: 'Exam Document Checklist',
  });

  return (
    <>
      <SeoHead
        title="Exam Document Checklist & PDF | Formzilo"
        description={description}
        path={canonicalPath}
        structuredData={structuredData}
      />
      <ToolPageLayout
        toolId="exam-checklist"
        canonicalPath={canonicalPath}
        backTo="/exam-kits"
        backLabel="All Exam Kits"
        badgeCategory="Application Prep"
        title="Exam Document Checklist Generator"
        subtitle="Review exact portal specs, track document completion offline in your browser, open a clean printable view, or download an A4 checklist PDF."
        pageContent={pageContent}
        toolEditorial={toolContent.examChecklist}
        relatedToolLinks={[
          {
            to: '/exam-notifications',
            label: 'Exam Notifications Directory',
            description: 'Browse official recruitment portals and cycle reminders',
          },
          {
            to: '/exam-kits',
            label: 'Exam & Visa Kits',
            description: 'Launch interactive image & signature workspaces per portal',
          },
          {
            to: '/preset-builder',
            label: 'Custom Preset Builder',
            description: 'Build reusable custom specifications for any new form',
          },
        ]}
      >
        <ExamChecklistTool />
      </ToolPageLayout>
    </>
  );
}
