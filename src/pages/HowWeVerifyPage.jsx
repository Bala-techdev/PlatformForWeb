import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Info, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { OFFICIAL_DOMAINS, REVIEW_DAYS } from '../config/officialDomains.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';
import { AUTHOR_CONFIGURED, AUTHOR_NAME, SITE_REVIEWED_ON } from '../data/site.js';
import { EDITORIAL_EVIDENCE_PROCESS, PRIORITY_DEMONSTRATIONS } from '../data/editorialEvidence.js';

export default function HowWeVerifyPage() {
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'How Formzilo Verifies Official Exam Rules', item: `${SITE_ORIGIN}/how-we-verify` },
      ],
    },
  ];

  return (
    <>
      <SeoHead
        title="How Formzilo Verifies Exam Rules | Formzilo"
        description="Learn how Formzilo verifies Indian exam photo, signature, and document rules using official allowlisted sources, 90-day reviews, and public changelogs."
        path="/how-we-verify"
        structuredData={structuredData}
      />

      <div className="mx-auto max-w-4xl space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Verification Methodology
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            How Formzilo Verifies Official Exam Rules
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Formzilo is an independent utility platform. The official recruitment notification or portal instructions always decide final eligibility and upload requirements. This page explains how we track, review, and label every dimension, file-size, DPI, age, and deadline rule.
          </p>
          {AUTHOR_CONFIGURED || SITE_REVIEWED_ON ? (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {AUTHOR_CONFIGURED ? `Maintained by ${AUTHOR_NAME}` : ''}
              {AUTHOR_CONFIGURED && SITE_REVIEWED_ON ? ' · ' : ''}
              {SITE_REVIEWED_ON ? `Methodology reviewed on ${SITE_REVIEWED_ON}` : ''}
            </p>
          ) : null}
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            1. What the Three Verification States Mean
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            <article className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800 dark:bg-emerald-950/30 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 dark:text-emerald-200">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Verified from official notice
              </div>
              <p className="text-xs leading-relaxed text-emerald-900/90 dark:text-emerald-200/90">
                A human reviewer checked the active notification PDF or official portal page on an allowlisted domain, recorded the notification number, section/page, digital content fingerprint, and review date within the past {REVIEW_DAYS} days.
              </p>
            </article>

            <article className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-800 dark:bg-amber-950/30 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-amber-200">
                <Clock className="h-4 w-4" aria-hidden="true" />
                Needs re-check
              </div>
              <p className="text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/90">
                Either more than {REVIEW_DAYS} days have passed since the last manual verification, or our public-page change monitor detected an update on the official website. Always open the linked official source before submitting.
              </p>
            </article>

            <article className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                <Info className="h-4 w-4" aria-hidden="true" />
                Not yet confirmed
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                The preset is a starter template from typical past cycles and has not yet completed structured evidence verification against the latest notice. Always confirm exact pixel, KB, and date rules in the official PDF.
              </p>
            </article>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            2. Official Sources &amp; Domain Allowlist
          </h2>
          <p>
            Formzilo never marks a rule as verified using third-party blogs, coaching websites, or hearsay. Our automated rule check confirms that every verified rule cites an official URL from our curated list of government and examination bodies (including <code>gov.in</code>, <code>nic.in</code>, and official portals such as <code>tnpsc.gov.in</code>, <code>upsc.gov.in</code>, <code>ssc.gov.in</code>, <code>ibps.in</code>, <code>nta.ac.in</code>, and <code>sbi.co.in</code>). Currently, {OFFICIAL_DOMAINS.length} official domain patterns are approved.
          </p>
          <p>
            Every verified entry must also record whether the source is an official web page or an official PDF notice, its page or section reference, a digital content fingerprint (SHA-256 checksum) so later edits can be spotted, the reviewer name, and the verification date. If any required detail is missing, publishing stops automatically.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            3. Semi-Automatic Public Monitor &amp; 90-Day Review Cycle
          </h2>
          <p>
            Examination boards regularly publish corrigenda, revised photo instructions, or date extensions. To catch changes quickly, our optional automated background monitor checks public official announcement pages on a polite schedule while respecting website crawling rules.
          </p>
          <p>
            <strong>Important distinction:</strong> When the monitor checks a page, it only updates the <em>&ldquo;Source last checked by our monitor&rdquo;</em> timestamp. It never marks a rule as verified and never auto-edits public presets. If the monitor detects a page change, it flags the related rule as <em>Needs re-check</em> so a human reviewer can inspect the new official PDF.
          </p>
          <p>
            Additionally, our publishing process automatically moves any rule whose verification date is older than {REVIEW_DAYS} days back to <em>Needs re-check</em>.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            4. Privacy Boundary &amp; Limitations
          </h2>
          <p>
            Our rule verification and public-page monitor never touch user files, photos, PDFs, or calculator inputs. All file processing runs directly in your browser. Learn how to check for zero uploads yourself on our{' '}
            <Link to="/how-it-works-privacy" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              How Privacy Works
            </Link>{' '}
            page.
          </p>
          <p>
            Because state and central portals sometimes update rules inside login-only application forms or host PDFs on external file servers, Formzilo presets cannot guarantee acceptance on every portal. If you spot an outdated rule, please use the <strong>Report a wrong rule</strong> form on any exam page or write to us via{' '}
            <Link to="/contact" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Contact Us
            </Link>
            . You can also inspect every logged update in our{' '}
            <Link to="/rule-changes" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Public Rule Changelog
            </Link>
            .
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            5. Editorial Evidence Process &amp; Synthetic Tool Demonstrations
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Every worked example and troubleshooting note in Formzilo&apos;s tool guides uses synthetic, non-sensitive test inputs executed against the actual browser-local engines rather than fabricated screenshots or unverified benchmarks:
          </p>
          <ol className="space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300 list-none">
            {EDITORIAL_EVIDENCE_PROCESS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <div className="grid gap-3 sm:grid-cols-2">
            {PRIORITY_DEMONSTRATIONS.map((demo) => (
              <article key={demo.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs space-y-1.5 dark:border-slate-800 dark:bg-slate-800/30">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-900 dark:text-white">{demo.title}</h3>
                  <Link to={demo.toolPath} className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400 shrink-0">
                    {demo.toolLabel} &rarr;
                  </Link>
                </div>
                <p className="text-slate-600 dark:text-slate-300"><strong>Synthetic input:</strong> {demo.syntheticInput}</p>
                <p className="text-slate-700 dark:text-slate-200"><strong>Observed behavior:</strong> {demo.expectedOutput}</p>
                <p className="text-amber-700 dark:text-amber-300"><strong>Limitation:</strong> {demo.limitation}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
