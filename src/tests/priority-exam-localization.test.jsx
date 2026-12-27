import React from 'react';
import { expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import PresetPage from '../pages/PresetPage.jsx';
import { EXAMS } from '../data/exams.js';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { getMessages, prepare } from '../locales/runtime.js';
import { getSlotSafeMode } from '../utils/examSafeMode.js';
import verifiedRules from '../data/verifiedRules.json';

const slugs = [
  'upsc', 'ibps-po', 'ibps-clerk', 'sbi', 'lic',
  'rrb-ntpc', 'rrb-group-d', 'neet-ug', 'jee-main', 'gate', 'cuet',
];
const structuralKeys = new Set(['path', 'to', 'asset', 'type', 'verbatimText']);
function copyStrings(value) {
  if (typeof value === 'string') return [value];
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([key, child]) =>
    structuralKeys.has(key) ? [] : copyStrings(child));
}

it.each(slugs.flatMap(slug => ['ta', 'hi'].map(language => [slug, language])))(
  '%s renders its own editorial and keeps F4 active in %s',
  async (slug, language) => {
    const exam = EXAMS.find(item => item.slug === slug);
    const content = PAGE_CONTENT_BY_PATH[exam.canonicalPath];
    await prepare(language, false);
    const { tr } = getMessages(language, false);
    const html = renderToString(
      <MemoryRouter initialEntries={[`/${language}${exam.canonicalPath}`]}>
        <HelmetProvider>
          <LanguageProvider initialLanguage={language} directory={false}>
            <PresetPage forcedSlug={slug} />
          </LanguageProvider>
        </HelmetProvider>
      </MemoryRouter>,
    );
    const page = new DOMParser().parseFromString(html, 'text/html');
    const editorial = page.querySelector('[data-seo-content]');
    expect(editorial.textContent).toContain(tr(content.intro));
    for (const source of copyStrings(content)) {
      expect(tr(source), source).not.toBe(source);
      expect(editorial.textContent, source).not.toContain(source);
    }
    expect(page.body.textContent).toContain(tr('Unverified preparation preset — manual safe mode'));
    if (slug.startsWith('rrb-')) {
      expect(page.body.textContent).toContain(tr('Live photograph capture required — static upload preset suppressed'));
      const photo = exam.slots.find(slot => slot.documentType === 'photo');
      expect(getSlotSafeMode(slug, photo, verifiedRules).mode).toBe('live-capture-only');
      const otherRrbRoute = slug === 'rrb-ntpc' ? '/exam-kits/rrb-group-d' : '/rrb-photo-resizer';
      const otherRrbTitle = PAGE_CONTENT_BY_PATH[otherRrbRoute].deepDiveSections[0].title;
      expect(editorial.textContent).not.toContain(tr(otherRrbTitle));
    } else {
      expect(page.body.textContent).toContain(tr('Apply Manual Requirements'));
    }
    expect(page.querySelector('input[type="file"]')).toBeNull();
    for (const slot of exam.slots) {
      expect(getSlotSafeMode(slug, slot, verifiedRules).allowAutoPrefill).toBe(false);
    }
    if (slug === 'ibps-po') {
      const declaration = content.deepDiveSections.find(section => section.templateBox).templateBox;
      expect(editorial.querySelector('p[lang="en"]').textContent).toBe(declaration.verbatimText);
    }
  },
);
