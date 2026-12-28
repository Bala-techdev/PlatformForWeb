import { useCopy } from '../locales/useCopy.js';
import { DiscoveryLink as Link } from './DiscoveryLink.jsx';
import { BrandLogo } from './ui/BrandLogo.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import { useConsent } from '../context/ConsentContext.jsx';
import { CALCULATOR_TOOLS } from '../data/calculators/index.js';

const EXAM_LINKS = [
  { to: '/tnpsc-photo-resizer', label: 'TNPSC Photo Resizer' },
  { to: '/upsc-photo-resizer', label: 'UPSC Photo Resizer' },
  { to: '/ssc-photo-signature', label: 'SSC Photo & Signature' },
  { to: '/ibps-po-clerk-kit', label: 'IBPS PO / Clerk Kit' },
  { to: '/sbi-po-clerk-kit', label: 'SBI PO / Clerk Kit' },
  { to: '/neet-jee-photo', label: 'NEET UG & JEE Main' },
  { to: '/gate-photo-resizer', label: 'GATE GOAPS Kit' },
];

const TOOL_LINKS = [
  { to: '/flow', label: 'Formzilo Flow (File Workspace)' },
  { to: '/datalab', label: 'Formzilo DataLab (CSV/JSON/SQL)' },
  { to: '/custom-kb-resizer', label: 'Custom KB Resizer' },
  { to: '/photo-name-date-strip', label: 'Name & Date Photo Strip' },
  { to: '/signature-cleaner', label: 'Signature Cleaner' },
  { to: '/thumb-impression-cleaner', label: 'Thumb Impression Cleaner' },
  { to: '/passport-photo-sheet', label: 'Passport Photo Sheet' },
  { to: '/image-to-pdf', label: 'Image to PDF' },
  { to: '/pdf-tools', label: 'PDF Tools & Compressor' },
  { to: '/compress-pdf-to-100kb', label: 'Compress PDF to 100 KB' },
  { to: '/ta/compress-pdf-to-100kb', label: 'தமிழில் 100 KB PDF கருவி' },
  { to: '/document-tools', label: 'Document Tools Hub' },
  { to: '/word-to-pdf', label: 'Word to PDF' },
  { to: '/pdf-to-word', label: 'PDF to Word (OCR)' },
  { to: '/text-to-excel', label: 'Messy Text to Excel' },
  { to: '/word-document-formatter', label: 'Word Formatter' },
  { to: '/student-tools', label: 'Student Tools Hub' },
  { to: '/resume-maker', label: 'ATS Resume Maker' },
  { to: '/typing-test', label: 'Typing Speed Test' },
  { to: '/qr-code-generator', label: 'QR & UPI QR Generator' },
  { to: '/study-timetable-maker', label: 'Study Timetable Maker' },
];

const LEGAL_LINKS = [
  { to: '/resources', label: 'Resources Hub' },
  { to: '/official-portals', label: 'Official Exam Portals' },
  { to: '/blog', label: 'Blog & Guides' },
  { to: '/exam-notifications', label: 'Exam Notifications' },
  { to: '/my-exams', label: 'My Exams Tracker' },
  { to: '/about', label: 'About Us' },
  { to: '/how-we-verify', label: 'How We Verify Rules' },
  { to: '/rule-changes', label: 'Rule Changelog' },
  { to: '/changelog', label: 'Site Changelog' },
  { to: '/how-it-works-privacy', label: 'How Privacy Works' },
  { to: '/sitemap', label: 'HTML Sitemap' },
  { to: '/contact', label: 'Contact Us' },
  { to: '/privacy-policy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms and Conditions' },
  { to: '/disclaimer', label: 'Disclaimer' },
];

