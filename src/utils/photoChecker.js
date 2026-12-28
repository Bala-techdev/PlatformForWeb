import verifiedRulesData from '../data/verifiedRules.json';
import { getSlotSafeMode } from './examSafeMode.js';

/**
 * Pure image quality & compliance metrics for Smart Photo Checker.
 * Works 100% locally on ImageData pixel arrays.
 */

export function computeLaplacianVariance(gray, width, height) {
  if (!gray || width < 3 || height < 3) return 0;
  let sum = 0;
  let sumSq = 0;
  let count = 0;

  for (let y = 1; y < height - 1; y += 1) {
    const row = y * width;
    for (let x = 1; x < width - 1; x += 1) {
      const idx = row + x;
      const lap =
        gray[idx - width] +
        gray[idx + width] +
        gray[idx - 1] +
        gray[idx + 1] -
        4 * gray[idx];
      sum += lap;
      sumSq += lap * lap;
      count += 1;
    }
  }
  if (count === 0) return 0;
  const mean = sum / count;
  return Math.max(0, sumSq / count - mean * mean);
}

export function computeBrightnessContrast(rgba) {
  if (!rgba || rgba.length < 4) return { meanBrightness: 0, contrastStdDev: 0 };
  const n = rgba.length / 4;
  let sum = 0;
  let sumSq = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    const lum = 0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2];
    sum += lum;
    sumSq += lum * lum;
  }
  const mean = sum / n;
  const stdDev = Math.sqrt(Math.max(0, sumSq / n - mean * mean));
  return {
    meanBrightness: Math.round(mean),
    contrastStdDev: Math.round(stdDev),
  };
}

export function computeBackgroundUniformity(rgba, width, height) {
  if (!rgba || width < 4 || height < 4) {
    return { borderStdDev: 0, meanBorderBrightness: 0, isLightBackground: false, shadowRisk: true };
  }
  const samples = [];
  const marginX = Math.max(2, Math.floor(width * 0.12));
  const marginY = Math.max(2, Math.floor(height * 0.12));

  for (let y = 0; y < marginY; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (x < marginX || x >= width - marginX) {
        const i = (y * width + x) * 4;
        samples.push(0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2]);
      }
    }
  }
  if (samples.length === 0) {
    return { borderStdDev: 0, meanBorderBrightness: 0, isLightBackground: false, shadowRisk: true };
  }
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  const variance = samples.reduce((acc, v) => acc + (v - mean) ** 2, 0) / samples.length;
  const stdDev = Math.sqrt(variance);
  return {
    borderStdDev: Math.round(stdDev),
    meanBorderBrightness: Math.round(mean),
    isLightBackground: mean >= 175,
    shadowRisk: stdDev > 34,
  };
}

/**
 * Estimates whether a face/skin region is centered in the upper-middle frame.
 * Used as an offline fallback alongside optional FaceDetector API.
 */
export function estimateCenteredSubjectRatio(rgba, width, height) {
  if (!rgba || width < 8 || height < 8) {
    return { subjectRatio: 0, centerOffsetRatio: 1, detected: false };
  }
  let skinPixels = 0;
  let sumX = 0;
  let sumY = 0;
  const total = width * height;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4;
      const r = rgba[i];
      const g = rgba[i + 1];
      const b = rgba[i + 2];
      // Broad inclusive skin-tone & portrait subject heuristic in RGB
      const isSkin =
        r > 60 &&
        g > 40 &&
        b > 20 &&
        r > g &&
        r > b &&
        Math.abs(r - g) > 10 &&
        r - Math.min(g, b) > 15;
      if (isSkin) {
        skinPixels += 1;
        sumX += x;
        sumY += y;
      }
    }
  }

  const ratio = skinPixels / total;
  if (skinPixels < total * 0.03) {
    return { subjectRatio: Number(ratio.toFixed(3)), centerOffsetRatio: 1, detected: false };
  }
  const cx = sumX / skinPixels / width;
  const cy = sumY / skinPixels / height;
  const offset = Math.hypot(cx - 0.5, cy - 0.44);
  return {
    subjectRatio: Number(ratio.toFixed(3)),
    centerOffsetRatio: Number(offset.toFixed(3)),
    detected: true,
  };
}

