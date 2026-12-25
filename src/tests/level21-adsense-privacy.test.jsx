import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  __resetAdScriptLoaderForTests,
  loadAdSenseScriptIfConsented,
  updateGoogleConsentMode,
} from '../utils/adScriptLoader.js';
import { ADSENSE_CLIENT } from '../config/siteConfig.js';
import signPdfSource from '../components/SignPdfTool.jsx?raw';

describe('Level 21: AdSense Readiness and Privacy', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    __resetAdScriptLoaderForTests();
    document.head.innerHTML = '';
    window.dataLayer = [];
    delete window.gtag;
  });

  afterEach(() => {
    __resetAdScriptLoaderForTests();
    vi.useRealTimers();
  });

  it('keeps VITE_ADSENSE_CLIENT empty and public/ads.txt commented by default', () => {
    expect(ADSENSE_CLIENT).toBe('');
    const adsTxt = readFileSync(join(process.cwd(), 'public/ads.txt'), 'utf8');
    const activeLines = adsTxt
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'));
    expect(activeLines).toEqual([]);
  });

  it('cancels deferred AdSense script injection when consent is revoked before timer fires', () => {
    Object.defineProperty(document, 'readyState', { configurable: true, value: 'complete' });
    const scheduled = loadAdSenseScriptIfConsented(true, 'ca-pub-test-only');
    expect(scheduled).toBe(true);
    expect(document.querySelector('script[data-formzilo-adsense="true"]')).toBeNull();

    // Revoke before 3s timer expires
    updateGoogleConsentMode({ ads: false, analytics: false });
    vi.advanceTimersByTime(5000);
    expect(document.querySelector('script[data-formzilo-adsense="true"]')).toBeNull();

    const lastUpdate = [...window.dataLayer].reverse().find((entry) => entry[0] === 'consent' && entry[1] === 'update');
    expect(lastUpdate[2].ad_storage).toBe('denied');
    expect(lastUpdate[2].ad_personalization).toBe('denied');
  });

  it('keeps ad_personalization denied even when ads consent is granted locally', () => {
    updateGoogleConsentMode({ ads: true, analytics: true });
    const lastUpdate = [...window.dataLayer].reverse().find((entry) => entry[0] === 'consent' && entry[1] === 'update');
    expect(lastUpdate[2].ad_storage).toBe('granted');
    expect(lastUpdate[2].ad_personalization).toBe('denied');
  });

  it('does not auto-persist drawn signatures in SignPdfTool.jsx', () => {
    expect(signPdfSource).not.toContain('writeCompatStorage(SAVED_SIG_KEY');
    expect(signPdfSource).toContain('Delete saved signature');
  });
});
