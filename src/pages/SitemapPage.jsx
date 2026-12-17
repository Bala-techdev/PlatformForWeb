import { Link } from 'react-router-dom';
import { Map } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { EXAMS } from '../data/exams.js';
import { DOCUMENT_TOOLS, getDocumentToolHref } from '../data/documentTools.js';
import { STUDENT_TOOLS } from '../data/studentTools.js';
import { CALCULATOR_TOOLS } from '../data/calculators/index.js';
import guidesData from '../data/guides.json';
import { CALCULATOR_GUIDES } from '../data/calculatorGuides.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';

export default function SitemapPage() {
  const allGuides = [...guidesData.guides, ...CALCULATOR_GUIDES];

  return (
    <>
      <SeoHead
        title="HTML Sitemap — All Tools, Exams & Guides | Formzilo"
        description="Browse every Formzilo exam kit, photo resizer, Document Tool, Student Tool, calculator, guide, and legal page in one structured HTML sitemap."
        path="/sitemap"
        noindex
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'HTML Sitemap', item: `${SITE_ORIGIN}/sitemap` },
          ],
        }}
      />

      <div className="space-y-8">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
            <Map className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Complete Directory</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Formzilo HTML Sitemap
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Navigate directly to every Indian exam photo kit, Document Tool, Student &amp; Everyday Tool, academic calculator, technical guide, and privacy policy page on Formzilo. All tools run 100% locally in your browser with zero server uploads.
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Exam &amp; Visa Photo Kits ({EXAMS.length})
            </h2>
            <ul className="mt-3 grid gap-1.5 text-xs sm:grid-cols-2">
              {EXAMS.map((exam) => (
                <li key={exam.slug}>
                  <Link to={exam.canonicalPath} className="text-indigo-600 hover:underline dark:text-indigo-400">
                    {exam.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Document Tools ({DOCUMENT_TOOLS.length})
            </h2>
            <ul className="mt-3 grid gap-1.5 text-xs sm:grid-cols-2">
              <li>
                <Link to="/document-tools" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                  Document Tools Hub
                </Link>
              </li>
              {DOCUMENT_TOOLS.map((tool) => (
                <li key={tool.path}>
                  <Link to={getDocumentToolHref(tool)} className="text-indigo-600 hover:underline dark:text-indigo-400">
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Student &amp; Everyday Tools ({STUDENT_TOOLS.length})
            </h2>
            <ul className="mt-3 grid gap-1.5 text-xs sm:grid-cols-2">
              <li>
                <Link to="/student-tools" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                  Student Tools Hub
                </Link>
              </li>
              {STUDENT_TOOLS.map((tool) => (
                <li key={tool.path}>
                  <Link to={tool.path} className="text-indigo-600 hover:underline dark:text-indigo-400">
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Exam &amp; Finance Calculators ({CALCULATOR_TOOLS.length})
              </h2>
              <ul className="mt-2 space-y-1.5 text-xs">
                <li>
                  <Link to="/calculators" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                    Calculators Hub
                  </Link>
                </li>
                {CALCULATOR_TOOLS.map((calc) => (
                  <li key={calc.path}>
                    <Link to={calc.path} className="text-indigo-600 hover:underline dark:text-indigo-400">
                      {calc.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Company, Privacy &amp; Legal
              </h2>
              <ul className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
                <li><Link to="/about" className="text-indigo-600 hover:underline dark:text-indigo-400">About Us</Link></li>
                <li><Link to="/contact" className="text-indigo-600 hover:underline dark:text-indigo-400">Contact Us</Link></li>
                <li><Link to="/how-it-works-privacy" className="text-indigo-600 hover:underline dark:text-indigo-400">How Privacy Works</Link></li>
                <li><Link to="/privacy-policy" className="text-indigo-600 hover:underline dark:text-indigo-400">Privacy Policy</Link></li>
                <li><Link to="/terms" className="text-indigo-600 hover:underline dark:text-indigo-400">Terms &amp; Conditions</Link></li>
                <li><Link to="/disclaimer" className="text-indigo-600 hover:underline dark:text-indigo-400">Disclaimer</Link></li>
              </ul>
            </div>
          </section>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Blog &amp; Technical Guides ({allGuides.length})
          </h2>
          <ul className="mt-3 grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-3">
            {allGuides.map((g) => (
              <li key={g.slug}>
                <Link to={`/blog/${g.slug}`} className="text-indigo-600 hover:underline dark:text-indigo-400">
                  {g.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
