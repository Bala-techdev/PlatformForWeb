import { inspectWorkspaceFile } from '../fileInspection.js';
import { readBinaryBytes } from '../validation.js';
import { readJpegDpiMetadata, patchJpegDpi } from '../jpegDpi.js';
import { readPngDpiMetadata, patchPngDpi } from '../pngDpi.js';
import { computeBackgroundUniformity } from '../photoChecker.js';
import { processFlowImage } from '../flow/imageFlowEngine.js';
import { compressCanvasToTargetKb, canvasToBlob } from '../imageProcessor.js';
import { cleanSignatureImageData, extractBoundedImageData, imageDataToBlob } from '../signatureCleaner.js';
import { formats } from './requirements.js';
import { checkDimensions, planFix, reportFor } from './report.js';

function check(signal) {
  if (signal?.aborted) throw new DOMException('Cancelled', 'AbortError');
}

// Read the dimensions before asking the browser to allocate a decoded bitmap.
export function imageHeader(bytes, format) {
  if (format === 'jpeg') {
    const m = readJpegDpiMetadata(bytes);
    const scale = m.units === 1 ? 1 : m.units === 2 ? 2.54 : 0;
    return { width: m.pixelWidth, height: m.pixelHeight,
      dpi: m.xDensity === m.yDensity ? Math.round(m.xDensity * scale) || null : null };
  }
  if (format === 'png') {
    const m = readPngDpiMetadata(bytes);
    return { width: m.pixelWidth, height: m.pixelHeight, dpi: m.xPpm === m.yPpm ? m.dpiApprox : null };
  }
  const tag = String.fromCharCode(...bytes.slice(12,16));
  const le = i => bytes[i] + 256 * bytes[i+1] + 65536 * bytes[i+2];
  if (tag === 'VP8X') return { width: le(24)+1, height: le(27)+1 };
  if (tag === 'VP8L') return { width: 1+(le(21)&16383), height: 1+((le(22)>>6)&16383) };
  if (tag === 'VP8 ') return { width: le(26)&16383, height: le(28)&16383 };
  throw new Error('Unsupported WebP header.');
}

export function checkPdfBudget(pages) {
  if (!pages.length || pages.length > 20) throw new Error('Smart Fix supports 1–20 PDF pages at a time.');
  let pixels = 0;
  for (const {width,height} of pages) {
    if (!(width > 0 && height > 0) || Math.max(width,height) > 2400 || height / width > 8) {
      throw new Error('PDF page dimensions exceed the safe preview limit.');
    }
    pixels += Math.ceil(width * 1.5) * Math.ceil(height * 1.5);
  }
  if (pixels > 12000000) throw new Error('PDF is too large to process safely on mobile. Split the PDF first.');
}

async function inspectPdf(bytes, signal, expectedPages) {
  const { loadPdfLib } = await import('../pdfProcessor.js');
  const { PDFDocument, PDFName } = await loadPdfLib();
  check(signal);
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
  const pages = doc.getPageCount();
  if (expectedPages && pages !== expectedPages) throw new Error('Page count changed. Output discarded.');
  checkPdfBudget(doc.getPages().map(page => {
    const scale = page.node.lookup(PDFName.of('UserUnit'))?.asNumber?.() ?? 1;
    return { width: page.getWidth() * scale, height: page.getHeight() * scale };
  }));
  check(signal);
  const { renderPdfThumbnails } = await import('../pdfCompressorEngine.js');
  const preview = await renderPdfThumbnails(bytes, { maxThumbWidth: 260, maxThumbPages: pages, signal });
  check(signal);
  if (!preview.thumbnails[0] || preview.pageCount !== pages) throw new Error('Could not verify PDF pages.');
  return { pages, preview: preview.thumbnails[0].dataUrl };
}

