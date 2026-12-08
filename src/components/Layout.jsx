import { Navbar } from './Navbar.jsx';
import { Footer } from './Footer.jsx';
import { ConsentBanner } from './ConsentBanner.jsx';
import { PwaStatusBar } from './PwaStatusBar.jsx';

export function Layout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
        <PwaStatusBar />
        {children}
      </main>
      <Footer />
      <ConsentBanner />
    </div>
  );
}
