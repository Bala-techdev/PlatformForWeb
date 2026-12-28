import fs from 'node:fs';
import path from 'node:path';
const root = 'src/locales';
const errors = [];
const migrated = ['common', 'catalog', 'home'];
for (const ns of migrated) {
  const base = JSON.parse(fs.readFileSync(path.join(root, 'en', `${ns}.json`), 'utf8'));
  for (const lang of ['ta', 'hi']) {
    const file = path.join(root, lang, `${ns}.json`);
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const [key, value] of Object.entries(base)) {
      if (!(key in data)) errors.push(`${file}: missing ${JSON.stringify(key)}`);
      else if (typeof data[key] !== 'string' || !data[key].trim()) errors.push(`${file}: empty/non-string ${JSON.stringify(key)}`);
      else {
        const placeholders = s => [...s.matchAll(/\{([\w]+)\}/g)].map(m => m[1]).sort().join(',');
        if (placeholders(value) !== placeholders(data[key])) errors.push(`${file}: interpolation mismatch ${JSON.stringify(key)}`);
        if (data[key] === value && /\p{L}/u.test(value) && !/^(Formzilo|PDF|JPG|JPEG|PNG|WebP|BMP|HEIC|HEIF|DPI|OCR|URL|AI|TNPSC|UPSC|IBPS|Aadhaar|PAN|WhatsApp|Excel|Word|DataLab|Smart Fix|Flow|[0-9 .%+→–—-]+)$/u.test(value)) errors.push(`${file}: untranslated ${JSON.stringify(key)}`);
      }
    }
    for (const [key, value] of Object.entries(data)) if (typeof value !== 'string' || !value.trim()) errors.push(`${file}: empty/non-string ${JSON.stringify(key)}`);
  }
}
for (const lang of ['en', 'ta', 'hi']) for (const file of fs.readdirSync(path.join(root, lang)).filter(x => x.endsWith('.json'))) {
  const raw = fs.readFileSync(path.join(root, lang, file), 'utf8');
  if (raw.includes('\uFFFD') || /Ã.|Â.|\u0000/.test(raw)) errors.push(`${lang}/${file}: Unicode corruption marker`);
  try { JSON.parse(raw); } catch (e) { errors.push(`${lang}/${file}: invalid JSON (${e.message})`); }
}
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log('i18n check passed: migrated namespaces have complete keys, non-empty values, matching placeholders, and clean Unicode.');
