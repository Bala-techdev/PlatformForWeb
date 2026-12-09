import { Suspense, lazy, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar.jsx';
import { Footer } from './Footer.jsx';
import { ConsentBanner } from './ConsentBanner.jsx';
import { PwaStatusBar } from './PwaStatusBar.jsx';
import { DeadlineBanner } from './DeadlineBanner.jsx';
import { MobileBottomNav } from './MobileBottomNav.jsx';
import { recordFeatureUsage } from '../data/featureRegistry.js';

const FormziloAssistant = lazy(() =>
  import('./FormziloAssistant.jsx').then((m) => ({ default: m.FormziloAssistant }))
);

export function Layout({ children }) {
  const { pathname } = useLocation();

  useEffect(() => {
    recordFeatureUsage(pathname);
  }, [pathname]);

  return (
    <div className="flex min-h-screen w-full max-w-full flex-col overflow-x-hidden bg-slate-50 pb-20 text-slate-900 dark:bg-slate-950 dark:text-slate-100 md:pb-0">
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
