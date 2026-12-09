import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { ExamChecklistTool } from '../components/ExamChecklistTool.jsx';
import toolContent from '../data/toolContent.json';
import { SITE_ORIGIN } from '../config/siteConfig.js';

export default function ExamChecklistPage({ canonicalPath = '/exam-checklist' }) {
  return (
    <>
      <SeoHead
        title="Exam Document Checklist & PDF | Formzilo"
        description="Track required exam photos, signatures, formats, KB caps, official portal links, and download a printable A4 checklist PDF."
        path={canonicalPath}
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Exam Document Checklist',
              item: `${SITE_ORIGIN}${canonicalPath}`,
            },
          ],
        }}
      />
      <ToolPageLayout
        toolId="exam-checklist"
        canonicalPath={canonicalPath}
        backTo="/exam-kits"
        backLabel="All Exam Kits"
        badgeCategory="Application Prep"
        title="Exam Document Checklist Generator"
        subtitle="Review exact portal specs, track document completion offline in your browser, open a clean printable view, or download an A4 checklist PDF."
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