export async function inspectFile(file, { signal, onProgress }, expectedPages) {
  check(signal);
  if (file.size > 12 * 1024 * 1024) throw new Error('Choose a file up to 12 MB to limit browser memory use.');
  const report = await inspectWorkspaceFile(file);
  const format = report.detectedFormat;
  if (!report.valid || !formats.includes(format)) throw new Error('Choose a readable JPEG, PNG, WebP or PDF. Renaming a file does not convert it.');
  const bytes = await readBinaryBytes(file);
  check(signal);
  onProgress?.(15);
  const meta = { file, format, size: bytes.byteLength, warning: report.mismatchWarning };
  if (format === 'pdf') return { ...meta, ...await inspectPdf(bytes, signal, expectedPages) };
  const header = imageHeader(bytes,format);
  checkDimensions(header.width, header.height);
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    check(signal);
    const width = img.naturalWidth;
    const height = img.naturalHeight;
    checkDimensions(width,height);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img,0,0,96,96);
    const data = ctx.getImageData(0,0,96,96).data;
    const sample = computeBackgroundUniformity(data,96,96);
    const background = data[3] < 255 ? 'Transparency at top left' :
      (sample.isLightBackground ? 'Light' : 'Dark') + ' corners' + (sample.shadowRisk ? ', uneven' : '');
    canvas.width = canvas.height = 0;
    return { ...meta, width, height, dpi: header.dpi, background };
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function writeDpi(blob, format, dpi) {
  if (!dpi) return blob;
  const patch = format === 'png' ? patchPngDpi : patchJpegDpi;
  return new Blob([patch(await readBinaryBytes(blob), Number(dpi))], { type: 'image/' + format });
}

async function encodeImage(source, r, plan, signal) {
  let blob = source.file;
  if (!plan.encode) return writeDpi(blob,plan.format,r.dpi);
  if (plan.clean) {
    const url = URL.createObjectURL(blob);
    try {
      const { sourceImageData } = await extractBoundedImageData(url,4096);
      check(signal);
      blob = await imageDataToBlob(cleanSignatureImageData(sourceImageData, {
        transparent: r.background === 'transparent',
      }));
    } finally { URL.revokeObjectURL(url); }
  }
  check(signal);
  const { width, height, crop } = plan.image;
  const result = await processFlowImage(blob.slice(0,blob.size,blob.type), {
    targetWidth: width, targetHeight: height, lockAspectRatio: false, crop, targetFormat: plan.format, signal,
    encodeCanvas: async (canvas, mime) => {
      async function encode(c, ignored, quality) {
        check(signal);
        const encoded = await canvasToBlob(c, mime, quality);
        if (encoded.type !== mime) throw new Error('This browser cannot encode the requested format.');
        return writeDpi(encoded,plan.format,r.dpi);
      }
      if (r.maxKB && plan.format !== 'png') {
        const compressed = await compressCanvasToTargetKb(canvas, {
          minKB: Number(r.minKB), maxKB: Number(r.maxKB), encoder: encode, maxIterations: 10,
        });
        return compressed.blob;
      }
      return encode(canvas, mime, 0.95);
    },
  });
  return result.blob;
}

export async function fixFile(source, r, { clean, confirmed }, task) {
  const { signal, onProgress } = task;
  check(signal);
  const plan = planFix(source, r, clean);
  if (plan.errors.length) throw new Error(plan.errors.join(' '));
  if (plan.change && !confirmed) throw new Error('Confirm the proposed changes first.');
  onProgress?.(20);
  let blob = source.file;
  if (plan.compress) {
    const { compressPdfStrong } = await import('../pdfCompressorEngine.js');
    const result = await compressPdfStrong(await readBinaryBytes(blob), {
      targetKb: Number(r.maxKB), signal, onProgress: n => onProgress?.(20 + n * 0.6),
    });
    blob = new Blob([result.bytes], { type: 'application/pdf' });
  } else if (plan.change) blob = await encodeImage(source,r,plan,signal);
  check(signal);
  onProgress?.(85);
  const mime = plan.format === 'pdf' ? 'application/pdf' : 'image/' + plan.format;
  const file = new File([blob], 'formzilo-checked.' + (plan.format === 'jpeg' ? 'jpg' : plan.format), { type: mime });
  const final = await inspectFile(file, { signal }, source.pages);
  if (final.format !== plan.format) throw new Error('Encoded format mismatch. Output discarded.');
  if (plan.image && (final.width !== plan.image.width || final.height !== plan.image.height)) {
    throw new Error('Unexpected output dimensions. Output discarded.');
  }
  return { ...final, failed: reportFor(r,source,final).some(row => row.status === 'fail') };
}
