import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Check, Copy, Mail, MessageSquareWarning, Send, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { CONTACT_API_URL } from '../config/siteConfig.js';
import { AUTHOR_CONFIGURED, AUTHOR_EMAIL, AUTHOR_LINKS, AUTHOR_NAME } from '../data/site.js';

function isValidHttpUrl(raw) {
  if (!raw || !raw.trim()) return true;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidEmailFormat(raw) {
  if (!raw || !raw.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}

export default function ContactPage() {
  const [topic, setTopic] = useState('Exam Notification Update');
  const [portalName, setPortalName] = useState('');
  const [officialUrl, setOfficialUrl] = useState('');
  const [replyEmail, setReplyEmail] = useState('');
  const [details, setDetails] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const formattedReport = [
    `Topic: ${topic}`,
    portalName.trim() ? `Exam / Tool / Calculator: ${portalName.trim()}` : null,
    officialUrl.trim() ? `Official Notification URL: ${officialUrl.trim()}` : null,
    replyEmail.trim() ? `Reply Email (Optional): ${replyEmail.trim()}` : null,
    details.trim() ? `Details: ${details.trim()}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const mailtoHref = AUTHOR_EMAIL
    ? `mailto:${AUTHOR_EMAIL}?subject=${encodeURIComponent(`[Formzilo] ${topic}${portalName.trim() ? ` - ${portalName.trim()}` : ''}`)}&body=${encodeURIComponent(formattedReport)}`
    : '';

  const validateForm = () => {
    if (!isValidEmailFormat(replyEmail)) {
      return 'Please enter a valid reply email address or leave it blank.';
    }
    if (!isValidHttpUrl(officialUrl)) {
      return 'Please enter a valid http:// or https:// official URL or leave the URL field blank.';
    }
    if (details.trim().length < 15) {
      return 'Please provide at least 15 characters in Details describing the rule change, bug, or question.';
    }
    return '';
  };

  const handleCopyReport = async () => {
    setErrorMsg('');
    const validationError = validateForm();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }
    try {
      await navigator.clipboard.writeText(formattedReport);
      setCopied(true);
      setStatusMsg('Structured report summary copied to your clipboard.');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setErrorMsg('Clipboard access is blocked in this browser context. Please select and copy your text manually or use your email app.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');

    // Honeypot anti-bot guard: ignore silently without network call
    if (honeypot.trim()) {
      setStatusMsg('Submission ignored.');
      return;
    }

    const validationError = validateForm();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    if (CONTACT_API_URL) {
      setSubmitting(true);
      try {
        const res = await fetch(CONTACT_API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topic,
            portalName: portalName.trim(),
            officialUrl: officialUrl.trim(),
            replyEmail: replyEmail.trim(),
            details: details.trim(),
          }),
        });
        if (!res.ok) {
          throw new Error(`Endpoint returned status ${res.status}`);
        }
        setStatusMsg('Report submitted successfully. Thank you for helping keep Formzilo accurate.');
        setPortalName('');
        setOfficialUrl('');
        setDetails('');
      } catch {
        setErrorMsg(
          'Could not reach the configured contact endpoint. Please use the Open in Email App button or Copy Report Summary below.'
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // No server backend configured: validate locally and guide user to direct mailto / copy
    setStatusMsg(
      AUTHOR_EMAIL
        ? `Report validated locally. Click "Open in Email App (${AUTHOR_EMAIL})" or "Copy Report Summary" to send it.`
        : 'Report validated locally. Click "Copy Report Summary" to share it with the maintainer.'
    );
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
          <form
            noValidate
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7"
          >
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Prepare a Correction, Bug Report, or Inquiry
            </h2>
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {CONTACT_API_URL
                ? 'Submit your report directly below or prepare an email draft. Never include personal documents.'
                : 'Because Formzilo runs without a backend database, this helper validates and formats your report locally so you can send it directly via your email client or copy it cleanly without submitting files to any server.'}
            </p>

            {/* Hidden honeypot field for basic automated bot filtering */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="contact-company">Company</label>
              <input
                id="contact-company"
                name="company"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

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

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-url" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Official Authority URL / Page Link (optional)
                </label>
                <input
                  id="contact-url"
                  type="url"
                  value={officialUrl}
                  onChange={(e) => {
                    setOfficialUrl(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="https://www.tnpsc.gov.in/..."
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Your Reply Email (optional)
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={replyEmail}
                  onChange={(e) => {
                    setReplyEmail(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-details" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Details (Required — min. 15 characters)
              </label>
              <textarea
                id="contact-details"
                rows={4}
                required
                value={details}
                onChange={(e) => {
                  setDetails(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Include browser/device, steps to reproduce, updated KB/pixel limits, or formula details. Never include personal documents."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            {errorMsg ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            ) : null}

            {statusMsg ? (
              <div
                role="status"
                aria-live="polite"
                className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
              >
                <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{statusMsg}</span>
              </div>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>
                  {submitting
                    ? 'Sending...'
                    : CONTACT_API_URL
                      ? 'Send Report'
                      : 'Validate & Prepare Report'}
                </span>
              </button>

              {mailtoHref ? (
                <a
                  href={mailtoHref}
                  onClick={(e) => {
                    const validationError = validateForm();
                    if (validationError) {
                      e.preventDefault();
                      setErrorMsg(validationError);
                    }
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Open in Email App ({AUTHOR_EMAIL})</span>
                </a>
              ) : null}

              <button
                type="button"
                onClick={handleCopyReport}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-500" aria-hidden="true" />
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
          </form>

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
                      key={link.url || link.label || link.name}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      {link.label || link.name} ({AUTHOR_NAME})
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
