// Only explicit constraints become fields. A detected problem is not a target.
export const emptyRequirements = {
  minKB: '', maxKB: '', width: '', height: '', ratio: '', dpi: '', format: '',
  pages: '', pageRule: 'exact', subject: '', background: '',
};
export const formats = ['jpeg', 'png', 'webp', 'pdf'];
const num = String.raw`(\d+(?:\.\d+)?)`;
const unit = String.raw`(kb|mb)`;
const asKB = (value, units) => Number(value) * (units === 'mb' ? 1024 : 1);

export function parseRequirements(input) {
  const values = { ...emptyRequirements };
  const warnings = new Set();
  const conflicts = new Set();
  function put(key, value) {
    if (values[key] && values[key] !== String(value)) {
      conflicts.add(key);
      warnings.add('Conflicting ' + key + ' values. Enter the intended value.');
    }
    values[key] = String(value);
  }
  let text = input.normalize('NFKC').toLowerCase().replace(/[–—]/g, '-')
    .replace(/kilobytes?/g, 'kb').replace(/megabytes?/g, 'mb');
  if (/\b(?:or|either|approximately|around|about)\b/.test(text)) {
    warnings.add('Alternatives or approximate limits need review. Enter one exact set of requirements.');
  }
  if (/\b(?:face|eyes|ears|clothing|dress|ink|date|name|stamp|passport|border|blue|red|black|resolution|encrypted|password|colour|color)\b/.test(text)) {
    warnings.add('Appearance, identity, document contents and security rules require manual review.');
  }
  const grey = /\b(?:grey|gray)\b/.test(text);
  if (grey) warnings.add('Grey background mentioned. Choose a desired background if needed.');
  if (/\bsignature\b/.test(text)) put('subject', 'signature');
  if (/\b(?:photograph|photo)\b/.test(text)) put('subject', 'photograph');
  if (/\b(?:not|except|no|avoid)\s+(?:a |in )?(?:jpg|jpeg|png|webp|pdf|white|transparent)\b/.test(text)) {
    warnings.add('Negative format or background instruction. Choose the allowed values manually.');
  } else {
    for (const [type] of text.matchAll(/\b(?:jpg|jpeg|png|webp|pdf)\b/g)) put('format', type === 'jpg' ? 'jpeg' : type);
    for (const match of text.matchAll(/\b(white|transparent)\s+(?:photo )?background\b|\bbackground\s+(?:must be |should be |to |: )?(white|transparent)\b/g)) {
      put('background', match[1] || match[2]);
    }
  }
  if (/background/.test(text) && !values.background && !grey) warnings.add('Background instruction needs manual review.');
  if (/\b(?:cm|mm|inch(?:es)?|inches|kbps|gb|bytes|pixels per cm|tiff?|heic|gif|bmp)\b/.test(text)) {
    warnings.add('Unsupported units or format. Confirm the target in the editable fields.');
  }
  text = text.replace(new RegExp(String.raw`(?:between\s+|from\s+)?${num}\s*${unit}?\s*(?:-|to|and)\s*${num}\s*${unit}\b`, 'g'),
    (match, a, u, b, v) => {
      if (/and/.test(match) && !match.startsWith('between')) {
        warnings.add('Two sizes without a range. Enter the minimum and maximum manually.');
        return ' ';
      }
      put('minKB', asKB(a, u || v));
      put('maxKB', asKB(b, v));
      return ' ';
    });
  text = text.replace(/(?:^|\s)-\d+(?:\.\d+)?\s*(?:mb|kb|pixels?|px|pages?|dpi)\b/g, () => {
    warnings.add('Negative requirements are invalid. Enter a positive value manually.');
    return ' ';
  });
  const lower = /(?:at least|not less than|minimum(?: file)?(?: size)?|min|>=)\s*(?:of|is|:|=)?\s*$/;
  const upper = /(?:not exceed|no more than|not more than|at most|up to|maximum(?: file)?(?: size)?|max|<=)\s*(?:of|is|:|=)?\s*$/;
  for (const m of text.matchAll(new RegExp(String.raw`${num}\s*${unit}\b`, 'g'))) {
    const before = text.slice(0, m.index);
    const after = text.slice(m.index + m[0].length);
    const kb = asKB(m[1], m[2]);
    if (lower.test(before)) put('minKB', kb);
    else if (upper.test(before)) put('maxKB', kb);
    else if (/^\s*(?:min(?:imum)?|or more)\b/.test(after)) put('minKB', kb);
    else if (/^\s*(?:max(?:imum)?|or less)\b/.test(after)) put('maxKB', kb);
    else if (/(?:under|below|less than|<)\s*$/.test(before)) put('maxKB', (Math.ceil(kb * 1024) - 1) / 1024);
    else if (/(?:above|over|greater than|>)\s*$/.test(before)) put('minKB', (Math.floor(kb * 1024) + 1) / 1024);
    else if (/exactly\s*$/.test(before)) { put('minKB', kb); put('maxKB', kb); }
    else warnings.add('Unclear size “' + m[0] + '”. Specify a minimum, maximum or both.');
  }
  for (const m of text.matchAll(/(\d+)\s*(?:px|pixels?)?\s*[x×]\s*(\d+)\s*(px|pixels?|cm|mm|inches)?/g)) {
    if (!m[3] || !/^(px|pixel)/.test(m[3]) || lower.test(text.slice(0,m.index)) || upper.test(text.slice(0,m.index))) {
      warnings.add('Confirm exact pixel dimensions. Physical sizes and dimension bounds are not converted.');
    } else { put('width', m[1]); put('height', m[2]); }
  }
  for (const [,key,n] of text.matchAll(/\b(width|height)\s*(?:of|is|:|=)?\s*(\d+)\s*(?:px|pixels?)\b/g)) put(key,n);
  for (const [,n,key] of text.matchAll(/(\d+)\s*(?:px|pixels?)\s*(width|height|wide|high)\b(?!\s*(?:[:=]|is|of|\d))/g)) put(key.startsWith('w') ? 'width' : 'height',n);
  for (const m of text.matchAll(/\b(\d+)\s*dpi\b|\bdpi\s*[:=]\s*(\d+)/g)) {
    if (lower.test(text.slice(0,m.index)) || upper.test(text.slice(0,m.index))) {
      warnings.add('DPI bounds require an exact DPI choice.');
    } else put('dpi',m[1] || m[2]);
  }
  for (const [,a,b] of text.matchAll(/\b(\d+)\s*:\s*(\d+)\b/g)) put('ratio', a + ':' + b);
  for (const m of text.matchAll(/\b(\d+|one|single)[ -]*pages?\b/g)) {
    const before = text.slice(0,m.index);
    const rule = lower.test(before) ? 'min' : upper.test(before) ? 'max' : 'exact';
    if (values.pages && rule !== values.pageRule) conflicts.add('pages');
    values.pageRule = rule;
    put('pages', Number(m[1]) || (m[1] === '0' ? 0 : 1));
  }
  if (/\b(?:less than|under|over|more than|fewer than)\s+\d+\s+pages?/.test(text) && !/no more than|not more than/.test(text)) {
    conflicts.add('pages');
    warnings.add('Enter the inclusive PDF page limit manually.');
  }
  if (/\b(?:min(?:imum)?|max(?:imum)?|at least|at most) (?:width|height)/.test(text)) {
    values.width = values.height = '';
    warnings.add('Choose exact width and height for dimension bounds.');
  }
  if (/\b(?:dpi|pixels?|px|width|height|ratio|pages?)\b/.test(text) &&
      !['dpi','width','height','ratio','pages'].some(key => values[key])) {
    warnings.add('Unresolved measurements. Check dimensions, DPI, ratio or page count manually.');
  }
  for (const key of conflicts) values[key] = '';
  if (!Object.entries(values).some(([key,value]) => key !== 'pageRule' && value)) {
    warnings.add('No supported requirement found. Fill in the fields manually.');
  }
  return { values, warnings: [...warnings], conflicts: [...conflicts] };
}

