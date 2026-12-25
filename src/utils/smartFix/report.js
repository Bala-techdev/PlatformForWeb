import { validateRequirements } from './requirements.js';

export function checkDimensions(width, height) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 ||
      width > 4096 || height > 4096 || width * height > 6000000) {
    throw new Error('Image dimensions are missing or exceed the safe limit of 4096 px per side and 6 megapixels.');
  }
}

export function imagePlan(source, r) {
  let width = Number(r.width);
  let height = Number(r.height);
  const [a,b] = r.ratio ? r.ratio.split(':').map(Number) : [source.width, source.height];
  if (!width && !height) {
    width = source.width;
    height = source.height;
    if (r.ratio && width * b !== height * a) {
      let x = a;
      let y = b;
      while (y) [x,y] = [y,x % y];
      const factor = Math.floor(Math.min(width / (a/x), height / (b/x)));
      width = factor * (a/x);
      height = factor * (b/x);
    }
  } else if (!height) height = Math.round(width * b / a);
  else if (!width) width = Math.round(height * a / b);
  checkDimensions(width, height);
  if (r.ratio && width * b !== height * a) throw new Error('No whole-pixel match for this dimension and ratio.');
  const fraction = (width / height) / (source.width / source.height);
  const wPct = Math.min(1, fraction) * 100;
  const hPct = Math.min(1, 1 / fraction) * 100;
  const crop = Math.abs(fraction - 1) > 0.0001
    ? { xPct: (100-wPct)/2, yPct: (100-hPct)/2, wPct, hPct } : null;
  return { width, height, crop };
}

export function reportFor(r, source, final) {
  const rows = [];
  function row(name, value, test, explanation) {
    const status = file => {
      const result = test(file);
      return typeof result === 'string' ? result : result ? 'pass' : 'fail';
    };
    rows.push({ name, original: value(source), final: final ? value(final) : '—',
      status: status(final || source), originalStatus: status(source), explanation });
  }
  row(r.format ? 'Format · ' + r.format.toUpperCase() : 'Detected format', f => f.format.toUpperCase(),
    f => !r.format || r.format === f.format, 'Read from the file contents and checked by a decoder.');
  const size = f => f.size.toLocaleString('en-US') + ' bytes (' + Number((f.size/1024).toFixed(3)) + ' KB)';
  if (!r.minKB && !r.maxKB) row('File size', size, () => 'unknown', 'No size limit supplied.');
  if (r.minKB) row('Minimum ' + r.minKB + ' KB', size, f => f.size >= r.minKB * 1024, 'Exact bytes. Small files are never padded.');
  if (r.maxKB) row('Maximum ' + r.maxKB + ' KB', size, f => f.size <= r.maxKB * 1024, 'Exact bytes, including metadata.');
  if (source.format !== 'pdf' || r.width || r.height || r.ratio || r.dpi) {
    for (const key of ['width','height']) {
      row(key + (r[key] ? ' · ' + r[key] + ' px' : ''), f => f[key] ? f[key] + ' px' : 'Unavailable',
        f => !f[key] || !r[key] ? 'unknown' : f[key] === Number(r[key]), r[key] ? 'Decoded pixels.' : 'No target supplied.');
    }
    if (r.ratio) {
      const [a,b] = r.ratio.split(':').map(Number);
      row('Ratio · ' + r.ratio, f => f.width ? f.width + ':' + f.height : 'Unavailable',
        f => f.width ? f.width * b === f.height * a : 'unknown', 'Exact width to height ratio.');
    }
    row('DPI' + (r.dpi ? ' · ' + r.dpi : ''), f => f.dpi || 'Not detected',
      f => !r.dpi || !f.dpi ? 'unknown' : f.dpi === Number(r.dpi), 'JPEG JFIF or PNG pHYs density only. This does not add detail.');
    if (r.background || r.subject) row('Background' + (r.background ? ' · ' + r.background : ''),
      f => f.background || 'Unavailable', f => f.background ? 'warning' : 'unknown',
      'Sampled corners only. Inspect the edges and subject visually.');
  }
  if (r.subject) row('Content · ' + r.subject, () => 'Manual review', () => 'unknown',
    'Identity, framing and signature legibility require your review.');
  if (source.pages || r.pages) row('Pages' + (r.pages ? ' · ' + r.pageRule + ' ' + r.pages : ''), f => f.pages || 'Unavailable',
    f => !f.pages || !r.pages ? 'unknown' : r.pageRule === 'max' ? f.pages <= +r.pages :
      r.pageRule === 'min' ? f.pages >= +r.pages : f.pages === +r.pages,
    'Pages are counted, never added or removed.');
  return rows;
}

