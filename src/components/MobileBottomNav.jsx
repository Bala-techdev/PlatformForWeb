import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Award, Home, LayoutGrid, Menu, Moon, Sparkles, Sun, Trash2 } from 'lucide-react';
import { BottomSheet } from './ui/index.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import { withLangPrefix, extractLangFromPathname } from '../context/LanguageContext.jsx';
// clearFeatureActivity lazy-imported on demand to avoid pulling full feature registry into initial shell.

export function MobileBottomNav() {
  const [moreOpen, setMoreOpen] = useState(false);
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const { language, setLanguage } = useLanguage();

  const navLinks = [
    { to: '/', label: 'Home', Icon: Home },
    { to: '/all-tools', label: 'Tools', Icon: LayoutGrid },
    { to: '/exam-kits', label: 'Exams', Icon: Award },
  ];

  const isActive = (to) => {
    if (to === '/') return /^\/(?:ta|hi)?\/?$/.test(pathname);
    return pathname.includes(to);
  };

  return (
    <>
      <nav
        aria-label="Mobile bottom navigation"
        className="mobile-dock fixed inset-x-0 bottom-0 z-[45] border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:hidden"
      >
        <div className="grid grid-cols-5">
          {navLinks.map(({ to, label, Icon }) => {
            const active = isActive(to);
            return (
              <Link
                key={to}
                aria-current={active ? 'page' : undefined}
                to={withLangPrefix(to, language)}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                  active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('formzilo:open-assistant'))}
            className="flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400"
          >
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <span>Assistant</span>
          </button>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen(true)}
            className="flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
            <span>More</span>
          </button>
        </div>
      </nav>

      <BottomSheet isOpen={moreOpen} onClose={() => setMoreOpen(false)} title="More & Settings">
        <div className="space-y-5 text-sm">
          <div className="grid grid-cols-2 gap-2">
            {[
              { to: '/my-exams', label: 'My Exams Tracker' },
              { to: '/exam-notifications', label: 'Notifications' },
              { to: '/blog', label: 'Guides & Blog' },
              { to: '/how-we-verify', label: 'How We Verify' },
              { to: '/rule-changes', label: 'Rule Changelog' },
              { to: '/how-it-works-privacy', label: 'How Privacy Works' },
              { to: '/about', label: 'About Us' },
              { to: '/contact', label: 'Contact Us' },
              { to: '/privacy-policy', label: 'Privacy Policy' },
              { to: '/terms', label: 'Terms & Disclaimer' },
            ].map((item) => (
              <Link
                key={item.to}
                to={withLangPrefix(item.to, language)}
                onClick={() => setMoreOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 px-3.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
              <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
            </button>

            <div className="flex items-center gap-1">
              {['en', 'ta', 'hi'].map((code) => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={language === code}
                  onClick={() => {
                    setLanguage(code);
                    if (extractLangFromPathname(pathname)) {
                      navigate(withLangPrefix(pathname, code) + search + hash);
                    }
                  }}
                  className={`min-h-[40px] rounded-lg px-3 text-xs font-semibold uppercase ${
                    language === code
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 text-slate-700 dark:border-slate-700 dark:text-slate-200'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={async () => {
              try {
                const mod = await import('../data/featureRegistry.js');
                mod.clearFeatureActivity();
              } catch {
                // Non-blocking; UI state still closes.
              }
              setMoreOpen(false);
            }}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Clear Favourites &amp; Recent History</span>
          </button>
        </div>
      </BottomSheet>
    </>
  );
}
