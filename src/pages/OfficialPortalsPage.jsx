import { DiscoveryLink as Link } from '../components/DiscoveryLink.jsx';
import { ExternalLink, Globe, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { Breadcrumbs } from '../components/ui/index.jsx';
import { SITE_ORIGIN } from '../config/siteConfig.js';
import { OFFICIAL_PORTALS_DIRECTORY } from '../data/resources.js';
import { useCopy } from '../locales/useCopy.js';

export default function OfficialPortalsPage() {
  const tr = useCopy();
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Official Indian Exam & Application Portals Directory | Formzilo',
      url: `${SITE_ORIGIN}/official-portals`,
      description:
        'Directory of official Indian government recruitment, entrance exam, and passport application portal URLs with direct external links.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Resources', item: `${SITE_ORIGIN}/resources` },
        { '@type': 'ListItem', position: 3, name: 'Official Portals', item: `${SITE_ORIGIN}/official-portals` },
      ],
    },
  ];

  return (
    <>
      <SeoHead
        title="Official Exam & Government Portals Directory | Formzilo"
        description="Directory of official Indian exam websites and application portal URLs (TNPSC, UPSC, SSC, IBPS, NTA NEET/JEE, SBI, GATE, Passport Seva)."
        path="/official-portals"
        structuredData={structuredData}
      />

      <div className="space-y-6">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Resources', to: '/resources' },
            { label: 'Official Portals' },
          ]}
        />

        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{tr('Independent Directory • Always Verify URLs Before Login')}</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {tr('Official Indian Exam & Application Portals Directory')}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {tr('Formzilo is an independent browser-local document tool and is not affiliated with any commission or testing agency. Use this directory to confirm authentic')} <code>.gov.in</code>, <code>.nic.in</code>, <code>.ac.in</code>, {tr('and official exam domains before entering personal details or paying application fees. Checking a listed portal URL does not verify current exam photo, signature, size, deadline, or eligibility rules.')}
          </p>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {tr('Official Portal URLs & Application Links')}
            </h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
            {tr('Note: The “URL Checked On” date confirms only when the listed web address was last reviewed—it does not verify examination photo, signature, file-size, DPI, deadline, or eligibility requirements. Always read the active official notification.')}
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-200">
                  <th className="px-3 py-2.5 font-semibold">{tr('Exam Body / Portal')}</th>
                  <th className="px-3 py-2.5 font-semibold">{tr('Examinations Covered')}</th>
                  <th className="px-3 py-2.5 font-semibold">{tr('Official Website')}</th>
                  <th className="px-3 py-2.5 font-semibold">{tr('Apply / OTR Portal')}</th>
                  <th className="px-3 py-2.5 font-semibold">{tr('URL Checked On')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
                {OFFICIAL_PORTALS_DIRECTORY.map((portal) => (
                  <tr key={portal.slug}>
                    <td className="px-3 py-3 font-semibold text-slate-900 dark:text-white">
                      {portal.name}
                    </td>
                    <td className="px-3 py-3">{tr(portal.scope)}</td>
                    <td className="px-3 py-3">
                      <a
                        href={portal.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        {tr('Visit site')}
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </td>
                    <td className="px-3 py-3">
                      <a
                        href={portal.applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                      >
                        {tr('Apply / OTR')}
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-500 dark:text-slate-400">
                      {portal.verifiedOn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex flex-wrap gap-3 text-xs">
            <Link
              to="/exam-kits"
              className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700"
            >
              {tr('Prepare Photos & Signatures for These Portals')}
            </Link>
            <Link
              to="/resources"
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {tr('Back to Resources Hub')}
            </Link>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {tr('How to Verify an Official Exam Domain Before Logging In')}
          </h2>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {tr('Fake lookalike recruitment websites often imitate commission logos or use similar-sounding')} <code>.com</code> {tr('and')} <code>.org</code> {tr('addresses. Before entering your One-Time Registration (OTR) password, Aadhaar details, or application fee, check the browser address bar for the authentic government or testing-agency domain such as')} <code>.gov.in</code>, <code>.nic.in</code>, <code>.ac.in</code>, {tr('or an explicitly announced official recruitment portal listed in the printed press notice.')}
          </p>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {tr('Always download the active notification PDF directly from the official site’s Notice Board or Recruitment page, confirm the closing date and upload specifications there, and prepare your photographs, signatures, and certificate PDFs locally inside your browser with Formzilo before uploading to the official portal. Never share your OTR password or Aadhaar OTP on third-party websites, and bookmark the official authority homepage from the table above so you return directly to the authentic government portal on admit-card and result days.')}
          </p>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {tr('Understanding OTR vs. Exam-Cycle Portals: commissions such as TNPSC, UPSC, and SSC separate One-Time Registration (OTR) profiles from individual examination forms, meaning your photo and signature uploaded during OTR may carry forward across cycles unless you update them. Before starting an application, check whether your target body expects you to log into an OTR dashboard or a dedicated exam-cycle portal (such as NTA NEET/JEE or IBPS CRPs), then open the matching')} <Link to="/exam-kits" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/exam-kits', 'Exam Kit')}</Link> {tr('or')} <Link to="/exam-checklist" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/exam-checklist', 'Document Checklist')}</Link> {tr('to prepare your files offline.')}
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 dark:border-rose-900/50 dark:bg-rose-950/20">
              <h3 className="text-sm font-bold text-rose-900 dark:text-rose-200">{tr('Common Lookalike / Phishing Red Flags')}</h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-rose-950/90 dark:text-rose-200/90">
                <li>{tr('Domains ending in')} <code>.com</code>, <code>.co</code>, {tr('or')} <code>.info</code> {tr('imitating government recruitment boards.')}</li>
                <li>{tr('Messages asking you to pay fees through personal UPI IDs instead of an official portal payment gateway.')}</li>
                <li>{tr('Forms requesting your OTR password, Aadhaar OTP, or card CVV through email or chat links.')}</li>
              </ul>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
              <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">{tr('Safe Application Habits')}</h3>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-emerald-950/90 dark:text-emerald-200/90">
                <li>{tr('Type or bookmark the official domain from the table above and check for HTTPS before signing in.')}</li>
                <li>{tr('Download notification PDFs directly from the authority’s Notice Board and save a copy locally.')}</li>
                <li>{tr('Note the URL Checked On date in the table—if a board announces a new portal migration, double-check the latest press release. Confirm exam requirements separately in the active notice.')}</li>
              </ul>
            </div>
          </div>
          <div className="grid gap-3 pt-2 sm:grid-cols-2">
            <Link
              to="/blog/how-we-verify-exam-rules"
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">{tr('How Formzilo Verifies Official Exam Rules')}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {tr('Learn our domain allowlist and notice cross-checking standards.')}
              </p>
            </Link>
            <Link
              to="/blog/set-exam-deadline-reminders"
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">{tr('Set Offline Exam Deadline Reminders')}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {tr('Export .ics calendar alerts directly from official notification schedules.')}
              </p>
            </Link>
          </div>
          <div className="space-y-2 pt-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{tr('Frequently Asked Questions')}</h3>
            <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
                {tr('How often are official portal links checked?')}
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {tr('Each entry lists when its website URL was last checked—this does not verify individual exam rules or deadlines. Formzilo checks authentic')} <code>.gov.in</code>, <code>.nic.in</code>, {tr('and')} <code>.ac.in</code> {tr('domains periodically and updates migrated OTR portals once confirmed.')}
              </p>
            </details>
            <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
                {tr('What should I do if a portal link is broken?')}
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {tr('Let us know on the')} <Link to="/contact" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/contact', 'Contact page')}</Link> {tr('with the exam body name so we can verify the updated government URL.')}
              </p>
            </details>
          </div>
        </section>
      </div>
    </>
  );
}
