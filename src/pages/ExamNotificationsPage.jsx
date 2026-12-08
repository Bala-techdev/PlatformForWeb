import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bell, CalendarClock, ExternalLink, Info } from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { AdSlot } from '../components/AdSlot.jsx';
import notificationsData from '../data/notifications.json';
import { SITE_ORIGIN } from '../config/siteConfig.js';

export default function ExamNotificationsPage() {
  const categories = ['All', 'Central Govt', 'State PSC', 'Banking', 'Railways', 'Entrance', 'State Govt'];
  const [selectedCategory, setSelectedCategory] = useState('All');

  const items = useMemo(() => {
    if (selectedCategory === 'All') return notificationsData.notifications;
    return notificationsData.notifications.filter((n) => n.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <>
      <SeoHead
        title="Exam Notifications & Official Links | ExamSnap"
        description="Curated directory of major Indian exam portals, notification cycles, and matching ExamSnap photo & signature resizer kits."
        path="/exam-notifications"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Exam Notifications',
              item: `${SITE_ORIGIN}/exam-notifications`,
            },
          ],
        }}
      />

      <div className="space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center gap-2 text-xs text-indigo-700 dark:text-indigo-400">
            <Bell className="h-4 w-4" aria-hidden="true" />
            <span className="font-semibold uppercase tracking-wider">Portal Reference List</span>
            <span className="text-slate-400">&bull;</span>
            <span className="text-slate-500 dark:text-slate-400">
              Updated {notificationsData.lastUpdated}
            </span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Indian Exam Notifications &amp; Portal Links
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Quick index to official recruitment portals alongside matching ExamSnap document preparation kits and printable checklists.
          </p>

          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
            <p>{notificationsData.disclaimer}</p>
          </div>
        </header>

        <AdSlot label="Advertisement" />

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Notification categories">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[40px] rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === cat
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {item.category}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
                    <CalendarClock className="h-3 w-3" aria-hidden="true" />
                    {item.statusLabel}
                  </span>
                </div>

                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {item.examName}
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {item.organizingBody}
                  </p>
                </div>

                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.notes}
                </p>

                <p className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
                  <strong>Schedule Note:</strong> {item.lastDateNote}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                <a
                  href={item.officialPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1 text-xs font-semibold text-slate-700 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
                >
                  <span>Official Website</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                <div className="flex flex-wrap gap-2">
                  <Link
                    to={item.checklistPath}
                    className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Checklist
                  </Link>
                  <Link
                    to={item.kitPath}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <span>Open Kit</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
