import { useParams } from 'react-router-dom';
import { EXAMS, findExamBySlug } from '../data/exams.js';
import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { ExamKitWorkspace } from '../components/ExamKitWorkspace.jsx';
import { SITE_ORIGIN } from '../config/siteConfig.js';
import verifiedRulesData from '../data/verifiedRules.json';
import { formatSafeSlotSummary, safeExamGuide, sanitizeUnverifiedExamText } from '../utils/examSafeMode.js';
import { getExamRuleSummary } from '../utils/ruleVerification.js';
import { getExamPublicContent } from '../utils/examPublicContent.js';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { getExamStructuredData, isExamContentComplete } from '../data/exams/index.js';
import NotFoundPage from './NotFoundPage.jsx';

export default function PresetPage({ forcedSlug = null }) {
  const { slug: routeSlug } = useParams();
  const slug = forcedSlug || routeSlug;
  const exam = findExamBySlug(slug);

  if (!exam) {
    return <NotFoundPage />;
  }
  const ruleSummary = getExamRuleSummary(exam.slug, verifiedRulesData);
  const rulesVerified = ruleSummary.overallStatus === 'verified';
  const publicContent = getExamPublicContent(exam, rulesVerified);
  const pageContent = PAGE_CONTENT_BY_PATH[exam.canonicalPath] || null;
  const examData = getExamStructuredData(exam.slug);
  const examContentComplete = isExamContentComplete(examData);
  const guide = safeExamGuide(examData, rulesVerified);
  const visibleFaqs = (
    Array.isArray(pageContent?.faqs) && pageContent.faqs.length > 0
      ? pageContent.faqs
      : examContentComplete && guide?.faqs?.length
        ? guide.faqs
        : publicContent.FAQs
  ).map((faq) => ({
    question: sanitizeUnverifiedExamText(faq.question, rulesVerified),
    answer: sanitizeUnverifiedExamText(faq.answer, rulesVerified),
  }));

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

  const hasSigSlot = Array.isArray(exam.slots) && exam.slots.some((s) => s.documentType === 'signature');
  const kitNoun = hasSigSlot ? 'Photo & Signature Resizer' : 'Photo Resizer';
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: `${exam.name} ${kitNoun}`,
      url: `${SITE_ORIGIN}${exam.canonicalPath}`,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript and HTML5 Canvas',
      description: rulesVerified
        ? exam.seoDescription
        : `${exam.name} browser-local photo and signature preparation tool. Please confirm exact requirements in the current official notification.`,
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
          name: 'All Exam Kits',
          item: `${SITE_ORIGIN}/exam-kits`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: `${exam.name} ${kitNoun}`,
          item: `${SITE_ORIGIN}${exam.canonicalPath}`,
        },
      ],
    },
    ...(visibleFaqs.length > 0
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: visibleFaqs.map((faq) => ({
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
    ...(Array.isArray(pageContent?.steps) && pageContent.steps.length > 0
      ? [{
          '@context': 'https://schema.org',
          '@type': 'HowTo',
          name: 'How to use this tool',
          step: pageContent.steps.map((stepText, idx) => ({
            '@type': 'HowToStep',
            position: idx + 1,
            text: stepText,
          })),
        }]
      : []),
  ];

  const isNonCanonicalKitAlias = !forcedSlug && exam.canonicalPath !== `/exam-kits/${exam.slug}`;

  return (
    <>
      <SeoHead
        title={exam.seoTitle}
        description={exam.seoDescription}
        path={exam.canonicalPath}
        noindex={!examContentComplete || isNonCanonicalKitAlias}
        bypassContentGate={examContentComplete}
        structuredData={structuredData}
      />

      <ToolPageLayout
        toolId={`exam-${exam.slug}`}
        canonicalPath={exam.canonicalPath}
        backTo="/exam-kits"
        backLabel="All Exam Kits"
        badgeCategory={exam.category}
        title={`${exam.name} ${kitNoun}`}
        subtitle={rulesVerified
          ? exam.verificationNote
          : 'This preset is a preparation aid, not an official specification. Please confirm all exact requirements in the current official notification.'}
        verificationStatus={ruleSummary.overallStatus}
        notificationYear={exam.notificationYear}
        lastVerified={rulesVerified ? ruleSummary.rulesLastVerified : exam.lastVerified || null}
        officialSourceUrl={exam.officialSourceUrl}
        exam={{ ...exam, lastVerified: rulesVerified ? ruleSummary.rulesLastVerified : exam.lastVerified || null }}
        pageContent={pageContent}
        relatedExams={relatedExams}
        relatedToolLinks={[
          ...exam.relatedTools,
          ...calculatorLinks,
          {
            to: '/typing-test',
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
        <section
          aria-labelledby="documents-required-heading"
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-3"
        >
          <h2 id="documents-required-heading" className="text-lg font-bold text-slate-900 dark:text-white">
            Documents Required for {exam.name}
          </h2>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Keep these core upload slots and supporting PDFs ready locally before starting your {exam.name} portal submission. Confirm exact category certificates in the active official notification.
          </p>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {(exam.slots || []).map((slot) => (
              <li
                key={slot.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40"
              >
                <p className="font-semibold text-slate-900 dark:text-white">{slot.label}</p>
                <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                  {formatSafeSlotSummary(exam.slug, slot, verifiedRulesData)}
                </p>
              </li>
            ))}
            <li className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40">
              <p className="font-semibold text-slate-900 dark:text-white">Government ID Proof (Aadhaar / PAN / Voter ID)</p>
              <p className="mt-0.5 text-slate-600 dark:text-slate-300">Recommended PDF or JPG for portal verification</p>
            </li>
            <li className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40">
              <p className="font-semibold text-slate-900 dark:text-white">Educational / Category Certificate PDF</p>
              <p className="mt-0.5 text-slate-600 dark:text-slate-300">Consolidated PDF within portal size cap</p>
            </li>
          </ul>
        </section>
      </ToolPageLayout>
    </>
  );
}
