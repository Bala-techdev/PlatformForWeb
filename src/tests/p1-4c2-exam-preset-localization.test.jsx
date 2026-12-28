import React from 'react';
import { expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { ExamKitWorkspace } from '../components/ExamKitWorkspace.jsx';
import { EXAMS } from '../data/exams.js';
import { getMessages, prepare } from '../locales/runtime.js';
import { getExamSafeModeSummary } from '../utils/examSafeMode.js';
import { PageContentSections } from '../components/PageContentSections.jsx';
import PresetPage from '../pages/PresetPage.jsx';
import tnpscContent from '../data/pageContent/tnpsc-photo-resizer.js';
import { INDIAN_EXAM_KIT_CONTENT } from '../data/pageContent/indian-exam-kits.js';
import verifiedRules from '../data/verifiedRules.json';

const tnpscGroup4Content = INDIAN_EXAM_KIT_CONTENT.find((content) => content.path === '/tnpsc-group-4-photo');

const workspaces = [
  ['tnpsc', 'ta', 'ஆவண வகைகள்'],
  ['ssc-cgl', 'hi', 'दस्तावेज़ के प्रकार'],
];

it.each(workspaces)('renders localized %s preset workspace in %s without English shared controls', async (slug, language, translatedModes) => {
  await prepare(language, false);
  const preset = EXAMS.find((exam) => exam.slug === slug);
  const view = <MemoryRouter initialEntries={[`/${language}${preset.canonicalPath}`]}>
    <LanguageProvider initialLanguage={language} directory={false}>
      <ExamKitWorkspace preset={preset} />
    </LanguageProvider>
  </MemoryRouter>;
  const html = renderToString(view);
  expect(html).toContain(translatedModes);
  expect(html).not.toContain('Document modes');
  expect(html).not.toContain('Apply Manual Requirements');
  expect(html).not.toContain('Safe mode does not prefill unverified');
});

it.each(['ta', 'hi'])('has a localized route title and manual-safe guidance for all 29 preset routes in %s', async (language) => {
  await prepare(language, false);
  const { tr } = getMessages(language, false);
  expect(EXAMS).toHaveLength(29);
  for (const exam of EXAMS) {
    expect(tr.route(exam.canonicalPath, `${exam.name} Photo Resizer`)).not.toBe(`${exam.name} Photo Resizer`);
    expect(tr.hint({ route: exam.canonicalPath }, exam.seoDescription)).not.toBe(exam.seoDescription);
    const safety = getExamSafeModeSummary(exam, verifiedRules);
    expect(safety.allVerified).toBe(false);
    expect(safety.unverifiedSlotCount).toBe(exam.slots.length);
  }
});

it.each(['ta', 'hi'])('renders TNPSC editorial content in %s without English source-copy fallback', async (language) => {
  await prepare(language, false);
  const view = <MemoryRouter initialEntries={[`/${language}/tnpsc-photo-resizer`]}>
    <LanguageProvider initialLanguage={language} directory={false}>
      <PageContentSections content={tnpscContent} localize />
    </LanguageProvider>
  </MemoryRouter>;
  const html = renderToString(view);
  const sourceStrings = [];
  const collect = value => {
    if (typeof value === 'string') sourceStrings.push(value);
    else if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === 'object') Object.entries(value)
      .filter(([key]) => !['asset', 'type', 'to'].includes(key))
      .forEach(([, child]) => collect(child));
  };
  collect(tnpscContent);
  for (const text of new Set(sourceStrings.filter(value => value.length > 35 && !value.includes('http')))) {
    expect(html, `${language} fell back to source copy: ${text}`).not.toContain(text);
  }
  expect(html).not.toContain('Use this browser-local workspace');
  expect(html).not.toContain('Open the current TNPSC notification');
});

it.each(['ta', 'hi'])('renders distinct TNPSC Group 4 editorial copy in %s without English fallback', async (language) => {
  await prepare(language, false);
  const tr = getMessages(language, false).tr;
  const view = <MemoryRouter initialEntries={[`/${language}/tnpsc-group-4-photo`]}>
    <LanguageProvider initialLanguage={language} directory={false}>
      <PageContentSections content={tnpscGroup4Content} localize />
    </LanguageProvider>
  </MemoryRouter>;
  const html = renderToString(view);
  const sourceStrings = [];
  const collect = value => {
    if (typeof value === 'string') sourceStrings.push(value);
    else if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === 'object') Object.entries(value)
      .filter(([key]) => !['asset', 'type', 'to'].includes(key))
      .forEach(([, child]) => collect(child));
  };
  collect(tnpscGroup4Content);
  for (const text of new Set(sourceStrings.filter(value => value.length > 35 && !value.includes('http')))) {
    expect(html, `${language} fell back to source copy: ${text}`).not.toContain(text);
  }
  const group4Specific = 'Verify Tamil/English name spelling, PSTM/community certificate numbers, and preview thumbnails before locking submission.';
  expect(html).toContain(tr(group4Specific));
  expect(html).not.toContain('TNPSC OTR photo or signature dimensions');
  expect(html).toContain('https://www.tnpsc.gov.in/');
  expect(html).toContain('https://apply.tnpscexams.in/');
  expect(html).toContain(`href="/${language}/tnpsc-photo-resizer"`);
});

it.each(['ta', 'hi'])('renders the Group 4 F4 manual-safe badge in %s', async (language) => {
  await prepare(language, false);
  const tr = getMessages(language, false).tr;
  const view = <MemoryRouter initialEntries={[`/${language}/tnpsc-group-4-photo`]}>
    <HelmetProvider>
      <LanguageProvider initialLanguage={language} directory={false}>
        <PresetPage forcedSlug="tnpsc-group-4" />
      </LanguageProvider>
    </HelmetProvider>
  </MemoryRouter>;
  const html = renderToString(view);
  expect(html).toContain(tr('Unverified OTR preset — manual safe mode'));
  expect(html).not.toContain('Unverified OTR preset — manual safe mode');
});
