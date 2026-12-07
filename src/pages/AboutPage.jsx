import { Link } from 'react-router-dom';
import { Lock, Scale, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { ShellNoticeCard } from '../components/ShellNoticeCard.jsx';
import { useLanguage } from '../hooks/useLanguage.js';

export default function AboutPage() {
  const { t } = useLanguage();
  const page = t.pages.about;

  return (
    <>
      <SeoHead title={page.seoTitle} description={page.seoDescription} path="/about" />
      <div className="space-y-6">
        <ShellNoticeCard title={page.heading} description={page.description} icon={ShieldCheck} />

        <div className="grid gap-4 sm:grid-cols-2">
          <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              {page.architectureHeading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {page.architectureBody}
            </p>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              {page.verificationHeading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {page.verificationBody}
            </p>
          </article>
        </div>

        <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Scale className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <h2>Independent Utility &amp; Legal Information</h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">
            ExamSnap is an independent browser-based document preparation utility. It is not affiliated with, endorsed by, or connected to TNPSC, UPSC, SSC, IBPS, RRB, NTA, India Post, Protean (NSDL), UTIITSL, Passport Seva, TNEA, or any Indian or foreign government authority.
          </p>
          <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-indigo-600">
            <Link to="/privacy-policy" className="hover:underline">
              Privacy Policy
            </Link>
            <Link to="/disclaimer" className="hover:underline">
              Disclaimer &amp; Verification Notice
            </Link>
            <Link to="/terms" className="hover:underline">
              Terms &amp; Conditions
            </Link>
            <Link to="/contact" className="hover:underline">
              Contact Us
            </Link>
          </div>
        </article>
      </div>
    </>
  );
}
