import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage.js';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.privacy.badge}</span>
          </div>
          <p className="max-w-xl text-sm text-slate-600">{t.privacy.statement}</p>
          <p className="text-xs text-slate-500">
            Independent utility — not affiliated with any government or examination authority.{' '}
            {t.footer.rights}
          </p>
        </div>

        <nav aria-label={t.footer.linksHeading} className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link to="/" className="text-slate-600 hover:text-indigo-600">
            {t.nav.home}
          </Link>
          <Link to="/exam-kits" className="text-slate-600 hover:text-indigo-600">
            {t.nav.examKits}
          </Link>
          <Link to="/custom-kb-resizer" className="text-slate-600 hover:text-indigo-600">
            {t.nav.customKbResizer}
          </Link>
          <Link to="/image-to-pdf" className="text-slate-600 hover:text-indigo-600">
            {t.nav.imageToPdf}
          </Link>
          <Link to="/pdf-tools" className="text-slate-600 hover:text-indigo-600">
            {t.nav.pdfTools}
          </Link>
          <Link to="/signature-cleaner" className="text-slate-600 hover:text-indigo-600">
            Signature Cleaner
          </Link>
          <Link to="/dpi-changer" className="text-slate-600 hover:text-indigo-600">
            DPI Changer
          </Link>
          <Link to="/pdf-merger" className="text-slate-600 hover:text-indigo-600">
            PDF Merger
          </Link>
          <Link to="/photo-signature-joiner" className="text-slate-600 hover:text-indigo-600">
            Photo + Signature Joiner
          </Link>
          <Link to="/passport-photo-sheet" className="text-slate-600 hover:text-indigo-600">
            Photo Sheet Maker
          </Link>
          <Link to="/batch-resizer" className="text-slate-600 hover:text-indigo-600">
            Batch Resizer
          </Link>
          <Link to="/photo-background" className="text-slate-600 hover:text-indigo-600">
            Photo Background
          </Link>
          <Link to="/exam-checklist" className="text-slate-600 hover:text-indigo-600">
            Exam Checklist
          </Link>
          <Link to="/preset-builder" className="text-slate-600 hover:text-indigo-600">
            Preset Builder
          </Link>
          <Link to="/about" className="text-slate-600 hover:text-indigo-600">
            {t.nav.about}
          </Link>
          <Link to="/contact" className="text-slate-600 hover:text-indigo-600">
            Contact
          </Link>
          <Link to="/privacy-policy" className="text-slate-600 hover:text-indigo-600">
            Privacy Policy
          </Link>
          <Link to="/disclaimer" className="text-slate-600 hover:text-indigo-600">
            Disclaimer
          </Link>
          <Link to="/terms" className="text-slate-600 hover:text-indigo-600">
            Terms
          </Link>
        </nav>
      </div>
    </footer>
  );
}
