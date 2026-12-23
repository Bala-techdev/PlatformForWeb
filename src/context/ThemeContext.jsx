import { createContext, startTransition, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { readCompatStorage, writeCompatStorage } from '../utils/localStorageCompat.js';

const STORAGE_KEY = 'formzilo.theme';
const LEGACY_STORAGE_KEY = 'examsnap.theme';

export const ThemeContext = createContext({
  theme: 'light',
  isDark: false,
  toggleTheme: () => {},
  setTheme: () => {},
});

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = readCompatStorage(STORAGE_KEY, LEGACY_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState('light');

  useEffect(() => {
    startTransition(() => setThemeState(getInitialTheme()));
  }, []);

  const setTheme = useCallback((nextTheme) => {
    const clean = nextTheme === 'dark' ? 'dark' : 'light';
    setThemeState(clean);
    writeCompatStorage(STORAGE_KEY, clean, LEGACY_STORAGE_KEY);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      writeCompatStorage(STORAGE_KEY, next, LEGACY_STORAGE_KEY);
      return next;
    });
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', theme === 'dark');
    }
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      isDark: theme === 'dark',
      toggleTheme,
      setTheme,
    }),
    [theme, toggleTheme, setTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
