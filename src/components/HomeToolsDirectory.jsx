import { useCopy } from '../locales/useCopy.js';
import { useMemo, useState } from 'react';
import { DiscoveryLink as Link } from './DiscoveryLink.jsx';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  ChevronDown,
  ChevronRight,
  FileText,
  GraduationCap,
  Image,
  PenTool,
  Search,
  Sparkles,
} from 'lucide-react';
import { FEATURE_REGISTRY, searchRegistry } from '../data/featureRegistry.js';

const DIRECTORY_TABS = [
  { id: 'all', label: 'All' },
  { id: 'exams', label: 'Exams' },
  { id: 'signatures', label: 'Photos & Signatures' },
  { id: 'documents', label: 'Document Utilities' },
  { id: 'calculators', label: 'Calculators' },
  { id: 'student', label: 'Student Tools' },
];

const TAB_CATEGORY_MAP = {
  exams: ['Exam Kits & Notifications'],
  signatures: ['Exam Photos & Signatures'],
  documents: ['PDF Tools', 'Document Tools', 'Image Tools'],
  calculators: ['Calculators'],
  student: ['Student Tools'],
};

const CAT_ICON = {
  'Exam Kits & Notifications': Award,
  'Exam Photos & Signatures': PenTool,
  'PDF Tools': FileText,
  'Document Tools': FileText,
  'Image Tools': Image,
  Calculators: Calculator,
  'Student Tools': GraduationCap,
  Learn: BookOpen,
};

const INITIAL_LIMIT = 6;

export function HomeToolsDirectory() {
  const tr = useCopy();
  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [expandedLists, setExpandedLists] = useState({});
  const [openAccordions, setOpenAccordions] = useState(() => new Set(['Exam Photos & Signatures', 'PDF Tools']));

  const directoryItems = useMemo(() => {
    return FEATURE_REGISTRY.filter((item) => item.category !== 'Learn');
  }, []);

  const filtered = useMemo(() => {
    const matches = query.trim() ? searchRegistry(query, { tr }) : directoryItems;
    return matches.filter(item => item.category !== 'Learn' &&
      (activeTab === 'all' || TAB_CATEGORY_MAP[activeTab]?.includes(item.category)));
  }, [tr, directoryItems, activeTab, query]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const item of filtered) {
      if (!map.has(item.category)) map.set(item.category, []);
      map.get(item.category).push(item);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const isSearching = query.trim().length > 0 || activeTab !== 'all';

  const toggleAccordion = (categoryName) => {
    setOpenAccordions((prev) => {
      const next = new Set(prev);
      if (next.has(categoryName)) next.delete(categoryName);
      else next.add(categoryName);
      return next;
    });
  };

  const toggleShowAllInCategory = (categoryName) => {
    setExpandedLists((prev) => ({
      ...prev,
      [categoryName]: !prev[categoryName],
    }));
  };

  return (
    <section id="all-tools-directory" aria-labelledby="directory-heading" className="space-y-5">
      <div>
        <h2
          id="directory-heading"
          className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl"
        >{tr("All Tools & Exam Presets Directory")}</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{tr('Browse by category or search across {count} browser-local tools.', { count: directoryItems.length })}
        </p>
      </div>

      {/* Sticky Search + Filter Tabs */}
      <div className="sticky top-[62px] z-20 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setCollapsed([]); }}
            placeholder={tr("Filter tools by name, exam, or task (e.g. TNPSC, PDF 200KB, signature, GPA)...")}
            aria-label={tr("Filter all tools directory")}
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label={tr("Directory categories")}>
          {DIRECTORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={activeTab === tab.id}
              onClick={() => { setActiveTab(tab.id); setCollapsed([]); }}
              className={`min-h-[44px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tr(tab.label)}
            </button>
          ))}
        </div>
      </div>

      {grouped.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">{tr("No tools matched “")}{query}{tr("”. Try another keyword or clear the filter.")}</div>
      ) : (
        <div className="space-y-4">
          {grouped.map(([categoryName, items]) => {
            const CatIcon = CAT_ICON[categoryName] || Sparkles;
            const isOpen = isSearching ? !collapsed.includes(categoryName) : openAccordions.has(categoryName);
            const showAll = isSearching || Boolean(expandedLists[categoryName]);
            const visibleItems = showAll ? items : items.slice(0, INITIAL_LIMIT);

            return (
              <div
                key={categoryName}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (!isSearching) toggleAccordion(categoryName);
                    else setCollapsed(isOpen ? [...collapsed, categoryName] : collapsed.filter(name => name !== categoryName));
                  }}
                  aria-expanded={isOpen}
                  className="flex min-h-[54px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 sm:px-5"
                >
                  <span className="flex items-center gap-2.5">
                    <span data-category={categoryName} className="category-mark flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                      <CatIcon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                      {tr(categoryName)}{' '}
                      <span className="font-medium text-slate-500 dark:text-slate-400">
                        ({items.length})
                      </span>
                    </span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen ? (
                  <div className="border-t border-slate-100 p-4 dark:border-slate-800 sm:p-5 space-y-4">
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {visibleItems.map((item) => (
                        <Link
                          key={item.id}
                          to={item.href || item.route}
                          className="group flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 transition-all hover:border-indigo-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-indigo-700 dark:hover:bg-slate-800/80"
                        >
                          <div className="min-w-0 space-y-1">
                            <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400 sm:text-[15px]">
                              {tr.route(item.route, item.title)}
                            </p>
                            <p className="line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-[13px]">
                              {tr.hint(item)}
                            </p>
                          </div>
                          <ChevronRight
                            className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600"
                            aria-hidden="true"
                          />
                        </Link>
                      ))}
                    </div>

                    {!isSearching && items.length > INITIAL_LIMIT ? (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => toggleShowAllInCategory(categoryName)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-300"
                        >
                          {showAll
                            ? tr('Show top {count} only', { count: INITIAL_LIMIT })
                            : tr('View all {count} tools in this category', { count: items.length })}
                        </button>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      <div className="flex justify-center pt-2">
        <Link
          to="/all-tools"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
        >
          <span>{tr("Browse Full Directory")}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
