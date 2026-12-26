import { PDFDocument } from 'pdf-lib';

// Synthetic, deterministic two-tone image with a dark diagonal stroke.
export function imageFixture(width = 320, height = 240) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#bdbdbd';
  ctx.fillRect(0,0,width,height);
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(30,100);
  ctx.lineTo(180,130);
  ctx.lineTo(225,42);
  ctx.stroke();
  return canvas.toDataURL('image/png');
}

export async function pdfFixture(count = 2, width = 300, height = 400) {
  const doc = await PDFDocument.create();
  for (let i = 1; i <= count; i++) {
    doc.addPage([width,height]).drawText('Synthetic page ' + i, { x: 12, y: 40, size: 14 });
  }
  return doc.save({ useObjectStreams: false });
}
