import { Link } from 'react-router-dom';
import {
  Award,
  Calculator,
  Calendar,
  Camera,
  FilePlus2,
  FileText,
  Gauge,
  GraduationCap,
  Image,
  Layers,
  PenTool,
  SlidersHorizontal,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { getTop15Tools } from '../data/topTools.js';
import { TOOL_COUNT } from '../data/featureRegistry.js';

const ICON_MAP = {
  Award,
  Calculator,
  Calendar,
  Camera,
  FilePlus2,
  FileText,
  Gauge,
  GraduationCap,
  Image,
  Layers,
  PenTool,
  SlidersHorizontal,
  Sparkles,
  Wrench,
};

export function TopToolsGrid() {
  const tools = getTop15Tools();

  return (
    <section aria-labelledby="top-15-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2
            id="top-15-heading"
            className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl"
          >
            Quick Access — Most Popular Tools
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Jump straight into our 15 most-used exam photo resizers, PDF tools, and calculators.
          </p>
        </div>
        <Link
          to="/all-tools"
          className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
        >
          View All {TOOL_COUNT} Tools &rarr;
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {tools.map((tool) => {
          const Icon = ICON_MAP[tool.icon] || Sparkles;
          return (
            <Link
              key={tool.route}
              to={tool.route}
              className="group flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-slate-50/70 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 dark:hover:bg-slate-800/80"
            >
              <div className="space-y-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-950/60 dark:text-indigo-400">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold leading-snug text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                    {tool.title}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                    {tool.shortDescription}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
