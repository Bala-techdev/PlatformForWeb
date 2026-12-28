import { useCopy } from '../locales/useCopy.js';
import { trackTool } from '../utils/analytics.js';
import { activeCustomer, changeCustomer, inCustomerMode } from '../utils/customerSession.js';
import { lazy, useEffect, useState } from 'react';
import { ErrorBoundary } from './ErrorBoundary.jsx';
import { ClientSuspense } from './ClientSuspense.jsx';
import { flushSync } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from './Navbar.jsx';
import { Footer } from './Footer.jsx';
import { ConsentBanner } from './ConsentBanner.jsx';
import { PwaStatusBar } from './PwaStatusBar.jsx';
import { DeadlineBanner } from './DeadlineBanner.jsx';
import { MobileBottomNav } from './MobileBottomNav.jsx';
import { useConsent } from '../context/ConsentContext.jsx';

const FormziloAssistant = lazy(() =>
  import('./FormziloAssistant.jsx').then((m) => ({ default: m.FormziloAssistant }))
);

export function Layout({ children }) {
  const tr = useCopy();
  const { pathname, search } = useLocation();
  const { consent } = useConsent();
  useEffect(() => {
    if (consent.analytics) trackTool('tool_view', pathname);
  }, [pathname, consent.analytics]);
  const navigate = useNavigate();
  const [shared, setShared] = useState(false);
  useEffect(() => setShared(inCustomerMode()), []);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof document.startViewTransition !== 'function') {
      return undefined;
    }

    const handleClick = (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      if (
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }

      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!anchor) return;
      if (anchor.hasAttribute('download')) return;
      const targetAttr = anchor.getAttribute('target');
      if (targetAttr && targetAttr !== '_self') return;

      const rawHref = anchor.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      let url;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (url.pathname === pathname && url.search === search) return;

      event.preventDefault();
      document.startViewTransition(() => {
        flushSync(() => {
          navigate(`${url.pathname}${url.search}${url.hash}`);
        });
      });
    };

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, [navigate, pathname, search]);

  useEffect(() => {
    let cancelled = false;
    const schedule = (fn) => {
      if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
        const id = window.requestIdleCallback(fn, { timeout: 1500 });
        return () => window.cancelIdleCallback(id);
      }
      const id = window.setTimeout(fn, 0);
      return () => window.clearTimeout(id);
    };
    const cancelScheduled = schedule(() => {
      if (cancelled) return;
      import('../data/featureRegistry.js')
        .then((m) => {
          if (!cancelled) m.recordFeatureUsage(pathname);
        })
        .catch(() => {
          // Non-blocking: usage tracking must never break navigation/rendering.
        });
    });
    return () => {
      cancelled = true;
      cancelScheduled();
    };
  }, [pathname]);

  return (
    <div className="app-shell flex min-h-screen w-full max-w-full flex-col overflow-x-hidden bg-slate-50 pb-20 text-slate-900 dark:bg-slate-950 dark:text-slate-100 md:pb-0">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-indigo-700 focus:shadow-lg dark:focus:bg-slate-900 dark:focus:text-indigo-300"
      >{tr("Skip to main content")}</a>
      <Navbar />
      {shared && (
        <aside className="flex flex-wrap items-center justify-center gap-3 bg-indigo-900 px-3 text-sm text-white">
          <span>{activeCustomer() ? tr("Customer session · Temporary drafts only") : tr("Shared device · Personal drafts hidden")}</span>
          <button className="min-h-11 font-semibold underline" onClick={() => changeCustomer(false)}>{tr("End Session")}</button>
        </aside>
      )}
      <DeadlineBanner />
      <main id="main-content" className="mx-auto w-full max-w-7xl min-w-0 flex-1 px-4 py-5 pb-12 sm:px-6 sm:py-8">
        <PwaStatusBar />
        {children}
      </main>
      <Footer />
      <MobileBottomNav />
      <ClientSuspense>
        {/* A failed optional chunk must not unmount the page or active tools. */}
        <ErrorBoundary fallback={null}>
          <FormziloAssistant />
        </ErrorBoundary>
      </ClientSuspense>
      <ConsentBanner />
    </div>
  );
}
