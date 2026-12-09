import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Mail, MessageSquareWarning, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AUTHOR_EMAIL, AUTHOR_NAME } from '../data/site.js';

export default function ContactPage() {
  const [topic, setTopic] = useState('Exam Notification Update');
  const [portalName, setPortalName] = useState('');
  const [officialUrl, setOfficialUrl] = useState('');
  const [details, setDetails] = useState('');
  const [copied, setCopied] = useState(false);

  const formattedReport = [
    `Topic: ${topic}`,
    portalName ? `Exam / Portal: ${portalName}` : null,
    officialUrl ? `Official Notification URL: ${officialUrl}` : null,
    details ? `Details: ${details}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const mailtoHref = AUTHOR_EMAIL
    ? `mailto:${AUTHOR_EMAIL}?subject=${encodeURIComponent(`[Formzilo] ${topic}${portalName ? ` - ${portalName}` : ''}`)}&body=${encodeURIComponent(formattedReport)}`
    : '';

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(formattedReport);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure in restricted contexts
    }
  };

  return (
    <>
      <SeoHead
        title="Contact Us — Spec Updates & Support | Formzilo"
        description="Contact the Formzilo team to report updated official exam notifications, preset corrections, or browser compatibility issues."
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
            Formzilo is maintained as a free client-side utility. Use the structured report helper below to prepare an official exam notification update, bug report, or general inquiry.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 lg:col-span-7">
            <h2 className="text-base font-semibold text-slate-900">
              Prepare a Specification Correction or Feedback Report
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-topic" className="block text-xs font-medium text-slate-700">
                  Inquiry Type
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="Exam Notification Update">Report Wrong / Outdated Rule</option>
                  <option value="Tool Feedback">Tool Feedback / Suggestion</option>
                  <option value="Browser / Mobile Bug">Browser / Mobile Bug</option>
                  <option value="Accessibility Feedback">Accessibility Feedback</option>
                  <option value="General Inquiry">General Inquiry</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-portal" className="block text-xs font-medium text-slate-700">
                  Exam or Portal Name
                </label>
                <input
                  id="contact-portal"
                  type="text"
                  value={portalName}
                  onChange={(e) => setPortalName(e.target.value)}
                  placeholder="e.g. TNPSC Group IV 2026"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-url" className="block text-xs font-medium text-slate-700">
                Official Authority URL / Notification PDF Link
              </label>
              <input
                id="contact-url"
                type="url"
                value={officialUrl}
                onChange={(e) => setOfficialUrl(e.target.value)}
                placeholder="https://www.tnpsc.gov.in/..."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="contact-details" className="block text-xs font-medium text-slate-700">
                Correction Details or Browser Issue
              </label>
              <textarea
                id="contact-details"
                rows={4}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Describe updated pixel dimensions, KB limits, DPI, or browser behavior. Do not include personal document files."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={mailtoHref}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Open in Email App ({AUTHOR_EMAIL})
              </a>
              <button
                type="button"
                onClick={handleCopyReport}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>Report Summary Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Report Summary</span>
                  </>
                )}
              </button>
            </div>
          </section>

          <div className="space-y-4 lg:col-span-5">
            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-base font-semibold text-slate-900">
                Editorial Verification Policy &amp; Maintainer
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Maintained by <strong>{AUTHOR_NAME}</strong>. Every exam preset tracks its official notification URL, notification year, and last checked date. We update rule specs whenever exact dimensions, KB bounds, and format requirements are confirmed against an official government or authority PDF notice.
              </p>
              <p className="text-sm font-medium text-slate-800">
                Direct email:{' '}
                <a href={`mailto:${AUTHOR_EMAIL}`} className="text-indigo-600 hover:underline">
                  {AUTHOR_EMAIL}
                </a>
              </p>
              <p className="text-xs leading-relaxed text-slate-500">
                When reporting an updated exam rule, please include the portal name, recruitment year, and direct link to the official notification PDF so we can review and publish the correction promptly.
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
                Never email personal photographs, signatures, thumb impressions, PAN details, or certificates. All document processing runs exclusively inside your own browser.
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

            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
              <h2 className="text-base font-semibold text-slate-900">
                Support Scope &amp; Response Time
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Direct email placeholder: <code>contact@&#123;&#123;DOMAIN&#125;&#125;</code> (TODO: replace with your live domain inbox). Expected response time: typically <strong>2–4 business days</strong> for preset correction reports and bug inquiries.
              </p>
              <p className="text-sm leading-relaxed text-slate-600">
                Formzilo is an independent browser-utility project, not an official examination authority or application portal. We cannot check admit card status, reset portal passwords, or accept exam fee payments. For application-specific queries, always contact the official helpdesk listed in your notification PDF.
              </p>
              <p className="text-sm leading-relaxed text-slate-600">
                When reporting a wrong preset or bug, please include: (1) exam name and recruitment year, (2) direct link to the official notification PDF, (3) which dimension, KB limit, or rule changed, and (4) your browser/device type so we can reproduce and update it promptly.
              </p>
            </article>
          </div>
        </div>
      </div>
    </>
  );
}
