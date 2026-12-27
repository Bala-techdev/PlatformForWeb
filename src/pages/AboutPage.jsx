import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, Lock, Mail, Scale, ShieldCheck, User } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { ShellNoticeCard } from '../components/ShellNoticeCard.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import {
  ABOUT_STORY,
  AUTHOR_BIO,
  AUTHOR_CONFIGURED,
  AUTHOR_EMAIL,
  AUTHOR_LINKS,
  AUTHOR_NAME,
  SITE_REVIEWED_ON,
} from '../data/site.js';

export default function AboutPage() {
  const { t } = useLanguage();
  const page = t.pages.about;

  return (
    <>
      <SeoHead title={page.seoTitle} description={page.seoDescription} path="/about" />
      <div className="space-y-6">
        <ShellNoticeCard title={page.heading} description={page.description} icon={ShieldCheck} />

        {/* Author & Maintainer Identity */}
        <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <User className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <h2>Who Built Formzilo &amp; Why</h2>
            </div>
            {SITE_REVIEWED_ON ? (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Reviewed on {SITE_REVIEWED_ON}
              </span>
            ) : null}
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40 space-y-2 text-sm">
            {AUTHOR_CONFIGURED ? (
              <>
                <p className="font-semibold text-slate-900 dark:text-white">{AUTHOR_NAME}</p>
                <p className="text-slate-600 dark:text-slate-300">{AUTHOR_BIO}</p>
              </>
            ) : (
              <p className="text-slate-600 dark:text-slate-300">
                Maintainer name and biography are pending confirmation.
              </p>
            )}
            <p className="text-slate-600 dark:text-slate-300">
              Formzilo is an independent web utility platform designed to simplify everyday digital tasks for students, examination applicants, and general users. Our goal is to provide accessible, practical, and privacy-conscious tools that work directly in the user&apos;s browser whenever possible.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
              {AUTHOR_EMAIL ? (
                <a
                  href={`mailto:${AUTHOR_EMAIL}`}
                  className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  {AUTHOR_EMAIL}
                </a>
              ) : (
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Contact &amp; Feedback Page
                </Link>
              )}
              {AUTHOR_LINKS.map((link) => (
                <a
                  key={link.url || link.label || link.name}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-indigo-600 hover:underline dark:text-slate-300 dark:hover:text-indigo-400"
                >
                  {link.label || link.name}
                </a>
              ))}
            </div>
          </div>

          <div className="space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {ABOUT_STORY.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
        </article>

        <div className="grid gap-4 sm:grid-cols-2">
          <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {page.architectureHeading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {page.architectureBody} This also powers our Document Tools, Student &amp; Everyday Tools, Smart Photo Checker, Sign PDF, Document Scanner, and Browser OCR suites (for OCR, public language and engine files are downloaded from this website on first run and may be cached on your device)—your uploaded files, resumes, typing logs, and schedules never leave your device.
            </p>
            <Link
              to="/how-it-works-privacy"
              className="mt-3 inline-block text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Read How Browser-Local Privacy Works &rarr;
            </Link>
          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {page.verificationHeading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {page.verificationBody} Available official source links and verification status are shown alongside exam tools; when rules have not been confirmed against an active official notice, Formzilo switches to manual entry instead of guessing. You can submit a correction directly via our Contact page.
            </p>
          </article>
        </div>

        <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            <h2>Editorial &amp; Output Accuracy Standards</h2>
          </div>
          <div className="grid gap-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:grid-cols-2">
            <div className="space-y-1.5">
              <h3 className="font-semibold text-slate-800 dark:text-slate-100">Transparent Rule Labeling</h3>
              <p>
                Official examination portals frequently switch between physical dimensions (cm/inches), pixel dimensions, and live webcam photo capture. Where an exact pixel rule cannot be confirmed from an active official PDF, Formzilo clearly prompts you to confirm in the latest official notification instead of guessing.
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="font-semibold text-slate-800 dark:text-slate-100">Real Byte &amp; Metadata Verification</h3>
              <p>
                Every output readout checks the actual generated JPEG, PNG, or PDF file size in bytes, exact pixel dimensions, print-resolution (DPI) details, removed camera/location metadata, and PDF page count. Impossible target KB ranges are reported clearly instead of failing silently.
              </p>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <h3 className="font-semibold text-slate-800 dark:text-slate-100">Independent, Free &amp; Sustainability Model</h3>
              <p>
                Formzilo is independently operated and has no affiliation with TNPSC, UPSC, SSC, IBPS, SBI, NTA, RRB, GATE, UIDAI, or any government body. We never collect user files, never require account registration, and welcome community corrections via our Contact page. Formzilo is completely free to use; live advertising is currently disabled, and once approved, consent-gated non-intrusive ads (such as Google AdSense) are intended solely to help cover hosting and maintenance costs without interfering with tool controls.
              </p>
            </div>
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <Scale className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <h2>Independent Utility &amp; How to Report an Error</h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Formzilo is an independent browser-based document preparation utility. It is not affiliated with, endorsed by, or connected to TNPSC, UPSC, SSC, IBPS, RRB, NTA, India Post, Protean (NSDL), UTIITSL, Passport Seva, TNEA, or any Indian or foreign government authority. If you spot an outdated exam rule or bug, please use our Contact page with the official notification URL so we can review it promptly.
          </p>
          <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <Link to="/blog" className="inline-flex items-center gap-1 hover:underline">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Read Technical Guides
            </Link>
            <Link to="/how-it-works-privacy" className="hover:underline">
              How Privacy Works
            </Link>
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
              Contact Us / Report Error
            </Link>
          </div>
        </article>
      </div>
    </>
  );
}
