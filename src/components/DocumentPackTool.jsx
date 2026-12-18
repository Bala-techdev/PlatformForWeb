import { useEffect, useState } from 'react';
import { CheckCircle2, Download, Package, Upload } from 'lucide-react';
import { EXAMS } from '../data/exams.js';
import verifiedRulesData from '../data/verifiedRules.json';
import { getExamRuleSummary } from '../utils/ruleVerification.js';
import { RuleVerificationBadge } from './RuleVerificationBadge.jsx';
import { decodeImageToSource, processImageToTargetJpg } from '../utils/imageProcessor.js';
import { readCompatStorage, writeCompatStorage } from '../utils/localStorageCompat.js';

const PACK_PROGRESS_KEY = 'formzilo.docPackProgress.v1';
const LEGACY_PACK_PROGRESS_KEY = 'examsnap.docPackProgress.v1';

export function DocumentPackTool({ defaultExamSlug = 'tnpsc' }) {
  const [selectedSlug, setSelectedSlug] = useState(defaultExamSlug);
  const [packItems, setPackItems] = useState({});
  const [buildingZip, setBuildingZip] = useState(false);
  const [error, setError] = useState('');

  const exam = EXAMS.find((e) => e.slug === selectedSlug) || EXAMS[0];
  const ruleSummary = getExamRuleSummary(exam.slug, verifiedRulesData);

  const requiredSteps = [
    ...(exam.slots || []).map((slot) => ({
      id: slot.id,
      kind: 'image',
      label: slot.label,
      slot,
      accept: 'image/*',
      specText: `${slot.widthPx}×${slot.heightPx} px, ${slot.minKB}–${slot.maxKB} KB, ${slot.dpi} DPI JPG`,
    })),
    {
      id: 'id-proof',
      kind: 'pdf',
      label: 'Government ID Proof (Aadhaar / PAN / Voter ID)',
      accept: 'application/pdf,image/*',
      specText: 'Recommended PDF or JPG for verification',
    },
    {
      id: 'certificates',
      kind: 'pdf',
      label: 'Educational / Category Certificate PDF',
      accept: 'application/pdf,image/*',
      specText: 'Recommended consolidated PDF',
    },
  ];

  useEffect(() => {
    try {
      const saved = readCompatStorage(
        `${PACK_PROGRESS_KEY}:${exam.slug}`,
        `${LEGACY_PACK_PROGRESS_KEY}:${exam.slug}`
      );
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          setPackItems((prev) => ({ ...prev, ...parsed }));
        }
      }
    } catch {
      // ignore
    }
  }, [exam.slug]);

  const handleStepUpload = async (step, file) => {
    if (!file) return;
    setError('');
    try {
      if (step.kind === 'image' && step.slot) {
        const loaded = await decodeImageToSource(file);
        const result = await processImageToTargetJpg({
          source: loaded,
          cropPixels: { x: 0, y: 0, width: loaded.width, height: loaded.height },
          targetWidthPx: step.slot.widthPx,
          targetHeightPx: step.slot.heightPx,
          minKB: step.slot.minKB,
          maxKB: step.slot.maxKB,
          dpi: step.slot.dpi,
        });
        loaded.revoke?.();
        const bytes = new Uint8Array(await result.blob.arrayBuffer());
        const kb = Math.round((bytes.byteLength / 1024) * 10) / 10;
        const pass = kb >= step.slot.minKB && kb <= step.slot.maxKB;
        setPackItems((prev) => ({
          ...prev,
          [step.id]: {
            fileName: `${exam.slug}-${step.id}.jpg`,
            bytes,
            kb,
            pass,
            detail: `${step.slot.widthPx}×${step.slot.heightPx} px • ${kb} KB`,
          },
        }));
      } else {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const kb = Math.round((bytes.byteLength / 1024) * 10) / 10;
        setPackItems((prev) => ({
          ...prev,
          [step.id]: {
            fileName: `${exam.slug}-${step.id}-${file.name}`,
            bytes,
            kb,
            pass: true,
            detail: `${file.name} • ${kb} KB`,
          },
        }));
      }

      const meta = { [step.id]: { fileName: file.name, pass: true } };
      writeCompatStorage(
        `${PACK_PROGRESS_KEY}:${exam.slug}`,
        JSON.stringify(meta),
        `${LEGACY_PACK_PROGRESS_KEY}:${exam.slug}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to process ${step.label}`);
    }
  };

  const readyEntries = Object.values(packItems).filter((item) => item?.bytes);

  const handleDownloadPackZip = async () => {
    if (readyEntries.length === 0) return;
    setBuildingZip(true);
    try {
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      for (const item of readyEntries) {
        zip.file(item.fileName, item.bytes);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${exam.slug}-application-pack.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setBuildingZip(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-[240px] flex-1">
            <label htmlFor="pack-exam-select" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Choose Exam Application Pack
            </label>
            <select
              id="pack-exam-select"
              value={exam.slug}
              onChange={(e) => {
                setSelectedSlug(e.target.value);
                setPackItems({});
              }}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {EXAMS.map((ex) => (
                <option key={ex.slug} value={ex.slug}>
                  {ex.name} — {ex.fullName}
                </option>
              ))}
            </select>
          </div>

          <RuleVerificationBadge
            status={ruleSummary.overallStatus}
            sourceUrl={exam.officialSourceUrl}
            notificationYear={exam.notificationYear}
            rulesLastVerified={ruleSummary.rulesLastVerified}
            monitorLastChecked={ruleSummary.monitorLastChecked}
          />
        </div>

        {error ? <p className="text-xs font-medium text-rose-600">{error}</p> : null}

        <div className="space-y-3">
          {requiredSteps.map((step, index) => {
            const done = packItems[step.id];
            return (
              <div
                key={step.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Step {index + 1}: {step.label}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{step.specText}</p>
                  {done ? (
                    <p className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {done.detail}
                    </p>
                  ) : null}
                </div>

                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-300 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-300">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{done ? 'Replace File' : 'Process & Add'}</span>
                  <input
                    type="file"
                    accept={step.accept}
                    onChange={(e) => handleStepUpload(step, e.target.files?.[0])}
                    className="sr-only"
                  />
                </label>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <Package className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            <span>
              {readyEntries.length} / {requiredSteps.length} documents added to ZIP
            </span>
          </div>
          <button
            type="button"
            disabled={readyEntries.length === 0 || buildingZip}
            onClick={handleDownloadPackZip}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{buildingZip ? 'Creating ZIP...' : 'Download Combined Application ZIP'}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
