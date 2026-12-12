import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Trash2 } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AUTHOR_EMAIL } from '../data/site.js';
import { useConsent } from '../context/ConsentContext.jsx';

export default function PrivacyPolicyPage() {
  const { openManage } = useConsent();
  const [clearedLocal, setClearedLocal] = useState(false);

  const handleClearAllLocalData = () => {
    try {
      const keys = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i);
        if (k && (k.startsWith('formzilo') || k.startsWith('exam'))) keys.push(k);
      }
      keys.forEach((k) => window.localStorage.removeItem(k));
      setClearedLocal(true);
    } catch {
      // Ignore storage restrictions
    }
  };

  return (
    <>
      <SeoHead
        title="Privacy Policy & Cookie Notice | Formzilo"
        description="Formzilo Privacy Policy: 100% browser-local processing, localStorage use, Google AdSense DoubleClick cookie notice, opt-out links, and consent controls."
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
            Last updated: 2026-12-09
          </p>
        </header>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            1. 100% Client-Side File Processing
          </h2>
          <p>
            Formzilo&apos;s browser-local tools process supported files directly on your device. File contents are not uploaded to Formzilo servers by these tools. All uploaded photographs, signatures, thumb impressions, Word documents (`.docx`), spreadsheets (`.xlsx`, `.csv`), and PDF files are processed exclusively inside your web browser using local APIs (HTML5 Canvas 2D, ImageData, Web Workers, PDF-Lib, pdf.js, Mammoth, jsPDF, SheetJS, docx, Tesseract.js, and JSZip). Resume drafts, typing history, exam countdowns, and study timetables stay strictly in your browser&apos;s `localStorage` on your device. QR codes (including UPI, WiFi, and vCard QR payloads) are generated 100% locally in your browser without server transmission. When you choose to run OCR on a scanned PDF, the selected language pack (English, Tamil, or Hindi) is downloaded once and cached on your device for offline use—your PDF document itself never leaves your browser.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            2. Local Browser Storage (`localStorage`)
          </h2>
          <p>
            Formzilo uses browser `localStorage` strictly on your device for preferences and calculator scenarios:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Selected interface language (`en`, `ta`, or `hi`) and dark/light theme preference.</li>
            <li>Cookie &amp; privacy consent preference choice.</li>
            <li>Exam checklist completion checkboxes, batch size settings, tool helpfulness ratings, and recent tool paths (with a one-click Clear History control).</li>
            <li>User-created Custom Preset Builder rules (numeric dimensions, KB limits, DPI, format, and text labels only).</li>
            <li>Calculator inputs and preferences (such as dates, grades, loan assumptions, salary figures, and SIP scenarios) are stored only in this browser when local storage is available.</li>
          </ul>
          <p>
            Calculator formulas run entirely on your device. Formzilo does not receive calculator inputs or results. Inputs are placed in a share-link URL or a locally generated PDF only when you explicitly choose those actions; review query values before sharing a link. Uploaded photographs, signatures, certificates, and candidate images are explicitly blocked from being saved into `localStorage` or exported preset URLs/JSON. Temporary in-memory `ObjectURL` previews are revoked when cleared or when you leave a tool. OCR language packs (Tesseract.js) and on-device photo quality checks are cached locally on your device, and our optional public-page change monitor only inspects public official examination websites—it never accesses or processes any user files.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            3. Google AdSense, DoubleClick &amp; Third-Party Cookies
          </h2>
          <p>
            Formzilo is a free utility supported by consent-gated advertisement placements. When Google AdSense is enabled on this domain and you provide consent:
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              Third-party vendors, including Google, use cookies (such as the DoubleClick / advertising cookie) to serve ads based on a user&apos;s prior visits to Formzilo or other websites on the Internet.
            </li>
            <li>
              Google&apos;s use of advertising cookies (including the DoubleClick cookie) enables it and its partners to serve personalized or non-personalized ads to users based on their visit to this site and/or other sites on the Internet.
            </li>
            <li>
              Third-party ad servers or ad networks may also use web beacons, pixels, or similar technologies to measure ad effectiveness and personalize advertising content when ad consent is granted.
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
            4. Data Retention, Analytics &amp; EEA / UK / Switzerland Consent
          </h2>
          <p>
            <strong>Data Retention:</strong> Because Formzilo does not upload or store your photographs, signatures, PDFs, resumes, or calculator inputs on any server, our server retention period for user documents is zero. Browser `localStorage` preferences, saved drafts, and checklists remain strictly on your device until you clear them.
          </p>
          <p>
            When configured and only after you grant analytics consent, Formzilo may load lightweight aggregated analytics (such as Cloudflare Web Analytics or Plausible) to count aggregate page visits without cookies, cross-site profiling, or filenames. Standard HTTPS infrastructure logs are handled by the static host solely for reliability and security.
          </p>
          <p>
            <strong>EEA, UK &amp; Switzerland Visitors:</strong> Ad and analytics scripts are gated by our consent banner before loading. Before personalized advertising is enabled for users in these regions, the advertising configuration must also use a Google-certified Consent Management Platform (CMP) and its required TCF v2.2 signals. Formzilo&apos;s current consent controls disable ads and analytics until the user chooses advertising or analytics consent.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={handleClearAllLocalData}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Clear all local data on this device
            </button>
            {clearedLocal ? (
              <span className="ml-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                All Formzilo localStorage data cleared.
              </span>
            ) : null}
          </div>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            5. Children&apos;s Privacy
          </h2>
          <p>
            Formzilo does not require user registration, accounts, or personal profiles and knowingly collects zero personal data from children or students.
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
            {AUTHOR_EMAIL ? (
              <>
                {' '}
                or email{' '}
                <a
                  href={`mailto:${AUTHOR_EMAIL}`}
                  className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  {AUTHOR_EMAIL}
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
