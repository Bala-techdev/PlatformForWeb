import { LOCALIZED_EXAM_GUIDES } from '../data/examRouteSlugs.js';
import { useParams } from 'react-router-dom';
import { useCopy } from '../locales/useCopy.js';
import { useLanguage } from '../hooks/useLanguage.js';
import { EXAMS, findExamBySlug } from '../data/exams.js';
import { SeoHead } from '../components/SeoHead.jsx';
import { ToolPageLayout } from '../components/ToolPageLayout.jsx';
import { ExamKitWorkspace } from '../components/ExamKitWorkspace.jsx';
import { SITE_ORIGIN } from '../config/siteConfig.js';
import verifiedRulesData from '../data/verifiedRules.json';
import { formatSafeSlotSummary, safeExamGuide } from '../utils/examSafeMode.js';
import { getExamRuleSummary } from '../utils/ruleVerification.js';
import { getExamPublicContent } from '../utils/examPublicContent.js';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { getExamStructuredData, isExamContentComplete } from '../data/exams/index.js';
import NotFoundPage from './NotFoundPage.jsx';

export default function PresetPage({ forcedSlug = null }) {
  const tr = useCopy();
  const { t } = useLanguage();
  const ui = t.examUi || {};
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
  // Match the visible editorial FAQ, filtered rich guide or manual fallback.
  const visibleFaqs = pageContent
    ? pageContent.faqs || []
    : guide?.faqs?.length ? guide.faqs : publicContent.FAQs;
  const localizedFaqs = visibleFaqs.map((faq) => ({
    ...faq,
    question: tr(faq.question || faq.q || ''),
    answer: tr(faq.answer || faq.a || ''),
  })).filter((faq) => faq.question && faq.answer);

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
  const title = tr.route(exam.canonicalPath, `${exam.name} ${kitNoun}`);
  const description = tr.hint({ route: exam.canonicalPath }, exam.seoDescription);
  const manualSubtitle = tr('This preset is a preparation aid, not an official specification. Please confirm all exact requirements in the current official notification.');
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: title,
      url: `${SITE_ORIGIN}${exam.canonicalPath}`,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      browserRequirements: LOCALIZED_EXAM_GUIDES.has(exam.slug)
        ? tr('Requires JavaScript and HTML5 Canvas')
        : 'Requires JavaScript and HTML5 Canvas',
      description,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: tr('Home'), item: `${SITE_ORIGIN}/` },
        {
          '@type': 'ListItem',
          position: 2,
          name: tr.route('/exam-kits', ui.allExamKits || 'All Exam Kits'),
          item: `${SITE_ORIGIN}/exam-kits`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: title,
          item: `${SITE_ORIGIN}${exam.canonicalPath}`,
        },
      ],
    },
    ...(visibleFaqs.length > 0
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: localizedFaqs.map((faq) => ({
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
          name: ui.howToTitle || tr('How to use this tool'),
          step: pageContent.steps.map((stepText, idx) => ({
            '@type': 'HowToStep',
            position: idx + 1,
            text: tr(stepText),
          })),
        }]
      : []),
  ];

  const isNonCanonicalKitAlias = !forcedSlug && exam.canonicalPath !== `/exam-kits/${exam.slug}`;

  return (
    <>
      <SeoHead
        title={`${title} | Formzilo`}
        description={description}
        path={exam.canonicalPath}
        noindex={!examContentComplete || isNonCanonicalKitAlias}
        bypassContentGate={examContentComplete}
        structuredData={structuredData}
      />

      <ToolPageLayout
        toolId={`exam-${exam.slug}`}
        canonicalPath={exam.canonicalPath}
        backTo="/exam-kits"
        backLabel={ui.allExamKits || tr('All Exam Kits')}
        badgeCategory={exam.category}
        title={title}
        subtitle={rulesVerified ? tr(exam.verificationNote) : manualSubtitle}
        verificationStatus={ruleSummary.overallStatus}
        notificationYear={exam.notificationYear}
        lastVerified={rulesVerified ? ruleSummary.rulesLastVerified : null}
        officialSourceUrl={exam.officialSourceUrl}
        exam={{ ...exam, name: title, lastVerified: rulesVerified ? ruleSummary.rulesLastVerified : null }}
        pageContent={pageContent}
        localizePageContent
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
            {tr('Documents Required for {name}', { name: exam.name })}
          </h2>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {tr('Keep these core upload slots and supporting PDFs ready locally before starting your {name} portal submission. Confirm exact category certificates in the active official notification.', { name: exam.name })}
          </p>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {(exam.slots || []).map((slot) => (
              <li
                key={slot.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40"
              >
                <p className="font-semibold text-slate-900 dark:text-white">{tr(slot.label)}</p>
                <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                  {tr(formatSafeSlotSummary(exam.slug, slot, verifiedRulesData))}
                </p>
              </li>
            ))}
            <li className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40">
              <p className="font-semibold text-slate-900 dark:text-white">{tr('Government ID Proof (Aadhaar / PAN / Voter ID)')}</p>
              <p className="mt-0.5 text-slate-600 dark:text-slate-300">{tr('Recommended PDF or JPG for portal verification')}</p>
            </li>
            <li className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40">
              <p className="font-semibold text-slate-900 dark:text-white">{tr('Educational / Category Certificate PDF')}</p>
              <p className="mt-0.5 text-slate-600 dark:text-slate-300">{tr('Consolidated PDF within portal size cap')}</p>
            </li>
          </ul>
        </section>
      </ToolPageLayout>
    </>
  );
}
