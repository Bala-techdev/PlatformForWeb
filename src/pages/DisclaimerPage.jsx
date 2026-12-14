import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';

export default function DisclaimerPage() {
  return (
    <>
      <SeoHead
        title="Disclaimer & Notification Verification Notice | Formzilo"
        description="Formzilo is an independent browser-local utility not affiliated with government boards. Read our official exam notification verification disclaimer."
        path="/disclaimer"
      />
      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8 space-y-6">
        <header className="border-b border-slate-100 pb-5 dark:border-slate-800">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Important Notice</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Disclaimer
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Last updated: 2026-12-09</p>
        </header>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            1. No Government or Authority Affiliation
          </h2>
          <p>
            Formzilo is an <strong>independent, private utility website</strong>. We are <strong>not affiliated with, endorsed by, sponsored by, or connected to</strong> TNPSC, UPSC, SSC, IBPS, RRB, NTA (NEET UG / JEE Main), India Post, Protean (NSDL), UTIITSL, Passport Seva (Ministry of External Affairs), TNEA, U.S. Department of State, UK HM Passport Office, Schengen consulates, IRCC Canada, or any other government or examination authority. All portal names and trademarks belong to their respective owners and are used solely for applicant identification.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            2. Notification Verification Disclaimer
          </h2>
          <p>
            Examination boards and government portals frequently revise photo, signature, live webcam capture, DPI, naming, and PDF size rules between recruitment cycles or sessions. Every preset in Formzilo displays its official source URL, notification year, and last checked date.
          </p>
          <p>
            Where an exact pixel requirement could not be confirmed from an official notification PDF, where portals specify physical centimeter bounds without fixed pixels, or where portals mandate live webcam capture, Formzilo clearly asks you to confirm in the latest official notification rather than guessing. Always verify your final files against the official notification PDF on the authority&apos;s website before submitting your application.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            3. Output Verification, Calculators &amp; Educational Content
          </h2>
          <p>
            Formzilo measures generated image dimensions, JFIF DPI metadata, EXIF stripping, and final JPG/PDF byte sizes directly on the exported files. However, automated portal validators can also check subjective visual rules (such as facial lighting, plain background uniformity, live photo matching, or handwriting style) that remain the applicant&apos;s responsibility. Similarly, all student calculators, study planners, and Tamil font converters are provided for convenience and educational guidance only.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            4. Local Processing &amp; External Portal Links
          </h2>
          <p>
            Because all file formatting runs locally inside your browser without server storage, Formzilo never retains copies of your documents and cannot recover accidentally overwritten files. Links to official government recruitment portals (such as TNPSC, UPSC, SSC, IBPS, NTA, or UIDAI) are provided strictly for user reference; we do not control external portal uptime, rule changes, or third-party privacy practices.
          </p>
          <p>
            Similarly, Formzilo&apos;s calculators (age eligibility, CGPA conversion, education loan EMI, government salary estimation, and SIP illustration) and educational guides are for general informational planning only and do not constitute legal, financial, tax, or official recruitment advice. Always confirm eligibility, allowance orders, and institutional grading circulars directly with the concerned authority.
          </p>
          <p className="pt-2 text-xs text-slate-500 dark:text-slate-400">
            See also:{' '}
            <Link to="/terms" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Terms &amp; Conditions
            </Link>{' '}
            &bull;{' '}
            <Link to="/privacy-policy" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Privacy Policy
            </Link>{' '}
            &bull;{' '}
            <Link to="/contact" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Report an Outdated Rule
            </Link>
          </p>
        </section>
      </article>
    </>
  );
}
