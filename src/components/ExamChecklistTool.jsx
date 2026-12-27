import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  ExternalLink,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { EXAMS } from '../data/exams.js';
import verifiedRulesData from '../data/verifiedRules.json';
import {
  EXAM_APPLICATION_DEFAULT_ITEMS,
  EXAM_DAY_DEFAULT_ITEMS,
  EXAM_SPECIFIC_CHECKLISTS,
} from '../data/examChecklistExtras.js';
import {
  formatSafeSlotSummary,
  getSlotSafeMode,
  sanitizeUnverifiedExamText,
} from '../utils/examSafeMode.js';
import { getExamRuleSummary } from '../utils/ruleVerification.js';
import { buildChecklistPdf } from '../utils/pdfProcessor.js';
import { triggerBlobDownload } from '../utils/download.js';
import { readCompatStorage, removeCompatStorage, writeCompatStorage } from '../utils/localStorageCompat.js';

const STORAGE_PREFIX = 'formzilo.checklist.';
const LEGACY_STORAGE_PREFIX = 'examsnap.checklist.';

function buildItemsForPreset(preset, ruleSummary) {
  const isVerified = ruleSummary?.overallStatus === 'verified';
  const slotItems = preset.slots.map((slot) => {
    const safety = getSlotSafeMode(preset.slug, slot, verifiedRulesData);
    const verifiedDetail = `${slot.widthPx} × ${slot.heightPx} px • ${slot.minKB}–${slot.maxKB} KB • ${slot.dpi} DPI • ${slot.outputFormat}${
      slot.requiresNameDate ? ' • Name & Date Strip recommended' : ''
    }${slot.notes ? ` — ${slot.notes}` : ''}`;
    return {
      id: `slot-${slot.id}`,
      title: `${slot.label} (${slot.documentType.toUpperCase()})`,
      detail: safety.allowAutoPrefill
        ? verifiedDetail
        : formatSafeSlotSummary(preset.slug, slot, verifiedRulesData),
      unverified: !safety.allowAutoPrefill,
      badgeLabel: safety.allowAutoPrefill ? 'Verified' : safety.mode === 'live-capture-only' ? 'Live capture — check notice' : 'Confirm in notice',
    };
  });

  const guideItems = preset.guideSteps.map((step, idx) => ({
    id: `guide-${idx}`,
    title: `Step ${idx + 1}`,
    detail: sanitizeUnverifiedExamText(step, isVerified),
    unverified: !isVerified,
    badgeLabel: isVerified ? 'Verified' : 'Confirm in notice',
  }));

  const specific = EXAM_SPECIFIC_CHECKLISTS[preset.slug];
  const appList = specific?.application || EXAM_APPLICATION_DEFAULT_ITEMS;
  const dayList = specific?.examDay || EXAM_DAY_DEFAULT_ITEMS;

  const applicationItems = appList.map((txt, idx) => ({
    id: `app-${idx}`,
    title: `Application Document ${idx + 1} (Confirm in notice)`,
    detail: txt,
    unverified: true,
    badgeLabel: 'Confirm in notice',
  }));

  const examDayItems = dayList.map((txt, idx) => ({
    id: `examday-${idx}`,
    title: `Exam Day Item ${idx + 1} (Confirm in notice)`,
    detail: txt,
    unverified: true,
    badgeLabel: 'Confirm in notice',
  }));

  return [...slotItems, ...applicationItems, ...examDayItems, ...guideItems];
}

