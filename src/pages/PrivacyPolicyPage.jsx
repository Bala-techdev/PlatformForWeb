import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { CONTACT_EMAIL } from '../config/siteConfig.js';
import { useConsent } from '../context/ConsentContext.jsx';

export default function PrivacyPolicyPage() {
  const { openManage } = useConsent();

  return (
    <>
      <SeoHead
        title="Privacy Policy & Cookie Notice | ExamSnap"
        description="ExamSnap Privacy Policy: 100% browser-local processing, localStorage use, Google AdSense DoubleClick cookie notice, opt-out links, and consent controls."
        path="/privacy-policy"
      />
      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8 space-y-6">
        <header className="border-b border-slate-100 pb-5 dark:border-slate-800">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Zero Server Uploads</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Privacy Policy
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Last updated: 2026-12-08
          </p>
        </header>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            1. 100% Client-Side File Processing
          </h2>
          <p>
            ExamSnap processes all uploaded photographs, signatures, thumb impressions, and PDF documents exclusively inside your web browser using local APIs (HTML5 Canvas 2D, ImageData, Web Workers, PDF-Lib, JSZip, and local HEIC decoding). Your files are never uploaded, transmitted, stored, or logged on any ExamSnap backend server or third-party image processing service.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            2. Local Browser Storage (`localStorage`)
          </h2>
          <p>
            ExamSnap uses browser `localStorage` strictly on your device for user preferences:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Selected interface language (`en`, `ta`, or `hi`) and dark/light theme preference.</li>
            <li>Cookie &amp; privacy consent preference choice.</li>
            <li>Exam checklist completion checkboxes, batch size settings, tool helpfulness ratings, and recent tool paths (with a one-click Clear History control).</li>
            <li>User-created Custom Preset Builder rules (numeric dimensions, KB limits, DPI, format, and text labels only).</li>
          </ul>
          <p>
            Uploaded photographs, signatures, certificates, and candidate images are explicitly blocked from being saved into `localStorage` or exported preset URLs/JSON. Temporary in-memory `ObjectURL` previews are revoked when cleared or when you leave a tool.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            3. Google AdSense, DoubleClick &amp; Third-Party Cookies
          </h2>
          <p>
            ExamSnap is a free utility supported by consent-gated advertisement placements. When Google AdSense is enabled on this domain and you provide consent:
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              Third-party vendors, including Google, use cookies (such as the DoubleClick / advertising cookie) to serve ads based on a user&apos;s prior visits to ExamSnap or other websites on the Internet.
            </li>
            <li>
              Google&apos;s use of advertising cookies enables it and its partners to serve personalized or non-personalized ads to users based on their visit to this site and/or other sites.
            </li>
            <li>
              Users may opt out of personalized advertising by visiting{' '}
              <a
                href="https://adssettings.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Google Ads Settings
              </a>{' '}
              or the Digital Advertising Alliance opt-out page at{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                aboutads.info/choices
              </a>
              .
            </li>
            <li>
              You can update or withdraw your consent choice anytime via{' '}
              <button
                type="button"
                onClick={openManage}
                className="font-semibold text-indigo-600 underline dark:text-indigo-400"
              >
                Cookie Preferences
              </button>
              . Advertising scripts are never loaded without consent and never access local files.
            </li>
          </ul>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            4. Privacy-Friendly Analytics &amp; Static Server Logs
          </h2>
          <p>
            When configured and only after you grant analytics consent, ExamSnap may load lightweight aggregated analytics (such as Cloudflare Web Analytics or Plausible) to count aggregate page visits without cookies, cross-site profiling, or filenames. Standard HTTPS infrastructure logs are handled by the static host solely for reliability and security.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            5. Children&apos;s Privacy
          </h2>
          <p>
            ExamSnap does not require user registration, accounts, or personal profiles and knowingly collects zero personal data from children or students.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            6. Contact Details &amp; Updates
          </h2>
          <p>
            We may update this Privacy Policy as features or legal requirements change. For privacy questions or correction requests, please visit our{' '}
            <Link to="/contact" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Contact Us
            </Link>{' '}
            page
            {CONTACT_EMAIL ? (
              <>
                {' '}
                or email{' '}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  {CONTACT_EMAIL}
                </a>
              </>
            ) : null}
            .
          </p>
        </section>
      </article>
    </>
  );
}
