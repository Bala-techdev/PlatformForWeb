import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import translations from '../data/translations.json';
import { FEATURE_REGISTRY } from '../data/featureRegistry.js';

const root = process.cwd();
function sharedMessages(language) {
  return Object.assign({}, ...['common', 'catalog', 'home'].map((name) =>
    JSON.parse(fs.readFileSync(path.join(root, `src/locales/${language}/${name}.json`), 'utf8'))
  ));
}

describe('P1-4A Hindi shared interface', () => {
  it('keeps route titles and discovery hints available in Hindi and Tamil', () => {
    const hi = sharedMessages('hi');
    const ta = sharedMessages('ta');
    for (const item of FEATURE_REGISTRY) {
      const route = item.route.replace(/^\/(ta|hi)(?=\/)/, '').replace(/\/$/, '');
      expect(hi[route], `Hindi title ${route}`).toBeTruthy();
      expect(ta[route], `Tamil title ${route}`).toBeTruthy();
      expect(hi[`hint:${route}`], `Hindi hint ${route}`).toBeTruthy();
      expect(ta[`hint:${route}`], `Tamil hint ${route}`).toBeTruthy();
    }
  });

  it('uses translated homepage FAQ content in all three language catalogs', () => {
    const en = translations.en.pages.home.faqs;
    const hi = translations.hi.pages.home.faqs;
    const ta = translations.ta.pages.home.faqs;
    expect(hi).toHaveLength(en.length);
    expect(ta).toHaveLength(en.length);
    expect(hi[0].question).toContain('क्या');
    expect(ta[0].question).toContain('என்');
    expect(hi[0].question).not.toBe(en[0].question);
    expect(ta[0].question).not.toBe(en[0].question);
  });

  it('prerenders localized home navigation and FAQ while retaining guarded indexing', () => {
    for (const [lang, expected, english] of [
      ['hi', 'क्या मेरी फ़ोटो', 'Are my photos, signatures, or PDFs uploaded to a server?'],
      ['ta', 'என் புகைப்படங்கள்', 'Are my photos, signatures, or PDFs uploaded to a server?'],
    ]) {
      const html = fs.readFileSync(path.join(root, `dist/${lang}/index.html`), 'utf8');
      expect(html).toContain(expected);
      expect(html).not.toContain(english);
      expect(html).toMatch(/name="robots"[^>]+content="noindex/i);
    }
  });
});
