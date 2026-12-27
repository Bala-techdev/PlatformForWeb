import { describe, expect, it } from 'vitest';
import { buildGuideSeoTitle, htmlEncodedLength } from '../pages/GuideArticlePage.jsx';
import guidesData from '../data/guides.json';
import { CALCULATOR_GUIDES } from '../data/calculatorGuides.js';

const DANGLING_END_WORDS = new Set([
  'to',
  'at',
  'on',
  'for',
  'in',
  'of',
  'with',
  'from',
  'by',
  'as',
  'or',
  'and',
  '&',
  'your',
  'a',
  'an',
  'the',
  'be',
  'will',
  'before',
  'without',
]);

describe('buildGuideSeoTitle', () => {
  it('fixes the five flagged guide titles without dangling connector words when truncating raw titles', () => {
    const flagged = {
      'add-signature-to-pdf-guide': 'How to Add a Handwritten Signature & Date | Formzilo',
      'passport-photo-size-pixels-and-cm': 'Photo Dimensions in cm, Inches, Pixels & DPI | Formzilo',
      'scan-signature-on-phone': 'How to Photograph & Clean a Signature | Formzilo',
      'how-to-improve-typing-speed-for-exams': 'How to Improve Typing Speed & Accuracy | Formzilo',
      'how-we-verify-exam-rules': 'How Formzilo Verifies Exam Rules | Formzilo',
    };

    for (const [slug, expected] of Object.entries(flagged)) {
      const guide = guidesData.guides.find((g) => g.slug === slug);
      expect(guide).toBeTruthy();
      const result = buildGuideSeoTitle(guide.title);
      expect(result).toBe(expected);
      expect(htmlEncodedLength(result)).toBeLessThanOrEqual(60);
    }
  });

  it('uses explicit guide.seoTitle cleanly when provided', () => {
    const verifyGuide = guidesData.guides.find((g) => g.slug === 'how-we-verify-exam-rules');
    expect(buildGuideSeoTitle(verifyGuide.seoTitle || verifyGuide.title)).toBe(
      'How Formzilo Verifies Official Exam Rules | Formzilo'
    );
  });

  it('does not alter titles that fit within the 60-character HTML limit', () => {
    const shortTitle = 'Compress Exam Photos to 20 KB for SSC';
    const result = buildGuideSeoTitle(shortTitle);
    expect(result).toBe(`${shortTitle} | Formzilo`);
    expect(htmlEncodedLength(result)).toBeLessThanOrEqual(60);
  });

  it('keeps all 39 guide SEO titles <= 60 HTML chars, unique, and free of dangling connectors', () => {
    const allGuides = [...guidesData.guides, ...CALCULATOR_GUIDES];
    const seen = new Set();

    for (const guide of allGuides) {
      const seoTitle = buildGuideSeoTitle(guide.seoTitle || guide.title);
      expect(seoTitle.endsWith(' | Formzilo')).toBe(true);
      expect(htmlEncodedLength(seoTitle)).toBeLessThanOrEqual(60);

      const head = seoTitle.slice(0, -' | Formzilo'.length).trim();
      const lastWord = head.split(/\s+/).pop().replace(/[&,\-:;]+$/g, '').toLowerCase();
      expect(DANGLING_END_WORDS.has(lastWord)).toBe(false);
      expect(head.endsWith('&')).toBe(false);

      const openIdx = head.lastIndexOf('(');
      if (openIdx !== -1) {
        expect(head.indexOf(')', openIdx)).toBeGreaterThan(openIdx);
      }

      seen.add(seoTitle);
    }

    expect(seen.size).toBe(allGuides.length);
  });
});
