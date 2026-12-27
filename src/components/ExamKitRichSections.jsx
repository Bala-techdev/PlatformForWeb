import { LOCALIZED_EXAM_GUIDES } from '../data/examRouteSlugs.js';
import { useCopy } from '../locales/useCopy.js';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EDITORIAL_BYLINE } from '../data/site.js';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  ExternalLink,
  FileCheck2,
  ListChecks,
  ShieldCheck,
} from 'lucide-react';
import notificationsData from '../data/notifications.json';
import guidesData from '../data/guides.json';
import { getResourcesForExam } from '../data/resources.js';
import { UNVERIFIED_RULE_MESSAGE } from '../utils/examPublicContent.js';
import { safeExamGuide, sanitizeUnverifiedExamText } from '../utils/examSafeMode.js';
import { isValidIsoDate } from '../utils/examTracker.js';

function formatVerifiedField(field, officialUrl, rulesVerified = false) {
  if (field && (field.status === 'verified' || field.isBaselineFact) && field.value) {
    return {
      text: field.status === 'verified' ? String(field.value) : sanitizeUnverifiedExamText(String(field.value), rulesVerified),
      verified: true,
      source: field.source || officialUrl,
      verifiedOn: field.verifiedOn,
      secondaryUrl: field.secondaryUrl || null,
      secondaryLabel: field.secondaryLabel || null,
    };
  }
  return {
    text: UNVERIFIED_RULE_MESSAGE,
    verified: false,
    source: field?.source || officialUrl,
    verifiedOn: null,
  };
}

function downloadIcsEvent({ title, dateStr, url }) {
  if (typeof window === 'undefined' || !isValidIsoDate(dateStr)) return;
  const compactDate = dateStr.replace(/-/g, '').slice(0, 8);
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Formzilo//Exam Reminder//EN',
    'BEGIN:VEVENT',
    `UID:formzilo-${compactDate}-${Math.random().toString(36).slice(2, 8)}@formzilo.in`,
    `DTSTAMP:${compactDate}T090000Z`,
    `DTSTART;VALUE=DATE:${compactDate}`,
    `SUMMARY:${title.replace(/[\r\n,;]/g, ' ')}`,
    `DESCRIPTION:Confirm latest dates on official portal: ${url || 'https://formzilo.in'}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = `formzilo-${compactDate}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(blobUrl);
}

