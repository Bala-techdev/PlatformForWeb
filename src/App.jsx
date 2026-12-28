import { Suspense, lazy } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { RoutedLanguageProvider } from './context/LanguageContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { ConsentProvider } from './context/ConsentContext.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { Layout } from './components/Layout.jsx';
import { AppRoutes } from './routes/AppRoutes.jsx';
import HomePage from './pages/HomePage.jsx';

const LAZY_PAGES = {
  HomePage,
  PdfHealthPage: lazy(() => import('./pages/PdfHealthPage.jsx')),
  SmartFixPage: lazy(() => import('./pages/SmartFixPage.jsx')),
  FlowPage: lazy(() => import('./pages/FlowPage.jsx')),
  DataLabPage: lazy(() => import('./pages/DataLabPage.jsx')),
  AllToolsPage: lazy(() => import('./pages/AllToolsPage.jsx')),
  CalculatorsPage: lazy(() => import('./pages/CalculatorsPage.jsx')),
  AgeEligibilityCalculatorPage: lazy(() => import('./pages/AgeEligibilityCalculatorPage.jsx')),
  CgpaCalculatorPage: lazy(() => import('./pages/CgpaCalculatorPage.jsx')),
  EducationLoanCalculatorPage: lazy(() => import('./pages/EducationLoanCalculatorPage.jsx')),
  GovernmentSalaryCalculatorPage: lazy(() => import('./pages/GovernmentSalaryCalculatorPage.jsx')),
  SipCalculatorPage: lazy(() => import('./pages/SipCalculatorPage.jsx')),
  ExamKitsPage: lazy(() => import('./pages/ExamKitsPage.jsx')),
  PresetPage: lazy(() => import('./pages/PresetPage.jsx')),
  CustomKbResizerPage: lazy(() => import('./pages/CustomKbResizerPage.jsx')),
  PhotoNameDatePage: lazy(() => import('./pages/PhotoNameDatePage.jsx')),
  ThumbCleanerPage: lazy(() => import('./pages/ThumbCleanerPage.jsx')),
  ImageToPdfPage: lazy(() => import('./pages/ImageToPdfPage.jsx')),
  PdfToolsPage: lazy(() => import('./pages/PdfToolsPage.jsx')),
  SignatureCleanerPage: lazy(() => import('./pages/SignatureCleanerPage.jsx')),
  DpiChangerPage: lazy(() => import('./pages/DpiChangerPage.jsx')),
  PdfMergerPage: lazy(() => import('./pages/PdfMergerPage.jsx')),
  PhotoSignatureJoinerPage: lazy(() => import('./pages/PhotoSignatureJoinerPage.jsx')),
  PhotoSheetMakerPage: lazy(() => import('./pages/PhotoSheetMakerPage.jsx')),
  BatchResizerPage: lazy(() => import('./pages/BatchResizerPage.jsx')),
  PhotoBackgroundPage: lazy(() => import('./pages/PhotoBackgroundPage.jsx')),
  ExamChecklistPage: lazy(() => import('./pages/ExamChecklistPage.jsx')),
  PresetBuilderPage: lazy(() => import('./pages/PresetBuilderPage.jsx')),
  DocumentToolsPage: lazy(() => import('./pages/DocumentToolsPage.jsx')),
  DocumentToolRoutePage: lazy(() => import('./pages/DocumentToolRoutePage.jsx')),
  StudentToolsPage: lazy(() => import('./pages/StudentToolsPage.jsx')),
  StudentToolRoutePage: lazy(() => import('./pages/StudentToolRoutePage.jsx')),
  Phase3ToolRoutePage: lazy(() => import('./pages/Phase3ToolRoutePage.jsx')),
  ExamNotificationsPage: lazy(() => import('./pages/ExamNotificationsPage.jsx')),
  MyExamsPage: lazy(() => import('./pages/MyExamsPage.jsx')),
  AboutPage: lazy(() => import('./pages/AboutPage.jsx')),
  HowItWorksPrivacyPage: lazy(() => import('./pages/HowItWorksPrivacyPage.jsx')),
  HowWeVerifyPage: lazy(() => import('./pages/HowWeVerifyPage.jsx')),
  RuleChangesPage: lazy(() => import('./pages/RuleChangesPage.jsx')),
  ChangelogPage: lazy(() => import('./pages/ChangelogPage.jsx')),
  SitemapPage: lazy(() => import('./pages/SitemapPage.jsx')),
  GuidesPage: lazy(() => import('./pages/GuidesPage.jsx')),
  GuideArticlePage: lazy(() => import('./pages/GuideArticlePage.jsx')),
  ResourcesPage: lazy(() => import('./pages/ResourcesPage.jsx')),
  OfficialPortalsPage: lazy(() => import('./pages/OfficialPortalsPage.jsx')),
  ContactPage: lazy(() => import('./pages/ContactPage.jsx')),
  PrivacyPolicyPage: lazy(() => import('./pages/PrivacyPolicyPage.jsx')),
  DisclaimerPage: lazy(() => import('./pages/DisclaimerPage.jsx')),
  TermsPage: lazy(() => import('./pages/TermsPage.jsx')),
  NotFoundPage: lazy(() => import('./pages/NotFoundPage.jsx')),
};

import { useCopy } from './locales/useCopy.js';

function PageFallback() {
  const tr = useCopy();
  return (
    <div
      className="min-h-[70vh] space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      role="status"
      aria-live="polite"
    >
      <div className="h-6 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-4 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
      <div className="h-40 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
      <span className="sr-only">{tr("Loading tool workspace...")}</span>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <HelmetProvider>
        <ThemeProvider>
          <ConsentProvider>
              <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <RoutedLanguageProvider>
                <Layout>
                  <Suspense fallback={<PageFallback />}>
                    <AppRoutes pages={LAZY_PAGES} />
                  </Suspense>
                </Layout>
                </RoutedLanguageProvider>
              </BrowserRouter>
          </ConsentProvider>
        </ThemeProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}
