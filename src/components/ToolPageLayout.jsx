import { LOCALIZED_EXAM_GUIDES } from '../data/examRouteSlugs.js';
import { ToolWorkspace, WorkspaceBadge, workspaceCategory } from './ToolWorkspace.jsx';
import { useState } from 'react';
import { DiscoveryLink as Link } from './DiscoveryLink.jsx';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { AUTHOR_CONFIGURED, AUTHOR_EMAIL, AUTHOR_NAME } from '../data/site.js';
import verifiedRulesData from '../data/verifiedRules.json';
import guidesData from '../data/guides.json';
import { getExamRuleSummary } from '../utils/ruleVerification.js';
import { getSiblingFeatures } from '../data/featureRegistry.js';
import { RuleVerificationBadge } from './RuleVerificationBadge.jsx';
import { Breadcrumbs } from './ui/index.jsx';
import { RelatedToolsBar } from './RelatedToolsBar.jsx';
import { ToolEditorialSection } from './ToolEditorialSection.jsx';
import { ToolFeedbackAndShare } from './ToolFeedbackAndShare.jsx';
import { PageContentSections } from './PageContentSections.jsx';
import { ExamKitRichSections } from './ExamKitRichSections.jsx';
import { HomePhotoSvgGuide } from './HomePhotoSvgGuide.jsx';
import { getExamStructuredData } from '../data/exams/index.js';
import { useCopy } from '../locales/useCopy.js';
import { useLanguage } from '../hooks/useLanguage.js';
import { getSlotSafeMode, safeExamGuide, sanitizeUnverifiedExamText } from '../utils/examSafeMode.js';
import {
  getExamPublicContent,
  getVerifiedSlotRules,
  UNVERIFIED_RULE_MESSAGE,
} from '../utils/examPublicContent.js';

/**
 * Unified SEO & AdSense-compliant wrapper for every exam kit and standalone tool page.
 * Renders header, trust badges,
 * rich editorial guidance (400-700 words on exams, 300+ on tools), FAQs accordion,
 * internal cross-links, and Share / Rating controls.
 */
