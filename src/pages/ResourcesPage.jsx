import { DiscoveryLink as Link } from '../components/DiscoveryLink.jsx';
import { BookOpen, ExternalLink, Globe, ShieldCheck, Wrench } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { Breadcrumbs } from '../components/ui/index.jsx';
import { SITE_ORIGIN } from '../config/siteConfig.js';
import { CURATED_RESOURCES, OFFICIAL_PORTALS_DIRECTORY } from '../data/resources.js';
import guidesData from '../data/guides.json';
import { useCopy } from '../locales/useCopy.js';

const APPLICANT_TOOLS = [
  { to: '/custom-kb-resizer', title: 'Custom KB Photo Resizer', desc: 'Resize any portrait or document scan to an exact KB target and pixel size.' },
  { to: '/signature-cleaner', title: 'Signature Background Cleaner', desc: 'Remove grey mobile-camera shadows from white-paper signatures locally.' },
  { to: '/pdf-compressor', title: 'PDF Compressor', desc: 'Shrink certificate and ID PDFs to 50 KB, 100 KB, or 200 KB without server uploads.' },
  { to: '/age-eligibility-calculator', title: 'Age Eligibility Calculator', desc: 'Check exact age on a notification cut-off date before applying.' },
  { to: '/cgpa-to-percentage-calculator', title: 'CGPA to Percentage Calculator', desc: 'Convert grade points using your university’s official conversion formula.' },
  { to: '/exam-checklist', title: 'Exam Document Checklist', desc: 'Track photo, signature, ID, and certificate readiness in your browser.' },
];

export default function ResourcesPage() {
  const tr = useCopy();
  const studyMaterials = CURATED_RESOURCES.filter((r) => r.category !== 'official');
  const featuredGuides = (guidesData.guides || []).slice(0, 6);

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Official Exam Portals, Free Study Material & Tools | Formzilo',
      url: `${SITE_ORIGIN}/resources`,
      description:
        'Curated directory of official Indian exam portals, free NCERT and government textbooks, browser-local document tools, and step-by-step guides.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Resources', item: `${SITE_ORIGIN}/resources` },
      ],
    },
  ];

  return (
    <>
      <SeoHead
        title="Exam Resources, Official Portals & Guides | Formzilo"
        description="Verified links to official Indian exam portals, free NCERT & state textbooks, browser-local document tools, and practical application guides."
        path="/resources"
        structuredData={structuredData}
      />

      <div className="space-y-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Resources' }]} />

        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{tr('Curated Official Links • Zero Hosted Third-Party PDFs')}</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {tr('Applicant Resources, Official Portals & Free Study Links')}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {tr('Use this curated hub to jump straight to authentic Indian government examination portals, free official textbooks and mock tests, browser-local preparation tools, and step-by-step application guides. Formzilo never mirrors or hosts third-party government PDFs—every external link opens the original source directly.')}
          </p>
        </header>

        {/* 1. Official Portals */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{tr('Official Portals')}</h2>
            </div>
            <Link
              to="/official-portals"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              {tr('Open Full Official Portals Directory →')}
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {OFFICIAL_PORTALS_DIRECTORY.slice(0, 6).map((portal) => (
              <div
                key={portal.slug}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div>
                  <a
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm font-bold text-indigo-700 hover:underline dark:text-indigo-300"
                  >
                    {portal.name}
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{tr(portal.scope)}</p>
                </div>
                <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                  {tr('Verified on {date}', { date: portal.verifiedOn })}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 2. Official Free Study Material */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {tr('Official Free Study Material & Practice')}
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {studyMaterials.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50"
              >
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-bold text-indigo-700 hover:underline dark:text-indigo-300"
                >
                  {tr(item.name)}
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {tr(item.whyUseful)}
                </p>
                <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                  {item.isOfficial ? tr('Official government/academic source') : tr('Independent resource, not affiliated')} • {tr('Reviewed on {date}', { date: item.reviewedOn })}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Tools for Applicants */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex items-center gap-2">
            <Wrench className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {tr('Tools for Applicants (100% Browser-Local)')}
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {APPLICANT_TOOLS.map((tool) => (
              <Link
                key={tool.to}
                to={tool.to}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-indigo-700"
              >
                <p className="text-sm font-bold text-slate-900 dark:text-white">{tr.route(tool.to, tool.title)}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{tr(tool.desc)}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. Guides */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{tr('Application & Document Guides')}</h2>
            <Link
              to="/blog"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              {tr('View All Guides →')}
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {featuredGuides.map((guide) => (
              <Link
                key={guide.slug}
                to={`/blog/${guide.slug}`}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-indigo-700"
              >
                <p className="text-sm font-bold text-slate-900 dark:text-white">{tr.route(`/blog/${guide.slug}`, guide.title)}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {tr.hint({ route: `/blog/${guide.slug}`, shortDescription: guide.summary })}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* 5. Verification Methodology & FAQs */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {tr('How We Verify Official Portals & Avoid Fake Recruitment Sites')}
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {tr('Every portal link listed in Formzilo’s Resources and Official Portals directory is checked against three criteria before publication: (1) domain authenticity')} (<code>.gov.in</code>, <code>.nic.in</code>, <code>.ac.in</code>, {tr('or officially notified examination domains), (2) cross-referencing with published commission press notices and OTR login pages, and (3) recording the exact verification date directly on the card.')}
          </p>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {tr('How to use this hub: start at')} <strong>{tr('Official Portals')}</strong> {tr('above to confirm the authentic recruitment website and download the active notification PDF, use')} <strong>{tr('Official Free Study Material & Practice')}</strong> {tr('(such as NCERT, SWAYAM, and archive question papers) for zero-cost syllabus preparation, and return to')} <strong>{tr('Tools for Applicants (100% Browser-Local)')}</strong> {tr('to resize your photograph, clean your signature, or compress certificate PDFs locally before logging back into the government portal. Fake lookalike recruitment blogs often copy government logos and charge extra fees or collect OTR passwords—always verify the domain in your browser’s address bar before entering personal details or paying fees.')}
          </p>
          <div className="space-y-2 pt-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{tr('Frequently Asked Questions')}</h3>
            <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
                {tr('How often are portal links checked?')}
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {tr('Portal links are reviewed periodically and stamped with their most recent verification date. If a commission launches a new OTR subdomain (such as SSC or UPSC portal migrations), we update the directory link as soon as it is confirmed.')}
              </p>
            </details>
            <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
                {tr('What should I do if a link is broken or changed?')}
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {tr('Report the broken link via our')} <Link to="/contact" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/contact', 'Contact page')}</Link> {tr('along with the official agency homepage so we can verify and update it quickly.')}
              </p>
            </details>
            <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
                {tr('Can I suggest an official portal or free textbook link?')}
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {tr('Yes—send the official government or academic URL through our Contact page. Formzilo only lists authentic public sources and never hosts copyrighted third-party PDFs.')}
              </p>
            </details>
          </div>
        </section>
      </div>
    </>
  );
}
