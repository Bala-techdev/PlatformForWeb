import React from 'react';
import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { PageContentSections } from '../components/PageContentSections.jsx';
import { getMessages, prepare } from '../locales/runtime.js';
import customContent from '../data/pageContent/custom-kb-resizer.js';
import batchContent from '../data/pageContent/batch-resizer.js';
import dpiContent from '../data/pageContent/dpi-changer.js';
import { translateImageMessage } from '../locales/imageMessages.js';

const content = {
  intro: 'Resize any JPG, PNG, WebP, or HEIC photo or signature to exact pixel or centimetre dimensions and a verified minimum–maximum KB range (such as 10–20 KB, 20–50 KB, 100 KB, or 200 KB) locally in your browser without uploading files.',
  steps: ['Drop or choose a portrait, signature, or document image from your phone or computer (JPG, PNG, WebP, or HEIC).'],
  faqs: [],
};

afterEach(() => { document.body.innerHTML = ''; });

it.each([['ta', 'இந்தக் கருவியைப் பயன்படுத்துவது எப்படி'], ['hi', 'इस टूल का उपयोग कैसे करें']])(
  'renders and hydrates the %s shared image content without English fallback', async (language, translatedHeading) => {
    await prepare(language, false);
    const view = <MemoryRouter initialEntries={[`/${language}/custom-kb-resizer`]}>
      <LanguageProvider initialLanguage={language} directory={false}>
        <PageContentSections content={content} localize />
      </LanguageProvider>
    </MemoryRouter>;
    const host = document.createElement('div');
    host.innerHTML = renderToString(view);
    document.body.append(host);
    expect(host.textContent).toContain(translatedHeading);
    expect(host.textContent).not.toContain('Resize any JPG, PNG');
    let root;
    await act(async () => { root = hydrateRoot(host, view, { onRecoverableError: error => { throw error; } }); });
    await act(async () => root.unmount());
    host.remove();
  },
);

it('keeps localized internal image guide navigation in the selected language', async () => {
  await prepare('ta', false);
  const view = <MemoryRouter initialEntries={['/ta/custom-kb-resizer']}>
    <LanguageProvider initialLanguage="ta" directory={false}>
      <PageContentSections content={{ ...content, featuredGuides: [{ to: '/privacy-policy', label: 'Privacy' }] }} localize />
    </LanguageProvider>
  </MemoryRouter>;
  const host = document.createElement('div');
  host.innerHTML = renderToString(view);
  expect(host.querySelector('a[href="/ta/privacy-policy"]')).not.toBeNull();
});

it.each(['ta', 'hi'])('renders every scoped image editorial module in %s without source-copy fallback', async (language) => {
  await prepare(language, false);
  const modules = [customContent, batchContent, dpiContent];
  const diagramCopy = [
    'Batch Queue (20 Photos)', 'Single ZIP Export (Zero Uploads)', 'Before (Phone Default)',
    'After (JFIF APP0 Patched)', 'Over-Compressed (19 KB)', 'White-Flattened JPG',
  ];
  for (const moduleContent of modules) {
    const view = <MemoryRouter initialEntries={[`/${language}${moduleContent.path}`]}>
      <LanguageProvider initialLanguage={language} directory={false}>
        <PageContentSections content={moduleContent} localize />
      </LanguageProvider>
    </MemoryRouter>;
    const html = renderToString(view);
    const sourceStrings = [];
    const collect = value => {
      if (typeof value === 'string') sourceStrings.push(value);
      else if (Array.isArray(value)) value.forEach(collect);
      else if (value && typeof value === 'object') Object.values(value).forEach(collect);
    };
    collect(moduleContent);
    for (const text of new Set(sourceStrings.filter(value => value.length > 35 && !value.startsWith('/') && !value.includes('http')))) {
      expect(html, `${language} fell back to source copy: ${text}`).not.toContain(text);
    }
    for (const text of diagramCopy) expect(html).not.toContain(text);
    expect(html).not.toContain('How to use this tool');
  }
});

it.each(['ta', 'hi'])('localizes dynamic image validation and target-size results in %s', async language => {
  await prepare(language, false);
  const tr = getMessages(language, false).tr;
  const invalid = translateImageMessage('"candidate-photo.png" does not match a supported JPEG, PNG, WebP, GIF, BMP, HEIC, AVIF, or PDF file signature.', tr);
  const outOfRange = translateImageMessage('Even at maximum JPEG quality, output is 8.2 KB (below the 10 KB minimum). Increase dimensions or photo detail.', tr);
  expect(invalid).toContain('candidate-photo.png');
  expect(invalid).not.toContain('does not match a supported');
  expect(outOfRange).toContain('8.2');
  expect(outOfRange).toContain('10');
  expect(outOfRange).not.toContain('Even at maximum JPEG quality');
});
