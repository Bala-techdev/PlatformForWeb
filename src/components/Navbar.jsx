import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Globe, Menu, ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage.js';

const NAV_ITEMS = [
  { to: '/', key: 'home', end: true },
  { to: '/exam-kits', key: 'examKits' },
  { to: '/custom-kb-resizer', key: 'customKbResizer' },
  { to: '/image-to-pdf', key: 'imageToPdf' },
  { to: '/pdf-tools', key: 'pdfTools' },
  { to: '/about', key: 'about' },
];

export function Navbar() {
  const { language, setLanguage, supportedLanguages, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    [
      'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
      isActive
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
    ].join(' ');

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-indigo-600 focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        {t.nav.skipToContent}
      </a>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-lg text-slate-900 focus-visible:outline-indigo-600"
          onClick={() => setMobileMenuOpen(false)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white shadow-sm">
            ES
          </span>
          <span className="flex flex-col">
            <span className="text-base font-semibold tracking-tight leading-tight">
              {t.brand.name}
            </span>
            <span className="hidden items-center gap-1 text-[11px] font-medium text-emerald-700 sm:inline-flex">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              {t.common.clientSideOnly}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
              {t.nav[item.key]}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <label htmlFor="language-select" className="sr-only">
            {t.nav.languageLabel}
          </label>
          <div className="relative flex items-center">
            <Globe
              className="pointer-events-none absolute left-2.5 h-4 w-4 text-slate-500"
              aria-hidden="true"
            />
            <select
              id="language-select"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
              aria-label={t.nav.languageLabel}
              className="min-h-[40px] rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-slate-300 focus:border-indigo-500"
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
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 lg:hidden"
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
          className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden"
        >
          <ul className="grid gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    [
                      'block rounded-lg px-3 py-2.5 text-sm font-medium',
                      isActive
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-slate-700 hover:bg-slate-100',
                    ].join(' ')
                  }
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t.nav[item.key]}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
