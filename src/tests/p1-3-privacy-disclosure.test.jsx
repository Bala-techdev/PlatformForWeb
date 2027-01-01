import React from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, afterEach, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ensureGoogleConsentDefaults,
  loadAdSenseScriptIfConsented,
  updateGoogleConsentMode,
} from '../utils/adScriptLoader.js';
import { ConsentProvider, useConsent } from '../context/ConsentContext.jsx';
import { getAnalyticsConsentState } from '../utils/analytics.js';
import { clearAllLocalAppData } from '../utils/offlineManager.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const ROOT = process.cwd();
const translations = JSON.parse(readFileSync(join(ROOT, 'src/data/translations.json'), 'utf8'));
let root;
let container;

function ConsentHarness() {
  const { consent, acceptAll, acceptEssentialOnly } = useConsent();
  return (
    <div>
      <output data-testid="decision">{String(consent.decided)}</output>
      <button onClick={acceptAll}>accept</button>
      <button onClick={acceptEssentialOnly}>reject</button>
    </div>
  );
}

afterEach(() => {
  act(() => root?.unmount());
  root = null;
  container?.remove();
  container = null;
  localStorage.removeItem('formzilo.consent.v1');
  vi.unstubAllGlobals();
});

describe('P1-3 privacy disclosures', () => {
  it('provides the complete disclosure set in English, Tamil, and Hindi', () => {
    const required = [
      'heading', 'files', 'storage', 'ads', 'googleData', 'googlePrivacyPolicy',
      'googleAdsSettings', 'daaOptOut', 'cloudflareLink',
      'analytics', 'hosting', 'performance', 'choices', 'regions', 'retention', 'children',
      'storageHeading', 'storageUnavailable', 'ocrAssets', 'clearCache', 'clearAll',
      'clearPrompt', 'confirm', 'cancel', 'cacheCleared', 'cacheError', 'dataCleared', 'dataClearError',
    ];
    for (const locale of ['en', 'ta', 'hi']) {
      const content = translations[locale].privacyDisclosure;
      for (const key of required) expect(content[key], `${locale}.${key}`).toBeTruthy();
      expect(content.performance).toContain('Cloudflare Web Analytics');
      expect(content.choices).toBeTruthy();
      expect(translations[locale].consent.hostingNotice).toContain('Cloudflare');
    }
    expect(translations.en.privacyDisclosure.performance).toContain('is disabled');
    expect(translations.ta.privacyDisclosure.performance).toContain('முடக்கப்பட்டுள்ளது');
    expect(translations.hi.privacyDisclosure.performance).toContain('बंद है');
    expect(translations.ta.privacyDisclosure.regions).toContain('சான்றளித்த');
    expect(translations.hi.privacyDisclosure.regions).toContain('प्रमाणित');
  });

  it('reports incomplete local data clearing when cache storage fails', async () => {
    localStorage.setItem('formzilo.consent.v1', '{"decided":true,"analytics":true}');
    vi.stubGlobal('caches', { keys: async () => { throw new Error('Cache storage unavailable'); } });
    const result = await clearAllLocalAppData();
    expect(result).toMatchObject({ ok: false, removedKeys: 1, deletedCaches: 0 });
    expect(localStorage.getItem('formzilo.consent.v1')).toBeNull();
  });

  it('does not enable advertising signals or mount AdSense from local preferences', () => {
    ensureGoogleConsentDefaults();
    updateGoogleConsentMode({ ads: true, analytics: true });
    const update = [...window.dataLayer].reverse().find((entry) => entry[0] === 'consent' && entry[1] === 'update');
    expect(update[2]).toMatchObject({
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    expect(loadAdSenseScriptIfConsented(true, document.body)).toBe(false);
    expect(document.querySelector('script[data-formzilo-adsense="true"]')).toBeNull();
  });

  it('stores essential-only rejection and withdraws previously granted analytics', async () => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => root.render(<ConsentProvider><ConsentHarness /></ConsentProvider>));
    await act(async () => container.querySelector('button').click());
    expect(JSON.parse(localStorage.getItem('formzilo.consent.v1'))).toMatchObject({ ads: true, analytics: true, decided: true });
    expect(getAnalyticsConsentState()).toBe(true);

    await act(async () => container.querySelectorAll('button')[1].click());
    expect(JSON.parse(localStorage.getItem('formzilo.consent.v1'))).toMatchObject({ ads: false, analytics: false, decided: true });
    expect(getAnalyticsConsentState()).toBe(false);
  });
});
