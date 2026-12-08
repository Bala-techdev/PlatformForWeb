import { Route, Routes } from 'react-router-dom';
import { TOP_LEVEL_EXAM_ROUTES } from '../data/exams.js';

function RouteSet({ pages }) {
  const {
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
  } = pages;

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/exam-kits" element={<ExamKitsPage />} />
      <Route path="/exam-kits/:slug" element={<PresetPage />} />

      {/* Top-level Exam SEO Routes */}
      {Object.entries(TOP_LEVEL_EXAM_ROUTES).map(([routePath, examSlug]) => (
        <Route
          key={routePath}
          path={routePath.replace(/^\//, '')}
          element={<PresetPage forcedSlug={examSlug} />}
        />
      ))}

      {/* Tool Routes + Clean URL Aliases */}
      <Route path="/custom-kb-resizer" element={<CustomKbResizerPage />} />
      <Route path="/photo-name-date-strip" element={<PhotoNameDatePage />} />
      <Route path="/thumb-impression-cleaner" element={<ThumbCleanerPage />} />
      <Route path="/image-to-pdf" element={<ImageToPdfPage />} />
      <Route path="/pdf-tools" element={<PdfToolsPage />} />
      <Route path="/pdf-compressor" element={<PdfToolsPage canonicalPath="/pdf-compressor" />} />
      <Route path="/signature-cleaner" element={<SignatureCleanerPage />} />
      <Route path="/dpi-changer" element={<DpiChangerPage />} />
      <Route path="/pdf-merger" element={<PdfMergerPage />} />
      <Route path="/photo-signature-joiner" element={<PhotoSignatureJoinerPage />} />
      <Route path="/passport-photo-sheet" element={<PhotoSheetMakerPage />} />
      <Route path="/batch-resizer" element={<BatchResizerPage />} />
      <Route path="/photo-background" element={<PhotoBackgroundPage />} />
      <Route path="/background-tools" element={<PhotoBackgroundPage canonicalPath="/background-tools" />} />
      <Route path="/exam-checklist" element={<ExamChecklistPage />} />
      <Route path="/document-checklist" element={<ExamChecklistPage canonicalPath="/document-checklist" />} />
      <Route path="/preset-builder" element={<PresetBuilderPage />} />

      {/* Content, Notifications & Legal */}
      <Route path="/exam-notifications" element={<ExamNotificationsPage />} />
      <Route path="/blog" element={<GuidesPage />} />
      <Route path="/blog/:slug" element={<GuideArticlePage />} />
      <Route path="/guides" element={<GuidesPage />} />
      <Route path="/guides/:slug" element={<GuideArticlePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/privacy" element={<PrivacyPolicyPage />} />
      <Route path="/disclaimer" element={<DisclaimerPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

/**
 * Shared route tree supporting default English URLs as well as /ta/* and /hi/* prefixes.
 */
export function AppRoutes({ pages }) {
  return (
    <Routes>
      <Route path="/ta/*" element={<RouteSet pages={pages} />} />
      <Route path="/hi/*" element={<RouteSet pages={pages} />} />
      <Route path="/*" element={<RouteSet pages={pages} />} />
    </Routes>
  );
}
