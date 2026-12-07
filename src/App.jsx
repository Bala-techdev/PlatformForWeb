import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from './context/LanguageContext.jsx';
import { Layout } from './components/Layout.jsx';

const HomePage = lazy(() => import('./pages/HomePage.jsx'));
const ExamKitsPage = lazy(() => import('./pages/ExamKitsPage.jsx'));
const PresetPage = lazy(() => import('./pages/PresetPage.jsx'));
const CustomKbResizerPage = lazy(() => import('./pages/CustomKbResizerPage.jsx'));
const ImageToPdfPage = lazy(() => import('./pages/ImageToPdfPage.jsx'));
const PdfToolsPage = lazy(() => import('./pages/PdfToolsPage.jsx'));
const SignatureCleanerPage = lazy(() => import('./pages/SignatureCleanerPage.jsx'));
const DpiChangerPage = lazy(() => import('./pages/DpiChangerPage.jsx'));
const PdfMergerPage = lazy(() => import('./pages/PdfMergerPage.jsx'));
const PhotoSignatureJoinerPage = lazy(() => import('./pages/PhotoSignatureJoinerPage.jsx'));
const PhotoSheetMakerPage = lazy(() => import('./pages/PhotoSheetMakerPage.jsx'));
const BatchResizerPage = lazy(() => import('./pages/BatchResizerPage.jsx'));
const PhotoBackgroundPage = lazy(() => import('./pages/PhotoBackgroundPage.jsx'));
const ExamChecklistPage = lazy(() => import('./pages/ExamChecklistPage.jsx'));
const PresetBuilderPage = lazy(() => import('./pages/PresetBuilderPage.jsx'));
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'));
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage.jsx'));
const DisclaimerPage = lazy(() => import('./pages/DisclaimerPage.jsx'));
const TermsPage = lazy(() => import('./pages/TermsPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));

function PageFallback() {
  return (
    <div
      className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500 shadow-sm"
      role="status"
      aria-live="polite"
    >
      Loading...
    </div>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <LanguageProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Layout>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/exam-kits" element={<ExamKitsPage />} />
                <Route path="/exam-kits/:slug" element={<PresetPage />} />
                <Route path="/custom-kb-resizer" element={<CustomKbResizerPage />} />
                <Route path="/image-to-pdf" element={<ImageToPdfPage />} />
                <Route path="/pdf-tools" element={<PdfToolsPage />} />
                <Route path="/signature-cleaner" element={<SignatureCleanerPage />} />
                <Route path="/dpi-changer" element={<DpiChangerPage />} />
                <Route path="/pdf-merger" element={<PdfMergerPage />} />
                <Route path="/photo-signature-joiner" element={<PhotoSignatureJoinerPage />} />
                <Route path="/passport-photo-sheet" element={<PhotoSheetMakerPage />} />
                <Route path="/batch-resizer" element={<BatchResizerPage />} />
                <Route path="/photo-background" element={<PhotoBackgroundPage />} />
                <Route path="/exam-checklist" element={<ExamChecklistPage />} />
                <Route path="/preset-builder" element={<PresetBuilderPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="/disclaimer" element={<DisclaimerPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </Layout>
        </BrowserRouter>
      </LanguageProvider>
    </HelmetProvider>
  );
}
