import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { PhotoNameDateTool } from '../components/PhotoNameDateTool.jsx';
import toolContent from '../data/toolContent.json';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';

export default function PhotoNameDatePage() {
  const pageContent = PAGE_CONTENT_BY_PATH['/photo-name-date-strip'] || null;
  const title = 'Photo with Name & Date Strip | Formzilo';
  const description =
    'Add uppercase candidate name and DD-MM-YYYY date on a white strip below passport photos locally in your browser with exact KB verification.';

  const visibleFaqs = (pageContent?.faqs || toolContent.photoNameDateStrip?.faqs || [])
    .map((f) => ({
      question: String(f.question || f.q || '').trim(),
      answer: String(f.answer || f.a || '').trim(),
    }))
    .filter((f) => f.question && f.answer);

  const faqs = visibleFaqs.map((f) => ({
    '@type': 'Question',
    name: f.question,
    acceptedAnswer: { '@type': 'Answer', text: f.answer },
  }));

  return (
    <>
      <SeoHead
        title={title}
        description={description}
        path="/photo-name-date-strip"
        structuredData={[
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Photo + Name & Date Strip',
                item: `${SITE_ORIGIN}/photo-name-date-strip`,
              },
            ],
          },
          ...(faqs.length > 0
            ? [
                {
                  '@context': 'https://schema.org',
                  '@type': 'FAQPage',
                  mainEntity: faqs,
                },
              ]
            : []),
        ]}
      />
      <ToolPageLayout
        toolId="photo-name-date-strip"
        canonicalPath="/photo-name-date-strip"
        backTo="/exam-kits"
        backLabel="All Exam Kits"
        badgeCategory="Stamp Utility"
        title="Photo with Name & Date Strip Stamper"
        subtitle="Add a clean white bottom band showing your uppercase name and photo date (DD-MM-YYYY) with exact pixel and KB verification."
        toolEditorial={toolContent.photoNameDateStrip}
        pageContent={pageContent}
        relatedToolLinks={[
          {
            to: '/tnpsc-photo-resizer',
            label: 'TNPSC Photo Resizer',
            description: 'TNPSC OTR photo & signature preparation tool (manual safe mode)',
          },
          {
            to: '/photo-background',
            label: 'Photo Background Tools',
            description: 'Clean bedroom wall backdrops to white before stamping',
          },
          {
            to: '/custom-kb-resizer',
            label: 'Custom KB Resizer',
            description: 'Set any custom dimension & target KB range',
          },
        ]}
      >
        <PhotoNameDateTool />
      </ToolPageLayout>
    </>
  );
}
