import { Link } from 'react-router-dom';
import { Camera } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage.js';

const EXAM_LINKS = [
  { to: '/exam-kits/tnpsc', label: 'TNPSC Photo Resizer' },
  { to: '/exam-kits/upsc', label: 'UPSC Photo Resizer' },
  { to: '/exam-kits/ssc-cgl', label: 'SSC Photo & Signature' },
  { to: '/exam-kits/ibps-po', label: 'IBPS PO / Clerk Kit' },
  { to: '/exam-kits/neet-ug', label: 'NEET UG & JEE Main' },
];

const TOOL_LINKS = [
  { to: '/custom-kb-resizer', label: 'Photo Resizer' },
  { to: '/signature-cleaner', label: 'Signature Cleaner' },
  { to: '/passport-photo-sheet', label: 'Passport Photo Sheet' },
  { to: '/image-to-pdf', label: 'Image to PDF' },
  { to: '/pdf-tools', label: 'PDF Compressor' },
];

const LEGAL_LINKS = [
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact Us' },
  { to: '/privacy-policy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms and Conditions' },
  { to: '/disclaimer', label: 'Disclaimer' },
];

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
                <Camera className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col">
                <span className="text-base font-bold tracking-tight leading-tight text-slate-900">
                  Exam<span className="text-indigo-600">Snap</span>
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  100% Browser-Local
                </span>
              </span>
            </Link>

            <p className="max-w-xs text-sm leading-relaxed text-slate-600">
              Your Exam Documents. Perfectly Prepared. 100% free, browser-local document preparation for Indian exams and global visas.
            </p>
          </div>

          {/* Supported Exams Column */}
          <nav aria-label="Supported Exams" className="lg:col-span-3 space-y-3">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900">
              Supported Exams
            </h2>
            <ul className="space-y-2.5 text-sm">
              {EXAM_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-slate-600 transition-colors hover:text-indigo-600"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Image & PDF Tools Column */}
          <nav aria-label="Image & PDF Tools" className="lg:col-span-3 space-y-3">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900">
              Image &amp; PDF Tools
            </h2>
            <ul className="space-y-2.5 text-sm">
              {TOOL_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-slate-600 transition-colors hover:text-indigo-600"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Company & Legal Column */}
          <nav aria-label={t.footer.linksHeading} className="lg:col-span-2 space-y-3">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900">
              Company &amp; Legal
            </h2>
            <ul className="space-y-2.5 text-sm">
              {LEGAL_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-slate-600 transition-colors hover:text-indigo-600"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Bottom Disclaimer & Copyright Row */}
        <div className="mt-10 flex flex-col gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-4xl text-[11px] leading-relaxed text-slate-500">
            <strong className="font-semibold text-slate-700">
              Independent Platform Disclaimer:
            </strong>{' '}
            ExamSnap is an independent student utility platform and is not affiliated with, endorsed by, or connected to TNPSC, UPSC, SSC, IBPS, NTA, RRB, Protean/NSDL, UTIITSL, Passport Seva, or the Government of India. Always verify rules against the official exam notification before final submission.
          </p>
          <p className="shrink-0 text-xs text-slate-500">&copy; 2026 {t.brand.name}</p>
        </div>
      </div>
    </footer>
  );
}
