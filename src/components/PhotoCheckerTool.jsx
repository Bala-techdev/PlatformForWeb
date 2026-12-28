import { useCopy } from '../locales/useCopy.js';
import { translateImageMessage } from '../locales/imageMessages.js';
import { useActiveWork } from '../hooks/useActiveWork.js';
import {liveOnly} from '../utils/imageReview.js';
import { ValidationResult } from './ui/ToolControls.jsx';
import { useEffect, useState } from 'react';
import { createLocalWorkspace } from '../utils/localTask.js';
import { detectFormatFromBytes, readLeadingBytes } from '../utils/validation.js';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage.js';
import { withLangPrefix } from '../context/LanguageContext.jsx';
import { offerFile } from '../utils/smartFix/handoff.js';
import { DiscoveryLink as Link } from './DiscoveryLink.jsx';
import { ArrowRight, Info, Upload } from 'lucide-react';
import { EXAMS } from '../data/exams.js';
import verifiedRulesData from '../data/verifiedRules.json';
import {
  TECHNICAL_CHECK_DISCLAIMER,
  getSlotSafeMode,
  validateManualSlotInput,
} from '../utils/examSafeMode.js';
import {
  computeBackgroundUniformity,
  computeBrightnessContrast,
  computeLaplacianVariance,
  estimateCenteredSubjectRatio,
  evaluatePhotoAgainstExam,
} from '../utils/photoChecker.js';

