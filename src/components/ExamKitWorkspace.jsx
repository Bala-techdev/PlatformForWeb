import { useActiveWork } from '../hooks/useActiveWork.js';
import { useCopy } from '../locales/useCopy.js';
import { LanguageContext } from '../context/LanguageContext.jsx';
import { useContext, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  Archive,
  Camera,
  CheckCircle2,
  ExternalLink,
  Fingerprint,
  Info,
  PenTool,
} from 'lucide-react';
import { ImageEditorPanel, createInitialSlotState } from './ImageEditorPanel.jsx';
import { createBatchZipBlob } from '../utils/batchProcessor.js';
import { triggerBlobDownload } from '../utils/download.js';
import { buildCustomPresetQuery } from '../utils/customPresetQuery.js';
import {
  TAMIL_INSTRUCTIONS_BY_SLUG,
  buildExamRequirementRecord,
  buildKitManifestText,
} from '../utils/examRequirementSchema.js';
import { markExamChecklistSlotReady } from '../utils/examTracker.js';
import { liveOnly } from '../utils/imageReview.js';
import { getSlotSafeMode, validateManualSlotInput } from '../utils/examSafeMode.js';
import verifiedRulesData from '../data/verifiedRules.json';

const MODE_ICONS = {
  photo: Camera,
  signature: PenTool,
  thumb: Fingerprint,
};

function createEmptyManualDraft(slot) {
  return {
    widthPx: '',
    heightPx: '',
    minKB: '',
    maxKB: '',
    dpi: '',
    outputFormat: slot?.outputFormat === 'PNG' ? 'PNG' : 'JPG',
    requiresNameDate: false,
  };
}

/**
 * Reusable ExamKitWorkspace supporting Photo, Signature, and Left Thumb Impression slots
 * backed by a single unified image processing engine.
 *
 * F4 Conservative Safe Mode:
 * - Unverified, outdated, and conflicting exam specifications are NOT automatically
 *   prefilled as authoritative defaults.
 * - Live-capture-only portals (e.g. SSC / RRB photo slots) suppress static upload.
 * - Users enter exact requirements from their current official notification to unlock
 *   the full browser-local editor for that slot.
 * - Once a slot's rules pass strict verification in verifiedRules.json,
 *   getSlotSafeMode() automatically restores verified-official auto-prefill.
 */