export function planFix(source, r, clean) {
  const errors = validateRequirements(r);
  const pdf = source.format === 'pdf';
  const format = r.format || source.format;
  if (pdf !== (format === 'pdf')) errors.push('PDF and image conversion is not supported here. Use the dedicated conversion tools.');
  if (pdf && (r.width || r.height || r.dpi || r.ratio || r.background || r.subject)) errors.push('Use an image to check image-specific requirements.');
  if (!pdf && r.pages) errors.push('Page counts apply to PDFs only.');
  if (r.dpi && (format === 'webp' || +r.dpi < 72 || +r.dpi > 1200)) errors.push('Select JPEG or PNG and 72–1200 DPI to write density metadata.');
  if (r.background === 'transparent' && format === 'jpeg') errors.push('Select PNG or WebP for transparency.');
  if (clean && (pdf || r.subject !== 'signature' || !r.background)) errors.push('Signature cleaning needs an image, signature and a chosen background.');
  const notes = [];
  let image;
  if (!pdf && !errors.length) {
    try {
      image = imagePlan(source,r);
      if (image.crop) notes.push('Centre-crop to fit. Review the edges for missing content.');
      if (image.width !== source.width || image.height !== source.height) notes.push('Resize to ' + image.width + ' × ' + image.height + ' px.');
    } catch (error) { errors.push(error.message); }
    if (format !== source.format) notes.push('Convert to ' + format.toUpperCase() + '.');
    if (r.dpi && +r.dpi !== source.dpi) notes.push('Set density metadata to ' + r.dpi + ' DPI.');
    if (clean) notes.push('Clean the signature background. Faint strokes may be lost.');
    if (r.background && !clean) notes.push('Review background manually. Only signature cleanup can replace a background.');
  }
  if (r.maxKB && source.size > r.maxKB * 1024) {
    if (pdf) notes.push('Compress the PDF. Strong compression rasterizes pages and can remove selectable text, links, signatures and forms.');
    else if (format === 'png') notes.push('PNG has no quality slider. Reduce dimensions or choose JPEG or WebP.');
    else notes.push('Try lower encoding quality without reducing the requested pixel dimensions.');
  }
  if (r.pages && reportFor(r,source).some(row => row.name.startsWith('Pages') && row.status === 'fail')) {
    errors.push('Page count does not match. Select the correct PDF or edit pages separately.');
  }
  if (r.minKB && source.size < r.minKB * 1024) notes.push('Below minimum. Use a higher-detail source if the result is still too small.');
  const encode = !pdf && image && (image.width !== source.width || image.height !== source.height ||
    clean || format !== source.format || (r.maxKB && source.size > r.maxKB * 1024 && format !== 'png'));
  if (encode) notes.push('Re-encoding can remove metadata and animation.' + (format === 'jpeg' ? ' Transparent pixels become white.' : ''));
  const compress = pdf && r.maxKB && source.size > r.maxKB * 1024;
  const change = Boolean(encode || compress || (r.dpi && +r.dpi !== source.dpi));
  if (!change) notes.push('No automatic change proposed. You can recheck an unchanged copy.');
  return { format, image, errors, notes, change, encode, compress, clean };
}
