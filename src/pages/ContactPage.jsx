import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Mail, MessageSquareWarning, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AUTHOR_CONFIGURED, AUTHOR_EMAIL, AUTHOR_LINKS, AUTHOR_NAME } from '../data/site.js';

export default function ContactPage() {
  const [topic, setTopic] = useState('Exam Notification Update');
  const [portalName, setPortalName] = useState('');
  const [officialUrl, setOfficialUrl] = useState('');
  const [details, setDetails] = useState('');
  const [copied, setCopied] = useState(false);

  const formattedReport = [
    `Topic: ${topic}`,
    portalName ? `Exam / Tool / Calculator: ${portalName}` : null,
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
        description="Contact the Formzilo maintainer to report updated official exam notifications, calculation discrepancies, privacy questions, or browser bugs."
        path="/contact"
      />
      <div className="space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Independent Utility Support
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Contact Us
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            Formzilo is maintained as a free client-side utility. Use the structured report helper below to prepare an exam notification update, calculation check, tool feedback, privacy question, or advertising inquiry.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Prepare a Correction, Bug Report, or Inquiry
            </h2>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Because Formzilo runs without a backend database, this helper formats your report locally so you can send it directly via your email client or copy it cleanly without submitting files to any server.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-topic" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Inquiry Type
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <option value="Exam Notification Update">Report Wrong / Outdated Rule</option>
                  <option value="Incorrect Calculation Report">Incorrect Calculation Report</option>
                  <option value="Tool Feedback">Tool Feedback / Feature Request</option>
                  <option value="Browser / Mobile Bug">Bug Report (Browser / Mobile)</option>
                  <option value="Content Correction Request">Content / Guide Correction</option>
                  <option value="Privacy Question">Privacy &amp; Data Question</option>
                  <option value="Advertising Inquiry">Advertising-Related Enquiry</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-portal" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Exam, Tool, or Calculator Name
                </label>
                <input
                  id="contact-portal"
                  type="text"
                  value={portalName}
                  onChange={(e) => setPortalName(e.target.value)}
                  placeholder="e.g. TNPSC Group 4, PDF Compressor, SIP Calculator"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-url" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Official Authority URL / Page Link (if applicable)
              </label>
              <input
                id="contact-url"
                type="url"
                value={officialUrl}
                onChange={(e) => setOfficialUrl(e.target.value)}
                placeholder="https://www.tnpsc.gov.in/..."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="contact-details" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Details (Bug Steps, Rule Change, or Question)
              </label>
              <textarea
                id="contact-details"
                rows={4}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Include browser/device, steps to reproduce, updated KB/pixel limits, or formula details. Never include personal documents."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              {mailtoHref ? (
                <a
                  href={mailtoHref}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Open in Email App ({AUTHOR_EMAIL})
                </a>
              ) : null}
              <button
                type="button"
                onClick={handleCopyReport}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
                  mailtoHref
                    ? 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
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
            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Maintainer &amp; Direct Contact
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {AUTHOR_CONFIGURED ? (
                  <>Maintained by <strong>{AUTHOR_NAME}</strong>. </>
                ) : null}
                Every exam preset links to an official source where available. Always confirm current requirements with the active notification.
              </p>
              {AUTHOR_EMAIL ? (
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  Direct email:{' '}
                  <a href={`mailto:${AUTHOR_EMAIL}`} className="text-indigo-600 hover:underline dark:text-indigo-400">
                    {AUTHOR_EMAIL}
                  </a>
                </p>
              ) : (
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Direct email inbox setup is currently pending. In the meantime, you can copy your structured report summary above or reach the maintainer via{' '}
                  {AUTHOR_LINKS.map((link) => (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      {link.label} ({AUTHOR_NAME})
                    </a>
                  ))}
                  .
                </p>
              )}
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Reports are reviewed on a best-effort basis (typically within a few business days, though exact response times are not guaranteed) for preset correction reports, calculation checks, privacy questions, and advertising inquiries.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                <MessageSquareWarning className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Do Not Send Personal Documents
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Never send personal photographs, signatures, thumb impressions, Aadhaar/PAN details, or certificates. All document processing runs exclusively inside your own browser.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Review our{' '}
                <Link to="/privacy-policy" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                  Privacy Policy
                </Link>{' '}
                and{' '}
                <Link to="/disclaimer" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                  Disclaimer
                </Link>
                .
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                What to Include in Your Report
              </h2>
              <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <li><strong>Bug reports:</strong> Tool URL, browser/device model, file type/size, and exact error message shown.</li>
                <li><strong>Wrong exam rule or content fix:</strong> Exam name, recruitment year, and direct official notification PDF link.</li>
                <li><strong>Incorrect calculation report:</strong> Calculator name, exact input values, expected output, and formula reference.</li>
                <li><strong>Privacy or advertising enquiries:</strong> Specific page or consent/cookie question.</li>
              </ul>
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Formzilo is an independent browser-utility project, not an official examination authority. We cannot check admit card status, reset portal passwords, or accept exam fee payments.
              </p>
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Whether you are using Formzilo&apos;s Indian exam photo resizers, student calculators, Formzilo Flow batch workspace, or Formzilo DataLab developer utilities, clear technical feedback helps us keep every client-side tool accurate, accessible, and fast across desktop and mobile browsers.
              </p>
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                For exam specification corrections, please paste the exact official PDF URL from the recruitment board website (for example `.gov.in`, `.nic.in`, or `.ac.in`) along with the notification year and page number so we can review and verify the rule accurately. Because Formzilo does not host user accounts or store uploaded documents, we cannot retrieve previously cropped images, resumes, or PDFs.
              </p>
            </article>
          </div>
        </div>
      </div>
    </>
  );
}