export function ExamKitWorkspace({ preset }) {
  const tr = useCopy();
  const language = useContext(LanguageContext)?.language || 'en';
  const { state: navigation } = useLocation();
  const [activeSlotId, setActiveSlotId] = useState(preset.slots[0]?.id || 'photo');
  const [zipBusy, setZipBusy] = useState(false);
  const [manualDrafts, setManualDrafts] = useState(() => {
    const map = {};
    preset.slots.forEach((slot) => {
      map[slot.id] = createEmptyManualDraft(slot);
    });
    return map;
  });
  const [appliedManualSpecs, setAppliedManualSpecs] = useState({});
  const [manualErrors, setManualErrors] = useState({});
  const [slotStates, setSlotStates] = useState(() => {
    const initial = {};
    preset.slots.forEach((slot) => {
      initial[slot.id] = createInitialSlotState(slot);
    });
    return initial;
  });

  // Reset slot states cleanly when navigating between different exam presets or unmounting
  const slotStatesRef = useRef(slotStates);
  useEffect(() => {
    slotStatesRef.current = slotStates;
  }, [slotStates]);

  useEffect(() => {
    return () => {
      Object.values(slotStatesRef.current).forEach((entry) => {
        if (entry?.source?.revoke) entry.source.revoke();
        if (entry?.output?.previewUrl) URL.revokeObjectURL(entry.output.previewUrl);
      });
    };
  }, []);

  useEffect(() => {
    setActiveSlotId(preset.slots[0]?.id || 'photo');
    setAppliedManualSpecs({});
    setManualErrors({});
    const nextDrafts = {};
    preset.slots.forEach((slot) => {
      nextDrafts[slot.id] = createEmptyManualDraft(slot);
    });
    setManualDrafts(nextDrafts);
    setSlotStates((prev) => {
      Object.values(prev).forEach((entry) => {
        if (entry?.source?.revoke) entry.source.revoke();
        if (entry?.output?.previewUrl) URL.revokeObjectURL(entry.output.previewUrl);
      });
      const next = {};
      preset.slots.forEach((slot) => {
        next[slot.id] = createInitialSlotState(slot);
      });
      return next;
    });
  }, [preset.slug]);

  const activeSlot =
    preset.slots.find((slot) => slot.id === activeSlotId) || preset.slots[0];
  const activeState = slotStates[activeSlot.id] || createInitialSlotState(activeSlot);
  const activeSafety = getSlotSafeMode(preset.slug, activeSlot, verifiedRulesData);
  const isLivePhotoBlocked =
    activeSlot.documentType === 'photo' &&
    (liveOnly(preset.slug) || activeSafety.mode === 'live-capture-only');

  const appliedSpecForActive = activeSafety.allowAutoPrefill
    ? {
        widthPx: activeSlot.widthPx,
        heightPx: activeSlot.heightPx,
        minKB: activeSlot.minKB,
        maxKB: activeSlot.maxKB,
        dpi: activeSlot.dpi || 200,
        outputFormat: activeSlot.outputFormat || 'JPG',
        requiresNameDate: Boolean(activeSlot.requiresNameDate),
      }
    : appliedManualSpecs[activeSlot.id] || null;

  const updateActiveSlotState = (patch) => {
    if (
      appliedSpecForActive &&
      patch?.output?.inRange &&
      patch.output.width === appliedSpecForActive.widthPx &&
      patch.output.height === appliedSpecForActive.heightPx
    ) {
      markExamChecklistSlotReady(preset.slug, activeSlot.documentType, {
        width: patch.output.width,
        height: patch.output.height,
        bytes: patch.output.blob?.size || patch.output.actualBytes || null,
      });
    }
    setSlotStates((prev) => ({
      ...prev,
      [activeSlot.id]: {
        ...(prev[activeSlot.id] || createInitialSlotState(activeSlot)),
        ...patch,
      },
    }));
  };

  const getEffectiveTarget = (slot) => {
    const safety = getSlotSafeMode(preset.slug, slot, verifiedRulesData);
    if (safety.allowAutoPrefill) return slot;
    return appliedManualSpecs[slot.id] || null;
  };

  const preparedCount = preset.slots.filter((slot) => {
    const st = slotStates[slot.id];
    const target = getEffectiveTarget(slot);
    return (
      target &&
      st?.output?.inRange &&
      st.output.width === target.widthPx &&
      st.output.height === target.heightPx
    );
  }).length;

  const readyOutputs = preset.slots
    .map((slot) => {
      const out = slotStates[slot.id]?.output;
      if (!out?.blob || !out.inRange) return null;
      const ext = out.formatLabel === 'PNG' ? 'png' : 'jpg';
      return {
        output: {
          blob: out.blob,
          outputFileName: `${preset.slug}-${slot.documentType}.${ext}`,
        },
      };
    })
    .filter(Boolean);

  const handleDownloadKitZip = async () => {
    if (readyOutputs.length === 0) return;
    setZipBusy(true);
    try {
      const record = buildExamRequirementRecord(preset, verifiedRulesData);
      const manifestText = buildKitManifestText(record, readyOutputs);
      const manifestEntry = {
        output: {
          blob: new Blob([manifestText], { type: 'text/plain;charset=utf-8' }),
          outputFileName: `${preset.slug}-checklist.txt`,
        },
      };
      const zipRes = await createBatchZipBlob([...readyOutputs, manifestEntry]);
      triggerBlobDownload(zipRes.blob, `${preset.slug}-exam-kit.zip`);
    } finally {
      setZipBusy(false);
    }
  };

  const handleApplyManualSpec = (e) => {
    e.preventDefault();
    const draft = manualDrafts[activeSlot.id] || createEmptyManualDraft(activeSlot);
    const check = validateManualSlotInput(draft);
    if (!check.valid) {
      setManualErrors((prev) => ({ ...prev, [activeSlot.id]: check.errors }));
      return;
    }
    setManualErrors((prev) => ({ ...prev, [activeSlot.id]: [] }));
    setAppliedManualSpecs((prev) => ({ ...prev, [activeSlot.id]: check.config }));
  };

  const handleResetManualSpec = () => {
    setAppliedManualSpecs((prev) => {
      const next = { ...prev };
      delete next[activeSlot.id];
      return next;
    });
    setManualErrors((prev) => ({ ...prev, [activeSlot.id]: [] }));
  };

  const activeDraft = manualDrafts[activeSlot.id] || createEmptyManualDraft(activeSlot);
  const hasManualDraftInput = Object.values(manualDrafts).some(
    (d) =>
      d &&
      (String(d.widthPx || '').trim() !== '' ||
        String(d.heightPx || '').trim() !== '' ||
        String(d.minKB || '').trim() !== '' ||
        String(d.maxKB || '').trim() !== '' ||
        String(d.dpi || '').trim() !== '' ||
        Boolean(d.requiresNameDate))
  );
  const hasSlotFilesOrOutputs = Object.values(slotStates).some(
    (st) => Boolean(st?.source || st?.output || st?.processing)
  );
  const hasAppliedManual = Object.keys(appliedManualSpecs).length > 0;
  useActiveWork(
    `exam-kit-${preset.slug}`,
    zipBusy || hasManualDraftInput || hasAppliedManual || hasSlotFilesOrOutputs,
    zipBusy ? 'processing' : hasSlotFilesOrOutputs ? 'image-editor' : 'exam-progress'
  );
  const activeErrors = manualErrors[activeSlot.id] || [];
  const customResizerHref = activeSafety.allowAutoPrefill
    ? `/custom-kb-resizer${buildCustomPresetQuery({
        widthPx: activeSlot.widthPx,
        heightPx: activeSlot.heightPx,
        minKB: activeSlot.minKB,
        maxKB: activeSlot.maxKB,
        dpi: activeSlot.dpi,
        outputFormat: activeSlot.outputFormat || 'JPG',
      })}`
    : '/custom-kb-resizer';

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={tr('Document modes')}>
          {preset.slots.map((slot) => {
            const Icon = MODE_ICONS[slot.documentType] || Camera;
            const isActive = slot.id === activeSlot.id;
            const slotState = slotStates[slot.id];
            const target = getEffectiveTarget(slot);
            const passedTechnicalCheck = Boolean(
              target &&
                slotState?.output?.inRange &&
                slotState.output.width === target.widthPx &&
                slotState.output.height === target.heightPx
            );

            return (
              <button
                key={slot.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveSlotId(slot.id)}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tr(slot.label)}</span>
                {passedTechnicalCheck ? (
                  <CheckCircle2
                    className="h-4 w-4 text-emerald-600"
                    aria-label={tr('Technical file check passed (confirm official rule)')}
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={customResizerHref}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {activeSafety.allowAutoPrefill
                ? tr('Open Slot in Custom Resizer')
                : tr('Open Manual Custom KB Resizer')}
            </span>
          </Link>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {tr('{count} of {total} files prepared', { count: preparedCount, total: preset.slots.length })}
          </span>
          {readyOutputs.length >= 2 ? (
            <button
              type="button"
              disabled={zipBusy}
              onClick={handleDownloadKitZip}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-60"
            >
              <Archive className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{zipBusy ? tr('Zipping...') : tr('Download Kit ZIP ({count})', { count: readyOutputs.length })}</span>
            </button>
          ) : null}
        </div>
      </div>

      {language === 'ta' && TAMIL_INSTRUCTIONS_BY_SLUG[preset.slug] ? (
        <p
          lang="ta"
          className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-indigo-900 dark:border-indigo-900/70 dark:bg-indigo-950/40 dark:text-indigo-200"
        >
          {TAMIL_INSTRUCTIONS_BY_SLUG[preset.slug]}
        </p>
      ) : null}

      {isLivePhotoBlocked ? (
        <div
          role="note"
          className="space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100"
        >
          <p className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            {tr('Live photograph capture required — static upload preset suppressed')}
          </p>
          <p>
            {tr('Use live capture inside the official portal when required. A saved photo cannot replace it. Other document slots remain available.')}
          </p>
          {preset.officialSourceUrl ? (
            <a
              href={preset.officialSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
            >
              {tr('Open Official Portal')}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      ) : !appliedSpecForActive ? (
        <form
          onSubmit={handleApplyManualSpec}
          className={`space-y-4 rounded-xl border p-4 sm:p-5 ${
            activeSafety.auditStatus === 'CONFLICTING'
              ? 'border-amber-300 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/30'
              : 'border-slate-200 bg-slate-50/80 dark:border-slate-700 dark:bg-slate-800/40'
          }`}
        >
          <div className="space-y-1 text-xs">
            <p className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
              {activeSafety.auditStatus === 'CONFLICTING' ? (
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              ) : (
                <Info className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              )}
              <span>{tr(activeSafety.badgeLabel)}</span>
            </p>
            <p className="text-slate-700 dark:text-slate-300">{tr(activeSafety.reason)}</p>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              {tr('Safe mode does not prefill unverified {name} pixel dimensions or KB ranges. Enter the values from your current official notification to open the local editor.', { name: preset.name })}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {tr('Width (px)')} *
              <input
                type="number"
                min={32}
                max={4000}
                step={1}
                required
                placeholder={tr('e.g. from notice')}
                value={activeDraft.widthPx}
                onChange={(e) =>
                  setManualDrafts((prev) => ({
                    ...prev,
                    [activeSlot.id]: { ...activeDraft, widthPx: e.target.value },
                  }))
                }
                className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {tr('Height (px)')} *
              <input
                type="number"
                min={32}
                max={4000}
                step={1}
                required
                placeholder={tr('e.g. from notice')}
                value={activeDraft.heightPx}
                onChange={(e) =>
                  setManualDrafts((prev) => ({
                    ...prev,
                    [activeSlot.id]: { ...activeDraft, heightPx: e.target.value },
                  }))
                }
                className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {tr('Min KB')}
              <input
                type="number"
                min={0}
                max={10000}
                step="any"
                placeholder={tr('Optional')}
                value={activeDraft.minKB}
                onChange={(e) =>
                  setManualDrafts((prev) => ({
                    ...prev,
                    [activeSlot.id]: { ...activeDraft, minKB: e.target.value },
                  }))
                }
                className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {tr('Max KB')} *
              <input
                type="number"
                min={1}
                max={10000}
                step="any"
                required
                placeholder={tr('e.g. from notice')}
                value={activeDraft.maxKB}
                onChange={(e) =>
                  setManualDrafts((prev) => ({
                    ...prev,
                    [activeSlot.id]: { ...activeDraft, maxKB: e.target.value },
                  }))
                }
                className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {tr('DPI')}
              <input
                type="number"
                min={72}
                max={600}
                step={1}
                placeholder={tr('Default 200')}
                value={activeDraft.dpi}
                onChange={(e) =>
                  setManualDrafts((prev) => ({
                    ...prev,
                    [activeSlot.id]: { ...activeDraft, dpi: e.target.value },
                  }))
                }
                className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {tr('Format')}
              <select
                value={activeDraft.outputFormat}
                onChange={(e) =>
                  setManualDrafts((prev) => ({
                    ...prev,
                    [activeSlot.id]: { ...activeDraft, outputFormat: e.target.value },
                  }))
                }
                className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="JPG">JPG</option>
                <option value="PNG">PNG</option>
              </select>
            </label>
          </div>

          {activeSlot.documentType === 'photo' ? (
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={Boolean(activeDraft.requiresNameDate)}
                onChange={(e) =>
                  setManualDrafts((prev) => ({
                    ...prev,
                    [activeSlot.id]: { ...activeDraft, requiresNameDate: e.target.checked },
                  }))
                }
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
              <span>{tr('My active notification asks for a Name & Date strip on the photo')}</span>
            </label>
          ) : null}

          {activeErrors.length > 0 ? (
            <ul role="alert" className="list-disc space-y-0.5 pl-5 text-xs font-medium text-rose-700 dark:text-rose-300">
              {activeErrors.map((msg) => (
                <li key={msg}>{tr(msg)}</li>
              ))}
            </ul>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              {tr('Apply Manual Requirements')}
            </button>
            {preset.officialSourceUrl ? (
              <a
                href={preset.officialSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {tr('Open Official Portal')}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </form>
      ) : (
        <div className="space-y-3">
          {!activeSafety.allowAutoPrefill ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
              <span>
                {tr('Using your manual values:')}{' '}
                <strong>
                  {appliedSpecForActive.widthPx}×{appliedSpecForActive.heightPx} px •{' '}
                  {appliedSpecForActive.minKB}–{appliedSpecForActive.maxKB} KB •{' '}
                  {appliedSpecForActive.dpi} DPI {appliedSpecForActive.outputFormat}
                </strong>{' '}
                {tr('(confirm against active official notice)')}
              </span>
              <button
                type="button"
                onClick={handleResetManualSpec}
                className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
              >
                {tr('Edit requirements')}
              </button>
            </div>
          ) : null}
          <ImageEditorPanel
            transfer={navigation?.transfer}
            examSlug={preset.slug}
            title={tr(activeSlot.label)}
            documentType={activeSlot.documentType}
            targetWidthPx={appliedSpecForActive.widthPx}
            targetHeightPx={appliedSpecForActive.heightPx}
            minKB={appliedSpecForActive.minKB}
            maxKB={appliedSpecForActive.maxKB}
            dpi={appliedSpecForActive.dpi}
            outputFormat={appliedSpecForActive.outputFormat}
            requiresNameDate={appliedSpecForActive.requiresNameDate}
            allowStamp={activeSlot.documentType === 'photo'}
            notes={tr(activeSafety.allowAutoPrefill ? activeSlot.notes : activeSafety.reason)}
            filePrefix={`${preset.slug}-${activeSlot.documentType}`}
            state={activeState}
            onStateChange={updateActiveSlotState}
          />
        </div>
      )}
    </section>
  );
}
