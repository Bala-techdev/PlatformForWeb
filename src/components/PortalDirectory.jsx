import { useMemo, useState } from 'react';
import { DiscoveryLink as Link } from './DiscoveryLink.jsx';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Info,
  Search,
} from 'lucide-react';
import { EXAMS } from '../data/exams.js';
import verifiedRulesData from '../data/verifiedRules.json';
import { getSlotSafeMode } from '../utils/examSafeMode.js';
import { formatMonthYear, getExamRuleSummary } from '../utils/ruleVerification.js';
import { useCopy } from '../locales/useCopy.js';

const CATEGORIES = ['All', 'Exam', 'Government ID', 'International'];

/**
 * Reusable searchable & filterable portal grid shared by HomePage and ExamKitsPage.
 */
export function PortalDirectory() {
  const tr = useCopy();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const presets = EXAMS;

  const filteredPresets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return presets.filter((preset) => {
      const matchesCategory =
        selectedCategory === 'All' || preset.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        preset.name.toLowerCase().includes(q) ||
        preset.fullName.toLowerCase().includes(q) ||
        preset.category.toLowerCase().includes(q) ||
        preset.slug.toLowerCase().includes(q)
      );
    });
  }, [presets, query, selectedCategory]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={tr('Portal categories')}>
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[42px] rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {tr('portal-category:' + category)}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <label htmlFor="portal-search" className="sr-only">
            {tr('Search exam or ID portals')}
          </label>
          <input
            id="portal-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr('Search TNPSC, UPSC, SBI, GATE...')}
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>

      {filteredPresets.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          {tr('No portals matched “{query}”. Try another keyword or use', { query })}{' '}
          <Link to="/custom-kb-resizer" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
            {tr.route('/custom-kb-resizer', 'Custom KB Resizer')}
          </Link>
          .
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPresets.map((preset) => {
            const summary = getExamRuleSummary(preset.slug, verifiedRulesData);
            const status = summary.overallStatus;
            const monthYear = formatMonthYear(summary.rulesLastVerified);
            return (
              <Link
                key={preset.slug}
                to={preset.canonicalPath}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {tr('portal-category:' + preset.category)}
                    </span>
          {status === 'verified' ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        {tr('Verified')} · {monthYear || tr('Official')}
                      </span>
                    ) : (
                      <span
                        title={tr('Unverified — confirm in active official notification')}
                        className="inline-flex items-center text-slate-400 dark:text-slate-500"
                      >
                        <Info className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-base font-semibold text-slate-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-400">
                      {tr.route(preset.canonicalPath, preset.name)}
                    </h3>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                      {preset.fullName}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {preset.slots.map((slot) => {
                      const safety = getSlotSafeMode(preset.slug, slot, verifiedRulesData);
                      return (
                      <span
                        key={slot.id}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {safety.allowAutoPrefill
                          ? `${tr('document-slot:' + slot.documentType)}: ${slot.widthPx}×${slot.heightPx} (${slot.minKB}–${slot.maxKB} KB)`
                          : safety.mode === 'live-capture-only'
                            ? `${tr('document-slot:' + slot.documentType)}: ${tr('live capture')}`
                            : safety.auditStatus === 'CONFLICTING'
                              ? `${tr('document-slot:' + slot.documentType)}: ${tr('check notice (conflicting)')}`
                              : `${tr('document-slot:' + slot.documentType)}: ${tr('manual safe mode')}`}
                      </span>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-indigo-600 dark:border-slate-800 dark:text-indigo-400">
                  <span>{tr('Open Kit')}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