export function PhotoCheckerTool({ defaultExamSlug = 'tnpsc' }) {
  const tr = useCopy();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [selectedSlug, setSelectedSlug] = useState(defaultExamSlug);
  const [workspace] = useState(createLocalWorkspace);
  const [analysis, setAnalysis] = useState(null);
  useEffect(() => workspace.reset, [workspace]);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [manualDraft, setManualDraft] = useState({ widthPx: '', heightPx: '', minKB: '', maxKB: '' });

  const selectedExam = EXAMS.find((e) => e.slug === selectedSlug) || EXAMS[0];
  const photoSlot = (selectedExam?.slots || []).find((s) => s.documentType === 'photo') || selectedExam?.slots?.[0] || null;
  const slotSafety = photoSlot
    ? getSlotSafeMode(selectedExam.slug, photoSlot, verifiedRulesData)
    : { mode: 'manual-safe-mode', auditStatus: 'UNVERIFIED', allowAutoPrefill: false, badgeLabel: 'Unverified — manual input', reason: '' };
  const manualCheck =
    manualDraft.widthPx !== '' && manualDraft.heightPx !== '' && manualDraft.maxKB !== ''
      ? validateManualSlotInput(manualDraft)
      : null;
  const manualTarget = manualCheck?.valid ? manualCheck.config : null;
  const hasManualInputs = Object.values(manualDraft).some((v) => String(v || '').trim() !== '');
  useActiveWork(
    'photo-checker',
    analyzing || Boolean(analysis) || hasManualInputs,
    analyzing ? 'processing' : analysis ? 'retained-result' : 'unsaved-input'
  );

  const report =
    analysis &&
    evaluatePhotoAgainstExam(analysis.metrics, selectedExam, {
      safeMode: true,
      translate: (message, values = {}) => tr(message, Object.fromEntries(
        Object.entries(values).map(([key, value]) => [key, String(value)]),
      )),
      manualTarget,
      verifiedRulesDoc: verifiedRulesData,
    });

  const handleFile = async (file) => {
    if (!file) return;
    workspace.reset();
    const { signal } = workspace;
    setAnalysis(null);
    setError('');
    setAnalyzing(true);
    try {
      const format = detectFormatFromBytes(await readLeadingBytes(file));
      if (signal.aborted) return;
      if (!['jpeg', 'png', 'webp'].includes(format)) {
        throw new Error('Select a JPEG, PNG or WebP photo.');
      }
      const url = workspace.preview(file);
      const img = new Image();
      img.decoding = 'async';
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('Could not decode image file.'));
        img.src = url;
      });

      if (signal.aborted) return;
      const maxSample = 240;
      const scale = Math.min(1, maxSample / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(16, Math.round(img.naturalWidth * scale));
      const h = Math.max(16, Math.round(img.naturalHeight * scale));

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      const { data } = ctx.getImageData(0, 0, w, h);

      canvas.width = canvas.height = 0;
      const gray = new Float32Array(w * h);
      for (let i = 0; i < w * h; i += 1) {
        const p = i * 4;
        gray[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
      }

      const laplacianVariance = computeLaplacianVariance(gray, w, h);
      const { meanBrightness, contrastStdDev } = computeBrightnessContrast(data);
      const bg = computeBackgroundUniformity(data, w, h);
      let subject = estimateCenteredSubjectRatio(data, w, h);

      // Optional browser FaceDetector API when available
      if (typeof window !== 'undefined' && 'FaceDetector' in window) {
        try {
          const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 2 });
          const faces = await detector.detect(img);
          if (faces.length > 0) {
            const box = faces[0].boundingBox;
            const cx = (box.x + box.width / 2) / img.naturalWidth;
            const cy = (box.y + box.height / 2) / img.naturalHeight;
            subject = {
              detected: true,
              centerOffsetRatio: Math.hypot(cx - 0.5, cy - 0.44),
              subjectRatio: (box.width * box.height) / (img.naturalWidth * img.naturalHeight),
            };
          }
        } catch {
          // Keep offline heuristic
        }
      }

      const metrics = {
        sizeKB: file.size / 1024,
        width: img.naturalWidth,
        height: img.naturalHeight,
        mimeType: `image/${format}`,
        isJpeg: format === 'jpeg',
        laplacianVariance,
        meanBrightness,
        contrastStdDev,
        ...bg,
        faceDetected: subject.detected,
        centerOffsetRatio: subject.centerOffsetRatio,
      };

      if (signal.aborted) return;
      setAnalysis({ metrics, url, file });
    } catch (err) {
      if (signal.aborted) return;
      workspace.reset();
      setAnalyzing(false);
      setError(err instanceof Error ? err.message : 'Unable to analyze this image.');
      return;
    }
    setAnalyzing(false);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-4">
        <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-xs text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            <strong>{tr("Guide Only:")}</strong>{" " + tr("This on-device check estimates blur, lighting, background uniformity, dimensions, and KB size in your browser. It is not an official government portal validator.") + " "}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="checker-exam-select" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">{tr("Select Target Exam Preset") + " "}</label>
            <select
              id="checker-exam-select"
              value={selectedSlug}
              onChange={(e) => setSelectedSlug(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {EXAMS.map((ex) => (
                <option key={ex.slug} value={ex.slug}>
                  {ex.name} — {ex.fullName}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <label className="file-drop flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 px-4 py-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 dark:border-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-300">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{analyzing ? tr("Analyzing on device...") : tr("Upload Photo to Check")}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  handleFile(file);
                }}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {error ? <p role="alert" className="text-xs font-medium text-rose-600">{translateImageMessage(error, tr)}</p> : null}

        {liveOnly(selectedSlug) && <p role="note">{tr("Use the official portal for live capture. These image checks are for reference only.")}</p>}
        {!liveOnly(selectedSlug) && !slotSafety.allowAutoPrefill && (
          <div role="note" className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100 space-y-2">
            <p className="font-semibold">
              {tr(slotSafety.badgeLabel)} — {selectedExam.name}
            </p>
            <p>
              {tr(slotSafety.reason)}{" " + tr("Optionally enter your current official notification dimensions and KB limits below to run technical size checks.") + " "}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <input
                type="number"
                min={32}
                max={4000}
                aria-label={tr("Manual Width (px)")}
                placeholder={tr("Width px")}
                value={manualDraft.widthPx}
                onChange={(e) => setManualDraft((d) => ({ ...d, widthPx: e.target.value }))}
                className="min-h-[38px] rounded-lg border border-amber-300 bg-white px-2.5 text-xs text-slate-900 dark:border-amber-700 dark:bg-slate-900 dark:text-white"
              />
              <input
                type="number"
                min={32}
                max={4000}
                aria-label={tr("Manual Height (px)")}
                placeholder={tr("Height px")}
                value={manualDraft.heightPx}
                onChange={(e) => setManualDraft((d) => ({ ...d, heightPx: e.target.value }))}
                className="min-h-[38px] rounded-lg border border-amber-300 bg-white px-2.5 text-xs text-slate-900 dark:border-amber-700 dark:bg-slate-900 dark:text-white"
              />
              <input
                type="number"
                min={0}
                max={10000}
                aria-label={tr("Manual Min KB")}
                placeholder={tr("Min KB")}
                value={manualDraft.minKB}
                onChange={(e) => setManualDraft((d) => ({ ...d, minKB: e.target.value }))}
                className="min-h-[38px] rounded-lg border border-amber-300 bg-white px-2.5 text-xs text-slate-900 dark:border-amber-700 dark:bg-slate-900 dark:text-white"
              />
              <input
                type="number"
                min={1}
                max={10000}
                aria-label={tr("Manual Max KB")}
                placeholder={tr("Max KB")}
                value={manualDraft.maxKB}
                onChange={(e) => setManualDraft((d) => ({ ...d, maxKB: e.target.value }))}
                className="min-h-[38px] rounded-lg border border-amber-300 bg-white px-2.5 text-xs text-slate-900 dark:border-amber-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            {manualCheck && !manualCheck.valid ? (
              <p role="alert" className="text-[11px] font-medium text-rose-700 dark:text-rose-300">
                {tr(manualCheck.errors[0])}
              </p>
            ) : null}
          </div>
        )}
        {report && <p className="text-sm">{analysis.file.size}{" " + tr("bytes ·") + " "}{analysis.metrics.width} × {analysis.metrics.height}{" " + tr("px.") + " "}{tr(TECHNICAL_CHECK_DISCLAIMER)}</p>}
        {report ? (
          <div className="grid gap-6 border-t border-slate-100 pt-5 dark:border-slate-800 md:grid-cols-[180px_1fr]">
            <div className="space-y-3">
              {analysis.url ? (
                <img
                  src={analysis.url}
                  alt={tr("Uploaded exam photograph preview")}
                  className="w-full rounded-xl border border-slate-200 object-contain dark:border-slate-700"
                />
              ) : null}
              <div className="rounded-xl bg-slate-100 p-3 text-center dark:bg-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">{tr("Checks Passed")}</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  {report.passedCount} / {report.totalCount}
                </p>
              </div>
              <Link
                to={selectedExam.canonicalPath}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <span>{liveOnly(selectedSlug) ? tr("Other documents") : tr("Fix & Resize")}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="flex flex-wrap gap-3">
              <button type="button" className="smart-fix-entry" onClick={() => {
                navigate(withLangPrefix('/smart-fix', language), {
                  state: { transfer: offerFile(analysis.file, 'smart-fix') },
                });
              }}>{tr("Use this file in Smart Fix")}</button>
              {!liveOnly(selectedSlug) && selectedExam.slots[0]?.documentType === 'photo' && (
                <button type="button" className="smart-fix-entry" onClick={() => {
                  navigate(withLangPrefix(selectedExam.canonicalPath, language), {
                    state: { transfer: offerFile(analysis.file, selectedExam.slug) },
                  });
                }}>{tr("Open this photo in {exam} editor", { exam: selectedExam.name })}</button>
              )}
            </div>
            <div className="space-y-2.5">
              {report.checks.map((chk) => (
                <ValidationResult key={chk.id} check={chk} />
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
