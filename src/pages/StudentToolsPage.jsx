import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap, Search, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import {
  STUDENT_TOOLS,
  STUDENT_TOOLS_LAST_VERIFIED,
  STUDENT_TOOL_CATEGORIES,
} from '../data/studentTools.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';

const POPULAR_PATHS = [
  '/resume-maker',
  '/heic-to-jpg',
  '/upi-qr-code-generator',
  '/typing-test',
  '/bamini-to-unicode',
  '/attendance-calculator',
  '/study-timetable-maker',
  '/compress-aadhaar-pdf',
];

export default function StudentToolsPage() {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STUDENT_TOOLS.filter((tool) => {
      const catOk = category === 'all' || tool.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.subtitle.toLowerCase().includes(q) ||
        (tool.keywords || []).some((k) => k.includes(q))
      );
    });
  }, [category, query]);

  const popularTools = STUDENT_TOOLS.filter((t) => POPULAR_PATHS.includes(t.path));

  const title = 'Student & Everyday Tools — Resume, QR & Study | Formzilo';
  const description =
    'Free browser-local Student & Everyday Tools: ATS Resume Maker, HEIC to JPG, UPI & WiFi QR Generator, Typing Test, Tamil Font Converter, GPA & Attendance Calculators, Study Planner.';

  return (
    <>
      <SeoHead
        title={title}
        description={description}
        path="/student-tools"
        structuredData={[
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Formzilo Student & Everyday Tools',
            description,
            url: `${SITE_ORIGIN}/student-tools`,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
              { '@type': 'ListItem', position: 2, name: 'Student Tools', item: `${SITE_ORIGIN}/student-tools` },
            ],
          },
        ]}
      />

      <div className="space-y-8">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{STUDENT_TOOLS.length} Student &amp; Everyday Utilities</span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>100% Browser-Local • Verified {STUDENT_TOOLS_LAST_VERIFIED}</span>
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Student &amp; Everyday Tools — Resume, QR, Typing &amp; Study Planners
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Build ATS resumes, convert iPhone HEIC photos, generate UPI &amp; WiFi QR codes, practice English/Tamil/Hindi typing, convert Bamini to Unicode, calculate 75% attendance or semester GPA, and plan your exam timetable—all offline in your browser.
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                aria-label="Search student tools"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search resume, heic, upi qr, bamini, attendance, timetable..."
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {STUDENT_TOOL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  category === cat.id
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </header>

        {/* Popular Tools Strip */}
        {!query && category === 'all' ? (
          <section aria-labelledby="popular-student-tools" className="space-y-3">
            <h2 id="popular-student-tools" className="text-lg font-bold text-slate-900 dark:text-white">
              Popular Student Tools
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {popularTools.map((tool) => (
                <Link
                  key={tool.path}
                  to={tool.path}
                  className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/50 px-4 py-3 text-xs font-semibold text-indigo-900 hover:border-indigo-400 dark:border-indigo-900/60 dark:bg-indigo-950/30 dark:text-indigo-200"
                >
                  <span>{tool.name}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <AdSlot label="Advertisement" />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => (
            <Link
              key={tool.path}
              to={tool.path}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
            >
              <div>
                <span className="inline-block rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {tool.badge}
                </span>
                <h2 className="mt-3 text-base font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                  {tool.name}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {tool.subtitle}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <span>Open Tool</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
