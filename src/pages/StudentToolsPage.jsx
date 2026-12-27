import { searchRegistry } from '../data/featureRegistry.js';
import { useMemo, useState } from 'react';
import { DiscoveryLink as Link } from '../components/DiscoveryLink.jsx';
import { ArrowRight, GraduationCap, Search, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import {
  STUDENT_TOOLS,
  STUDENT_TOOLS_LAST_VERIFIED,
  STUDENT_TOOL_CATEGORIES,
} from '../data/studentTools.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';
import { useCopy } from '../locales/useCopy.js';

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

const STUDENT_HUB_FAQS = [
  {
    question: 'Are these student tools free without limits?',
    answer:
      'Yes. All student utilities—including Resume Maker, HEIC to JPG, Aadhaar/PAN compression, UPI QR Generator, Tamil Font Converter, and Study Planners—are 100% free with no account required.',
  },
  {
    question: 'Does Formzilo store my resume, Aadhaar, or PAN documents?',
    answer:
      'No. All files and resume inputs stay in your own browser memory and saved browser storage on your device. Nothing is uploaded to any Formzilo server.',
  },
  {
    question: 'Which student tools work offline?',
    answer:
      'Once the site is cached by Formzilo’s PWA service worker, image resizers, HEIC conversion, PDF compression, resume exports, and calculators continue working locally without network uploads.',
  },
  {
    question: 'Which tool should I open first for an Indian exam photo?',
    answer:
      'If your photo came from an iPhone, convert it with HEIC to JPG first, then resize to exact pixels and KB in Custom KB Resizer, and add a Name & Date strip if required by the notice.',
  },
];

export default function StudentToolsPage() {
  const tr = useCopy();
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const matches = query.trim() ? searchRegistry(query) : STUDENT_TOOLS.map(tool => ({ route: tool.path }));
    return matches.map(item => STUDENT_TOOLS.find(tool => tool.path === item.route))
      .filter(tool => tool && (category === 'all' || tool.category === category));
  }, [category, query]);

  const popularTools = STUDENT_TOOLS.filter((t) => POPULAR_PATHS.includes(t.path));

  const title = 'Student Tools: Resume, QR, OCR & Study | Formzilo';
  const description =
    'Free browser-local Student Tools: ATS Resume Maker, HEIC to JPG, UPI QR Generator, Typing Test, Tamil Font Converter, GPA Calculator, and Study Planner.';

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
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: STUDENT_HUB_FAQS.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: { '@type': 'Answer', text: faq.answer },
            })),
          },
        ]}
      />

      <div className="space-y-8">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tr('{count} Student & Everyday Utilities', { count: STUDENT_TOOLS.length })}</span>
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tr('100% Browser-Local • Verified {date}', { date: STUDENT_TOOLS_LAST_VERIFIED })}</span>
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {tr('Student & Everyday Tools — Resume, QR, Typing & Study Planners')}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {tr('Build ATS resumes, convert iPhone HEIC photos, generate UPI & WiFi QR codes, practice English/Tamil/Hindi typing, convert Bamini to Unicode, calculate 75% attendance or semester GPA, and plan your exam timetable—all offline in your browser.')}
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                aria-label={tr('Search student tools')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tr('Search resume, heic, upi qr, bamini, attendance, timetable...')}
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {STUDENT_TOOL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                aria-pressed={category === cat.id} onClick={() => setCategory(cat.id)}
                className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  category === cat.id
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
              {tr(cat.label)}
              </button>
            ))}
          </div>
        </header>

        {/* Popular Tools Strip */}
        {!query && category === 'all' ? (
          <section aria-labelledby="popular-student-tools" className="space-y-3">
            <h2 id="popular-student-tools" className="text-lg font-bold text-slate-900 dark:text-white">
              {tr('Featured Student Tools')}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {popularTools.map((tool) => (
                <Link
                  key={tool.path}
                  to={tool.path}
                  className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/50 px-4 py-3 text-xs font-semibold text-indigo-900 hover:border-indigo-400 dark:border-indigo-900/60 dark:bg-indigo-950/30 dark:text-indigo-200"
                >
                  <span>{tr.route(tool.path, tool.name)}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </section>
        ) : null}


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
                  {tr.route(tool.path, tool.name)}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {tr.hint({ route: tool.path, shortDescription: tool.subtitle })}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <span>{tr('Open Tool')}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </div>
            </Link>
          ))}
        </div>

        <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
          <div className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {tr('Built for Indian Students Preparing for TNPSC, UPSC, SSC, NEET, JEE & Campus Placements')}
            </h2>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {tr('Whether you are filling out a TNPSC OTR profile, uploading an NTA NEET UG postcard photo, submitting a college scholarship Aadhaar PDF, or applying for your first campus placement, small formatting mismatches cause avoidable rejections. iPhone')} <code>.heic</code> {tr('photos fail extension checks, e-PAN PDFs exceed 200 KB caps, and multi-column resumes get garbled by ATS parsers.')}
            </p>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {tr('Formzilo’s Student Tools solve these everyday problems privately in your browser—combining exam-ready image converters, KYC PDF compressors, Tamil/Hindi typing and font tools, ATS resume building, and academic calculators in one zero-upload workspace.')}
            </p>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {tr('How to choose the right tool: start with format conversion if your source file is incompatible—for example,')} <Link to="/heic-to-jpg" className="font-semibold text-indigo-600 underline dark:text-indigo-400">{tr.route('/heic-to-jpg', 'HEIC to JPG')}</Link> {tr('for iPhone portraits or')} <Link to="/tamil-font-converter" className="font-semibold text-indigo-600 underline dark:text-indigo-400">{tr.route('/tamil-font-converter', 'Tamil Font Converter')}</Link> {tr('for legacy Bamini/TAM circulars. Next, use')} <Link to="/custom-kb-resizer" className="font-semibold text-indigo-600 underline dark:text-indigo-400">{tr.route('/custom-kb-resizer', 'Custom KB Resizer')}</Link> {tr('for exact pixel and KB limits, or')} <Link to="/compress-aadhaar-pdf" className="font-semibold text-indigo-600 underline dark:text-indigo-400">{tr.route('/compress-aadhaar-pdf', 'Compress Aadhaar PDF')}</Link> {tr('for KYC documents. For placements and semester planning, build clean single-column CVs in')} <Link to="/resume-maker" className="font-semibold text-indigo-600 underline dark:text-indigo-400">{tr.route('/resume-maker', 'ATS Resume Maker')}</Link>, {tr('track your 75% threshold in')} <Link to="/attendance-calculator" className="font-semibold text-indigo-600 underline dark:text-indigo-400">{tr.route('/attendance-calculator', 'Attendance Calculator')}</Link>, {tr('and schedule revision blocks in')} <Link to="/study-timetable-maker" className="font-semibold text-indigo-600 underline dark:text-indigo-400">{tr.route('/study-timetable-maker', 'Study Timetable Maker')}</Link>.
            </p>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {tr('Best Student & Career Guides')}
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  to: '/blog/how-to-write-a-fresher-resume',
                  title: 'How to Write an ATS-Friendly Fresher Resume',
                  desc: 'Structure projects, internships, and skills so campus ATS parsers read them cleanly.',
                },
                {
                  to: '/blog/how-to-convert-heic-to-jpg-on-android',
                  title: 'Convert iPhone HEIC Photos to JPG Locally',
                  desc: 'Avoid portal upload rejections when sharing Apple photos across devices.',
                },
                {
                  to: '/blog/how-to-calculate-attendance-percentage',
                  title: 'How to Calculate Attendance Percentage (75% Rule)',
                  desc: 'Work out exact consecutive classes needed to reach or stay above 75%.',
                },
              ].map((g) => (
                <Link
                  key={g.to}
                  to={g.to}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">{tr.route(g.to, g.title)}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{tr.hint({ route: g.to, shortDescription: g.desc })}</p>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {tr('Student & Applicant Workflows')}
            </h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: 'Exam Photo Workflow',
                  links: [
                    { to: '/heic-to-jpg', label: '1. HEIC to JPG' },
                    { to: '/custom-kb-resizer', label: '2. Custom KB Resizer' },
                    { to: '/photo-name-date-strip', label: '3. Name & Date Strip' },
                  ],
                },
                {
                  title: 'Aadhaar / PAN KYC Workflow',
                  links: [
                    { to: '/unlock-pdf', label: '1. Unlock e-Aadhaar/e-PAN' },
                    { to: '/compress-aadhaar-pdf', label: '2. Compress Aadhaar PDF' },
                    { to: '/compress-pan-card-pdf', label: '3. Compress PAN PDF' },
                  ],
                },
                {
                  title: 'Resume & Placement Workflow',
                  links: [
                    { to: '/resume-maker', label: '1. ATS Resume Maker' },
                    { to: '/cgpa-to-percentage-calculator', label: '2. CGPA to Percentage' },
                    { to: '/word-to-pdf', label: '3. Convert Cover Letter' },
                  ],
                },
                {
                  title: 'Study Planning Workflow',
                  links: [
                    { to: '/study-timetable-maker', label: '1. Study Timetable Maker' },
                    { to: '/attendance-calculator', label: '2. 75% Attendance Tracker' },
                    { to: '/typing-test', label: '3. Exam Typing Practice' },
                  ],
                },
              ].map((wf) => (
                <div key={wf.title} className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{tr(wf.title)}</h4>
                  <div className="mt-2.5 flex flex-col gap-1.5">
                    {wf.links.map((l) => (
                      <Link key={l.to} to={l.to} className="text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
                        {tr(l.label)} &rarr;
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{tr('Student Tools FAQ')}</h3>
            <div className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
              {STUDENT_HUB_FAQS.map((faq) => (
                <details key={faq.question} className="py-3">
                  <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
                    {tr(faq.question)}
                  </summary>
                  <p className="pt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{tr(faq.answer)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
