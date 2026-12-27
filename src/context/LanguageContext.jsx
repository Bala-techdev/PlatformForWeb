import { trackTool } from '../utils/analytics.js';
import { createContext, startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { prepare, getMessages, isDirectory } from '../locales/runtime.js';
import english from '../data/translations.json?locale=en';
import { createCopy } from '../locales/runtime.js';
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

// URL changes (including back/forward) select the same catalogue as the SSG.
export function RoutedLanguageProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const language = extractLangFromPathname(location.pathname) || 'en';
  const directory = isDirectory(location.pathname);
  useEffect(() => {
    if (location.pathname !== '/' || location.key !== 'default') return;
    const saved = readCompatStorage(STORAGE_KEY, LEGACY_STORAGE_KEY);
    if (saved === 'ta' || saved === 'hi') {
      navigate('/' + saved + location.search + location.hash, { replace: true });
    }
  }, []);
  return <LanguageProvider initialLanguage={language} directory={directory}
    onSelect={lang => navigate(withLangPrefix(location.pathname, lang) + location.search + location.hash)}>
    {children}
  </LanguageProvider>;
}

const fallback = { t: english, ...createCopy('en', {}) };

export function LanguageProvider({ children, initialLanguage, directory = true, onSelect }) {
  const [selected, setSelected] = useState(() => getInitialLanguage(initialLanguage));
  const language = initialLanguage || selected;
  const messages = useMemo(() => getMessages(language, directory), [language, directory]);

  const setLanguage = useCallback((nextLang) => {
    if (!SUPPORTED_LANGUAGES.includes(nextLang) || nextLang === language) return;
    trackTool('language_changed', window.location.pathname, { language: nextLang });
    writeCompatStorage(STORAGE_KEY, nextLang, LEGACY_STORAGE_KEY);
    startTransition(() => onSelect ? onSelect(nextLang) : setSelected(nextLang));
  }, [onSelect, language]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  if (!messages && onSelect) throw prepare(language, directory);
  return <LanguageContext.Provider value={{
    ...(messages || fallback), language, setLanguage, supportedLanguages: SUPPORTED_LANGUAGES,
  }}>{children}</LanguageContext.Provider>;
}
