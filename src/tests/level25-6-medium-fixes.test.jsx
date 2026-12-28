import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, beforeEach } from 'vitest';
import translations from '../data/translations.json';
import { LOCALE_INDEXING } from '../config/siteConfig.js';
import { LOCALE_ACTION_MESSAGES, formatLocaleBytes, getLocaleMessages } from '../utils/i18nHelpers.js';
import { clearAllLocalAppData, getOfflineCapabilityBadge } from '../utils/offlineManager.js';

const ROOT = process.cwd();

describe('Level 25.6: Tool Entry Modes, Accessibility, Localization & Offline Controls', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('Phase A (02D): exposes distinct active modes for SpreadsheetCleanerTool and WordCounterTool', () => {
    const sheet = fs.readFileSync(path.join(ROOT, 'src/components/SpreadsheetCleanerTool.jsx'), 'utf8');
    const word = fs.readFileSync(path.join(ROOT, 'src/components/WordCounterTool.jsx'), 'utf8');

    for (const tab of ['paste', 'pdf', 'clean', 'dedupe', 'merge', 'convert-xlsx', 'convert-csv', 'split']) {
      expect(sheet).toContain(tab);
    }
    expect(sheet).toContain('Active mode:');
    expect(sheet).toContain('useEffect(() =>');

    for (const mode of ['words', 'characters', 'cleaner', 'case', 'line-breaks']) {
      expect(word).toContain(mode);
    }
    expect(word).toContain('Active mode:');
  });

  it('Phase B (03A/F8): resolves Navbar search accessible name mismatch and ResumeMaker heading order', () => {
    const navbar = fs.readFileSync(path.join(ROOT, 'src/components/Navbar.jsx'), 'utf8');
    const resume = fs.readFileSync(path.join(ROOT, 'src/components/ResumeMakerTool.jsx'), 'utf8');

    expect(navbar).toContain('aria-label={tr("Search tools and exams")}');
    expect(navbar).toContain('>{tr("Search tools and exams")}</span>');
    expect(resume).toContain('<h2 className="text-lg font-bold">{resume.name || \'Your Name\'}</h2>');
    expect(resume).toContain('<h3 className="border-b border-slate-200');
  });

  it('Phase C (20A/F9): connects i18nHelpers to production UI while keeping locale indexing restricted', () => {
    expect(LOCALE_INDEXING).toEqual({ hi: false, ta: false });
    expect(LOCALE_ACTION_MESSAGES.ta.reviewRequired).toBe(true);
    expect(LOCALE_ACTION_MESSAGES.hi.reviewRequired).toBe(true);
    expect(getLocaleMessages('ta').selectFileLabel).toMatch(/[\u0B80-\u0BFF]/);
    expect(getLocaleMessages('hi').selectFileLabel).toMatch(/[\u0900-\u097F]/);
    expect(formatLocaleBytes(2048, 'en')).toContain('KB');

    for (const rel of [
      'src/components/SpreadsheetCleanerTool.jsx',
      'src/components/WordCounterTool.jsx',
      'src/components/PwaStatusBar.jsx',
      'src/pages/PrivacyPolicyPage.jsx',
    ]) {
      expect(fs.readFileSync(path.join(ROOT, rel), 'utf8')).toContain('i18nHelpers.js');
    }
  });

  it('Phase D (23A/F10): connects offlineManager to UI, shows controlled update & confirmation, preserves unrelated keys', async () => {
    const pwa = fs.readFileSync(path.join(ROOT, 'src/components/PwaStatusBar.jsx'), 'utf8');
    const privacy = fs.readFileSync(path.join(ROOT, 'src/pages/PrivacyPolicyPage.jsx'), 'utf8');

    expect(pwa).toContain('offlineManager.js');
    expect(pwa).toContain('SKIP_WAITING');
    expect(pwa).toContain('CACHE_STALE_NOTICE');
    expect(pwa).not.toContain('window.location.reload()');

    expect(privacy).toContain('offlineManager.js');
    expect(privacy).toContain('onClick={handleClearCachesOnly}');
    expect(privacy).toContain('{disclosure.clearCache}');
    expect(privacy).toContain('onClick={handleClearAllLocalData}');
    expect(privacy).toContain('{disclosure.confirm}');
    expect(translations.en.privacyDisclosure.clearCache).toBe('Clear application cache');
    expect(translations.en.privacyDisclosure.confirm).toBe('Confirm clear');
    expect(privacy).toContain('OCR_PACK_INFO');

    const examBadge = getOfflineCapabilityBadge('exam-kits', false);
    expect(examBadge.status).toBe('cached-stale-warning');

    window.localStorage.setItem('formzilo.test', 'remove-me');
    window.localStorage.setItem('unrelated.app', 'keep-me');
    const res = await clearAllLocalAppData({ includeCaches: false });
    expect(res.ok).toBe(true);
    expect(window.localStorage.getItem('formzilo.test')).toBeNull();
    expect(window.localStorage.getItem('unrelated.app')).toBe('keep-me');
  });
});
