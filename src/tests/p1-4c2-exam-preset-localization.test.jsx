import React from 'react';
import { expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { ExamKitWorkspace } from '../components/ExamKitWorkspace.jsx';
import { EXAMS } from '../data/exams.js';
import { getMessages, prepare } from '../locales/runtime.js';
import { getExamSafeModeSummary } from '../utils/examSafeMode.js';
import verifiedRules from '../data/verifiedRules.json';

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
