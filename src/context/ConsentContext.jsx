import { createContext, startTransition, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ensureGoogleConsentDefaults,
  updateGoogleConsentMode,
} from '../utils/adScriptLoader.js';
import { setAnalyticsConsent } from '../utils/analytics.js';
import { CUSTOMER_KEY, inCustomerMode } from '../utils/customerSession.js';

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
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw);
    if (parsed?.decided === true) {
      return {
        decided: true,
        ads: parsed.ads === true,
        analytics: parsed.analytics === true,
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

  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    ensureGoogleConsentDefaults();
    const restore = () => {
      const stored = readStoredConsent();
      setAnalyticsConsent(stored.decided && stored.analytics);
      updateGoogleConsentMode(); // No approved Google integration.
      startTransition(() => setConsent(stored));
    };
    const sync = ({ key }) => {
      if (!key || key === CONSENT_STORAGE_KEY || key === CUSTOMER_KEY) restore();
    };
    const suspend = () => setAnalyticsConsent(false);
    restore();
    window.addEventListener('storage', sync);
    window.addEventListener('formzilo:consent-cleared', restore);
    window.addEventListener('pagehide', suspend);
    window.addEventListener('pageshow', restore);
    return () => {
      suspend();
      window.removeEventListener('storage', sync);
      window.removeEventListener('formzilo:consent-cleared', restore);
      window.removeEventListener('pagehide', suspend);
      window.removeEventListener('pageshow', restore);
    };
  }, []);

  const persistConsent = useCallback((nextPrefs) => {
    if (nextPrefs.analytics !== true) setAnalyticsConsent(false);
    updateGoogleConsentMode();
    let record = {
      decided: true,
      ads: nextPrefs.ads === true && !inCustomerMode(),
      analytics: nextPrefs.analytics === true && !inCustomerMode(),
      updatedAt: new Date().toISOString(),
    };
    try {
      if (!inCustomerMode()) {
        const serialized = JSON.stringify(record);
        localStorage.removeItem(CONSENT_STORAGE_KEY);
        localStorage.removeItem(LEGACY_CONSENT_STORAGE_KEY);
        localStorage.setItem(CONSENT_STORAGE_KEY, serialized);
        if (localStorage.getItem(CONSENT_STORAGE_KEY) !== serialized) throw new Error();
        setAnalyticsConsent(record.analytics);
      }
      setStorageError(false);
    } catch {
      setAnalyticsConsent(false);
      record = { ...DEFAULT_PREFS, decided: true };
      setStorageError(true);
    }
    // A first choice can arrive while the lazy OCR route is still hydrating.
    // Keep changes to an existing decision (including revocation) urgent.
    if (consent.decided) setConsent(record);
    else startTransition(() => setConsent(record));
    setIsManageOpen(false);
  }, [consent.decided]);

  const acceptAll = useCallback(() => {
    persistConsent({ ads: true, analytics: true });
  }, [persistConsent]);

  const acceptEssentialOnly = useCallback(() => {
    persistConsent({ ads: false, analytics: false });
  }, [persistConsent]);

  const saveCustomConsent = useCallback(
    ({ ads, analytics }) => {
      persistConsent({ ads, analytics });
    },
    [persistConsent]
  );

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

  return (
    <ConsentContext.Provider value={value}>
      {storageError && <p role="alert">Preferences could not be saved. Optional services are off for this page. Clear site data before reloading.</p>}
      {children}
    </ConsentContext.Provider>
  );
}

export function useConsent() {
  return useContext(ConsentContext);
}