export function validateRequirements(r) {
  const issues = [];
  for (const field of ['width','height','pages','dpi','minKB','maxKB']) {
    if (r[field] === '') continue;
    const n = Number(r[field]);
    const size = field.endsWith('KB');
    if (!Number.isFinite(n) || n < 0 || (!n && field !== 'minKB') ||
        (!size && !Number.isSafeInteger(n))) issues.push('Enter a valid ' + field + ' value.');
  }
  if (r.minKB && r.maxKB && Math.ceil(r.minKB * 1024) > Math.floor(r.maxKB * 1024)) {
    issues.push('The size limits contain no possible whole-byte file size.');
  }
  if (r.ratio) {
    const [a,b] = r.ratio.split(':').map(Number);
    if (!/^[1-9]\d{0,4}:[1-9]\d{0,4}$/.test(r.ratio)) issues.push('Enter a positive width:height ratio, for example 3:4.');
    else if (r.width && r.height && r.width * b !== r.height * a) issues.push('Dimensions conflict with the aspect ratio.');
  }
  if (r.maxKB && Math.floor(r.maxKB * 1024) < 1) issues.push('Maximum size is less than one byte.');
  if (r.background === 'transparent' && r.format === 'jpeg') issues.push('JPEG cannot store transparency.');
  if (r.pages && r.format && r.format !== 'pdf') issues.push('A page count requires PDF.');
  if (r.format === 'pdf' && (r.width || r.height || r.ratio || r.background || r.dpi)) issues.push('Image constraints cannot be checked on a PDF.');
  return issues;
}
