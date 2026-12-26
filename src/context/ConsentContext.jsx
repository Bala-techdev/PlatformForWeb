import { createContext, startTransition, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ensureGoogleConsentDefaults,
  loadAdSenseScriptIfConsented,
  updateGoogleConsentMode,
} from '../utils/adScriptLoader.js';
import { initPrivacyAnalyticsIfConsented } from '../utils/analytics.js';
import { readCompatStorage, writeCompatStorage } from '../utils/localStorageCompat.js';

const CONSENT_STORAGE_KEY = 'formzilo.consent.v1';
const LEGACY_CONSENT_STORAGE_KEY = 'examsnap.consent.v1';

const DEFAULT_PREFS = {
  decided: false,
  ads: false,
  analytics: false,
  updatedAt: null,
};

export const ConsentContext = createContext({
  consent: DEFAULT_PREFS,
  isBannerOpen: false,
  isManageOpen: false,
  openManage: () => {},
  closeManage: () => {},
  acceptAll: () => {},
  acceptEssentialOnly: () => {},
  saveCustomConsent: () => {},
});

function readStoredConsent() {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = readCompatStorage(CONSENT_STORAGE_KEY, LEGACY_CONSENT_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && typeof parsed.decided === 'boolean') {
      return {
        decided: Boolean(parsed.decided),
        ads: Boolean(parsed.ads),
        analytics: Boolean(parsed.analytics),
        updatedAt: parsed.updatedAt || null,
      };
    }
  } catch {
    // Ignore storage/parse issues
  }
  return DEFAULT_PREFS;
}

export function ConsentProvider({ children }) {
  const [consent, setConsent] = useState(DEFAULT_PREFS);
  const [isManageOpen, setIsManageOpen] = useState(false);

  useEffect(() => {
    const stored = readStoredConsent();
    if (stored.decided) {
      startTransition(() => setConsent(stored));
    }
  }, []);

  const persistConsent = useCallback((nextPrefs) => {
    const record = {
      decided: true,
      ads: Boolean(nextPrefs.ads),
      analytics: Boolean(nextPrefs.analytics),
      updatedAt: new Date().toISOString(),
    };
    // A first choice can arrive while the lazy OCR route is still hydrating.
    // Keep changes to an existing decision (including revocation) urgent.
    if (consent.decided) setConsent(record);
    else startTransition(() => setConsent(record));
    setIsManageOpen(false);
    writeCompatStorage(CONSENT_STORAGE_KEY, JSON.stringify(record), LEGACY_CONSENT_STORAGE_KEY);
  }, [consent.decided]);

  const acceptAll = useCallback(() => {
    persistConsent({ ads: true, analytics: true });
  }, [persistConsent]);

  const acceptEssentialOnly = useCallback(() => {
    persistConsent({ ads: false, analytics: false });
  }, [persistConsent]);

  const saveCustomConsent = useCallback(
    ({ ads, analytics }) => {
      persistConsent({ ads: Boolean(ads), analytics: Boolean(analytics) });
    },
    [persistConsent]
  );

  useEffect(() => {
    ensureGoogleConsentDefaults();
  }, []);

  // Strictly gate third-party ad scripts & analytics scripts behind explicit user consent
  useEffect(() => {
    if (!consent.decided) return;
    updateGoogleConsentMode({ ads: consent.ads, analytics: consent.analytics });
    if (consent.ads) {
      loadAdSenseScriptIfConsented(true);
    }
    if (consent.analytics) {
      initPrivacyAnalyticsIfConsented(true);
    }
  }, [consent.decided, consent.ads, consent.analytics]);

  const value = useMemo(
    () => ({
      consent,
      isBannerOpen: !consent.decided,
      isManageOpen,
      openManage: () => setIsManageOpen(true),
      closeManage: () => setIsManageOpen(false),
      acceptAll,
      acceptEssentialOnly,
      saveCustomConsent,
    }),
    [consent, isManageOpen, acceptAll, acceptEssentialOnly, saveCustomConsent]
  );

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>;
}

export function useConsent() {
  return useContext(ConsentContext);
}
