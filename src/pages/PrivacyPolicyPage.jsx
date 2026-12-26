import { inCustomerMode, changeCustomer } from '../utils/customerSession.js';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Trash2 } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AUTHOR_EMAIL } from '../data/site.js';
import { useConsent } from '../context/ConsentContext.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import { formatLocaleBytes } from '../utils/i18nHelpers.js';
import {
  OCR_PACK_INFO,
  clearAllLocalAppData,
  clearFormziloCaches,
  getStorageUsageEstimate,
} from '../utils/offlineManager.js';

export default function PrivacyPolicyPage() {
  const { openManage } = useConsent();
  const { language } = useLanguage();
  const [clearedLocal, setClearedLocal] = useState(false);
  const [confirmClearData, setConfirmClearData] = useState(false);
  const [cacheMessage, setCacheMessage] = useState('');
  const [storageEst, setStorageEst] = useState({ supported: false, usageBytes: 0, quotaBytes: 0, percentUsed: 0 });

  const refreshStorageEstimate = async () => {
    setStorageEst(await getStorageUsageEstimate());
  };

  useEffect(() => {
    refreshStorageEstimate();
  }, []);

  const handleClearCachesOnly = async () => {
    setCacheMessage('');
    const result = await clearFormziloCaches();
    if (typeof navigator !== 'undefined' && navigator.serviceWorker?.controller) {
      navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_CACHES' });
    }
    setCacheMessage(
      result.ok
        ? `Cleared ${result.deleted} offline application cache(s). Saved preferences were kept.`
        : 'Unable to clear offline caches in this browser context.'
    );
    await refreshStorageEstimate();
  };

  const handleClearAllLocalData = async () => {
    if (inCustomerMode()) return changeCustomer(false);
    const res = await clearAllLocalAppData({ includeCaches: true });
    if (res.ok) {
      window.dispatchEvent(new Event('formzilo:consent-cleared'));
      setClearedLocal(true);
      setConfirmClearData(false);
      setCacheMessage(`Cleared ${res.removedKeys} Formzilo storage key(s) and ${res.deletedCaches} offline cache(s).`);
      await refreshStorageEstimate();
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
            Last updated: 2026-12-17
          </p>
        </header>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            1. 100% Client-Side File Processing
          </h2>
          <p>
            Formzilo&apos;s browser-local tools process supported files directly on your device. File contents are not uploaded to Formzilo servers by these tools. All uploaded photographs, signatures, thumb impressions, Word documents (`.docx`), spreadsheets (`.xlsx`, `.csv`), and PDF files are processed exclusively inside your web browser using local APIs (HTML5 Canvas 2D, ImageData, Web Workers, PDF-Lib, pdf.js, Mammoth, jsPDF, SheetJS, docx, Tesseract.js, and JSZip). Resume drafts, typing history, exam countdowns, and study timetables stay strictly in your browser&apos;s `localStorage` on your device. QR codes (including UPI, WiFi, and vCard QR payloads) are generated 100% locally in your browser without server transmission. When you choose to run OCR on an image or scanned PDF, Tesseract.js downloads public WebAssembly and language-pack files (`eng`, `tam`, `hin`) from this site on first use and can cache them locally; your PDF or image itself never leaves your device.
          </p>
          <p>
            The built-in Formzilo Assistant operates locally in guided mode by default. Optional server-side AI chat (`/api/assistant`) is disabled by default in the current configuration and is never sent uploaded images, PDFs, or document files.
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
            Calculator formulas run entirely on your device. Formzilo does not receive calculator inputs or results. Inputs are placed in a share-link URL or a locally generated PDF only when you explicitly choose those actions; review query values before sharing a link. Uploaded photographs, signatures, certificates, and candidate images are explicitly blocked from being saved into `localStorage` or exported preset URLs/JSON. Drawn signatures in the Sign PDF tool remain in memory for the current session only; if an older browser version saved a legacy signature locally, a <strong>Delete saved signature</strong> control appears immediately at the top of the Sign PDF tool so you can erase it at any time. Temporary in-memory `ObjectURL` previews are revoked when cleared or when you leave a tool. Public OCR assets may be cached on this device. OCR input and output are not saved to that cache, and our optional public-page change monitor only inspects public official examination websites—it never accesses or processes any user files.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            3. Google AdSense, DoubleClick &amp; Third-Party Cookies
          </h2>
          <p>
            Advertising is disabled. A local preference alone cannot enable it. If approved placements are introduced on the guides index with the required consent:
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
            <strong>Analytics &amp; Hosting Logs:</strong> When configured and opted in, Plausible receives selected tool IDs and actions, such as processing outcomes or language changes. Requests expose normal network metadata including IP address and browser type. We send no file contents, filenames, search terms, current URLs or personal inputs. Customer sessions are excluded. Cloudflare may process routine request metadata for delivery and security.
          </p>
          <p>
            <strong>Your Choices &amp; Controls:</strong> You may stop using the tools at any time, clear all Formzilo `localStorage` data on this device using the button below, update or withdraw advertising/analytics consent anytime via Cookie Preferences, opt out of personalized Google ads via{' '}
            <a
              href="https://adssettings.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Google Ads Settings
            </a>
            , or contact us with privacy questions.
          </p>
          <p>
            <strong>EEA, UK &amp; Switzerland Visitors:</strong> Our preferences banner is not a Google-certified CMP. Google consent signals remain denied. Advertising requires owner approval and a separate compliant consent integration.
          </p>
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-700 dark:bg-slate-800/50">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Offline Cache &amp; Local Storage Controls
            </h3>
            <p className="text-slate-600 dark:text-slate-300">
              {storageEst.supported
                ? `Estimated browser storage used: ${formatLocaleBytes(storageEst.usageBytes, language)} of ${formatLocaleBytes(storageEst.quotaBytes, language)} (${storageEst.percentUsed}%).`
                : 'Browser storage estimate unavailable in this context.'}
            </p>
            <p className="text-slate-600 dark:text-slate-300">
              OCR language packs ({OCR_PACK_INFO.map((p) => p.label).join(', ')}) are loaded on demand from self-hosted <code>/ocr/v7-1/</code> assets and never contain uploaded files.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleClearCachesOnly}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
              >
                Clear application cache
              </button>
              {inCustomerMode() ? (
                <button
                  type="button"
                  onClick={handleClearAllLocalData}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  End customer session
                </button>
              ) : confirmClearData ? (
                <div role="group" aria-label="Confirm clearing local data" className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-rose-800 dark:text-rose-200">
                    Clear all Formzilo data on this device?
                  </span>
                  <button
                    type="button"
                    onClick={handleClearAllLocalData}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-rose-700 px-3 py-1.5 font-semibold text-white hover:bg-rose-800"
                  >
                    Confirm clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearData(false)}
                    className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearData(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Clear all local data on this device
                </button>
              )}
            </div>
            {cacheMessage ? (
              <p role="status" className="font-semibold text-emerald-700 dark:text-emerald-300">
                {cacheMessage}
              </p>
            ) : null}
            {clearedLocal ? (
              <p role="status" className="font-semibold text-emerald-700 dark:text-emerald-300">
                All Formzilo localStorage data cleared. Unrelated browser data was preserved.
              </p>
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
