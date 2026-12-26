import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { TOP_LEVEL_EXAM_ROUTES } from '../data/examRouteSlugs.js';
import { DOCUMENT_TOOL_PATHS } from '../data/documentToolRoutes.js';
import { STUDENT_TOOL_PATHS } from '../data/studentToolRoutes.js';
import { PHASE3_TOOL_PATHS } from '../data/phase3ToolRoutes.js';
import { findExamMetaBySlug } from '../data/examsMeta.js';
import { GUIDES_META, CALCULATOR_GUIDES_META } from '../data/guidesMeta.js';

function getLangPrefix(pathname) {
  const m = String(pathname || '/').match(/^\/(ta|hi)(?=\/|$)/);
  return m ? `/${m[1]}` : '';
}

function LangAwareRedirect({ to }) {
  const { pathname } = useLocation();
  const prefix = getLangPrefix(pathname);
  return <Navigate to={`${prefix}${to}`} replace />;
}

function DocumentPackRedirect({ NotFoundComp }) {
  const { exam } = useParams();
  const { pathname } = useLocation();
  const matched = findExamMetaBySlug(exam);
  if (!matched) return <NotFoundComp />;
  const prefix = getLangPrefix(pathname);
  return <Navigate to={`${prefix}/exam-kits/${matched.slug}`} replace />;
}

function GuidesSlugRedirect({ NotFoundComp }) {
  const { slug } = useParams();
  const { pathname } = useLocation();
  const allGuides = [...GUIDES_META, ...CALCULATOR_GUIDES_META];
  const matched = allGuides.find(
    (item) => item.slug === slug || (Array.isArray(item.aliases) && item.aliases.includes(slug))
  );
  if (!matched) return <NotFoundComp />;
  const prefix = getLangPrefix(pathname);
  return <Navigate to={`${prefix}/blog/${matched.slug}`} replace />;
}

function RouteSet({ pages }) {
  const {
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
  } = pages;

  const PdfHealthComp = PdfHealthPage || NotFoundPage;
  const SmartFixComp = SmartFixPage || NotFoundPage;
  const FlowComp = FlowPage || NotFoundPage;
  const DataLabComp = DataLabPage || NotFoundPage;
  const ChangelogComp = ChangelogPage || NotFoundPage;
  const ResourcesComp = ResourcesPage || NotFoundPage;
  const OfficialPortalsComp = OfficialPortalsPage || NotFoundPage;

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/pdf-health-checker" element={<PdfHealthComp />} />
      <Route path="/smart-fix" element={<SmartFixComp />} />
      <Route path="/flow" element={<FlowComp />} />
      <Route path="/flow/image-workspace" element={<FlowComp initialTab="image" canonicalPath="/flow/image-workspace" />} />
      <Route path="/flow/pdf-workspace" element={<FlowComp initialTab="pdf" canonicalPath="/flow/pdf-workspace" />} />
      <Route path="/flow/batch-processing" element={<FlowComp initialTab="batch" canonicalPath="/flow/batch-processing" />} />
      <Route path="/datalab" element={<DataLabComp />} />
      <Route path="/all-tools" element={<AllToolsPage />} />
      <Route path="/calculators" element={<CalculatorsPage />} />
      <Route path="/age-eligibility-calculator" element={<AgeEligibilityCalculatorPage />} />
      <Route path="/cgpa-to-percentage-calculator" element={<CgpaCalculatorPage />} />
      <Route path="/education-loan-emi-calculator" element={<EducationLoanCalculatorPage />} />
      <Route path="/government-salary-calculator" element={<GovernmentSalaryCalculatorPage />} />
      <Route path="/sip-calculator" element={<SipCalculatorPage />} />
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
      <Route path="/document-tools" element={<DocumentToolsPage />} />
      {DOCUMENT_TOOL_PATHS.map((path) => (
        <Route
          key={path}
          path={path}
          element={<DocumentToolRoutePage toolPath={path} />}
        />
      ))}
      <Route path="/student-tools" element={<StudentToolsPage />} />
      {STUDENT_TOOL_PATHS.map((path) => (
        <Route
          key={path}
          path={path}
          element={<StudentToolRoutePage toolPath={path} />}
        />
      ))}
      <Route path="/compress-pdf-under-200kb" element={<LangAwareRedirect to="/pdf-compressor?size=200kb" />} />
      <Route path="/compress-pdf-to-200kb" element={<LangAwareRedirect to="/pdf-compressor?size=200kb" />} />
      <Route path="/resize-photo-20kb" element={<LangAwareRedirect to="/custom-kb-resizer?size=20kb" />} />
      <Route path="/resize-photo-50kb" element={<LangAwareRedirect to="/custom-kb-resizer?size=50kb" />} />
      <Route path="/resize-signature-10kb" element={<LangAwareRedirect to="/signature-cleaner?size=10kb" />} />
      <Route path="/resize-signature-20kb" element={<LangAwareRedirect to="/signature-cleaner?size=20kb" />} />
      <Route path="/tnpsc-photo-resizer-20kb" element={<LangAwareRedirect to="/tnpsc-photo-resizer" />} />
      <Route path="/typing-test-for-exams" element={<LangAwareRedirect to="/typing-test" />} />
      <Route path="/tamil-typing-online" element={<LangAwareRedirect to="/tamil-typing-test" />} />
      <Route path="/jpg-to-pdf-under-100kb" element={<LangAwareRedirect to="/image-to-pdf" />} />
      <Route path="/signature-cleaner" element={<SignatureCleanerPage />} />
      {PHASE3_TOOL_PATHS.map((path) => (
        <Route
          key={path}
          path={path}
          element={<Phase3ToolRoutePage toolPath={path} />}
        />
      ))}
      <Route path="/document-pack" element={<LangAwareRedirect to="/exam-kits" />} />
      <Route
        path="/document-pack/:exam"
        element={<DocumentPackRedirect NotFoundComp={NotFoundPage} />}
      />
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
      <Route path="/my-exams" element={<MyExamsPage />} />
      <Route path="/blog" element={<GuidesPage />} />
      <Route path="/blog/:slug" element={<GuideArticlePage />} />
      <Route path="/guides" element={<LangAwareRedirect to="/blog" />} />
      <Route path="/guides/:slug" element={<GuidesSlugRedirect NotFoundComp={NotFoundPage} />} />
      <Route path="/resources" element={<ResourcesComp />} />
      <Route path="/official-portals" element={<OfficialPortalsComp />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/how-it-works-privacy" element={<HowItWorksPrivacyPage />} />
      <Route path="/how-we-verify" element={<HowWeVerifyPage />} />
      <Route path="/rule-changes" element={<RuleChangesPage />} />
      <Route path="/changelog" element={<ChangelogComp />} />
      <Route path="/sitemap" element={<SitemapPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/privacy" element={<LangAwareRedirect to="/privacy-policy" />} />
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
