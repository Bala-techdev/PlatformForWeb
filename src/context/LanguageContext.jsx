import { trackTool } from '../utils/analytics.js';
import { createContext, startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import translations from '../data/translations.json';
import { readCompatStorage, writeCompatStorage } from '../utils/localStorageCompat.js';

const STORAGE_KEY = 'formzilo.language';
const LEGACY_STORAGE_KEY = 'examsnap.language';
const SUPPORTED_LANGUAGES = ['en', 'ta', 'hi'];

export const LanguageContext = createContext(null);

export function extractLangFromPathname(pathname = '/') {
  const match = String(pathname || '/').match(/^\/(ta|hi)(?=\/|$)/);
  return match ? match[1] : null;
}

export function stripLangPrefix(pathname = '/') {
  const stripped = String(pathname || '/').replace(/^\/(ta|hi)(?=\/|$)/, '');
  return stripped === '' ? '/' : stripped;
}

export function withLangPrefix(pathname = '/', lang = 'en') {
  const cleanPath = stripLangPrefix(pathname);
  if (!lang || lang === 'en') return cleanPath;
  return cleanPath === '/' ? `/${lang}` : `/${lang}${cleanPath}`;
}

function getInitialLanguage(initialLanguage) {
  if (initialLanguage && SUPPORTED_LANGUAGES.includes(initialLanguage)) {
    return initialLanguage;
  }
  if (typeof window !== 'undefined') {
    const pathLang = extractLangFromPathname(window.location.pathname);
    if (pathLang) return pathLang;
  }
  return 'en';
}

export function LanguageProvider({ children, initialLanguage }) {
  const [language, setLanguageState] = useState(() => getInitialLanguage(initialLanguage));

  useEffect(() => {
    if (initialLanguage || typeof window === 'undefined') return;
    if (extractLangFromPathname(window.location.pathname)) return;
    try {
      const saved = readCompatStorage(STORAGE_KEY, LEGACY_STORAGE_KEY);
      if (saved && SUPPORTED_LANGUAGES.includes(saved) && saved !== language) {
        startTransition(() => setLanguageState(saved));
      }
    } catch {
      // Ignore storage errors in restricted browser contexts.
    }
  }, [initialLanguage]);

  const setLanguage = useCallback((nextLang) => {
    if (!SUPPORTED_LANGUAGES.includes(nextLang)) {
      return;
    }
    trackTool('language_changed', window.location.pathname, { language: nextLang });
    setLanguageState(nextLang);
    writeCompatStorage(STORAGE_KEY, nextLang, LEGACY_STORAGE_KEY);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      supportedLanguages: SUPPORTED_LANGUAGES,
      t: translations[language] || translations.en,
    }),
    [language, setLanguage]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
