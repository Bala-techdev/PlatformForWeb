import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Globe,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage.js';
import { useTheme } from '../context/ThemeContext.jsx';
import { extractLangFromPathname, withLangPrefix } from '../context/LanguageContext.jsx';
import { GlobalSearchModal } from './GlobalSearchModal.jsx';

const NAV_ITEMS = [
  { to: '/', key: 'home', end: true },
  { to: '/exam-kits', key: 'examKits' },
  { to: '/custom-kb-resizer', key: 'customKbResizer' },
  { to: '/pdf-tools', key: 'pdfTools' },
  { to: '/blog', key: 'blog' },
  { to: '/exam-notifications', key: 'notifications' },
];

const MORE_TOOLS = [
  { to: '/photo-name-date-strip', label: 'Photo + Name & Date Strip' },
  { to: '/thumb-impression-cleaner', label: 'Thumb Impression Cleaner' },
  { to: '/signature-cleaner', label: 'Signature Background Cleaner' },
  { to: '/dpi-changer', label: 'JPEG DPI Changer (200 / 300)' },
  { to: '/image-to-pdf', label: 'Image to PDF & Compressor' },
  { to: '/pdf-merger', label: 'PDF Merger' },
  { to: '/photo-signature-joiner', label: 'Photo + Signature Joiner' },
  { to: '/passport-photo-sheet', label: 'Passport Photo Sheet Maker' },
  { to: '/batch-resizer', label: 'Batch Image Resizer (ZIP)' },
  { to: '/background-tools', label: 'Photo Background Tools' },
  { to: '/document-checklist', label: 'Exam Document Checklist' },
  { to: '/preset-builder', label: 'Custom Preset Builder' },
];

export function Navbar() {
  const { language, setLanguage, supportedLanguages, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const toolsMenuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (toolsMenuRef.current && !toolsMenuRef.current.contains(event.target)) {
        setToolsMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setToolsMenuOpen(false);
        setMobileMenuOpen(false);
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (
        event.key === '/' &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
      ) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLanguageChange = (nextLang) => {
    setLanguage(nextLang);
    // If user is on a localized route prefix (/ta/... or /hi/...), keep URL aligned
    if (extractLangFromPathname(location.pathname)) {
      navigate(withLangPrefix(location.pathname, nextLang));
    }
  };

  const navLinkClass = ({ isActive }) =>
    [
      'rounded-lg px-2.5 py-2 text-sm font-medium transition-colors whitespace-nowrap',
      isActive
        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white',
    ].join(' ');

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/95">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-indigo-600 focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          {t.nav.skipToContent}
        </a>

        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
          <Link
            to="/"
            className="flex min-h-[44px] items-center gap-2 rounded-lg text-slate-900 focus-visible:outline-indigo-600 dark:text-white"
            onClick={() => {
              setMobileMenuOpen(false);
              setToolsMenuOpen(false);
            }}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white shadow-sm">
              ES
            </span>
            <span className="flex flex-col">
              <span className="text-base font-semibold tracking-tight leading-tight">
                {t.brand.name}
              </span>
              <span className="hidden items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 sm:inline-flex">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                {t.common.clientSideOnly}
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
                {t.nav[item.key] || item.key}
              </NavLink>
            ))}

            <div className="relative" ref={toolsMenuRef}>
              <button
                type="button"
                aria-expanded={toolsMenuOpen}
                aria-haspopup="menu"
                onClick={() => setToolsMenuOpen((prev) => !prev)}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <span>Tools</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${toolsMenuOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {toolsMenuOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900"
                >
                  {MORE_TOOLS.map((tool) => (
                    <NavLink
                      key={tool.to}
                      to={tool.to}
                      role="menuitem"
                      onClick={() => setToolsMenuOpen(false)}
                      className={({ isActive }) =>
                        [
                          'block rounded-lg px-3 py-2 text-xs font-medium transition-colors',
                          isActive
                            ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
                        ].join(' ')
                      }
                    >
                      {tool.label}
                    </NavLink>
                  ))}
                </div>
              ) : null}
            </div>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t.nav.searchButton || 'Search exams or tools'}
              title="Search (Ctrl+K)"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:px-3"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="hidden text-xs font-medium xl:inline">Search</span>
              <kbd className="hidden rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:bg-slate-700 dark:text-slate-300 xl:inline">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t.nav.darkModeToggle || 'Toggle dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <label htmlFor="language-select" className="sr-only">
              {t.nav.languageLabel}
            </label>
            <div className="relative flex items-center">
              <Globe
                className="pointer-events-none absolute left-2.5 h-4 w-4 text-slate-500 dark:text-slate-400"
                aria-hidden="true"
              />
              <select
                id="language-select"
                value={language}
                onChange={(event) => handleLanguageChange(event.target.value)}
                aria-label={t.nav.languageLabel}
                className="min-h-[44px] rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-2 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:border-slate-300 focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:pr-3 sm:text-sm"
              >
                {supportedLanguages.map((code) => (
                  <option key={code} value={code}>
                    {t.languages[code]}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 lg:hidden"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileMenuOpen ? t.nav.menuClose : t.nav.menuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen ? (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900 lg:hidden"
          >
            <ul className="grid gap-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      [
                        'flex min-h-[44px] items-center rounded-lg px-3 py-2 text-sm font-medium',
                        isActive
                          ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
                      ].join(' ')
                    }
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {t.nav[item.key] || item.key}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
              <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Studio &amp; Print Tools
              </p>
              <ul className="grid gap-1 sm:grid-cols-2">
                {MORE_TOOLS.map((tool) => (
                  <li key={tool.to}>
                    <NavLink
                      to={tool.to}
                      className={({ isActive }) =>
                        [
                          'flex min-h-[44px] items-center rounded-lg px-3 py-2 text-xs font-medium',
                          isActive
                            ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                            : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
                        ].join(' ')
                      }
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {tool.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        ) : null}
      </header>

      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
