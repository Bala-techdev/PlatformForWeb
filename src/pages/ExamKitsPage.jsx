import { useState } from 'react';
import { ChevronDown, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead.jsx';
import { PortalDirectory } from '../components/PortalDirectory.jsx';
import { ExamRequirementComparison } from '../components/ExamRequirementComparison.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import { EXAMS } from '../data/exams.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';

const HUB_FAQS = [
  {
    question: 'Are my exam or visa photographs uploaded to Formzilo servers?',
    answer:
      'No. Every crop, resize, signature background clean, and KB compression runs 100% locally inside your own browser memory. Your files never leave your device.',
  },
  {
    question: 'How accurate are these exam and visa photo presets?',
    answer:
      'Every preset is built from standard official portal baseline guidelines (pixel dimensions, KB ranges, and DPI/JPG rules) and links directly to the official portal. Because recruitment boards and consulates can revise rules between cycles, always verify final values on the active official notice before submitting.',
  },
  {
    question: 'Which image format should I export for Indian exam portals?',
    answer:
      'Most Indian portals (including TNPSC, SSC, IBPS, SBI, and NTA) expect genuine JPEG (.jpg) files rather than PNG or renamed WebP screenshots.',
  },
  {
    question: 'Can I use these presets for international passport and visa photos?',
    answer:
      'Yes. Switch to the International tab above for US DS-160, UK Passport, Schengen Visa, Canada IRCC, Australia, and UAE photo presets, and confirm final upload specs on the official government site.',
  },
  {
    question: 'What if my exam or state recruitment board is not listed here?',
    answer:
      'Use our Custom KB Resizer to enter any exact pixel width, pixel height, min/max KB range, and DPI target directly in your browser.',
  },
];

export default function ExamKitsPage() {
  const { t } = useLanguage();
  const page = t.pages.examKits;
  const [openFaq, setOpenFaq] = useState(0);

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: page.heading,
      url: `${SITE_ORIGIN}/exam-kits`,
      description: page.seoDescription,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: EXAMS.map((exam, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: `${exam.name} — ${exam.fullName}`,
          url: `${SITE_ORIGIN}${exam.canonicalPath}`,
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Exam Kits', item: `${SITE_ORIGIN}/exam-kits` },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: HUB_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    },
  ];

  return (
    <>
      <SeoHead
        title={page.seoTitle}
        description={page.seoDescription}
        path="/exam-kits"
        structuredData={structuredData}
      />
      <div className="space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t.privacy.badge}
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {page.heading}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            Browser-local presets for Indian exams, government IDs, and international passport or visa photos. Formzilo is independent—the official notification always decides. Check each kit&apos;s status and official source link before submitting.
          </p>
        </header>

        <PortalDirectory />

        <ExamRequirementComparison />

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              How Exam &amp; Visa Kits Work — And How to Verify Presets
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Each Formzilo Exam Kit pre-loads the standard baseline pixel dimensions, JPEG format rules, and minimum–maximum KB range for a specific Indian recruitment portal, government ID service, or international visa system. Instead of manually calculating centimetre-to-pixel ratios or guessing JPEG compression quality, you crop, clean, and export compliant files in one browser-local workspace.
            </p>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Because commissions and embassies occasionally revise upload specifications in a new cycle notification, every kit displays its source status clearly alongside a direct link to the official portal. How to choose between tools: pick a dedicated Exam Kit above when your exam is listed (such as TNPSC, UPSC, SSC, IBPS, or NEET); use <Link to="/custom-kb-resizer" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">Custom KB Resizer</Link> when your state board or university specifies custom pixel dimensions; use <Link to="/photo-background" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">Photo Background Tools</Link> if a home wall looks grey or shadowed; and use <Link to="/photo-signature-joiner" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">Photo + Signature Joiner</Link> when a portal asks for both merged into one image.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                to: '/blog/why-exam-photos-get-rejected',
                title: 'Why Exam Photos Get Rejected',
                desc: 'Fix aspect distortion, dark wall shadows, and PNG black-box conversion errors.',
              },
              {
                to: '/blog/scan-signature-on-phone',
                title: 'Scan a Clean Signature on Your Phone',
                desc: 'Capture sharp ink strokes in daylight without flash glare or notebook lines.',
              },
              {
                to: '/blog/difference-between-dpi-and-pixels',
                title: 'Pixels vs. DPI Explained for Exam Forms',
                desc: 'Understand when 200/300 DPI metadata matters alongside pixel width and height.',
              },
            ].map((g) => (
              <Link
                key={g.to}
                to={g.to}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">{g.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{g.desc}</p>
              </Link>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">TNPSC Candidate Workflow</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Open the <Link to="/tnpsc-photo-resizer" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">TNPSC Kit</Link>, enable the Name &amp; Date strip if required by the notice, export a 200 DPI JPG within 20–50 KB, and clean your signature on white paper.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">UPSC Candidate Workflow</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Open the <Link to="/upsc-photo-resizer" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">UPSC Kit</Link>, frame your portrait inside the 350–1000 px square guide, and verify your triple-signature scan stays sharp under the portal KB limit.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Passport &amp; Visa Workflow</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Switch to the International tab above for <Link to="/exam-kits/us-ds-160" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">US DS-160</Link>, UK Passport, Schengen, or Canada IRCC presets, then flatten studio lighting onto pure white if needed.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Frequently Asked Questions About Exam &amp; Visa Photo Kits
          </h2>
          <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
            {HUB_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question} className="py-3 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left text-sm font-semibold text-slate-900 hover:text-indigo-700 dark:text-white dark:hover:text-indigo-400"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  <p hidden={!isOpen} className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {faq.answer}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
