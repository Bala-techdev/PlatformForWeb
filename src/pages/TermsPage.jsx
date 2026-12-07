import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';

export default function TermsPage() {
  return (
    <>
      <SeoHead
        title="Terms and Conditions | ExamSnap"
        description="Terms and Conditions governing the use of ExamSnap's free browser-based exam photo, signature, and PDF tools."
        path="/terms"
      />
      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 space-y-6">
        <header className="border-b border-slate-100 pb-5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Usage Terms</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Terms and Conditions
          </h1>
          <p className="mt-1 text-xs text-slate-500">Last updated: 2026-12-07</p>
        </header>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-base font-semibold text-slate-900">1. Acceptance of Terms</h2>
          <p>
            By accessing and using ExamSnap, you agree to these Terms and Conditions and acknowledge our{' '}
            <Link to="/disclaimer" className="font-semibold text-indigo-600 hover:underline">
              Disclaimer
            </Link>{' '}
            and{' '}
            <Link to="/privacy-policy" className="font-semibold text-indigo-600 hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-base font-semibold text-slate-900">
            2. Independent Browser-Only Service
          </h2>
          <p>
            ExamSnap is provided free of charge &ldquo;as is&rdquo; for personal document preparation. All file operations run locally in your browser; we do not store, access, or recover your uploaded or generated files.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-base font-semibold text-slate-900">
            3. Applicant Responsibility
          </h2>
          <p>
            You are solely responsible for inspecting every previewed and downloaded file and confirming compliance with the active official examination or government portal instructions before final submission. ExamSnap is not liable for rejected applications, missed deadlines, or third-party portal changes.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-base font-semibold text-slate-900">4. Lawful Use</h2>
          <p>
            You agree to process only images and documents that you own or have permission to format, and not to use this tool for deceptive or unlawful alteration of identity documents.
          </p>
        </section>
      </article>
    </>
  );
}
