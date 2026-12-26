import { liveOnly } from '../utils/imageReview.js';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Archive, Camera, CheckCircle2, ExternalLink, Fingerprint, PenTool } from 'lucide-react';
import { ImageEditorPanel, createInitialSlotState } from './ImageEditorPanel.jsx';
import { createBatchZipBlob } from '../utils/batchProcessor.js';
import { triggerBlobDownload } from '../utils/download.js';
import { buildCustomPresetQuery } from '../utils/customPresetQuery.js';
import { TAMIL_INSTRUCTIONS_BY_SLUG, buildExamRequirementRecord, buildKitManifestText } from '../utils/examRequirementSchema.js';
import { markExamChecklistSlotReady } from '../utils/examTracker.js';

const MODE_ICONS = {
  photo: Camera,
  signature: PenTool,
  thumb: Fingerprint,
};

/**
 * Reusable ExamKitWorkspace supporting Photo, Signature, and Left Thumb Impression slots
 * backed by a single unified image processing engine.
 */
export function ExamKitWorkspace({ preset }) {
  const { state: navigation } = useLocation();
  const [activeSlotId, setActiveSlotId] = useState(preset.slots[0]?.id || 'photo');
  const [zipBusy, setZipBusy] = useState(false);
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

  const updateActiveSlotState = (patch) => {
    if (patch?.output?.inRange && patch.output.width === activeSlot.widthPx && patch.output.height === activeSlot.heightPx) {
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

  const verifiedCount = preset.slots.filter((slot) => {
    const st = slotStates[slot.id];
    return (
      st?.output?.inRange &&
      st.output.width === slot.widthPx &&
      st.output.height === slot.heightPx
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
      const record = buildExamRequirementRecord(preset);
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

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Document modes">
          {preset.slots.map((slot) => {
            const Icon = MODE_ICONS[slot.documentType] || Camera;
            const isActive = slot.id === activeSlot.id;
            const slotState = slotStates[slot.id];
            const isVerified =
              slotState?.output?.inRange &&
              slotState.output.width === slot.widthPx &&
              slotState.output.height === slot.heightPx;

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
                <span>{slot.label}</span>
                {isVerified ? (
                  <CheckCircle2
                    className="h-4 w-4 text-emerald-600"
                    aria-label="Matches preset settings (confirm official rule)"
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/custom-kb-resizer${buildCustomPresetQuery({
              widthPx: activeSlot.widthPx,
              heightPx: activeSlot.heightPx,
              minKB: activeSlot.minKB,
              maxKB: activeSlot.maxKB,
              dpi: activeSlot.dpi,
              outputFormat: activeSlot.outputFormat || 'JPG',
            })}`}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open Slot in Custom Resizer</span>
          </Link>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {verifiedCount} of {preset.slots.length} files prepared
          </span>
          {readyOutputs.length >= 2 ? (
            <button
              type="button"
              disabled={zipBusy}
              onClick={handleDownloadKitZip}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-60"
            >
              <Archive className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{zipBusy ? 'Zipping...' : `Download Kit ZIP (${readyOutputs.length})`}</span>
            </button>
          ) : null}
        </div>
      </div>

      {TAMIL_INSTRUCTIONS_BY_SLUG[preset.slug] ? (
        <p lang="ta" className="mb-4 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-indigo-900 dark:border-indigo-900/70 dark:bg-indigo-950/40 dark:text-indigo-200">
          {TAMIL_INSTRUCTIONS_BY_SLUG[preset.slug]}
        </p>
      ) : null}

      {activeSlot.documentType === 'photo' && liveOnly(preset.slug) ?
        <p role="note">Use live capture inside the official portal when required. A saved photo cannot replace it. Other document slots remain available.</p> :
      <ImageEditorPanel
        transfer={navigation?.transfer}
        examSlug={preset.slug}
        title={activeSlot.label}
        documentType={activeSlot.documentType}
        targetWidthPx={activeSlot.widthPx}
        targetHeightPx={activeSlot.heightPx}
        minKB={activeSlot.minKB}
        maxKB={activeSlot.maxKB}
        dpi={activeSlot.dpi}
        requiresNameDate={activeSlot.requiresNameDate}
        allowStamp={activeSlot.documentType === 'photo'}
        notes={activeSlot.notes}
        filePrefix={`${preset.slug}-${activeSlot.documentType}`}
        state={activeState}
        onStateChange={updateActiveSlotState}
      />}
    </section>
  );
}
