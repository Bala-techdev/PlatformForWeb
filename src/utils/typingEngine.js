import { loadJsPdf } from './wordToPdf.js';

const segmenter =
  typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null;

/**
 * Split text into user-perceived grapheme clusters so composed Tamil/Hindi characters
 * (e.g. கி = க + ி) are never torn apart during error comparison.
 */
export function segmentGraphemes(text) {
  const s = String(text || '');
  if (!s) return [];
  if (segmenter) {
    return Array.from(segmenter.segment(s), (item) => item.segment);
  }
  return Array.from(s);
}

/**
 * Evaluate typing speed, accuracy, KDPH, and grapheme-level errors.
 */
export function evaluateTypingSession({ targetText, typedText, elapsedSeconds }) {
  const targetG = segmentGraphemes(targetText);
  const typedG = segmentGraphemes(typedText);
  const totalTyped = typedG.length;
  const minutes = Math.max(1 / 60, (Number(elapsedSeconds) || 0) / 60);

  let correct = 0;
  let errors = 0;
  for (let i = 0; i < typedG.length; i += 1) {
    if (i < targetG.length && typedG[i] === targetG[i]) {
      correct += 1;
    } else {
      errors += 1;
    }
  }

  const accuracy = totalTyped > 0 ? Math.round((correct / totalTyped) * 1000) / 10 : 100;
  const grossWpm = Math.round((totalTyped / 5) / minutes);
  const netWpm = Math.max(0, Math.round(((totalTyped - errors) / 5) / minutes));
  const kdph = Math.round((totalTyped / minutes) * 60);
  const completed = totalTyped >= targetG.length && targetG.length > 0;

  return {
    totalTypedGraphemes: totalTyped,
    targetGraphemes: targetG.length,
    correct,
    errors,
    accuracy,
    grossWpm,
    netWpm,
    kdph,
    completed,
  };
}

export function generateTypingResultPngBlob({ languageLabel, durationMin, stats }) {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 800, 420);

  ctx.fillStyle = '#4f46e5';
  ctx.fillRect(0, 0, 800, 76);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Formzilo Typing Test Result', 36, 48);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '16px sans-serif';
  ctx.fillText(`${languageLabel} • ${durationMin} min drill • 100% Browser-Local`, 36, 118);

  const cards = [
    { label: 'Net Speed', value: `${stats.netWpm} WPM` },
    { label: 'Gross Speed', value: `${stats.grossWpm} WPM` },
    { label: 'Accuracy', value: `${stats.accuracy}%` },
    { label: 'Keystrokes/Hr', value: `${stats.kdph}` },
  ];

  cards.forEach((c, idx) => {
    const x = 36 + idx * 186;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x, 155, 170, 130);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px sans-serif';
    ctx.fillText(c.label, x + 18, 192);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(c.value, x + 18, 240);
  });

  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px sans-serif';
  ctx.fillText(
    `Errors: ${stats.errors} | Typed Characters: ${stats.totalTypedGraphemes} | Generated locally on Formzilo`,
    36,
    356
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      canvas.width = 0;
      canvas.height = 0;
      resolve(blob);
    }, 'image/png');
  });
}

export async function generateTypingResultPdf({ languageLabel, durationMin, stats }) {
  const { jsPDF } = await loadJsPdf();
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a5' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('Formzilo Typing Speed Result', 40, 60);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.text(`Language: ${languageLabel} | Duration: ${durationMin} minute(s)`, 40, 90);
  doc.text(`Net Speed: ${stats.netWpm} WPM`, 40, 130);
  doc.text(`Gross Speed: ${stats.grossWpm} WPM`, 40, 155);
  doc.text(`Accuracy: ${stats.accuracy}%`, 40, 180);
  doc.text(`Key Depressions / Hour (KDPH): ${stats.kdph}`, 40, 205);
  doc.text(`Errors: ${stats.errors} | Typed Graphemes: ${stats.totalTypedGraphemes}`, 40, 230);
  doc.setFontSize(10);
  doc.text('Generated 100% locally in your browser via Formzilo.', 40, 280);
  return new Uint8Array(doc.output('arraybuffer'));
}
