import { Suspense, lazy, useEffect, useRef, useState } from 'react';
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
const GlobalSearchModal = lazy(() => import('./GlobalSearchModal.jsx').then((m) => ({ default: m.GlobalSearchModal })));
import { BrandLogo } from './ui/BrandLogo.jsx';
import { NAV_TOOL_CATEGORIES } from '../data/navbarMenuData.js';

const DESKTOP_NAV_ITEMS = [
  { to: '/exam-kits', key: 'examKits' },
  { to: '/calculators', key: 'calculators' },
  { to: '/blog', key: 'blog' },
  { to: '/about', key: 'about' },
  { to: '/contact', key: 'contact' },
];

const MOBILE_PRIMARY_NAV_ITEMS = [
  { to: '/', key: 'home', end: true },
  { to: '/flow', key: 'flow' },
  { to: '/datalab', key: 'datalab' },
  { to: '/exam-kits', key: 'examKits' },
  { to: '/calculators', key: 'calculators' },
  { to: '/blog', key: 'blog' },
  { to: '/about', key: 'about' },
  { to: '/contact', key: 'contact' },
];

const MORE_TOOLS = [
  { to: '/student-tools', label: 'All Student Tools (35)' },
  { to: '/resume-maker', label: 'ATS Resume Maker & Cover Letter' },
  { to: '/heic-to-jpg', label: 'HEIC to JPG Converter' },
  { to: '/upi-qr-code-generator', label: 'UPI & WiFi QR Code Generator' },
  { to: '/typing-test', label: 'Typing Speed Test (EN / TA / HI)' },
  { to: '/bamini-to-unicode', label: 'Bamini & Tamil Font Converter' },
  { to: '/attendance-calculator', label: '75% Attendance & GPA Calculators' },
  { to: '/study-timetable-maker', label: 'Study Timetable Maker (.ICS)' },
  { to: '/document-tools', label: 'All Document Tools (21)' },
  { to: '/pdf-compressor', label: 'PDF Compressor (50/100/200 KB)' },
  { to: '/word-to-pdf', label: 'Word to PDF Converter' },
  { to: '/pdf-to-word', label: 'PDF to Word (+ Offline OCR)' },
  { to: '/text-to-excel', label: 'Messy Text & Data to Excel' },
  { to: '/pdf-table-to-excel', label: 'PDF Table to Excel' },
  { to: '/word-document-formatter', label: 'Word Document Formatter' },
  { to: '/pdf-to-jpg', label: 'PDF to JPG / PNG' },
  { to: '/word-counter', label: 'Word Counter & Text Cleaner' },
  { to: '/photo-name-date-strip', label: 'Photo + Name & Date Strip' },
  { to: '/thumb-impression-cleaner', label: 'Thumb Impression Cleaner' },
  { to: '/signature-cleaner', label: 'Signature Background Cleaner' },
  { to: '/dpi-changer', label: 'JPEG DPI Changer (200 / 300)' },
  { to: '/image-to-pdf', label: 'Image to PDF & Compressor' },
  { to: '/pdf-merger', label: 'PDF Merger' },
  { to: '/photo-signature-joiner', label: 'Photo + Signature Joiner' },
  { to: '/passport-photo-sheet', label: 'Passport Photo Sheet Maker' },
  { to: '/batch-resizer', label: 'Batch Image Resizer (ZIP)' },
  { to: '/photo-background', label: 'Photo Background Tools' },
  { to: '/exam-checklist', label: 'Exam Document Checklist' },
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
  const mobileTrigger = useRef(null);
  const startAtEnd = useRef(false);

  useEffect(() => {
    if (!toolsMenuOpen) return;
    const items = toolsMenuRef.current.querySelectorAll('[role="menuitem"]');
    items[startAtEnd.current ? items.length - 1 : 0]?.focus();
    startAtEnd.current = false;
  }, [toolsMenuOpen]);

  function moveMenuFocus(event) {
    const items = Array.from(event.currentTarget.querySelectorAll('[role="menuitem"]'));
    const index = items.indexOf(event.target);
    let next;
    switch (event.key) {
      case 'Tab': setToolsMenuOpen(false); return;
      case 'ArrowDown': next = (index + 1) % items.length; break;
      case 'ArrowUp': next = (index + items.length - 1) % items.length; break;
      case 'Home': next = 0; break;
      case 'End': next = items.length - 1; break;
      default: return;
    }
    event.preventDefault();
    items[next]?.focus();
  }


  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (toolsMenuRef.current && !toolsMenuRef.current.contains(event.target)) {
        setToolsMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (toolsMenuRef.current?.contains(event.target)) toolsMenuRef.current.querySelector('button')?.focus();
        if (event.target.closest?.('#mobile-navigation')) mobileTrigger.current?.focus();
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
    const openSearch = () => setSearchOpen(true);
    document.addEventListener('formzilo:search', openSearch);
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('formzilo:search', openSearch);
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setToolsMenuOpen(false);
  }, [location.pathname]);

  const handleLanguageChange = (nextLang) => {
    setLanguage(nextLang);
    // If user is on a localized route prefix (/ta/... or /hi/...), keep URL aligned
    if (extractLangFromPathname(location.pathname)) {
      navigate(withLangPrefix(location.pathname, nextLang) + location.search + location.hash);
    }
  };

  const navLinkClass = ({ isActive }) =>
    [
      'inline-flex items-center rounded-lg px-2.5 py-2 text-sm font-medium transition-colors whitespace-nowrap',
      isActive
        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white',
    ].join(' ');

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-indigo-600 focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          {t.nav.skipToContent}
        </a>

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
          <Link
            to={withLangPrefix("/", language)}
            className="flex min-h-[44px] items-center gap-2 rounded-lg text-slate-900 focus-visible:outline-indigo-600 dark:text-white"
            onClick={() => {
              setMobileMenuOpen(false);
              setToolsMenuOpen(false);
            }}
          >
            <span className="flex min-[380px]:hidden">
              <BrandLogo compact />
            </span>
            <span className="hidden min-[380px]:flex">
              <BrandLogo />
            </span>
          </Link>

          <nav className="hidden items-center gap-1 xl:flex" aria-label="Main navigation">
            <div className="relative" ref={toolsMenuRef}>
              <button
                type="button"
                aria-expanded={toolsMenuOpen}
                aria-haspopup="menu"
                onKeyDown={event => {
                  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
                  event.preventDefault();
                  startAtEnd.current = event.key === 'ArrowUp';
                  setToolsMenuOpen(true);
                }}
                onClick={() => setToolsMenuOpen((prev) => !prev)}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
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
                  aria-label="Tools"
                  onKeyDown={moveMenuFocus}
                  onBlur={event => {
                    if (!toolsMenuRef.current?.contains(event.relatedTarget)) setToolsMenuOpen(false);
                  }}
                  className="absolute left-0 mt-2 w-[640px] max-w-[92vw] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Workspaces &amp; Tools
                      </span>
                      <NavLink
                        to={withLangPrefix("/flow", language)}
                        role="menuitem" tabIndex={-1}
                        onClick={() => setToolsMenuOpen(false)}
                        className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/70 dark:text-indigo-300"
                      >
                        Formzilo Flow
                      </NavLink>
                      <NavLink
                        to={withLangPrefix("/datalab", language)}
                        role="menuitem" tabIndex={-1}
                        onClick={() => setToolsMenuOpen(false)}
                        className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                      >
                        Formzilo DataLab
                      </NavLink>
                    </div>
                    <NavLink
                      to={withLangPrefix("/all-tools", language)}
                      role="menuitem" tabIndex={-1}
                      onClick={() => setToolsMenuOpen(false)}
                      className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Browse All Tools Directory &rarr;
                    </NavLink>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {NAV_TOOL_CATEGORIES.map((cat) => (
                      <div key={cat.id} className="rounded-xl bg-slate-50/70 p-2.5 dark:bg-slate-800/40 space-y-1.5">
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{cat.label}</p>
                        <div className="space-y-1">
                          {cat.items.map((item) => (
                            <NavLink
                              key={item.route + item.title}
                              to={withLangPrefix(item.route, language)}
                              role="menuitem" tabIndex={-1}
                              onClick={() => setToolsMenuOpen(false)}
                              className="block truncate rounded-md px-1.5 py-0.5 text-xs text-slate-600 hover:bg-white hover:text-indigo-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                            >
                              {item.title}
                            </NavLink>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {DESKTOP_NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={withLangPrefix(item.to, language)} end={item.end} className={navLinkClass}>
                {t.nav[item.key] || (item.key === 'contact' ? 'Contact' : item.key)}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t.nav.searchButton || 'Search exams or tools'}
              title="Search (Ctrl+K)"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-slate-600 shadow-xs transition-colors hover:border-indigo-300 hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 sm:w-52 sm:justify-between sm:px-3 md:w-64"
            >
              <span className="inline-flex items-center gap-2 truncate">
                <Search className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                <span className="hidden truncate text-xs font-medium sm:inline">Search tools &amp; exams...</span>
              </span>
              <kbd className="hidden rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 shadow-xs dark:bg-slate-700 dark:text-slate-300 md:inline">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t.nav.darkModeToggle || 'Toggle dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700 md:inline-flex"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <label htmlFor="language-select" className="sr-only">
              {t.nav.languageLabel}
            </label>
            <div className="relative hidden items-center md:flex">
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
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 xl:hidden"
              aria-expanded={mobileMenuOpen}
              ref={mobileTrigger}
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
            className="max-h-[calc(100dvh-8rem)] overflow-y-auto overscroll-contain border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900 xl:hidden"
          >
            <ul className="grid gap-1">
              {MOBILE_PRIMARY_NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={withLangPrefix(item.to, language)}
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
                    {t.nav[item.key] || (item.key === 'contact' ? 'Contact' : item.key)}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800 md:hidden">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
                <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
              </button>

              <div className="flex items-center gap-1">
                {supportedLanguages.map((code) => (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={language === code}
                    onClick={() => handleLanguageChange(code)}
                    className={`min-h-[40px] rounded-lg px-2.5 text-xs font-semibold ${
                      language === code
                        ? 'bg-indigo-600 text-white'
                        : 'border border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {t.languages[code]}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
              <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Studio &amp; Print Tools
              </p>
              <ul className="grid gap-1 sm:grid-cols-2">
                {MORE_TOOLS.map((tool) => (
                  <li key={tool.to}>
                    <NavLink
                      to={withLangPrefix(tool.to, language)}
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

      {searchOpen ? (
        <Suspense fallback={null}>
          <GlobalSearchModal language={language} isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
        </Suspense>
      ) : null}
    </>
  );
}
