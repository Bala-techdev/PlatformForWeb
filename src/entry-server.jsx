import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider, extractLangFromPathname } from './context/LanguageContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { ConsentProvider } from './context/ConsentContext.jsx';
import { Layout } from './components/Layout.jsx';
import { AppRoutes } from './routes/AppRoutes.jsx';
import { EXAMS, TOP_LEVEL_EXAM_ROUTES } from './data/exams.js';

export { EXAMS, TOP_LEVEL_EXAM_ROUTES };

import HomePage from './pages/HomePage.jsx';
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
import ExamNotificationsPage from './pages/ExamNotificationsPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import GuidesPage from './pages/GuidesPage.jsx';
import GuideArticlePage from './pages/GuideArticlePage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage.jsx';
import DisclaimerPage from './pages/DisclaimerPage.jsx';
import TermsPage from './pages/TermsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

const SYNC_PAGES = {
  HomePage,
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
  ExamNotificationsPage,
  AboutPage,
  GuidesPage,
  GuideArticlePage,
  ContactPage,
  PrivacyPolicyPage,
  DisclaimerPage,
  TermsPage,
  NotFoundPage,
};

/**
 * Synchronous React 18 SSR entry used at build time to pre-render full static HTML
 * and meta/JSON-LD head tags for every ExamSnap route.
 */
export function renderRouteHtml(urlPath) {
  const helmetContext = {};
  const initialLang = extractLangFromPathname(urlPath) || 'en';

  const appHtml = renderToString(
    <HelmetProvider context={helmetContext}>
      <ThemeProvider>
        <ConsentProvider>
          <LanguageProvider initialLanguage={initialLang}>
            <StaticRouter location={urlPath}>
              <Layout>
                <AppRoutes pages={SYNC_PAGES} />
              </Layout>
            </StaticRouter>
          </LanguageProvider>
        </ConsentProvider>
      </ThemeProvider>
    </HelmetProvider>
  );

  return { appHtml, helmet: helmetContext.helmet };
}
