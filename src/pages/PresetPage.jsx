import { useParams } from 'react-router-dom';
import { EXAMS, findExamBySlug } from '../data/exams.js';
import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { ExamKitWorkspace } from '../components/ExamKitWorkspace.jsx';
import { SITE_ORIGIN } from '../config/siteConfig.js';
import NotFoundPage from './NotFoundPage.jsx';

export default function PresetPage({ forcedSlug = null }) {
  const { slug: routeSlug } = useParams();
  const slug = forcedSlug || routeSlug;
  const exam = findExamBySlug(slug);

  if (!exam) {
    return <NotFoundPage />;
  }

  const relatedExams = exam.relatedExamSlugs
    .map((s) => EXAMS.find((item) => item.slug === s))
    .filter(Boolean);
  const calculatorLinks = [
    {
      to: '/age-eligibility-calculator',
      label: 'Exam Age Eligibility Calculator',
      description: 'Check the date window after comparing it with the current official notice.',
    },
    ...(exam.slug === 'neet-ug' || exam.slug === 'jee-main'
      ? [{
          to: '/education-loan-emi-calculator',
          label: 'Education Loan EMI Calculator',
          description: 'Illustrate repayment and moratorium assumptions locally.',
        }]
      : [{
          to: '/government-salary-calculator',
          label: 'Government Job In-Hand Salary Calculator',
          description: 'Review illustrative pay components and deductions.',
        }]),
  ];

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: `${exam.name} Photo & Signature Resizer`,
      url: `${SITE_ORIGIN}${exam.canonicalPath}`,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript and HTML5 Canvas',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Exam Kits',
          item: `${SITE_ORIGIN}/exam-kits`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: exam.name,
          item: `${SITE_ORIGIN}${exam.canonicalPath}`,
        },
      ],
    },
    ...(Array.isArray(exam.FAQs) && exam.FAQs.length > 0
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: exam.FAQs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          },
        ]
      : []),
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: `How to prepare ${exam.name} photo and signature locally`,
      step: exam.guideSteps.map((stepText, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        text: stepText,
      })),
    },
  ];

  return (
    <>
      <SeoHead
        title={exam.seoTitle}
        description={exam.seoDescription}
        path={exam.canonicalPath}
        structuredData={structuredData}
      />

      <ToolPageLayout
        toolId={`exam-${exam.slug}`}
        canonicalPath={exam.canonicalPath}
        backTo="/exam-kits"
        backLabel="All Exam Kits"
        badgeCategory={exam.category}
        title={exam.fullName}
        subtitle={exam.verificationNote}
        verificationStatus={exam.verificationStatus}
        notificationYear={exam.notificationYear}
        lastVerified={exam.lastVerified}
        officialSourceUrl={exam.officialSourceUrl}
        exam={exam}
        relatedExams={relatedExams}
        relatedToolLinks={[
          ...exam.relatedTools,
          ...calculatorLinks,
          {
            to: '/typing-test-for-exams',
            label: 'Exam Typing Speed Practice',
            description: 'Practice timed English, Tamil & Hindi typing drills offline.',
          },
          {
            to: '/resume-maker-for-freshers',
            label: 'Resume & Bio-Data Maker',
            description: 'Create clean ATS resumes & application bio-data locally.',
          },
          {
            to: '/compress-aadhaar-pdf',
            label: 'Compress Aadhaar / ID PDF',
            description: 'Shrink Aadhaar or certificate PDFs under 200 KB privately.',
          },
        ]}
      >
        <ExamKitWorkspace preset={exam} />
      </ToolPageLayout>
    </>
  );
}
