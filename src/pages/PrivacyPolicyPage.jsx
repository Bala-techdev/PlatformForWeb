import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';

export default function PrivacyPolicyPage() {
  return (
    <>
      <SeoHead
        title="Privacy Policy — 100% Client-Side File Processing | ExamSnap"
        description="Read ExamSnap's Privacy Policy detailing zero server uploads, local-only browser processing, localStorage preferences, and future advertising disclosures."
        path="/privacy-policy"
      />
      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 space-y-6">
        <header className="border-b border-slate-100 pb-5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Zero Server Uploads</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Privacy Policy
          </h1>
          <p className="mt-1 text-xs text-slate-500">Last updated: 2026-12-07</p>
        </header>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-base font-semibold text-slate-900">
            1. 100% Client-Side File Processing
          </h2>
          <p>
            ExamSnap processes all uploaded photographs, signatures, thumb impressions, and PDF documents exclusively inside your web browser using local APIs (Canvas 2D, ImageData, PDF-Lib, JSZip, and local HEIC decoding). Your files are never uploaded, transmitted, stored, or logged on any ExamSnap backend server or third-party image processing service.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-base font-semibold text-slate-900">
            2. Local Browser Storage (`localStorage`)
          </h2>
          <p>
            ExamSnap uses browser `localStorage` strictly on your device for optional user convenience:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Selected interface language (`en`, `ta`, or `hi`).</li>
            <li>Exam checklist completion checkboxes per portal.</li>
            <li>User-created Custom Preset Builder rules (numeric dimensions, KB limits, DPI, format, and text labels only).</li>
          </ul>
          <p>
            Uploaded photographs, signatures, certificates, and candidate images are explicitly blocked from being saved into `localStorage` or exported preset JSON files. Temporary in-memory `ObjectURL` previews are revoked when cleared or when you leave a tool.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-base font-semibold text-slate-900">
            3. Static Hosting &amp; Future Advertising
          </h2>
          <p>
            ExamSnap is served as a static website (Cloudflare Pages). Standard web server access logs (such as IP address or requested page URL) are governed by the hosting provider. Currently, ExamSnap contains reserved ad placeholder spaces with no active third-party ad scripts. If Google AdSense is enabled in the future after meeting approval requirements, Google and its partners may use cookies to serve ads in accordance with Google&apos;s Privacy Policy, and this notice will be updated accordingly. Ad scripts will never inspect or access files you process locally.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-base font-semibold text-slate-900">4. Questions</h2>
          <p>
            If you have privacy questions, visit our{' '}
            <Link to="/contact" className="font-semibold text-indigo-600 hover:underline">
              Contact Us
            </Link>{' '}
            page.
          </p>
        </section>
      </article>
    </>
  );
}
