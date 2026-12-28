import PdfHealthPage from './pages/PdfHealthPage.jsx';
import { Suspense } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider, extractLangFromPathname } from './context/LanguageContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { ConsentProvider } from './context/ConsentContext.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { Layout } from './components/Layout.jsx';
import { AppRoutes } from './routes/AppRoutes.jsx';
import { EXAMS, TOP_LEVEL_EXAM_ROUTES } from './data/exams.js';

import { isDirectory } from './locales/runtime.js';

export { prepare } from './locales/runtime.js';
export { EXAMS, TOP_LEVEL_EXAM_ROUTES };

import HomePage from './pages/HomePage.jsx';
import SmartFixPage from './pages/SmartFixPage.jsx';
import FlowPage from './pages/FlowPage.jsx';
import DataLabPage from './pages/DataLabPage.jsx';
import AllToolsPage from './pages/AllToolsPage.jsx';
import CalculatorsPage from './pages/CalculatorsPage.jsx';
import AgeEligibilityCalculatorPage from './pages/AgeEligibilityCalculatorPage.jsx';
import CgpaCalculatorPage from './pages/CgpaCalculatorPage.jsx';
import EducationLoanCalculatorPage from './pages/EducationLoanCalculatorPage.jsx';
import GovernmentSalaryCalculatorPage from './pages/GovernmentSalaryCalculatorPage.jsx';
import SipCalculatorPage from './pages/SipCalculatorPage.jsx';
import ExamKitsPage from './pages/ExamKitsPage.jsx';
import PresetPage from './pages/PresetPage.jsx';
import CustomKbResizerPage from './pages/CustomKbResizerPage.jsx';
import PhotoNameDatePage from './pages/PhotoNameDatePage.jsx';
import ThumbCleanerPage from './pages/ThumbCleanerPage.jsx';
import ImageToPdfPage from './pages/ImageToPdfPage.jsx';
import PdfToolsPage from './pages/PdfToolsPage.jsx';
import SignatureCleanerPage from './pages/SignatureCleanerPage.jsx';
import DpiChangerPage from './pages/DpiChangerPage.jsx';
import PdfMergerPage from './pages/PdfMergerPage.jsx';
import PhotoSignatureJoinerPage from './pages/PhotoSignatureJoinerPage.jsx';
import PhotoSheetMakerPage from './pages/PhotoSheetMakerPage.jsx';
import BatchResizerPage from './pages/BatchResizerPage.jsx';
import PhotoBackgroundPage from './pages/PhotoBackgroundPage.jsx';
import ExamChecklistPage from './pages/ExamChecklistPage.jsx';
import PresetBuilderPage from './pages/PresetBuilderPage.jsx';
import DocumentToolsPage from './pages/DocumentToolsPage.jsx';
import DocumentToolRoutePage from './pages/DocumentToolRoutePage.jsx';
import StudentToolsPage from './pages/StudentToolsPage.jsx';
import StudentToolRoutePage from './pages/StudentToolRoutePage.jsx';
import Phase3ToolRoutePage from './pages/Phase3ToolRoutePage.jsx';
import ExamNotificationsPage from './pages/ExamNotificationsPage.jsx';
import MyExamsPage from './pages/MyExamsPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import HowItWorksPrivacyPage from './pages/HowItWorksPrivacyPage.jsx';
import HowWeVerifyPage from './pages/HowWeVerifyPage.jsx';
import RuleChangesPage from './pages/RuleChangesPage.jsx';
import ChangelogPage from './pages/ChangelogPage.jsx';
import SitemapPage from './pages/SitemapPage.jsx';
import GuidesPage from './pages/GuidesPage.jsx';
import GuideArticlePage from './pages/GuideArticlePage.jsx';
import ResourcesPage from './pages/ResourcesPage.jsx';
import OfficialPortalsPage from './pages/OfficialPortalsPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage.jsx';
import DisclaimerPage from './pages/DisclaimerPage.jsx';
import TermsPage from './pages/TermsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

const SYNC_PAGES = {
  HomePage,
  PdfHealthPage,
  SmartFixPage,
  FlowPage,
  DataLabPage,
  AllToolsPage,
  CalculatorsPage,
  AgeEligibilityCalculatorPage,
  CgpaCalculatorPage,
  EducationLoanCalculatorPage,
  GovernmentSalaryCalculatorPage,
  SipCalculatorPage,
  ExamKitsPage,
  PresetPage,
  CustomKbResizerPage,
  PhotoNameDatePage,
  ThumbCleanerPage,
  ImageToPdfPage,
  PdfToolsPage,
  SignatureCleanerPage,
  DpiChangerPage,
  PdfMergerPage,
  PhotoSignatureJoinerPage,
  PhotoSheetMakerPage,
  BatchResizerPage,
  PhotoBackgroundPage,
  ExamChecklistPage,
  PresetBuilderPage,
  DocumentToolsPage,
  DocumentToolRoutePage,
  StudentToolsPage,
  StudentToolRoutePage,
  Phase3ToolRoutePage,
  ExamNotificationsPage,
  MyExamsPage,
  AboutPage,
  HowItWorksPrivacyPage,
  HowWeVerifyPage,
  RuleChangesPage,
  ChangelogPage,
  SitemapPage,
  GuidesPage,
  GuideArticlePage,
  ResourcesPage,
  OfficialPortalsPage,
  ContactPage,
  PrivacyPolicyPage,
  DisclaimerPage,
  TermsPage,
  NotFoundPage,
};

/**
 * Synchronous React 18 SSR entry used at build time to pre-render full static HTML
 * and meta/JSON-LD head tags for every Formzilo route.
 */
export function renderRouteHtml(urlPath) {
  const helmetContext = {};
  const initialLang = extractLangFromPathname(urlPath) || 'en';

  const appHtml = renderToString(
    <ErrorBoundary>
      <HelmetProvider context={helmetContext}>
        <ThemeProvider>
          <ConsentProvider>
            <LanguageProvider initialLanguage={initialLang} directory={isDirectory(urlPath)}>
              <StaticRouter location={urlPath}>
                <Layout>
                  <Suspense fallback={null}>
                    <AppRoutes pages={SYNC_PAGES} />
                  </Suspense>
                </Layout>
              </StaticRouter>
            </LanguageProvider>
          </ConsentProvider>
        </ThemeProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );

  return { appHtml, helmet: helmetContext.helmet };
}
