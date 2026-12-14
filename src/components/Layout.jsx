import { Suspense, lazy, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar.jsx';
import { Footer } from './Footer.jsx';
import { ConsentBanner } from './ConsentBanner.jsx';
import { PwaStatusBar } from './PwaStatusBar.jsx';
import { DeadlineBanner } from './DeadlineBanner.jsx';
import { MobileBottomNav } from './MobileBottomNav.jsx';
// feature usage tracking is lazy-loaded to keep the initial bundle small.

const FormziloAssistant = lazy(() =>
  import('./FormziloAssistant.jsx').then((m) => ({ default: m.FormziloAssistant }))
);

export function Layout({ children }) {
  const { pathname } = useLocation();

  useEffect(() => {
    let cancelled = false;
    import('../data/featureRegistry.js')
      .then((m) => {
        if (!cancelled) m.recordFeatureUsage(pathname);
      })
      .catch(() => {
        // Non-blocking: usage tracking must never break navigation/rendering.
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return (
    <div className="flex min-h-screen w-full max-w-full flex-col overflow-x-hidden bg-slate-50 pb-20 text-slate-900 dark:bg-slate-950 dark:text-slate-100 md:pb-0">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-indigo-700 focus:shadow-lg dark:focus:bg-slate-900 dark:focus:text-indigo-300"
      >
        Skip to main content
      </a>
      <Navbar />
      <DeadlineBanner />
      <main id="main-content" className="mx-auto w-full max-w-7xl min-w-0 flex-1 px-4 py-5 pb-12 sm:px-6 sm:py-8">
        <PwaStatusBar />
        {children}
      </main>
      <Footer />
      <MobileBottomNav />
      <Suspense fallback={null}>
        <FormziloAssistant />
      </Suspense>
      <ConsentBanner />
    </div>
  );
}
