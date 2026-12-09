import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Info, Upload, XCircle } from 'lucide-react';
import { EXAMS } from '../data/exams.js';
import {
  computeBackgroundUniformity,
  computeBrightnessContrast,
  computeLaplacianVariance,
  estimateCenteredSubjectRatio,
  evaluatePhotoAgainstExam,
} from '../utils/photoChecker.js';

export function PhotoCheckerTool({ defaultExamSlug = 'tnpsc' }) {
  const [selectedSlug, setSelectedSlug] = useState(defaultExamSlug);
  const [previewUrl, setPreviewUrl] = useState('');
  const [report, setReport] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const selectedExam = EXAMS.find((e) => e.slug === selectedSlug) || EXAMS[0];

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    setAnalyzing(true);
    try {
      const url = URL.createObjectURL(file);
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });

      const img = new Image();
      img.decoding = 'async';
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('Could not decode image file.'));
        img.src = url;
      });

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
        sizeKB: Math.round((file.size / 1024) * 10) / 10,
        width: img.naturalWidth,
        height: img.naturalHeight,
        mimeType: file.type,
        isJpeg: /image\/jpe?g/i.test(file.type) || /\.jpe?g$/i.test(file.name),
        laplacianVariance,
        meanBrightness,
        contrastStdDev,
        ...bg,
        faceDetected: subject.detected,
        centerOffsetRatio: subject.centerOffsetRatio,
      };

      setReport(evaluatePhotoAgainstExam(metrics, selectedExam));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze this image.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-4">
        <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-xs text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            <strong>Guide Only:</strong> This on-device check estimates blur, lighting, background uniformity, dimensions, and KB size in your browser. It is not an official government portal validator.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="checker-exam-select" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Select Target Exam Preset
            </label>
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
            <label className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 px-4 py-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-300">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{analyzing ? 'Analyzing on device...' : 'Upload Photo to Check'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleFile(e.target.files?.[0])}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {error ? <p className="text-xs font-medium text-rose-600">{error}</p> : null}

        {report ? (
          <div className="grid gap-6 border-t border-slate-100 pt-5 dark:border-slate-800 md:grid-cols-[180px_1fr]">
            <div className="space-y-3">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Uploaded exam photograph preview"
                  className="w-full rounded-xl border border-slate-200 object-contain dark:border-slate-700"
                />
              ) : null}
              <div className="rounded-xl bg-slate-100 p-3 text-center dark:bg-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">Checks Passed</p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  {report.passedCount} / {report.totalCount}
                </p>
              </div>
              <Link
                to={selectedExam.canonicalPath}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <span>Fix &amp; Resize</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="space-y-2.5">
              {report.checks.map((chk) => (
                <div
                  key={chk.id}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs ${
                    chk.pass
                      ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/30'
                      : 'border-amber-200 bg-amber-50/60 dark:border-amber-900 dark:bg-amber-950/30'
                  }`}
                >
                  {chk.pass ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                  )}
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{chk.label}</p>
                    <p className="text-slate-600 dark:text-slate-300">{chk.detail}</p>
                    {!chk.pass ? (
                      <p className="mt-0.5 font-medium text-amber-800 dark:text-amber-200">
                        Fix: {chk.fix}
                      </p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