export function ExamKitRichSections({
  exam,
  examData: rawData,
  hasPageContent = false,
  rulesVerified = false,
}) {
  const copy = useCopy();
  const localize = LOCALIZED_EXAM_GUIDES.has(exam?.slug);
  const tr = (key, vars) => localize ? copy(key, vars) : key?.replace(/\{(\w+)\}/g, (match, name) => vars?.[name] ?? match);
  const examData = safeExamGuide(rawData, rulesVerified);
  const safeText = (txt) => tr(sanitizeUnverifiedExamText(txt, rulesVerified));
  const [tocOpen, setTocOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  if (!exam || !examData) return null;

  const officialSiteUrl = examData.officialWebsite?.value || exam.officialSourceUrl || '';
  const snapshotRows =
    exam.category === 'Government ID'
      ? [
          { label: 'Issuing Authority', ...formatVerifiedField(examData.conductingBody, officialSiteUrl, rulesVerified) },
          { label: 'Official Portal', ...formatVerifiedField(examData.officialWebsite, officialSiteUrl, rulesVerified), isLink: true },
          { label: 'Application Mode', ...formatVerifiedField(examData.mode, officialSiteUrl, rulesVerified) },
          { label: 'Processing Type', ...formatVerifiedField(examData.frequency, officialSiteUrl, rulesVerified) },
          { label: 'Document Scope', ...formatVerifiedField(examData.examLevel, officialSiteUrl, rulesVerified) },
        ]
      : exam.category === 'International'
        ? [
            { label: 'Issuing Authority', ...formatVerifiedField(examData.conductingBody, officialSiteUrl, rulesVerified) },
            { label: 'Official Portal', ...formatVerifiedField(examData.officialWebsite, officialSiteUrl, rulesVerified), isLink: true },
            { label: 'Submission Mode', ...formatVerifiedField(examData.mode, officialSiteUrl, rulesVerified) },
            { label: 'Standard Format', ...formatVerifiedField(examData.frequency, officialSiteUrl, rulesVerified) },
            { label: 'Coverage', ...formatVerifiedField(examData.examLevel, officialSiteUrl, rulesVerified) },
          ]
        : [
            { label: 'Conducting Body', ...formatVerifiedField(examData.conductingBody, officialSiteUrl, rulesVerified) },
            { label: 'Official Website', ...formatVerifiedField(examData.officialWebsite, officialSiteUrl, rulesVerified), isLink: true },
            { label: 'Exam Mode', ...formatVerifiedField(examData.mode, officialSiteUrl, rulesVerified) },
            { label: 'Frequency', ...formatVerifiedField(examData.frequency, officialSiteUrl, rulesVerified) },
            { label: 'Exam Level', ...formatVerifiedField(examData.examLevel, officialSiteUrl, rulesVerified) },
          ];

  const rawCatalogItems = notificationsData.items || notificationsData.notifications || [];
  const matchingNotifications = rawCatalogItems.filter(
    (item) =>
      item.examSlug === exam.slug ||
      item.kitPath === exam.canonicalPath ||
      (item.exam || '').toLowerCase() === exam.name.toLowerCase()
  );

  const curatedResources = getResourcesForExam(exam.slug, examData.resourceIds);
  const groupedResources = {
    official: curatedResources.filter((r) => r.category === 'official'),
    practice: curatedResources.filter((r) => r.category === 'practice'),
    notes: curatedResources.filter((r) => r.category === 'notes'),
  };

  const matchingGuide = (guidesData.guides || []).find(
    (g) =>
      g.title.toLowerCase().includes(exam.name.toLowerCase().split(' ')[0]) ||
      (g.slug || '').includes(exam.slug.split('-')[0])
  );

  const tocItems = [
    { id: 'exam-snapshot', label: 'Exam Snapshot' },
    { id: 'requirements', label: 'Photo & Signature Rules' },
    { id: 'eligibility', label: 'Eligibility & Age' },
    ...(examData.applicationSteps?.length ? [{ id: 'how-to-apply', label: 'How to Apply' }] : []),
    { id: 'important-dates', label: 'Important Dates' },
    { id: 'official-links', label: 'Official Links' },
    ...(examData.preparationTips?.length ? [{ id: 'preparation-guide', label: 'Preparation Guide' }] : []),
    ...(curatedResources.length ? [{ id: 'free-resources', label: 'Free Resources' }] : []),
    ...(!hasPageContent && examData.commonRejectionReasons?.length
      ? [{ id: 'rejections', label: 'Rejection Fixes' }]
      : []),
    ...(!hasPageContent && examData.faqs?.length ? [{ id: 'faqs', label: 'FAQs' }] : []),
  ];

  const officialLinkEntries = Object.values(examData.officialLinks || {}).filter(Boolean);

  return (
    <div className="space-y-6" data-exam-rich-sections>
      {/* Sticky / Collapsible On This Page Menu */}
      <nav
        aria-label={tr('On this page')}
        className="sticky top-16 z-20 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/95"
      >
        <div className="flex items-center justify-between gap-2 sm:hidden">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            {tr('On this page')}
          </span>
          <button
            type="button"
            onClick={() => setTocOpen((v) => !v)}
            aria-expanded={tocOpen}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
          >
            <span>{tr(tocOpen ? 'Hide menu' : 'Jump to section')}</span>
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${tocOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>
        <div className={`${tocOpen ? 'mt-2 flex' : 'hidden'} flex-wrap items-center gap-1.5 sm:flex`}>
          <span className="mr-1 hidden text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 sm:inline">
            {tr('On this page:')}
          </span>
          {tocItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setTocOpen(false)}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300"
            >
              {tr(item.label)}
            </a>
          ))}
        </div>
      </nav>

      {/* 1. Exam Snapshot Table (Verified Data Only) */}
      <section
        id="exam-snapshot"
        className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
      >
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {tr('{exam} Exam Snapshot', { exam: exam.name })}
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
          {tr('Key overview of official portal and application requirements for {exam}.', { exam: exam.name })}
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {snapshotRows.map((row) => (
                <tr key={row.label}>
                  <th className="w-44 py-2.5 pr-4 font-semibold text-slate-900 dark:text-white">
                    {tr(row.label)}
                  </th>
                  <td className="py-2.5 text-slate-700 dark:text-slate-300">
                    {row.verified ? (
                      row.isLink ? (
                        <span className="inline-flex flex-wrap items-center gap-2">
                          <a
                            href={row.text}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                          >
                            {row.text.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                          {row.secondaryUrl ? (
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {tr('(and')}{' '}
                              <a
                                href={row.secondaryUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                              >
                                {row.secondaryLabel || row.secondaryUrl}
                              </a>
                              )
                            </span>
                          ) : null}
                        </span>
                      ) : (
                        <span>{tr(row.text)}</span>
                      )
                    ) : (
                      <span>
                        {tr(row.text)}{' '}
                        {row.source ? (
                          <a
                            href={row.source}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                          >
                            {tr('Official site')}
                          </a>
                        ) : null}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Eligibility & Age Limit */}
      <section
        id="eligibility"
        className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-3"
      >
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {tr('{exam} Eligibility & Age Limit Overview', { exam: exam.name })}
        </h2>
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {examData.eligibility?.age?.status === 'verified' && examData.eligibility?.age?.relaxationsSummary
            ? examData.eligibility.age.relaxationsSummary
            : tr('Age cut-off dates, post-wise upper age limits, and category relaxations for {exam} are governed strictly by the active recruitment notification.', { exam: exam.name })}
        </p>
        {(examData.eligibility?.education?.status === 'verified' || examData.eligibility?.education?.isBaselineFact) &&
        examData.eligibility?.education?.value ? (
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <strong>{tr('Educational Qualification:')}</strong> {tr(examData.eligibility.education.value)}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            to="/age-eligibility-calculator"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            {tr('Check Age Eligibility Calculator')}
          </Link>
          {officialSiteUrl ? (
            <a
              href={officialSiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {tr('Confirm in Official Notification')}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </section>

      {/* 4. How to Apply + Documents to Keep Ready */}
      {Array.isArray(examData.applicationSteps) && examData.applicationSteps.length > 0 ? (
        <section
          id="how-to-apply"
          className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <ListChecks className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {tr('How to Apply for {exam} (Document Upload Workflow)', { exam: exam.name })}
            </h2>
          </div>
          <ol className="space-y-3">
            {examData.applicationSteps.map((step, idx) => (
              <li
                key={step.title}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {idx + 1}. {safeText(step.title)}
                  </h3>
                  {step.usesTool ? (
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                      {tr('Tool:')} {step.usesTool}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {safeText(step.text)}
                </p>
                {step.tip ? (
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                    <strong>{tr('Tip:')}</strong> {safeText(step.tip)}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30">
            <div className="flex items-start gap-2.5">
              <ClipboardList className="mt-0.5 h-4 w-4 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold text-emerald-950 dark:text-emerald-200">
                  {tr('Documents to Keep Ready Before Starting')}
                </p>
                <p className="text-xs text-emerald-900/90 dark:text-emerald-300/90">
                  {tr('Photo ID proof, SSLC/qualifying mark sheets, community/category certificate (if applicable), fresh portrait, and white-paper signature.')}
                </p>
              </div>
            </div>
            <Link
              to="/exam-checklist"
              className="inline-flex min-h-[40px] items-center rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              {tr('Open Document Checklist')}
            </Link>
          </div>
        </section>
      ) : null}

      {/* 5. Important Dates Timeline */}
      <section
        id="important-dates"
        className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {tr('{exam} Important Dates Timeline', { exam: exam.name })}
            </h2>
          </div>
          {notificationsData.lastUpdated ? (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {tr('Last checked:')} {notificationsData.lastUpdated}
            </span>
          ) : null}
        </div>
        {matchingNotifications.length > 0 ? (
          <ul className="space-y-2.5">
            {matchingNotifications.map((item) => {
              const titleText = item.title || item.examName || exam.name;
              const hasVerifiedWindow =
                item.verificationStatus === 'verified' && isValidIsoDate(item.endDate || item.lastDate);
              const exportDate = hasVerifiedWindow ? (item.endDate || item.lastDate) : '';
              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{tr(titleText)}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      {hasVerifiedWindow
                        ? `Window: ${item.startDate || 'See notice'} to ${exportDate}`
                        : tr(item.lastDateNote) || 'Dates are unconfirmed in catalog — check official portal or enter your cycle date in My Exams.'}
                    </p>
                  </div>
                  {hasVerifiedWindow ? (
                    <button
                      type="button"
                      onClick={() =>
                        downloadIcsEvent({
                          title: `${exam.name}: ${titleText} Deadline`,
                          dateStr: exportDate,
                          url: item.officialUrl || item.officialPortalUrl || officialSiteUrl,
                        })
                      }
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300"
                    >
                      {tr('Save to calendar (.ics)')}
                    </button>
                  ) : (
                    <Link
                      to="/my-exams"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {tr('Track in My Exams')}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        ) : exam.slug === 'tnpsc' ? (
          <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
            <p>
              TNPSC conducts recurring state-level recruitment cycles throughout the year across major service groups:
            </p>
            <ul className="grid gap-2 sm:grid-cols-2 text-xs">
              <li className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
                <strong className="text-slate-900 dark:text-white">Group 1 (CCS-I):</strong> Deputy Collector, DSP, and state executive posts.
              </li>
              <li className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
                <strong className="text-slate-900 dark:text-white">Group 2 &amp; 2A (CCS-II):</strong> Interview and non-interview state administrative posts.
              </li>
              <li className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
                <strong className="text-slate-900 dark:text-white">Group 4 &amp; VAO:</strong> Junior Assistant, Typist, Steno-Typist, and Village Administrative Officer.
              </li>
              <li className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50">
                <strong className="text-slate-900 dark:text-white">Technical Services:</strong> Combined Engineering, Agricultural, and Departmental exams.
              </li>
            </ul>
            <p className="text-xs">
              {tr('Track active application windows in our')}{' '}
              <Link to="/exam-notifications" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                {tr('Live Exam Notifications Tracker')}
              </Link>{' '}
              {tr('or confirm exact dates on')}{' '}
              <a
                href="https://www.tnpsc.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                tnpsc.gov.in
              </a>
              .
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
            <p>
              {tr(examData.annualCycleSummary) ||
                `${exam.name} applications and document uploads follow the active schedule published on the official portal.`}
            </p>
            <p className="text-xs">
              {tr('Track active application windows in our')}{' '}
              <Link to="/exam-notifications" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                {tr('Live Exam Notifications Tracker')}
              </Link>
              {officialSiteUrl ? (
                <>
                  {' '}{tr('or confirm exact dates on')}{' '}
                  <a
                    href={officialSiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    {tr('the official portal')}
                  </a>
                </>
              ) : null}
              .
            </p>
          </div>
        )}
      </section>

      {/* 6. Useful Official Links */}
      {officialLinkEntries.length > 0 ? (
        <section
          id="official-links"
          className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {tr('Useful Official {exam} Links', { exam: exam.name })}
            </h2>
            <Link
              to="/official-portals"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              {tr('Browse All Official Portals →')}
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {officialLinkEntries.map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-indigo-700"
              >
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                  {tr(link.label)}
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </span>
                <span className="mt-1 text-xs text-slate-600 dark:text-slate-300">{safeText(link.note)}</span>
              </a>
            ))}
          </div>
        </section>
      ) : null}

      {/* 7. Preparation Guide */}
      {Array.isArray(examData.preparationTips) && examData.preparationTips.length > 0 ? (
        <section
          id="preparation-guide"
          className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-3"
        >
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {tr('How to Approach {exam} Preparation', { exam: exam.name })}
            </h2>
          </div>
          <ul className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {examData.preparationTips.map((tip) => (
              <li key={tip} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>{safeText(tip)}</span>
              </li>
            ))}
          </ul>
          {matchingGuide ? (
            <p className="pt-1 text-xs text-slate-600 dark:text-slate-400">
              {tr('Related guide:')}{' '}
              <Link
                to={`/blog/${matchingGuide.slug}`}
                className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                {tr(matchingGuide.title)}
              </Link>
            </p>
          ) : null}
        </section>
      ) : null}

      {/* 8. Curated Free Resources (skipped if none) */}
      {curatedResources.length > 0 ? (
        <section
          id="free-resources"
          className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {tr('Curated Free Resources for {exam}', { exam: exam.name })}
            </h2>
            <Link
              to="/resources"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              {tr('All Curated Resources →')}
            </Link>
          </div>
          <div className="space-y-3">
            {[
              { key: 'official', title: 'Official Portals' },
              { key: 'practice', title: 'Official Practice & Papers' },
              { key: 'notes', title: 'Free Government Textbooks & Notes' },
            ]
              .filter((group) => groupedResources[group.key].length > 0)
              .map((group) => (
                <div key={group.key}>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {tr(group.title)}
                  </h3>
                  <ul className="mt-2 grid gap-2.5 sm:grid-cols-2">
                    {groupedResources[group.key].map((res) => (
                      <li
                        key={res.id}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50"
                      >
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
                        >
                          {tr(res.name)}
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </a>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{tr(res.whyUseful)}</p>
                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                          {tr(res.isOfficial ? 'Official source' : 'Independent resource, not affiliated')} • {tr('Reviewed on')} {res.reviewedOn}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
          </div>
        </section>
      ) : null}

      {/* 9. Rejections & FAQs when PageContentSections is not already rendering them */}
      {!hasPageContent && Array.isArray(examData.commonRejectionReasons) && examData.commonRejectionReasons.length > 0 ? (
        <section
          id="rejections"
          className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
        >
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Common {exam.name} Upload Rejection Reasons &amp; Fixes
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {examData.commonRejectionReasons.map((item) => (
              <div
                key={item.reason}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
              >
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{safeText(item.reason)}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{safeText(item.fix)}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {Array.isArray(examData.portalQuirks) && examData.portalQuirks.length > 0 ? (
        <section
          id="portal-quirks"
          className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-3"
        >
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {tr('{exam} Portal Quirks & Upload Notes', { exam: exam.name })}
          </h2>
          <ul className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {examData.portalQuirks.map((quirk) => (
              <li key={quirk} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <span>{safeText(quirk)}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {!hasPageContent && Array.isArray(examData.faqs) && examData.faqs.length > 0 ? (
        <section
          id="faqs"
          className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
        >
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {exam.name} Frequently Asked Questions
          </h2>
          <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
            {examData.faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div key={faq.question} className="py-3 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : index)}
                    className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left text-sm font-semibold text-slate-900 hover:text-indigo-700 dark:text-white dark:hover:text-indigo-400"
                  >
                    <span>{safeText(faq.question)}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                  <p hidden={!isOpen} className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {safeText(faq.answer)}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          {tr(EDITORIAL_BYLINE)} •{' '}
          <Link to="/how-we-verify" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
            {tr('How we verify rules')}
          </Link>
        </span>
        <span className="inline-flex items-center gap-1">
          <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
          {tr('Always confirm on the official portal')}
        </span>
      </div>
    </div>
  );
}
