import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EXAM_TYPING_PRESETS, TYPING_DATA_META } from '../data/typingPassages.js';
import { STUDENT_TOOL_CONTENT } from '../data/studentToolContent.js';
import verifiedRules from '../data/verifiedRules.json';

const ROOT = process.cwd();

describe('Formzilo V3.3.1 — Stage 1 editorial quality, accuracy and trust', () => {
  it('replaces public translation-pending notice on Tamil pilot while preserving internal review marker', () => {
    const source = readFileSync(resolve(ROOT, 'src/data/pageContent/compress-pdf-to-100kb.ta.js'), 'utf8');
    expect(source).toContain('TODO(human-review)');
    expect(source).not.toContain('தாய்மொழி மதிப்பாய்விற்காக நிலுவையில் உள்ளது');
    expect(source).toContain(
      'விண்ணப்பிக்கும் இணையதளத்தில் அனுமதிக்கப்பட்ட கோப்பு அளவைச் சரிபார்க்கவும். PDF கோப்பைச் சுருக்கிய பிறகு எழுத்துகள், புகைப்படங்கள் மற்றும் QR குறியீடுகள் தெளிவாக உள்ளனவா என்பதை உறுதிப்படுத்தவும்.'
    );
    expect(source).toContain('/ta/compress-pdf-to-50kb');
    expect(source).toContain('/ta/pdf-compressor');

    const html = readFileSync(resolve(ROOT, 'dist/ta/compress-pdf-to-100kb/index.html'), 'utf8');
    expect(html).toContain('href="/ta/compress-pdf-to-50kb"');
    expect(html).toContain('href="/ta/pdf-compressor"');
    expect(html).not.toContain('50 KB (/compress-pdf-to-50kb)');
    expect(html).not.toContain('200 KB (/pdf-compressor)');
    expect(html).toContain('மூல ஆவணத்தின் வகை, ஸ்கேன் தரம் மற்றும் பக்க எண்ணிக்கையைப் பொறுத்து');
  });

  it('distinguishes typing practice settings from official recruitment benchmarks without placeholder wording', () => {
    expect(TYPING_DATA_META.source.toLowerCase()).not.toContain('placeholder');
    for (const preset of EXAM_TYPING_PRESETS) {
      expect(preset.note.toLowerCase()).toContain('not an official benchmark');
      expect(preset.note.toLowerCase()).not.toContain('placeholder');
    }
    const content = JSON.stringify(STUDENT_TOOL_CONTENT['typing-test-for-exams']);
    expect(content.toLowerCase()).not.toContain('placeholder');
    expect(content.toLowerCase()).toContain('optional');
    expect(content.toLowerCase()).toContain('not official recruitment benchmarks');
  });

  it('preserves F4 manual safe mode with 0/231 verified exam rules', () => {
    const rules = Object.values(verifiedRules.exams).flatMap((exam) => exam.rules || []);
    expect(rules.length).toBe(231);
    expect(rules.filter((r) => r.status === 'verified').length).toBe(0);
    expect(rules.filter((r) => r.status === 'unverified').length).toBe(231);
  });

  it('renders Google privacy, partner sites, Ads Settings, and DAA opt-out links in all privacy policy locales', () => {
    for (const rel of [
      'dist/privacy-policy/index.html',
      'dist/ta/privacy-policy/index.html',
      'dist/hi/privacy-policy/index.html',
    ]) {
      const html = readFileSync(resolve(ROOT, rel), 'utf8');
      expect(html, rel).toContain('https://policies.google.com/technologies/partner-sites');
      expect(html, rel).toContain('https://policies.google.com/privacy');
      expect(html, rel).toContain('https://adssettings.google.com/');
      expect(html, rel).toContain('https://optout.aboutads.info/');
      expect(html, rel).toContain('https://www.cloudflare.com/privacypolicy/');
    }
  });

  it('renders dated visitor-facing changelog entries while keeping noindex', () => {
    const html = readFileSync(resolve(ROOT, 'dist/changelog/index.html'), 'utf8');
    expect(html).toContain('noindex');
    expect(html).toContain('2026-12-28');
    expect(html).toContain('2026-12-27');
    expect(html).toContain('2026-12-26');
    expect(html).toContain('2026-12-23');
    expect(html).not.toContain('No dated site release notes are currently recorded.');
  });
});
