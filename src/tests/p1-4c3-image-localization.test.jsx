import React from 'react';
import { expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { getMessages, prepare } from '../locales/runtime.js';
import { translateImageMessage } from '../locales/imageMessages.js';
import { PhotoCheckerTool } from '../components/PhotoCheckerTool.jsx';
import { evaluatePhotoAgainstExam } from '../utils/photoChecker.js';
import { EXAMS } from '../data/exams.js';
import { PAGE_CONTENT_BY_PATH } from '../data/pageContent/index.js';
import { PHASE3_TOOL_CONTENT } from '../data/phase3ToolContent.js';
import toolContent from '../data/toolContent.json';
import PhotoBackgroundPage from '../pages/PhotoBackgroundPage.jsx';
import PhotoNameDatePage from '../pages/PhotoNameDatePage.jsx';
import PhotoSheetMakerPage from '../pages/PhotoSheetMakerPage.jsx';
import PhotoSignatureJoinerPage from '../pages/PhotoSignatureJoinerPage.jsx';
import SignatureCleanerPage from '../pages/SignatureCleanerPage.jsx';
import ThumbCleanerPage from '../pages/ThumbCleanerPage.jsx';
import Phase3ToolRoutePage from '../pages/Phase3ToolRoutePage.jsx';

const routes = [
  ['/photo-name-date-strip', <PhotoNameDatePage />],
  ['/signature-cleaner', <SignatureCleanerPage />],
  ['/thumb-impression-cleaner', <ThumbCleanerPage />, toolContent.thumbImpressionCleaner],
  ['/photo-signature-joiner', <PhotoSignatureJoinerPage />],
  ['/passport-photo-sheet', <PhotoSheetMakerPage />],
  ['/photo-background', <PhotoBackgroundPage />],
  ['/background-tools', <PhotoBackgroundPage canonicalPath="/background-tools" />, PAGE_CONTENT_BY_PATH['/photo-background']],
  ...['photo-checker', 'exam-photo-checker'].map(id => [
    `/${id}`, <Phase3ToolRoutePage toolPath={`/${id}`} />, PHASE3_TOOL_CONTENT[id],
  ]),
];

function renderPage(element, locale, path) {
  const context = {};
  const previousCanUseDOM = HelmetProvider.canUseDOM;
  HelmetProvider.canUseDOM = false;
  try {
    const html = renderToString(
      <MemoryRouter initialEntries={[`/${locale}${path}`]}>
        <HelmetProvider context={context}>
          <LanguageProvider initialLanguage={locale} directory={false}>
            {element}
          </LanguageProvider>
        </HelmetProvider>
      </MemoryRouter>,
    );
    const { helmet } = context;
    return new DOMParser().parseFromString(
      `<html><head>${helmet.title}${helmet.meta}${helmet.link}${helmet.script}</head><body>${html}</body></html>`,
      'text/html',
    );
  } finally {
    HelmetProvider.canUseDOM = previousCanUseDOM;
  }
}

it.each(routes.flatMap(([path, element, content = PAGE_CONTENT_BY_PATH[path]]) =>
  ['ta', 'hi'].map(locale => [path, locale, element, content])))(
  '%s renders localized %s editorial, metadata and FAQ copy',
  async (path, locale, element, content) => {
    await prepare(locale, false);
    const { tr } = getMessages(locale, false);
    const page = renderPage(element, locale, path);
    const editorial = page.querySelector('[data-seo-content]');
    const script = locale === 'ta' ? /\p{Script=Tamil}/u : /\p{Script=Devanagari}/u;
    expect(page.title).toMatch(script);
    expect(page.querySelector('meta[name="description"]').content).toMatch(script);
    expect(page.querySelector('link[rel="canonical"]').href).toBe(`https://formzilo.in${path}`);
    expect(page.querySelector('meta[name="robots"]').content).toBe('noindex, follow');
    for (const source of [content.intro ?? content.whatItDoes, ...content.steps]) {
      expect(tr(source), source).toMatch(script);
      expect(editorial.textContent).toContain(tr(source).replaceAll('`', ''));
    }
    const schemas = [...page.querySelectorAll('script[type="application/ld+json"]')]
      .map(scriptNode => JSON.parse(scriptNode.textContent));
    for (const faq of schemas.find(schema => schema['@type'] === 'FAQPage')?.mainEntity ?? []) {
      expect(faq.name).toMatch(script);
      expect(faq.acceptedAnswer.text).toMatch(script);
    }
  },
);

it.each(['ta', 'hi'])('localizes checker controls and technical results without changing F4 in %s', async locale => {
  await prepare(locale, false);
  const { tr } = getMessages(locale, false);
  const page = renderPage(<PhotoCheckerTool />, locale, '/photo-checker');
  expect(page.body.textContent).toContain(tr('Upload Photo to Check'));
  expect(page.querySelector('input[aria-label="Manual Width (px)"]')).toBeNull();
  expect(page.querySelector(`input[aria-label="${tr('Manual Width (px)')}"]`).value).toBe('');
  const exam = EXAMS.find(record => record.slug === 'tnpsc');
  const metrics = {
    sizeKB: 34.25, width: 276, height: 354, mimeType: 'image/jpeg', isJpeg: true,
    laplacianVariance: 52, meanBrightness: 120, contrastStdDev: 31,
    isLightBackground: true, shadowRisk: false, meanBorderBrightness: 212,
    borderStdDev: 8, faceDetected: true, centerOffsetRatio: 0.12,
  };
  const original = evaluatePhotoAgainstExam(metrics, exam, { safeMode: true });
  const report = evaluatePhotoAgainstExam(metrics, exam, { safeMode: true, translate: tr });
  expect(report.safeModeSuppressed).toBe(true);
  expect(report.targetSlot).toBeNull();
  expect(report.checks.map(check => check.pass)).toEqual(original.checks.map(check => check.pass));
  expect(report.checks[1].detail).toContain('34.25 KB');
  expect(report.checks[1].detail).not.toContain('Current size');
  expect(report.checks[2].detail).toContain('276 × 354 px');
  expect(report.checks.find(check => check.id === 'blur').detail).toContain('52');
  const invalidFile = translateImageMessage('"sample.jpg" is empty (0 bytes).', tr);
  expect(invalidFile).toContain('sample.jpg');
  expect(invalidFile).not.toContain('is empty');
});
