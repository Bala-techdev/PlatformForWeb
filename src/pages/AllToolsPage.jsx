import { useCopy } from '../locales/useCopy.js';
import { useEffect, useMemo, useState } from 'react';
import { DiscoveryLink as Link } from '../components/DiscoveryLink.jsx';
import { Flame, Grid, List, Search, Star, Trash2 } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { Breadcrumbs, Chip, FilterGroup, Input, EmptyState, ToolCard } from '../components/ui/index.jsx';
import {
  FEATURE_BY_ROUTE,
  FEATURE_REGISTRY,
  REGISTRY_CATEGORIES,
  TOOL_COUNT,
  clearFeatureActivity,
  getFavouriteRoutes,
  getSuggestedTools,
  getRecentRoutes,
  searchRegistry,
  toggleFavouriteRoute,
} from '../data/featureRegistry.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';

export default function AllToolsPage() {
  const tr = useCopy();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [tag, setTag] = useState('all');
  const [sort, setSort] = useState('popular');
  const [viewMode, setViewMode] = useState('grid');
  const [favRoutes, setFavRoutes] = useState([]);
  const [recentRoutes, setRecentRoutes] = useState([]);
  const [popularItems, setPopularItems] = useState([]);

  useEffect(() => {
    const refresh = () => {
      setFavRoutes(getFavouriteRoutes());
      setRecentRoutes(getRecentRoutes());
      setPopularItems(getSuggestedTools(6));
    };
    refresh();
    window.addEventListener('formzilo:activity-cleared', refresh);
    return () => window.removeEventListener('formzilo:activity-cleared', refresh);
  }, []);

  const results = useMemo(
    () => searchRegistry(query, { category, tag, sort, tr }),
    [query, category, tag, sort, tr]
  );

  const favItems = useMemo(
    () => favRoutes.map((r) => FEATURE_BY_ROUTE.get(r)).filter(Boolean),
    [favRoutes]
  );

  const recentItems = useMemo(
    () => recentRoutes.map((r) => FEATURE_BY_ROUTE.get(r)).filter(Boolean),
    [recentRoutes]
  );

  const handleToggleFav = (route) => {
    setFavRoutes(toggleFavouriteRoute(route));
  };


  return (
    <>
      <SeoHead
        title={`All Formzilo Tools Directory (${TOOL_COUNT} Free Tools) | Formzilo`}
        description={tr("Browse, search, filter, and favourite every Formzilo photo resizer, PDF tool, Document Tool, Student Tool, calculator, and exam kit in one directory.")}
        path="/all-tools"
        structuredData={[
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'All Formzilo Tools Directory',
            url: `${SITE_ORIGIN}/all-tools`,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
              { '@type': 'ListItem', position: 2, name: 'All Tools', item: `${SITE_ORIGIN}/all-tools` },
            ],
          },
        ]}
      />

      <div className="space-y-8">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'All Tools Directory' }]} />

        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">{tr("All Formzilo Tools & Exam Kits")}</h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{tr('Search across {tools} browser-local tools and {pages} guides & info pages ({total} total searchable resources). Everything runs locally on your device.', { tools: TOOL_COUNT, pages: FEATURE_REGISTRY.length - TOOL_COUNT, total: FEATURE_REGISTRY.length })}</p>
            </div>
            {(favItems.length > 0 || recentItems.length > 0) ? (
              <button
                type="button"
                onClick={clearFeatureActivity}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />{tr("Clear Favourites & Recents")}</button>
            ) : null}
          </div>

          {/* Search & Filter Bar */}
          <div className="fz-directory grid gap-3 sm:grid-cols-[1fr_1fr_auto] lg:grid-cols-[1fr_auto_auto_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tr("Search tools, TNPSC, PDF 200KB, OCR, GPA, resume...")}
                aria-label={tr("Search all tools")}
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <select
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              aria-label={tr("Filter by tag")}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="all">{tr("Tag: All")}</option>
              <option value="popular">{tr("Featured")}</option>
              <option value="new">{tr("New")}</option>
              <option value="offline">{tr("Works Offline")}</option>
              <option value="free">{tr("Free")}</option>
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label={tr("Sort tools")}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="popular">{tr("Sort: Recommended")}</option>
              <option value="az">{tr("Sort: A–Z")}</option>
            </select>

            <div className="flex items-center gap-1 rounded-xl border border-slate-300 bg-white p-1 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label={tr("Grid view")}
                aria-pressed={viewMode === 'grid'}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${
                  viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Grid className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label={tr("List view")}
                aria-pressed={viewMode === 'list'}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${
                  viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <List className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Category Chips */}
          <FilterGroup label={tr("Tool categories")}>
            <Chip active={category === 'all'} onClick={() => setCategory('all')}>{tr("All Categories")}</Chip>
            {REGISTRY_CATEGORIES.map((cat) => (
              <Chip
                key={cat.id}
                active={category === cat.id}
                onClick={() => setCategory(cat.id)}
              >
                {tr(cat.label)}
              </Chip>
            ))}
          </FilterGroup>
        </header>

        {/* Favourites & Recently Used */}
        {(favItems.length > 0 || recentItems.length > 0) ? (
          <section className="grid gap-4 md:grid-cols-2">
            {favItems.length > 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden="true" />
                  <h2>{tr("Your Favourites")}</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {favItems.map((item) => (
                    <Link
                      key={item.route}
                      to={item.href || item.route}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      {tr.route(item.route, item.title)}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            {recentItems.length > 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">{tr("Recently Used")}</h2>
                <div className="flex flex-wrap gap-2">
                  {recentItems.slice(0, 6).map((item) => (
                    <Link
                      key={item.route}
                      to={item.href || item.route}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      {tr.route(item.route, item.title)}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        {!query.trim() && category === 'all' && tag === 'all' && (
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
            <Flame className="h-4 w-4 text-amber-500" aria-hidden="true" />
            <h2>{tr("Suggested tools")}</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {popularItems.map((item) => (
              <ToolCard
                key={item.id}
                item={item}
                isFavourite={favRoutes.includes(item.route)}
                onToggleFavourite={handleToggleFav}
                singleLink
              />
            ))}
          </div>
        </section>

        )}

        {/* Filtered Results */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">{tr("Matching Resources (")}{results.length})
          </h2>

          {results.length === 0 ? (
            <EmptyState
              title={tr("No tools matched your filter")}
              description={tr("Try clearing your search keyword or switching back to All Categories.")}
              action={
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setCategory('all');
                    setTag('all');
                  }}
                  className="min-h-[40px] rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
                >{tr("Reset Filters")}</button>
              }
            />
          ) : viewMode === 'grid' ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((item) => (
                <ToolCard
                  key={item.id}
                  item={item}
                  isFavourite={favRoutes.includes(item.route)}
                  onToggleFavourite={handleToggleFav}
                  singleLink
                />
              ))}
            </div>
          ) : (
            <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {results.map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="space-y-0.5">
                    <Link
                      to={item.href || item.route}
                      className="text-sm font-bold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
                    >
                      {tr.route(item.route, item.title)}
                    </Link>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{tr.hint(item)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {tr(item.category)}
                    </span>
                    <Link
                      to={item.href || item.route}
                      className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                    >{tr("Open")}</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SEO / AdSense explanatory section */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {tr('How to Use the Formzilo Tools Directory')}
            </h2>
            <p>
              {tr('Formzilo brings together Indian competitive exam photo and signature resizers, PDF compressors, Word/Excel document converters, offline English/Tamil/Hindi OCR, ATS resume builders, Tamil font converters, and student calculators inside one unified browser-local workspace. Use the search bar above to type what you need—such as "TNPSC", "200 KB", "HEIC", or "CGPA"—or filter by category chips to narrow down the list.')}
            </p>
            <p>
              {tr('How to choose the right workspace: if you are applying for a specific Indian exam or visa (such as TNPSC, UPSC, SSC, IBPS, or US DS-160), start in')} <Link to="/exam-kits" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/exam-kits', 'Exam & Visa Kits')}</Link> {tr('so pixel dimensions and KB ranges are pre-configured. If you have a mixed batch of 10–30 images and PDFs to convert at once, use')} <Link to="/flow" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/flow', 'Formzilo Flow')}</Link>. {tr('For PDFs, Word assignments, and spreadsheets, browse')} <Link to="/document-tools" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/document-tools', 'Document Tools')}</Link>; {tr('for resumes, typing drills, and everyday utilities, open')} <Link to="/student-tools" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/student-tools', 'Student Tools')}</Link>.
            </p>
            <p>
              {tr('Every tool listed in this directory runs inside your device\'s browser memory—meaning photographs, Aadhaar scans, marksheets, and signatures are never uploaded to remote servers. Your starred favourites and recently opened tools are stored only in your browser storage and can be cleared anytime with one click above.')}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                to: '/blog/avoid-common-application-rejections',
                title: 'Avoid Common Application Rejections',
                desc: 'Prevent blurry photos, black-box PNG signatures, and oversized PDFs before submitting.',
              },
              {
                to: '/blog/how-to-compress-pdf-to-specific-size',
                title: 'Compress PDFs to Exact KB Caps',
                desc: 'Compare Light lossless cleanup vs. Strong target-KB compression on marksheets.',
              },
              {
                to: '/blog/how-we-verify-exam-rules',
                title: 'How Formzilo Tracks Official Exam Rules',
                desc: 'See how official .gov.in notifications are checked and why notices always decide.',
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

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{tr('For TNPSC & State PSC Candidates')}</h3>
              <p className="mt-1 text-xs leading-relaxed">
                {tr('Start with')} <Link to="/tnpsc-photo-resizer" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/tnpsc-photo-resizer', 'TNPSC Photo Resizer')}</Link>{tr(', clean your signature in')} <Link to="/signature-cleaner" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/signature-cleaner', 'Signature Cleaner')}</Link>{tr(', and verify your crucial date in')} <Link to="/age-eligibility-calculator" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/age-eligibility-calculator', 'Age Calculator')}</Link>.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{tr('PDF Toolkit for Admissions')}</h3>
              <p className="mt-1 text-xs leading-relaxed">
                {tr('Combine scanned marksheets with')} <Link to="/pdf-merger" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/pdf-merger', 'PDF Merger')}</Link>{tr(', shrink uploads in')} <Link to="/pdf-compressor" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/pdf-compressor', 'PDF Compressor')}</Link>{tr(', or scan phone photos via')} <Link to="/document-scanner" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/document-scanner', 'Document Scanner')}</Link>.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{tr('KYC Document Toolkit')}</h3>
              <p className="mt-1 text-xs leading-relaxed">
                {tr('Unlock owned e-Aadhaar files in')} <Link to="/unlock-pdf" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/unlock-pdf', 'Unlock PDF')}</Link>{tr(', compress IDs in')} <Link to="/compress-aadhaar-pdf" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/compress-aadhaar-pdf', 'Compress Aadhaar PDF')}</Link>{tr(', or convert iPhone')} <Link to="/heic-to-jpg" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/heic-to-jpg', 'HEIC to JPG')}</Link>.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{tr('Frequently Asked Questions')}</h3>
            <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
                {tr('How are tools categorised?')}
              </summary>
              <p className="mt-2 text-sm leading-relaxed">
                {tr('Tools are grouped by task—Exam Kits, Image Tools, PDF Tools, Document & OCR Tools, Student Tools, and Calculators—so you can either filter by workflow or search by exam or file format.')}
              </p>
            </details>
            <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
                {tr('Are all tools free?')}
              </summary>
              <p className="mt-2 text-sm leading-relaxed">
                {tr('Yes. Every image resizer, PDF tool, OCR utility, resume builder, and calculator in this directory is free to use without sign-up, watermarks, or upload limits.')}
              </p>
            </details>
            <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
                {tr('How do I report a broken tool or updated exam rule?')}
              </summary>
              <p className="mt-2 text-sm leading-relaxed">
                {tr('Visit our')} <Link to="/contact" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/contact', 'Contact page')}</Link> {tr('with the tool URL, your browser/device, and a link to the official notification if an exam specification changed.')}
              </p>
            </details>
          </div>
        </section>
      </div>
    </>
  );
}