function loadSavedChecks(slug) {
  try {
    const raw = readCompatStorage(`${STORAGE_PREFIX}${slug}`, `${LEGACY_STORAGE_PREFIX}${slug}`);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Exam Document Checklist Generator with local completion tracking,
 * Printable View, and downloadable A4 PDF export.
 */
export function ExamChecklistTool() {
  const presets = EXAMS;
  const [selectedSlug, setSelectedSlug] = useState(presets[0]?.slug || 'tnpsc');
  const [checkedMap, setCheckedMap] = useState(() => loadSavedChecks(presets[0]?.slug || 'tnpsc'));
  const [pdfBusy, setPdfBusy] = useState(false);
  const [pdfError, setPdfError] = useState('');

  const preset = useMemo(
    () => presets.find((p) => p.slug === selectedSlug) || presets[0],
    [presets, selectedSlug]
  );

  useEffect(() => {
    setCheckedMap(loadSavedChecks(preset.slug));
    setPdfError('');
  }, [preset.slug]);

  const ruleSummary = useMemo(
    () => getExamRuleSummary(preset.slug, verifiedRulesData),
    [preset.slug]
  );

  const checklistItems = useMemo(
    () =>
      buildItemsForPreset(preset, ruleSummary).map((item) => ({
        ...item,
        checked: Boolean(checkedMap[item.id]),
      })),
    [preset, ruleSummary, checkedMap]
  );

  const toggleItem = (id) => {
    setCheckedMap((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      writeCompatStorage(
        `${STORAGE_PREFIX}${preset.slug}`,
        JSON.stringify(next),
        `${LEGACY_STORAGE_PREFIX}${preset.slug}`
      );
      return next;
    });
  };

  const resetChecklist = () => {
    setCheckedMap({});
    removeCompatStorage(`${STORAGE_PREFIX}${preset.slug}`, `${LEGACY_STORAGE_PREFIX}${preset.slug}`);
  };

  const handleDownloadPdf = async () => {
    setPdfBusy(true);
    setPdfError('');
    try {
      const res = await buildChecklistPdf(preset, checklistItems);
      triggerBlobDownload(res.blob, `${preset.slug}-document-checklist.pdf`);
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : 'Failed to generate checklist PDF.');
    } finally {
      setPdfBusy(false);
    }
  };

  const isVerified = ruleSummary.overallStatus === 'verified';
  const completedCount = checklistItems.filter((i) => i.checked).length;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
        <div>
          <label htmlFor="checklist-exam-select" className="block text-xs font-semibold text-slate-700">
            Select Examination / Portal
          </label>
          <select
            id="checklist-exam-select"
            value={selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="mt-1.5 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900"
          >
            {presets.map((p) => {
              const pSummary = getExamRuleSummary(p.slug, verifiedRulesData);
              const pVerified = pSummary.overallStatus === 'verified';
              return (
                <option key={p.slug} value={p.slug}>
                  {p.name} — {p.category} ({pVerified ? 'Official source checked' : 'Confirm in notice'})
                </option>
              );
            })}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
            {completedCount} / {checklistItems.length} Completed
          </span>
          <button
            type="button"
            onClick={resetChecklist}
            data-no-print="true"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            data-no-print="true"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Printable View
          </button>
          <button
            type="button"
            disabled={pdfBusy}
            onClick={handleDownloadPdf}
            data-no-print="true"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{pdfBusy ? 'Generating PDF...' : 'Download Checklist PDF'}</span>
          </button>
        </div>
      </div>

      {pdfError ? (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          {pdfError}
        </div>
      ) : null}

      {/* Portal Verification & Official Source Banner */}
      <div
        className={`rounded-xl border p-4 text-xs ${
          isVerified
            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
            : 'border-amber-200 bg-amber-50/80 text-amber-900'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            {isVerified ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 text-amber-600" aria-hidden="true" />
            )}
            {preset.fullName} — {isVerified ? 'Rules backed by archived official evidence' : 'Unverified — confirm in active official notification'}
          </span>
          {isVerified && ruleSummary.rulesLastVerified ? (
            <span>
              Official Rules Reviewed: <strong>{ruleSummary.rulesLastVerified}</strong>
            </span>
          ) : (
            <span>
              Rule Status: <strong>Unverified (manual preparation)</strong>
            </span>
          )}
        </div>

        <p className="mt-1.5 leading-relaxed">
          {isVerified
            ? preset.verificationNote
            : 'Formzilo does not currently mark any rule for this application as officially verified. Use the official source link below to check current dimensions, file-size limits, DPI, format, live-capture rules, and required documents before preparing your files.'}
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-4">
          <a
            href={preset.officialSourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-indigo-700 hover:underline"
          >
            <span>Official Source: {preset.officialSourceUrl}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <Link
            to={`/exam-kits/${preset.slug}`}
            className="font-semibold text-slate-800 underline hover:text-indigo-700"
          >
            Open {preset.name} Image Kit &rarr;
          </Link>
        </div>
      </div>

      {/* Checklist Items */}
      <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {checklistItems.map((item) => (
          <li key={item.id} className="p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={item.checked}
                onChange={() => toggleItem(item.id)}
                className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-sm font-semibold ${
                      item.checked ? 'text-emerald-800 line-through' : 'text-slate-900'
                    }`}
                  >
                    {item.title}
                  </span>
                  {item.unverified ? (
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                      {item.badgeLabel || 'Confirm in notice'}
                    </span>
                  ) : (
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                      Verified
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.detail}</p>
              </div>
              <ClipboardCheck
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  item.checked ? 'text-emerald-600' : 'text-slate-300'
                }`}
                aria-hidden="true"
              />
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
