import { detectMagicFormat } from './fileInspection.js';
import { computeLaplacianVariance, computeBrightnessContrast, computeBackgroundUniformity } from './photoChecker.js';

export function byteRange(minKB, maxKB) {
  const low = Math.ceil(minKB * 1024);
  const high = Math.floor(maxKB * 1024);
  if (!Number.isFinite(minKB) || !Number.isFinite(maxKB) || minKB < 0 || high < 1 || low > high) {
    throw new RangeError('No valid whole-byte size in this KB range.');
  }
  return [low, high];
}

export async function verifyImage(blob, format, width, height) {
  if (!blob?.size || detectMagicFormat(new Uint8Array(await blob.slice(0,32).arrayBuffer())) !== format) {
    throw new Error('Image format check failed. Try a different format.');
  }
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (!img.naturalWidth || img.naturalWidth !== width || img.naturalHeight !== height) {
      throw new Error('Decoded dimensions do not match. Output discarded.');
    }
    return blob.size;
  } finally { URL.revokeObjectURL(url); }
}

// Probe the same rendered canvas, including its final DPI patch. Never pad a file.
export async function qualityCopies(canvas, encode, best, minKB, maxKB) {
  const [low,high] = byteRange(minKB,maxKB);
  const copies = [];
  const seen = new Set([best.blob.size]);
  const top = best.qualityUsed;
  for (const offset of [.05,.14,.25,.02,.09,.01,.35,.45]) {
    const quality = top-offset;
    if (quality < .1 || copies.length === 3) continue;
    const blob = await encode(canvas,'image/jpeg',quality);
    if (blob.size < low || blob.size > high || seen.has(blob.size)) continue;
    await verifyImage(blob,'jpeg',canvas.width,canvas.height);
    copies.push({blob,quality:Math.round(quality*100)});
    seen.add(blob.size);
  }
  return copies;
}

export async function sampleImage(url) {
  const img = new Image();
  img.src = url;
  await img.decode();
  const canvas = document.createElement('canvas');
  const scale = Math.min(1,320/Math.max(img.naturalWidth,img.naturalHeight));
  const w = canvas.width = Math.max(1, Math.round(img.naturalWidth*scale));
  const h = canvas.height = Math.max(1, Math.round(img.naturalHeight*scale));
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img,0,0,w,h);
  const {data} = ctx.getImageData(0,0,w,h);
  canvas.width = canvas.height = 0;
  const gray = new Uint8Array(w*h);
  let alpha = false;
  for (let i=0;i<gray.length;i++) {
    gray[i] = Math.round(.299*data[i*4]+.587*data[i*4+1]+.114*data[i*4+2]);
    if (data[i*4+3]<255) alpha = true;
  }
  const {meanBrightness} = computeBrightnessContrast(data);
  const {shadowRisk} = computeBackgroundUniformity(data,w,h);
  return {alpha,meanBrightness,shadowRisk,sharpness:Math.round(computeLaplacianVariance(gray,w,h))};
}

export function printEstimate(copies,capacity,price,setup) {
  if (![copies,capacity,price,setup].every(Number.isFinite) || capacity<=0 || copies<1 || price<0 || setup<0) return null;
  const sheets = Math.ceil(copies/capacity);
  return {sheets,total:sheets*price+setup};
}

export function liveOnly(slug='') {
  return /^(ssc|rrb)(-|$)/.test(slug);
}

// Compare the amount of dark ink, without interpreting or reconstructing shapes.
export function inkLossRisk(before,after) {
  function count({data}) {
    let ink=0;
    for(let i=0;i<data.length;i+=4) {
      if (data[i+3]>100 && data[i]+data[i+1]+data[i+2]<480) ink++;
    }
    return ink;
  }
  const original=count(before);
  return original>0 && count(after)<original*.8;
}
