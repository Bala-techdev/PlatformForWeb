import { Link } from 'react-router-dom';
import { Mail, MessageSquareWarning, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { CONTACT_EMAIL } from '../config/siteConfig.js';

export default function ContactPage() {
  return (
    <>
      <SeoHead
        title="Contact Us — Report Exam Spec Updates & Feedback | ExamSnap"
        description="Contact the ExamSnap team to report updated official exam notifications, preset corrections, or browser compatibility issues."
        path="/contact"
      />
      <div className="space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Independent Utility Support
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Contact Us
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            ExamSnap is maintained as a free client-side utility. If you notice an updated official exam notification or encounter a browser processing issue, let us know.
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              Support &amp; Notification Updates
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              For preset correction requests, include the exam name, notification year, and the official government/authority PDF URL so specifications can be verified accurately.
            </p>
            <p className="text-sm font-medium text-slate-800">
              Contact email:{' '}
              {CONTACT_EMAIL ? (
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="text-indigo-600 hover:underline"
                >
                  {CONTACT_EMAIL}
                </a>
              ) : (
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">
                  [Configure VITE_CONTACT_EMAIL in deployment settings]
                </span>
              )}
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
              <MessageSquareWarning className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              Do Not Send Personal Documents
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Never email personal photographs, signatures, thumb impressions, PAN details, or certificates. All file processing takes place exclusively on your own device.
            </p>
            <p className="text-xs text-slate-500">
              Review our{' '}
              <Link to="/privacy-policy" className="font-semibold text-indigo-600 hover:underline">
                Privacy Policy
              </Link>{' '}
              and{' '}
              <Link to="/disclaimer" className="font-semibold text-indigo-600 hover:underline">
                Disclaimer
              </Link>
              .
            </p>
          </article>
        </div>
      </div>
    </>
  );
}
