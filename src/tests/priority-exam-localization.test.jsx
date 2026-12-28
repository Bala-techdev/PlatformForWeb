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
  'india-post-gds', 'pan-nsdl', 'pan-utiitsl', 'passport-seva', 'tnea', 'tnusrb', 'trb',
  'us-ds-160', 'uk-passport', 'schengen-visa', 'canada-ircc', 'australia', 'uae',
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
    const helmetContext = {};
    const previousCanUseDOM = HelmetProvider.canUseDOM;
    HelmetProvider.canUseDOM = false;
    let html;
    try {
      html = renderToString(
        <MemoryRouter initialEntries={[`/${language}${exam.canonicalPath}`]}>
          <HelmetProvider context={helmetContext}>
            <LanguageProvider initialLanguage={language} directory={false}>
              <PresetPage forcedSlug={slug} />
            </LanguageProvider>
          </HelmetProvider>
        </MemoryRouter>,
      );
    } finally {
      HelmetProvider.canUseDOM = previousCanUseDOM;
    }
    const page = new DOMParser().parseFromString(html, 'text/html');
    const editorial = page.querySelector('[data-seo-content]');
    expect(editorial.textContent).toContain(tr(content.intro));
    for (const source of copyStrings(content)) {
      expect(tr(source), source).not.toBe(source);
      expect(editorial.textContent, source).not.toContain(source);
    }
    const safeModeLabel = exam.category === 'International'
      ? 'Unverified portal preset — manual safe mode'
      : 'Unverified preparation preset — manual safe mode';
    expect(tr(safeModeLabel)).not.toBe(safeModeLabel);
    expect(page.body.textContent).toContain(tr(safeModeLabel));
    if (exam.category === 'International') {
      const { helmet } = helmetContext;
      const description = tr.hint({ route: exam.canonicalPath }, exam.seoDescription);
      const script = language === 'ta' ? /\p{Script=Tamil}/u : /\p{Script=Devanagari}/u;
      expect(description).toMatch(script);
      expect(helmet.title.toString()).toMatch(script);
      expect(helmet.meta.toString()).toContain('noindex, follow');
      expect(helmet.link.toString()).toContain(`href="https://formzilo.in${exam.canonicalPath}"`);
      const schemas = new DOMParser()
        .parseFromString(helmet.script.toString(), 'text/html')
        .querySelectorAll('script[type="application/ld+json"]');
      const schema = Object.fromEntries(Array.from(schemas, scriptNode => {
        const value = JSON.parse(scriptNode.textContent);
        return [value['@type'], value];
      }));
      expect(schema.WebApplication.description).toBe(description);
      expect(schema.HowTo.step.map(step => step.text)).toEqual(content.steps.map(step => tr(step)));
      expect(schema.FAQPage.mainEntity.map(faq => [faq.name, faq.acceptedAnswer.text]))
        .toEqual(content.faqs.map(faq => [tr(faq.question), tr(faq.answer)]));
      expect([...page.querySelectorAll('a')].some(link => link.href === exam.officialSourceUrl)).toBe(true);
    }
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
    if (slug === 'pan-nsdl' || slug === 'pan-utiitsl') {
      const otherSlug = slug === 'pan-nsdl' ? 'pan-utiitsl' : 'pan-nsdl';
      const otherPan = EXAMS.find(item => item.slug === otherSlug);
      expect(editorial.textContent).toContain(tr(content.steps[0]));
      expect(editorial.textContent).not.toContain(tr(PAGE_CONTENT_BY_PATH[otherPan.canonicalPath].intro));
    }
    if (slug === 'ibps-po') {
      const declaration = content.deepDiveSections.find(section => section.templateBox).templateBox;
      expect(editorial.querySelector('p[lang="en"]').textContent).toBe(declaration.verbatimText);
    }
  },
);
