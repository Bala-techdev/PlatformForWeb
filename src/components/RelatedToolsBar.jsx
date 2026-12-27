import { useCopy } from '../locales/useCopy.js';
import { DiscoveryLink as Link } from './DiscoveryLink.jsx';
import { ArrowRight } from 'lucide-react';

/**
 * Reusable internal navigation bar connecting related document utilities.
 */
export function RelatedToolsBar({ title = 'Related Utilities', links }) {
  const tr = useCopy();
  if (!Array.isArray(links) || links.length === 0) {
    return null;
  }
  const uniqueLinks = [];
  const seen = new Set();
  for (const item of links) {
    if (!item?.to || seen.has(item.to)) continue;
    seen.add(item.to);
    uniqueLinks.push(item);
  }

  return (
    <nav
      aria-label={tr(title)}
      className="workspace-related rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
    >
      <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{tr(title)}</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {uniqueLinks.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="group flex min-h-[44px] items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs font-semibold text-slate-800 transition-colors hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:border-indigo-700 dark:hover:text-indigo-300"
          >
            <div>
              <p>{tr.route(item.to, item.label)}</p>
              {item.description ? (
                <p className="mt-0.5 font-normal text-slate-500 dark:text-slate-400">
                  {tr.hint({ route: item.to }, item.description)}
                </p>
              ) : null}
            </div>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </nav>
  );
}