export function Footer() {
  const tr = useCopy();
  const { t } = useLanguage();
  const { openManage } = useConsent();

  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
        {/* Mobile Accordion Groups + Always-visible Core Legal Links */}
        <div className="mb-6 space-y-2 md:hidden">
          {[
            { title: 'Supported Exams', links: EXAM_LINKS },
            { title: 'Image & PDF Tools', links: TOOL_LINKS },
            { title: 'Company & Legal', links: LEGAL_LINKS },
          ].map((group) => (
            <details
              key={tr(group.title)}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <summary className="cursor-pointer text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                {tr(group.title)}
              </summary>
              <ul className="mt-2 space-y-1.5 text-sm">
                {group.links.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="block py-1 text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
                    >
                      {tr.route(item.to, item.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            <Link to="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400">{tr("About")}</Link>
            <Link to="/contact" className="hover:text-indigo-600 dark:hover:text-indigo-400">{tr("Contact")}</Link>
            <Link to="/privacy-policy" className="hover:text-indigo-600 dark:hover:text-indigo-400">{tr("Privacy")}</Link>
            <Link to="/terms" className="hover:text-indigo-600 dark:hover:text-indigo-400">{tr("Terms")}</Link>
            <Link to="/disclaimer" className="hover:text-indigo-600 dark:hover:text-indigo-400">{tr("Disclaimer")}</Link>
            <button type="button" onClick={openManage} className="min-h-[44px] font-semibold text-indigo-700 dark:text-indigo-300">{tr("Cookie Preferences")}</button>
          </div>
        </div>

        <div className="hidden gap-8 md:grid md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-3 space-y-3">
            <Link to="/" className="inline-flex items-center">
              <BrandLogo />
            </Link>

            <p className="max-w-xs text-sm leading-relaxed text-slate-600 dark:text-slate-300">{tr("Your Exam Documents. Perfectly Prepared. 100% free, browser-local document preparation for Indian exams and global visas.")}</p>
          </div>

          {/* Supported Exams Column */}
          <nav aria-label={tr("Supported Exams")} className="lg:col-span-3 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">{tr("Supported Exams")}</h2>
            <ul className="space-y-2 text-sm">
              {EXAM_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-block py-1 text-slate-600 transition-colors hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
                  >
                    {tr.route(item.to, item.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Image & PDF Tools Column */}
          <nav aria-label={tr("Image & PDF Tools")} className="lg:col-span-2 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">{tr("Image & PDF Tools")}</h2>
            <ul className="space-y-2 text-sm">
              {TOOL_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-block py-1 text-slate-600 transition-colors hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
                  >
                    {tr.route(item.to, item.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t.nav.calculators} className="lg:col-span-2 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              {t.nav.calculators}
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/calculators"
                  className="inline-block py-1 font-semibold text-slate-700 transition-colors hover:text-indigo-600 dark:text-slate-200 dark:hover:text-indigo-400"
                >{tr("Student Calculators")}</Link>
              </li>
              {CALCULATOR_TOOLS.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.path}
                    className="inline-block py-1 text-slate-600 transition-colors hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
                  >
                    {tr.route(item.path, item.title)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Company & Legal Column */}
          <nav aria-label={t.footer.linksHeading} className="lg:col-span-2 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">{tr("Company & Legal")}</h2>
            <ul className="space-y-2 text-sm">
              {LEGAL_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-block py-1 text-slate-600 transition-colors hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
                  >
                    {tr.route(item.to, item.label)}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={openManage}
                  className="inline-block py-1 text-left text-slate-600 transition-colors hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
                >{tr("Cookie Preferences")}</button>
              </li>
            </ul>
          </nav>
        </div>

        {/* Bottom Disclaimer & Copyright Row */}
        <div className="mt-10 flex flex-col gap-4 border-t border-slate-200 pt-6 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-4xl text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            <strong className="font-semibold text-slate-700 dark:text-slate-200">{tr("Independent Platform Disclaimer:")}</strong>{' '}{tr("Formzilo is an independent student utility platform and is not affiliated with, endorsed by, or connected to TNPSC, UPSC, SSC, IBPS, SBI, NTA, RRB, GATE, Protean/NSDL, UTIITSL, Passport Seva, or the Government of India. Always verify rules against the official exam notification before final submission.")}</p>
          <p className="shrink-0 text-xs text-slate-500 dark:text-slate-400">
            &copy; 2026 {t.brand.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
