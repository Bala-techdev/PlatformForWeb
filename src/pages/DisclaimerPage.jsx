import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';

export default function DisclaimerPage() {
  return (
    <>
      <SeoHead
        title="Disclaimer & Notification Verification Notice | ExamSnap"
        description="ExamSnap is an independent utility not affiliated with government authorities. Read our official notification verification disclaimer."
        path="/disclaimer"
      />
      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 space-y-6">
        <header className="border-b border-slate-100 pb-5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Important Notice</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Disclaimer
          </h1>
          <p className="mt-1 text-xs text-slate-500">Last updated: 2026-12-07</p>
        </header>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-base font-semibold text-slate-900">
            1. No Government or Authority Affiliation
          </h2>
          <p>
            ExamSnap is an <strong>independent, private utility website</strong>. We are <strong>not affiliated with, endorsed by, sponsored by, or connected to</strong> TNPSC, UPSC, SSC, IBPS, RRB, NTA (NEET UG / JEE Main), India Post, Protean (NSDL), UTIITSL, Passport Seva (Ministry of External Affairs), TNEA, U.S. Department of State, UK HM Passport Office, Schengen consulates, IRCC Canada, or any other government or examination authority. All portal names and trademarks belong to their respective owners and are used solely for applicant identification.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-base font-semibold text-slate-900">
            2. Notification Verification Disclaimer
          </h2>
          <p>
            Examination boards and government portals frequently revise photo, signature, live webcam capture, DPI, naming, and PDF size rules between recruitment cycles or sessions. Every preset in ExamSnap displays its official source URL, notification year, last checked date, and explicit verification status (<strong>Verified</strong> or <strong>Unverified</strong>).
          </p>
          <p>
            Where an exact pixel requirement could not be confirmed from an official notification PDF, where portals specify physical centimeter bounds without fixed pixels, or where portals mandate live webcam capture, the preset is explicitly marked <strong>Unverified</strong>. Always verify your final files against the official notification PDF on the authority&apos;s website before submitting your application.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-slate-700">
          <h2 className="text-base font-semibold text-slate-900">
            3. Output Verification &amp; Accuracy
          </h2>
          <p>
            ExamSnap measures generated image dimensions, JFIF DPI metadata, and final JPG/PDF byte sizes directly on the exported files. However, automated portal validators can also check subjective visual rules (such as facial lighting, plain background uniformity, live photo matching, or handwriting style) that remain the applicant&apos;s responsibility.
          </p>
          <p className="pt-2 text-xs text-slate-500">
            See also:{' '}
            <Link to="/terms" className="font-semibold text-indigo-600 hover:underline">
              Terms &amp; Conditions
            </Link>{' '}
            &bull;{' '}
            <Link to="/privacy-policy" className="font-semibold text-indigo-600 hover:underline">
              Privacy Policy
            </Link>
          </p>
        </section>
      </article>
    </>
  );
}