export function evaluatePhotoAgainstExam(metrics, exam, options = {}) {
  const {
    safeMode = false,
    translate = (text, values) => text.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match),
    manualTarget = null,
    verifiedRulesDoc = verifiedRulesData,
  } = options || {};
  const slot =
    (exam?.slots || []).find((s) => s.documentType === 'photo') ||
    exam?.slots?.[0] ||
    null;

  const safety =
    exam?.slug && slot
      ? getSlotSafeMode(exam.slug, slot, verifiedRulesDoc)
      : { mode: 'manual-safe-mode', auditStatus: 'UNVERIFIED', allowAutoPrefill: false, suppressed: false, badgeLabel: 'Unverified — manual input', reason: '' };

  const activeTarget = manualTarget
    ? {
        widthPx: Number(manualTarget.widthPx),
        heightPx: Number(manualTarget.heightPx),
        minKB: Number(manualTarget.minKB) || 0,
        maxKB: Number(manualTarget.maxKB),
        outputFormat: manualTarget.outputFormat || 'JPG',
      }
    : !safeMode || safety.allowAutoPrefill
      ? slot
      : null;

  const targetChecks = activeTarget
    ? [
        {
          id: 'format',
          label: translate('File Format ({format})', { format: activeTarget.outputFormat || 'JPG' }),
          pass: (activeTarget.outputFormat || 'JPG').toUpperCase() === 'PNG'
            ? metrics.mimeType === 'image/png'
            : metrics.isJpeg,
          detail: metrics.isJpeg ? translate('JPEG/JPG detected.') : translate('Uploaded {format}.', { format: metrics.mimeType || translate('image') }),
          fix: translate('Convert to {format} using the editor.', { format: (activeTarget.outputFormat || 'JPG').toUpperCase() }),
        },
        {
          id: 'kb',
          label: translate('File Size ({min}–{max} KB)', { min: activeTarget.minKB, max: activeTarget.maxKB }),
          pass: metrics.sizeKB >= activeTarget.minKB && metrics.sizeKB <= activeTarget.maxKB,
          detail: translate('Current size: {size} KB.', { size: Number(metrics.sizeKB.toFixed(3)) }),
          fix: translate('Resize/compress to land inside {min}–{max} KB.', { min: activeTarget.minKB, max: activeTarget.maxKB }),
        },
        {
          id: 'dimensions',
          label: translate('Dimensions ({width} × {height} px)', { width: activeTarget.widthPx, height: activeTarget.heightPx }),
          pass:
            metrics.width === activeTarget.widthPx && metrics.height === activeTarget.heightPx,
          detail: translate('Current: {width} × {height} px.', { width: metrics.width, height: metrics.height }),
          fix: translate('Crop and resize to {width} × {height} px.', { width: activeTarget.widthPx, height: activeTarget.heightPx }),
        },
      ]
    : [
        {
          id: 'format',
          label: translate('File Format (Manual check required)'),
          pass: null,
          status: 'manual',
          detail: translate('Detected {format}. {note}', {
            format: metrics.mimeType || (metrics.isJpeg ? 'image/jpeg' : translate('unknown image')),
            note: translate(safety.mode === 'live-capture-only'
              ? 'Portal requires live capture instead of saved upload.'
              : 'No verified format rule loaded.'),
          }),
          fix: translate('Confirm required file format in the active official notification.'),
        },
        {
          id: 'kb',
          label: translate('File Size (Check active notice)'),
          pass: null,
          status: 'manual',
          detail: translate('Current size: {size} KB. Unverified/conflicting preset limits suppressed.', { size: Number(metrics.sizeKB.toFixed(3)) }),
          fix: translate('Enter Min/Max KB from your active official notification to check this limit.'),
        },
        {
          id: 'dimensions',
          label: translate('Dimensions (Check active notice)'),
          pass: null,
          status: 'manual',
          detail: translate('Current: {width} × {height} px. Unverified/conflicting preset dimensions suppressed.', { width: metrics.width, height: metrics.height }),
          fix: translate('Enter Width/Height (px) from your active official notification to check dimensions.'),
        },
      ];

  const checks = [
    ...targetChecks,
    {
      id: 'blur',
      label: translate('Sharpness (Blur Check)'),
      pass: metrics.laplacianVariance >= 45,
      detail: translate('Sharpness score: {score} (guide threshold >= 45).', { score: Math.round(metrics.laplacianVariance) }),
      fix: translate('Retake in bright light with steady focus if photo looks soft.'),
    },
    {
      id: 'lighting',
      label: translate('Brightness & Contrast'),
      pass: metrics.meanBrightness >= 85 && metrics.meanBrightness <= 220 && metrics.contrastStdDev >= 28,
      detail: translate('Brightness: {brightness}/255, Contrast: {contrast}.', { brightness: metrics.meanBrightness, contrast: metrics.contrastStdDev }),
      fix: translate('Avoid harsh backlight or dark indoor lighting.'),
    },
    {
      id: 'background',
      label: translate('Light Background & Low Shadows'),
      pass: metrics.isLightBackground && !metrics.shadowRisk,
      detail: translate('Border brightness: {brightness}/255, variation: {variation}.', { brightness: metrics.meanBorderBrightness, variation: metrics.borderStdDev }),
      fix: translate('Use a plain white or light wall, or clean with Photo Background Tools.'),
    },
    {
      id: 'framing',
      label: translate('Face / Centered Framing Guide'),
      pass: metrics.faceDetected && metrics.centerOffsetRatio <= 0.22,
      detail: metrics.faceDetected
        ? translate('Centered offset: {offset}%', { offset: Math.round(metrics.centerOffsetRatio * 100) })
        : translate('Face not clearly centered in upper-middle frame.'),
      fix: translate('Center your face upright facing the camera.'),
    },
  ];

  const evaluatedChecks = checks.filter((c) => typeof c.pass === 'boolean');
  const passedCount = evaluatedChecks.filter((c) => c.pass).length;
  return {
    checks,
    passedCount,
    totalCount: evaluatedChecks.length,
    overallPass: evaluatedChecks.length > 0 && passedCount === evaluatedChecks.length,
    targetSlot: activeTarget,
    safeModeSuppressed: Boolean(safeMode && !manualTarget && !safety.allowAutoPrefill),
    safety,
  };
}
