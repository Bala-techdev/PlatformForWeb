import { inCustomerMode, changeCustomer } from '../utils/customerSession.js';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, Network, ShieldCheck, Trash2, WifiOff } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { SITE_ORIGIN } from '../config/siteConfig.js';

export default function HowItWorksPrivacyPage() {
  const [cleared, setCleared] = useState(false);

  const handleClearLocal = () => {
    if (inCustomerMode()) return changeCustomer(false);
    try {
      const keys = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i);
        if (k && (k.startsWith('formzilo') || k.startsWith('exam'))) keys.push(k);
      }
      keys.forEach((k) => window.localStorage.removeItem(k));
      window.dispatchEvent(new Event('formzilo:consent-cleared'));
      setCleared(true);
    } catch {
      // Ignore
    }
  };

  return (
    <>
      <SeoHead
        title="How Browser-Local Privacy Works | Formzilo"
        description="Learn how Formzilo processes photos, signatures, resumes, and PDFs 100% locally on your device—and verify zero uploads yourself in Chrome DevTools."
        path="/how-it-works-privacy"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'How Privacy Works',
              item: `${SITE_ORIGIN}/how-it-works-privacy`,
            },
          ],
        }}
      />

      <div className="space-y-6">
        <header className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm dark:border-emerald-900/60 dark:bg-slate-900 sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Zero Server Uploads • Verifiable Architecture</span>
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            How Formzilo Processes Your Files Privately on Your Device
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Most online photo resizers and PDF tools upload your Aadhaar card, passport photograph, signature, or mark sheet to a remote cloud server, process it there, and send back a download link. Formzilo works the exact opposite way: the application code downloads to your browser once, and your files stay inside your own phone or computer RAM from start to finish.
          </p>
        </header>

        <section className="grid gap-5 sm:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Network className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <h2>Verify It Yourself (DevTools Network Check)</h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              You do not have to take our word for it—any user can verify zero uploads in 30 seconds:
            </p>
            <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
              <li>Open any Formzilo tool (for example, Custom KB Resizer or Compress Aadhaar PDF).</li>
              <li>Press <code>F12</code> (or <code>Ctrl+Shift+I</code> / <code>Cmd+Option+I</code>) and open the <strong>Network</strong> tab.</li>
              <li>Click the <strong>Clear</strong> icon in Network, then drop a photo or PDF and process it.</li>
              <li>Watch the Network list: you will see <strong>zero</strong> <code>POST</code> or file-upload requests leaving your browser.</li>
            </ol>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <WifiOff className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <h2>Try the Offline Demonstration</h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Because Formzilo registers a Service Worker and caches tool chunks after your first visit, you can even prove local execution by disconnecting from the internet:
            </p>
            <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
              <li>Open a tool page while online so its script chunk loads once.</li>
              <li>Turn on <strong>Airplane Mode</strong> (or switch DevTools Network to <strong>Offline</strong>).</li>
              <li>Select an image or PDF and compress, crop, or convert it—it still completes normally because no server is involved.</li>
            </ol>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Note: Scanned-PDF OCR downloads its selected language pack (English, Tamil, or Hindi) once when you first trigger OCR, then caches it locally for offline reuse.
            </p>
          </article>
        </section>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Lock className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2>What Happens to Temporary Previews &amp; Local Preferences?</h2>
          </div>
          <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span><strong>EXIF Metadata Stripping:</strong> Re-encoding images through HTML5 Canvas automatically strips GPS location, camera model, and capture timestamps before you download.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span><strong>Memory Cleanup:</strong> Temporary in-browser <code>ObjectURL</code> previews are revoked immediately when you clear a file or navigate away.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span><strong>One-Click Wipe:</strong> Resume drafts, typing history, checklists, and theme preferences saved in <code>localStorage</code> stay only on your device and can be wiped below anytime.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span><strong>No Account or Telemetry Uploads:</strong> Formzilo does not ask for sign-in, phone numbers, or Aadhaar details, and does not send image pixels, PDF pages, or typed answers to any remote backend.</span>
            </li>
          </ul>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            This client-side architecture is especially important for Indian exam candidates uploading passport photos, handwritten signatures, thumb impressions, Aadhaar/PAN scans, and academic marksheets. Keeping processing inside browser memory eliminates server breach risk while making repeated KB-compression retries instantaneous even on slow mobile connections.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleClearLocal}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              {inCustomerMode() ? 'End customer session' : 'Clear all local data'}
            </button>
            {cleared ? (
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                Cleared all Formzilo localStorage entries on this browser.
              </span>
            ) : null}
            <Link
              to="/privacy-policy"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Read Full Privacy Policy &rarr;
            </Link>
          </div>
        </article>
      </div>
    </>
  );
}
