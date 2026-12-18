import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AUTHOR_EMAIL } from '../data/site.js';

export default function TermsPage() {
  return (
    <>
      <SeoHead
        title="Terms and Conditions | Formzilo"
        description="Read the Terms and Conditions governing Formzilo free browser-local exam photo, signature, PDF, document cleanup, and student calculator tools."
        path="/terms"
      />
      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8 space-y-6">
        <header className="border-b border-slate-100 pb-5 dark:border-slate-800">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Usage Terms</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Terms and Conditions
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Last updated: 2026-12-17</p>
        </header>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">1. Acceptance of Terms</h2>
          <p>
            By accessing and using Formzilo, you agree to these Terms and Conditions and acknowledge our{' '}
            <Link to="/disclaimer" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Disclaimer
            </Link>{' '}
            and{' '}
            <Link to="/privacy-policy" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Privacy Policy
            </Link>
            . These terms apply across all Formzilo photo resizers, PDF utilities, Document Tools, Student Tools, calculators, and guides.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            2. Independent Browser-Only Service
          </h2>
          <p>
            Formzilo is 100% free of charge to use—there are no paid subscriptions, user accounts, or paywalls—and all tools are provided &ldquo;as is&rdquo; for personal, educational, and document preparation use. All file operations (image cropping, compression, DPI patching, PDF merging/splitting, Word/Excel conversion, OCR, QR code generation, and resume building) execute locally in your browser memory. We do not store, access, or recover your uploaded or generated files, and we make no warranty of uninterrupted availability.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            3. Applicant &amp; User Responsibility
          </h2>
          <p>
            You are solely responsible for inspecting every previewed and downloaded file and confirming compliance with the active official examination, university, or government portal instructions before final submission. Presets, calculator outputs, typing practice benchmarks, and study schedules are convenience helpers only. Formzilo is not liable for rejected applications, missed deadlines, browser memory limits on large files, or third-party portal changes.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">4. Lawful Use &amp; Intellectual Property</h2>
          <p>
            You agree to process only images and documents that you own or have permission to format, and not to misuse Formzilo through automated scraping, service disruption, bypassing security controls, or deceptive, fraudulent, or unlawful alteration of identity or official documents. All original guides, interface design, and tool explanations on Formzilo remain the intellectual property of Formzilo, while all files you create belong solely to you.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">5. Advertising, Third-Party Links &amp; Updates</h2>
          <p>
            To keep all utilities free, Formzilo may display non-intrusive advertisements once advertising partners are enabled, subject to your consent choices and our{' '}
            <Link to="/privacy-policy" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Privacy Policy
            </Link>
            . External links to official exam portals are provided for convenience only. We may update these Terms from time to time; continued use of the site constitutes acceptance of the current version.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">6. Governing Law, Liability &amp; Contact</h2>
          <p>
            These Terms are governed by the laws of India. Specific court jurisdiction is not designated here and remains subject to applicable law unless confirmed by the publisher. To the maximum extent permitted by applicable law, Formzilo and its maintainers shall not be liable for any indirect, incidental, or consequential damages arising from the use or inability to use these browser utilities, including rejected application uploads, browser memory limits on mobile devices, or reliance on unconfirmed preset values.
          </p>
          <p>
            Formzilo reserves the right to modify, suspend, or update any tool, preset, guide, or provision of these Terms and Conditions at any time without prior notice. Continued access to or use of the website after updates are posted constitutes acceptance of the revised Terms. Questions, correction requests, or legal inquiries regarding these Terms can be submitted through our{' '}
            <Link to="/contact" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Contact Us
            </Link>{' '}
            page
            {AUTHOR_EMAIL ? (
              <>
                {' '}
                or by emailing{' '}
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
