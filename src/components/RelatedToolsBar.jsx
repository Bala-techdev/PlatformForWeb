import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/**
 * Reusable internal navigation bar connecting related document utilities.
 */
export function RelatedToolsBar({ title = 'Related Utilities', links }) {
  if (!Array.isArray(links) || links.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label={title}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {links.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="group flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs font-semibold text-slate-800 transition-colors hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700"
          >
            <div>
              <p>{item.label}</p>
              {item.description ? (
                <p className="mt-0.5 font-normal text-slate-500">{item.description}</p>
              ) : null}
            </div>
            <ArrowRight
              className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-indigo-600"
              aria-hidden="true"
            />
          </Link>
        ))}
      </div>
    </nav>
  );
}
