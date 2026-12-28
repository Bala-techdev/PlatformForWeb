import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  __resetAdScriptLoaderForTests,
  loadAdSenseScriptIfConsented,
  deferPlacement,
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

  it('keeps VITE_ADSENSE_CLIENT empty while verifying public/ads.txt ownership entry', () => {
    expect(ADSENSE_CLIENT).toBe('');
    const adsTxt = readFileSync(join(process.cwd(), 'public/ads.txt'), 'utf8');
    const activeLines = adsTxt
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'));
    expect(activeLines).toEqual(['google.com, pub-7979282297356581, DIRECT, f08c47fec0942fa0']);
  });

  it('cancels deferred AdSense script injection when consent is revoked before timer fires', () => {
    Object.defineProperty(document, 'readyState', { configurable: true, value: 'complete' });
    expect(loadAdSenseScriptIfConsented(true, document.body)).toBe(false);
    const mount = vi.fn();
    const scheduled = deferPlacement(mount);
    expect(scheduled).toBe(true);
    expect(document.querySelector('script[data-formzilo-adsense="true"]')).toBeNull();

    // Revoke before 3s timer expires
    updateGoogleConsentMode({ ads: false, analytics: false });
    vi.advanceTimersByTime(5000);
    expect(mount).not.toHaveBeenCalled();
    expect(document.querySelector('script[data-formzilo-adsense="true"]')).toBeNull();

    const lastUpdate = [...window.dataLayer].reverse().find((entry) => entry[0] === 'consent' && entry[1] === 'update');
    expect(lastUpdate[2].ad_storage).toBe('denied');
    expect(lastUpdate[2].ad_personalization).toBe('denied');
  });

  it('keeps all advertising consent signals denied even when the local panel says ads are accepted', () => {
    updateGoogleConsentMode({ ads: true, analytics: true });
    const lastUpdate = [...window.dataLayer].reverse().find((entry) => entry[0] === 'consent' && entry[1] === 'update');
    expect(lastUpdate[2].ad_storage).toBe('denied');
    expect(lastUpdate[2].ad_user_data).toBe('denied');
    expect(lastUpdate[2].ad_personalization).toBe('denied');
    expect(lastUpdate[2].analytics_storage).toBe('granted');
  });

  it('does not auto-persist drawn signatures in SignPdfTool.jsx', () => {
    expect(signPdfSource).not.toContain('writeCompatStorage(SAVED_SIG_KEY');
    expect(signPdfSource).toContain('Delete saved signature');
  });
});