export function ToolPageLayout({
  toolId,
  canonicalPath,
  backTo = '/',
  backLabel = 'Home',
  badgeCategory = 'Browser Utility',
  title,
  subtitle,
  verificationStatus = null,
  notificationYear = null,
  lastVerified = null,
  officialSourceUrl = null,
  children,
  exam = null,
  relatedExams = [],
  toolEditorial = null,
  pageContent = null,
  localizePageContent = false,
  relatedToolLinks = [],
  layoutLabels = null,
}) {
  const { t } = useLanguage();
  const tr = useCopy();
  const ui = t.examUi || {};
  const localizeExamGuide = LOCALIZED_EXAM_GUIDES.has(exam?.slug);
  const [openFaq, setOpenFaq] = useState(0);
  const [categoryLinksOpen, setCategoryLinksOpen] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState('');
  const [reportSourceUrl, setReportSourceUrl] = useState('');
  const ruleSummary = exam ? getExamRuleSummary(exam.slug, verifiedRulesData) : null;
  const rulesVerified = ruleSummary?.overallStatus === 'verified';
  const examData = exam ? safeExamGuide(getExamStructuredData(exam.slug), rulesVerified) : null;
  const isPhotoOrSigTool = Boolean(
    exam ||
      /photo|signature|thumb|resizer|background|dpi|joiner|sheet/i.test(canonicalPath || toolId || '')
  );
  const nextStepTools = (() => {
    const path = canonicalPath || '';
    if (/resizer|background|photo-name-date|dpi/i.test(path) || exam) {
      return [
        { to: '/photo-signature-joiner', label: 'Join Photo + Signature' },
        { to: '/passport-photo-sheet', label: 'Make Printable A4 Photo Sheet' },
        { to: '/image-to-pdf', label: 'Convert Images to PDF' },
      ];
    }
    if (/signature|thumb/i.test(path)) {
      return [
        { to: '/photo-signature-joiner', label: 'Join Photo + Signature' },
        { to: '/custom-kb-resizer', label: 'Resize to Exact KB' },
      ];
    }
    if (/image-to-pdf/i.test(path)) {
      return [
        { to: '/pdf-compressor', label: 'Compress PDF to Target KB' },
        { to: '/pdf-merger', label: 'Merge Multiple PDFs' },
      ];
    }
    return [];
  })();
  const examContent = exam ? getExamPublicContent(exam, rulesVerified) : null;
  const category = workspaceCategory(toolId, backTo, exam);
  const siblingTools = getSiblingFeatures(canonicalPath, 8);
  const relevantGuides = (() => {
    const context = `${canonicalPath || ''} ${title || ''} ${badgeCategory || ''}`.toLowerCase();
    let topicTerms = [];
    if (/excel|csv|spreadsheet|duplicate|split-excel|datalab/i.test(context)) {
      topicTerms = ['excel', 'data', 'csv', 'table', 'assignment'];
    } else if (/resume|ats-friendly|cover-letter|cv-builder/i.test(context)) {
      const wantedSlugs = [
        'how-to-format-an-assignment-in-word',
        'convert-word-to-pdf-without-losing-formatting',
        'how-to-write-a-fresher-resume',
      ];
      const matchedResumeGuides = wantedSlugs
        .map((slug) => guidesData.guides.find((g) => g.slug === slug))
        .filter(Boolean);
      if (matchedResumeGuides.length > 0) return matchedResumeGuides;
      topicTerms = ['resume', 'word', 'assignment', 'formatting'];
    } else if (/word|justify|assignment|counter/i.test(context)) {
      topicTerms = ['word', 'assignment', 'formatting', 'resume', 'typing'];
    } else if (/ocr|tamil|hindi|image-to-text|bamini/i.test(context)) {
      topicTerms = ['ocr', 'tamil', 'hindi', 'bamini', 'scanned'];
    } else if (/pdf|unlock|watermark|sign-pdf|scanner/i.test(context)) {
      topicTerms = ['pdf', 'aadhaar', 'scan', 'signature', 'compress'];
    } else {
      const kw = (exam?.name || title || '').toLowerCase().split(/\s+/)[0] || '';
      const matched = guidesData.guides.filter(
        (g) =>
          (kw && (g.title.toLowerCase().includes(kw) || g.summary?.toLowerCase().includes(kw))) ||
          g.category === 'Photo Guides'
      );
      return (matched.length > 0 ? matched : guidesData.guides).slice(0, 3);
    }
    const matched = guidesData.guides.filter((g) => {
      const hay = `${tr.route('/blog/' + g.slug, g.title)} ${g.summary || ''} ${g.category || ''}`.toLowerCase();
      return topicTerms.some((term) => hay.includes(term));
    });
    return (matched.length > 0 ? matched : guidesData.guides).slice(0, 3);
  })();

  const handleReportSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`[Formzilo Rule Report] ${exam?.name || title}`);
    const bodyText = `Exam / Page: ${exam?.fullName || title}\nURL: ${canonicalPath || ''}\nOfficial Notification Link: ${reportSourceUrl || officialSourceUrl || ''}\n\nWhat changed or needs correction:\n${reportText}`;
    if (AUTHOR_EMAIL) {
      window.location.href = `mailto:${AUTHOR_EMAIL}?subject=${subject}&body=${encodeURIComponent(bodyText)}`;
    } else if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(bodyText).catch(() => {});
    }
  };

  return (
    <div className="tool-page space-y-6" data-workspace={category}>
      {exam && !pageContent ? (
        <div
          role="note"
          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200"
        >
          {tr("Formzilo is independent. The official notification always decides.")}{' '}
          <Link to="/how-we-verify" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
            {tr("How we verify rules")}
          </Link>
        </div>
      ) : null}

      {/* Top breadcrumb + zero-upload trust pill */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Breadcrumbs
          items={[
            { label: layoutLabels?.home || 'Home', to: '/' },
            ...(backTo && backTo !== '/' ? [{ label: backLabel, to: backTo }] : []),
            { label: title },
          ]}
        />

        <Link
          to="/how-it-works-privacy"
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300"
        >
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{layoutLabels?.trustPill || tr('100% on-device — files never leave your browser')}</span>
        </Link>
      </div>

      {/* Intro Header */}
      <header className="workspace-intro">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <WorkspaceBadge category={category}>{layoutLabels?.badgeCategory || tr(badgeCategory)}</WorkspaceBadge>
          {lastVerified && (!exam || rulesVerified) ? (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {AUTHOR_CONFIGURED ? tr('By {name}', { name: AUTHOR_NAME }) + ' · ' : ''}{tr('Last verified')}: {lastVerified}
            </span>
          ) : null}
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {subtitle}
          </p>
        ) : null}

        {exam ? (
          <p className="mt-2.5 rounded-lg border border-amber-200/80 bg-amber-50/70 px-3 py-1.5 text-xs font-medium text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-200">
            {tr("Not affiliated with any government body or exam authority. Verify final specifications in the active official notification before uploading.")}
          </p>
        ) : null}

        {officialSourceUrl ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={officialSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                <span>
                  {ui.officialSource || 'Official Source'}: {officialSourceUrl}
                </span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {ui.confirmOfficialNote ||
                  'Always confirm exact pixels, KB range, and rules on the official notification.'}
              </span>
            </div>

            {exam && !pageContent ? (
              <button
                type="button"
                onClick={() => setReportOpen((v) => !v)}
                className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Report a wrong rule
              </button>
            ) : null}
          </div>
        ) : null}

        {exam && reportOpen ? (
          <form
            onSubmit={handleReportSubmit}
            className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60 space-y-3"
          >
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              {tr('Report an Outdated or Incorrect Rule for {name}', { name: exam.name })}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="url"
                placeholder="Official notification URL (optional)"
                value={reportSourceUrl}
                onChange={(e) => setReportSourceUrl(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
              />
              <input
                type="text"
                required
                placeholder="What changed? (e.g. Signature max KB is now 30 KB)"
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="min-h-[38px] rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Open Mail Client to Send Report
              </button>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                className="min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200/70 dark:text-slate-300"
              >
                {tr("Cancel")}
              </button>
            </div>
          </form>
        ) : null}
      </header>

      <ToolWorkspace category={category}>{children}</ToolWorkspace>


      {/* Neutral Rule Status Bar (placed below the tool widget) */}
      {(exam && ruleSummary) || verificationStatus ? (
        exam ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
              {exam.slug === 'tnpsc-group-4' || exam.slug === 'tnpsc'
                ? tr('Unverified OTR preset — manual safe mode')
                : exam.category === 'International'
                  ? tr('Unverified portal preset — manual safe mode')
                  : localizeExamGuide ? tr('Unverified preparation preset — manual safe mode') : 'Unverified preparation preset — manual safe mode'}
            </span>
            <a
              href={officialSourceUrl || exam.officialSourceUrl || 'https://formzilo.in/official-portals'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              {localizeExamGuide ? tr('Open Official Portal') : 'Open Official Portal'}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-2">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {rulesVerified
              ? 'Requirements have current verification evidence. Always confirm the active notification before submitting.'
              : 'Unverified preparation suggestions — always confirm exact values in the active official notification.'}
          </p>
          <RuleVerificationBadge
            status={verificationStatus === 'verified' ? 'verified' : 'unverified'}
            sourceUrl={officialSourceUrl}
            notificationYear={notificationYear}
            verifiedOn={lastVerified}
            rulesLastVerified={lastVerified}
          />
        </div>
        )
      ) : null}

      {/* Exam-Specific Rich Content Sections (400-700 words) */}
      {exam ? (
        <>
          {/* Requirements at a glance table */}
          <section
            id="requirements"
            className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {exam.name} {ui.requirementsTitle || 'Requirements at a Glance'}
              </h2>
              {rulesVerified && ruleSummary.rulesLastVerified ? (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {ui.lastVerifiedLabel || 'Last verified on'} {ruleSummary.rulesLastVerified}
                </span>
              ) : null}
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-200">
                    <th className="px-3 py-2.5 font-semibold">{tr('Document Type')}</th>
                    <th className="px-3 py-2.5 font-semibold">{tr('Dimensions')}</th>
                    <th className="px-3 py-2.5 font-semibold">{tr('File size')}</th>
                    <th className="px-3 py-2.5 font-semibold">{tr('DPI / format')}</th>
                    <th className="px-3 py-2.5 font-semibold">{tr('Name & Date')}</th>
                    <th className="px-3 py-2.5 font-semibold">{tr('Verification')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
                  {exam.slots.map((slot) => (
                    <tr key={slot.id}>
                      {(() => {
                        const rules = getVerifiedSlotRules(ruleSummary, slot);
                        const slotSafety = getSlotSafeMode(exam.slug, slot, verifiedRulesData);
                        const rowVerified = Boolean(
                          slotSafety.allowAutoPrefill && rules.dimensions && rules.fileSize && rules.dpiFormat
                        );
                        const dimensionText = rowVerified
                          ? `${rules.dimensions.value} ${rules.dimensions.unit || ''}`.trim()
                          : slotSafety.mode === 'live-capture-only'
                            ? tr('Live capture on portal')
                            : slotSafety.auditStatus === 'CONFLICTING'
                              ? tr('Conflicting — check active notice')
                              : tr('Enter from active notice');
                        const sizeText = rowVerified
                          ? `${rules.fileSize.value} ${rules.fileSize.unit || ''}`.trim()
                          : slotSafety.mode === 'live-capture-only'
                            ? tr('Not applicable (live capture)')
                            : slotSafety.auditStatus === 'CONFLICTING'
                              ? tr('Conflicting — check active notice')
                              : tr('Enter from active notice');
                        const dpiFormatText = rowVerified
                          ? `${rules.dpiFormat.value} ${rules.dpiFormat.unit || ''}`.trim()
                          : slotSafety.mode === 'live-capture-only'
                            ? tr('Captured on portal')
                            : tr('Confirm in active notice');
                        const nameDateText = rowVerified
                          ? slot.requiresNameDate
                            ? tr('Required (per verified notice)')
                            : tr('See verified notice')
                          : slot.documentType === 'signature'
                            ? tr('Confirm ink & format in notice')
                            : tr('Confirm in active notice');
                        const badgeLabel = rowVerified
                          ? tr('Verified Official Rule')
                          : tr(slotSafety.badgeLabel);
                        const rowNote = rowVerified ? tr(slot.notes) : tr(slotSafety.reason);
                        const badgeTone = rowVerified
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
                          : slotSafety.auditStatus === 'OUTDATED' || slotSafety.auditStatus === 'CONFLICTING'
                            ? 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200'
                            : 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200';

                        return (
                          <>
                      <td className="px-3 py-3 font-medium text-slate-900 dark:text-white">
                        {tr(slot.label)}
                        {rowNote ? (
                          <p className="mt-0.5 text-[11px] font-normal text-slate-500 dark:text-slate-400">
                            {rowNote}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-3 py-3">{dimensionText}</td>
                      <td className="px-3 py-3">{sizeText}</td>
                      <td className="px-3 py-3">{dpiFormatText}</td>
                      <td className="px-3 py-3">{nameDateText}</td>
                      <td className="px-3 py-3">
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeTone}`}>
                          {badgeLabel}
                        </span>
                      </td>
                          </>
                        );
                      })()}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              {tr('In conservative safe mode, unverified, outdated, and conflicting specifications are suppressed from automatic defaults. Always confirm final values in your active official notification or portal instructions before submitting.')}
            </p>
          </section>


          {examData ? (
            <ExamKitRichSections
              exam={exam}
              examData={examData}
              hasPageContent={Boolean(pageContent)}
              rulesVerified={rulesVerified}
            />
          ) : null}

          {/* Overview + Desktop Sidebar with Guide Summary */}
          {!pageContent ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {ui.aboutExamTitle || `About ${exam.name} Photo & Signature Rules`}
                </h2>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {(Array.isArray(examData?.overview) && examData.overview.length > 0
                    ? examData.overview
                    : rulesVerified && Array.isArray(exam.overview) && exam.overview.length > 0
                      ? exam.overview
                      : examContent.overview
                  ).map((p, idx) => (
                    <p key={idx}>{sanitizeUnverifiedExamText(p, rulesVerified)}</p>
                  ))}
                </div>

                {!(examData?.applicationSteps?.length > 0) ? (
                  <>
                    <h3 className="mt-6 text-base font-bold text-slate-900 dark:text-white">
                      {ui.howToTitle || `How to Prepare ${exam.name} Files`}
                    </h3>
                    <ol className="workspace-steps mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {examContent.guideSteps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </>
                ) : null}
              </section>

              {!(examData?.commonRejectionReasons?.length > 0) ? (
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {ui.rejectionsTitle || 'Common Rejection Reasons & Fixes'}
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {examContent.rejectionReasons.map((item) => (
                    <div
                      key={item.reason}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50"
                    >
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {item.reason}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {item.fix}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
              ) : null}

              {/* FAQs Accordion (rendered only if ExamKitRichSections did not already render #faqs) */}
              {!(examData?.faqs?.length > 0) ? (
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {exam.name} {ui.faqsTitle || 'Frequently Asked Questions'}
                </h2>
                <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
                  {examContent.FAQs.map((faq, index) => {
                    const isOpen = openFaq === index;
                    return (
                      <div key={faq.question} className="py-3 first:pt-0 last:pb-0">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaq(isOpen ? -1 : index)}
                          className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left text-sm font-semibold text-slate-900 hover:text-indigo-700 dark:text-white dark:hover:text-indigo-400"
                        >
                          <span>{faq.question}</span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        <p
                          hidden={!isOpen}
                          className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300"
                        >
                          {faq.answer}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
              ) : null}

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  About This Tool &amp; Why We Built It
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  We built this browser-local {exam.name} tool so Indian applicants never have to upload sensitive passport photographs, signatures, or Aadhaar/certificate scans to unknown servers or pay cyber cafes for simple KB and pixel adjustments. Every operation runs locally inside your browser RAM and can be verified offline anytime.
                </p>
              </section>
            </div>

            {/* Sidebar Column (Related Exams + Related Blog Guides) */}
            <div className="space-y-6 lg:col-span-4">
              {relevantGuides.length > 0 ? (
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {tr("Related Step-by-Step Guides")}
                  </h2>
                  <ul className="mt-3 space-y-2">
                    {relevantGuides.map((g) => (
                      <li key={g.slug}>
                        <Link
                          to={`/blog/${g.slug}`}
                          className="block rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-800 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200"
                        >
                          {tr.route('/blog/' + g.slug, g.title)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
              {relatedExams.length > 0 ? (
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {ui.relatedExams || 'Related Exam Kits'}
                  </h2>
                  <ul className="mt-3 space-y-2">
                    {relatedExams.map((rel) => (
                      <li key={rel.slug}>
                        <Link
                          to={rel.canonicalPath}
                          className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-800 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:border-indigo-700"
                        >
                          <span>{tr.route(rel.canonicalPath, `${rel.name} Kit`)}</span>
                          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

            </div>
          </div>
          ) : null}
        </>
      ) : null}

      {/* Standalone Tool Editorial Content (300+ words) */}
      {pageContent ? (
        <PageContentSections
          content={pageContent}
          localize={localizePageContent || ['custom-kb-resizer', 'batch-resizer', 'dpi-changer'].includes(toolId)}
          showRuleStatus={Boolean(exam)}
          rulesVerified={rulesVerified}
          rulesLastVerified={rulesVerified ? ruleSummary?.rulesLastVerified : null}
          recentChanges={ruleSummary?.rules?.flatMap((rule) =>
            (rule.changeLog || []).map((change) => ({
              date: change.date,
              label: rule.label,
              reason: change.reason || `${change.from} → ${change.to}`,
              sourceUrl: rule.sourceUrl,
            }))
          ) || []}
        />
      ) : null}

      {toolEditorial && !pageContent ? (
        <>
          <ToolEditorialSection content={toolEditorial} localize={localizePageContent} />
          {isPhotoOrSigTool ? <HomePhotoSvgGuide translate={localizePageContent ? tr : undefined} /> : null}
          {nextStepTools.length > 0 ? (
            <section className="rounded-2xl border border-slate-200 bg-indigo-50/50 p-5 shadow-sm dark:border-slate-800 dark:bg-indigo-950/20 sm:p-6">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {tr("Next Step (100% Local Workflow)")}
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {tr("Continue preparing your application files directly in your browser without uploading anything.")}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {nextStepTools.map((next) => (
                  <Link
                    key={next.to}
                    to={next.to}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300"
                  >
                    <span>{tr.route(next.to, next.label)}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
          {relevantGuides.length > 0 ? (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {tr("Related Step-by-Step Guides")}
              </h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {relevantGuides.map((g) => (
                  <Link
                    key={g.slug}
                    to={`/blog/${g.slug}`}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-800 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200"
                  >
                    {tr.route('/blog/' + g.slug, g.title)}
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </>
      ) : null}

      {/* Feedback & Social Share */}
      <ToolFeedbackAndShare
        toolId={toolId}
        shareTitle={title}
        sharePath={canonicalPath}
      />

      {siblingTools.length > 0 ? (
        <aside className="workspace-links rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {layoutLabels?.relatedInCategory || tr('Related in Category')}
            </span>
            <button
              type="button"
              aria-expanded={categoryLinksOpen}
              onClick={() => setCategoryLinksOpen((v) => !v)}
              className="text-[11px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              {categoryLinksOpen ? layoutLabels?.hide || tr('Hide') : layoutLabels?.show || tr('Show')}
            </button>
          </div>
          {categoryLinksOpen ? (
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 text-sm">
              {siblingTools.map((sib) => (
                <li key={sib.route}>
                  <Link
                    to={sib.href || sib.route}
                    className="block rounded-lg px-2 py-1.5 text-slate-700 hover:bg-slate-50 hover:text-indigo-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                  >
                    {tr.route(sib.href || sib.route, sib.title)}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </aside>
      ) : null}

      {/* Related Internal Links */}
      {relatedToolLinks.length > 0 ? (
        <RelatedToolsBar title={layoutLabels?.relatedUtilities || tr('Related Utilities')} links={relatedToolLinks} />
      ) : null}
    </div>
  );
}
