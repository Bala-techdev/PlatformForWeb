import React from 'react';
import { expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import PresetPage from '../pages/PresetPage.jsx';
import cgl from '../data/pageContent/ssc-photo-signature.js';
import { INDIAN_EXAM_KIT_CONTENT } from '../data/pageContent/indian-exam-kits.js';
import { getMessages, prepare } from '../locales/runtime.js';

const routes = [
  ['ssc-cgl', cgl],
  ...['ssc-chsl', 'ssc-gd'].map(slug => [
    slug, INDIAN_EXAM_KIT_CONTENT.find(({ path }) => path === `/exam-kits/${slug}`),
  ]),
];
const structuralKeys = new Set(['path', 'to', 'asset', 'type']);
function copyStrings(value) {
  if (typeof value === 'string') return [value];
  if (!value || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([key, child]) =>
    structuralKeys.has(key) ? [] : copyStrings(child));
}

it.each(routes.flatMap(([slug, content]) => ['ta', 'hi'].map(language => [slug, language, content])))(
  '%s renders its editorial and retains live capture in %s',
  async (slug, language, content) => {
    await prepare(language, false);
    const { tr } = getMessages(language, false);
    const html = renderToString(
      <MemoryRouter initialEntries={[`/${language}${content.path}`]}>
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
    expect(page.body.textContent).toContain(tr('Live photograph capture required — static upload preset suppressed'));
    expect(page.body.textContent).toContain(tr('Unverified preparation preset — manual safe mode'));
    expect(page.querySelector('input[type="file"]')).toBeNull();
    expect(page.querySelector('a[href="https://ssc.gov.in/"]')).not.toBeNull();
  },
);
