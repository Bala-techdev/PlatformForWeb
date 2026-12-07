import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import presetsData from '../data/presets.json';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import { ExamKitWorkspace } from '../components/ExamKitWorkspace.jsx';
import { RelatedToolsBar } from '../components/RelatedToolsBar.jsx';
import { SITE_ORIGIN } from '../config/siteConfig.js';
import NotFoundPage from './NotFoundPage.jsx';

export default function PresetPage() {
  const { slug } = useParams();
  const preset = presetsData.presets.find((item) => item.slug === slug);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  if (!preset) {
    return <NotFoundPage />;
  }

  const isVerified = preset.verificationStatus === 'verified';
  const seoTitle = `${preset.name} Photo, Signature & Document Resizer | ExamSnap`;
  const seoDescription = `Resize and verify ${preset.fullName} photos, signatures, and documents 100% locally in your browser with exact pixel and KB checks.`;

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Exam Kits',
          item: `${SITE_ORIGIN}/exam-kits`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: preset.name,
          item: `${SITE_ORIGIN}/exam-kits/${preset.slug}`,
        },
      ],
    },
    ...(Array.isArray(preset.FAQs) && preset.FAQs.length > 0
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: preset.FAQs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          },
        ]
      : []),
  ];

  return (
    <>
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        path={`/exam-kits/${preset.slug}`}
        structuredData={structuredData}
      />

      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/exam-kits"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>All Exam Kits</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>100% Client-Side • Zero Upload</span>
          </span>
        </div>

        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              {preset.category}
            </span>
            {isVerified ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Verified ({preset.notificationYear})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Unverified — Confirm with Official Notice
              </span>
            )}
            <span className="text-xs text-slate-500">
              Last checked: {preset.lastVerified}
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {preset.fullName}
          </h1>
          <p className="mt-2 text-sm text-slate-600">{preset.verificationNote}</p>

          <div className="mt-3">
            <a
              href={preset.officialSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
            >
              <span>Official Source: {preset.officialSourceUrl}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </header>

        <AdSlot label="Advertisement (Header Slot)" />

        <ExamKitWorkspace preset={preset} />

        {/* Specification Table */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900">
            {preset.name} Document Specifications
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                  <th className="px-3 py-2.5 font-semibold">Document Type</th>
                  <th className="px-3 py-2.5 font-semibold">Pixels (W &times; H)</th>
                  <th className="px-3 py-2.5 font-semibold">Target KB</th>
                  <th className="px-3 py-2.5 font-semibold">DPI</th>
                  <th className="px-3 py-2.5 font-semibold">Name &amp; Date</th>
                  <th className="px-3 py-2.5 font-semibold">Format</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {preset.slots.map((slot) => (
                  <tr key={slot.id}>
                    <td className="px-3 py-3 font-medium text-slate-900">
                      {slot.label}
                      {slot.notes ? (
                        <p className="mt-0.5 text-[11px] font-normal text-slate-500">
                          {slot.notes}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-3 py-3 font-mono">
                      {slot.widthPx} &times; {slot.heightPx}
                    </td>
                    <td className="px-3 py-3">
                      {slot.minKB} &ndash; {slot.maxKB} KB
                    </td>
                    <td className="px-3 py-3">{slot.dpi}</td>
                    <td className="px-3 py-3">
                      {slot.requiresNameDate ? 'Recommended / Optional' : 'Optional'}
                    </td>
                    <td className="px-3 py-3">{slot.outputFormat}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <AdSlot label="Advertisement (Mid-Content Slot)" />

        {/* Exam Guide & FAQ Accordion */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              How to Prepare {preset.name} Files
            </h2>
            <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-slate-700">
              {preset.guideSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              {preset.name} Frequently Asked Questions
            </h2>
            <div className="mt-4 divide-y divide-slate-200">
              {preset.FAQs.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div key={faq.question} className="py-3 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : index)}
                      className="flex w-full items-center justify-between gap-3 text-left text-sm font-semibold text-slate-900 hover:text-indigo-700"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen ? (
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {faq.answer}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <RelatedToolsBar
          links={[
            {
              to: '/exam-checklist',
              label: 'Exam Document Checklist',
              description: 'Track completion & download an A4 checklist PDF',
            },
            {
              to: '/signature-cleaner',
              label: 'Signature Background Cleaner',
              description: 'Whiten scanned paper background before resizing',
            },
            {
              to: '/photo-background',
              label: 'Photo Background Tools',
              description: 'Clean plain backgrounds or replace with white/light grey',
            },
          ]}
        />
      </div>
    </>
  );
}
