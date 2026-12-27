import { useEffect, useMemo, useState } from 'react';
import { DiscoveryLink as Link } from '../components/DiscoveryLink.jsx';
import {
  ArrowRight,
  Bell,
  Bookmark,
  BookmarkCheck,
  Calendar,
  CalendarClock,
  Download,
  ExternalLink,
  Info,
  Search,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead.jsx';
import { RuleVerificationBadge } from '../components/RuleVerificationBadge.jsx';
import { PageVisualGuide } from '../components/PageVisualDiagrams.jsx';
import {
  EXAM_NOTIFICATIONS,
  NOTIFICATIONS_DISCLAIMER,
  NOTIFICATIONS_LAST_UPDATED,
} from '../data/notifications.js';
import {
  buildGoogleCalendarUrl,
  generateNotificationIcs,
  getDaysUntilDate,
  isValidIsoDate,
  loadSavedExams,
  saveSavedExams,
} from '../utils/examTracker.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';
import { useCopy } from '../locales/useCopy.js';

function downloadIcsFile(item) {
  const ics = generateNotificationIcs(item);
  if (!ics) return false;
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${item.id}-deadline.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return true;
}

export default function ExamNotificationsPage() {
  const tr = useCopy();
  const categories = ['All', 'Central Govt', 'State PSC', 'Banking', 'Railways', 'Entrance', 'State Govt'];
  const statuses = ['all', 'open', 'upcoming', 'closed'];
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [query, setQuery] = useState('');
  const [savedExams, setSavedExams] = useState([]);

  useEffect(() => {
    setSavedExams(loadSavedExams());
  }, []);

  const savedIds = useMemo(() => new Set(savedExams.map((e) => e.id)), [savedExams]);

  const toggleSaveExam = (item) => {
    const exists = savedExams.some((s) => s.id === item.id);
    const updated = exists
      ? savedExams.filter((s) => s.id !== item.id)
      : [
          ...savedExams,
          {
            id: item.id,
            exam: item.exam,
            officialLink: item.officialLink,
            kitPath: item.kitPath,
            status: 'planning',
            lastDate: item.verificationStatus === 'verified' ? item.lastDate : '',
            examDate: item.verificationStatus === 'verified' ? item.examDate : '',
            notes: '',
            checklist: {
              photoReady: false,
              signatureReady: false,
              idReady: false,
              feePaid: false,
            },
            updatedAt: new Date().toISOString().slice(0, 10),
          },
        ];
    setSavedExams(updated);
    saveSavedExams(updated);
  };

  const monthOptions = useMemo(() => {
    const months = new Set();
    for (const item of EXAM_NOTIFICATIONS) {
      if (item.verificationStatus === 'verified' && item.lastDate) {
        months.add(item.lastDate.slice(0, 7));
      }
    }
    return ['all', ...Array.from(months).sort()];
  }, []);

  const closingSoonItems = useMemo(() => {
    return EXAM_NOTIFICATIONS.filter((item) => {
      if (item.verificationStatus !== 'verified' || !item.lastDate) return false;
      const days = getDaysUntilDate(item.lastDate);
      return days !== null && days >= 0 && days <= 10;
    });
  }, []);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXAM_NOTIFICATIONS.filter((n) => {
      if (selectedCategory !== 'All' && n.category !== selectedCategory) return false;
      if (selectedStatus !== 'all' && n.status !== selectedStatus) return false;
      if (selectedMonth !== 'all') {
        if (n.verificationStatus !== 'verified' || !n.lastDate?.startsWith(selectedMonth)) return false;
      }
      if (!q) return true;
      return (
        n.exam.toLowerCase().includes(q) ||
        n.organizingBody.toLowerCase().includes(q) ||
        n.notes.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, selectedStatus, selectedMonth, query]);

  return (
    <>
      <SeoHead
        title="Exam Notifications & Deadline Tracker | Formzilo"
        description="Curated Indian exam portals, verification badges, local .ics calendar reminders, and My Exams application tracker. Always confirm dates on official sites."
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-indigo-700 dark:text-indigo-400">
              <Bell className="h-4 w-4" aria-hidden="true" />
              <span className="font-semibold uppercase tracking-wider">{tr('Portal Reference List')}</span>
              <span className="text-slate-400">&bull;</span>
              <span className="text-slate-500 dark:text-slate-400">
                {tr('Updated {date}', { date: NOTIFICATIONS_LAST_UPDATED })}
              </span>
            </div>

            <Link
              to="/my-exams"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
              <span>{tr('My Exams Tracker ({count})', { count: savedExams.length })}</span>
            </Link>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {tr('Indian Exam Notifications & Official Portal Links')}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {tr('Save upcoming exams locally, download')} <code>.ics</code> {tr('calendar reminders once a verified portal date is published (or after you enter your target date in My Exams), and jump directly to matching Formzilo photo and signature kits. Formzilo never invents or marks a deadline as confirmed until verified against an official notification PDF.')}
          </p>

          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
            <p>{tr(NOTIFICATIONS_DISCLAIMER)}</p>
          </div>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {tr('Closing Soon (Verified Deadlines)')}
          </h2>
          {closingSoonItems.length === 0 ? (
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {tr('No verified notification deadlines are closing within the next 10 days yet. An empty list does not mean no exams are currently open—Formzilo is independent and never invents unconfirmed dates. Check the official commission links below directly, or click Save Exam and enter your cycle’s verified last date inside')}{' '}
              <Link to="/my-exams" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                {tr('My Exams Tracker')}
              </Link>{' '}
              {tr('to enable automatic 3-day browser reminders.')}
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {closingSoonItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs dark:border-amber-800 dark:bg-amber-950/30"
                >
                  <p className="font-semibold text-slate-900 dark:text-white">{item.exam}</p>
                  <p className="mt-0.5 text-amber-900 dark:text-amber-200">
                    {tr('Verified last date: {date}', { date: item.lastDate })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>


        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tr('Search exam, SSC, TNPSC, UPSC...')}
                aria-label={tr('Search exam notifications')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              aria-label={tr('Filter by notification status')}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {statuses.map((st) => (
                <option key={st} value={st}>
                  {tr('Status: {status}', { status: tr(st === 'all' ? 'All' : st.charAt(0).toUpperCase() + st.slice(1)) })}
                </option>
              ))}
            </select>

            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              aria-label={tr('Filter by deadline month')}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {monthOptions.map((m) => (
                <option key={m} value={m}>
                  {m === 'all' ? tr('Month: All (Verify on Portal)') : tr('Month: {month}', { month: m })}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label={tr('Notification categories')}>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  selectedCategory === cat
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {tr('notification-category:' + cat)}
              </button>
            ))}
          </div>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            <p className="font-semibold text-slate-900 dark:text-white">
              {tr('No exam portals match the selected filters.')}
            </p>
            <p className="mt-1 text-xs">
              {tr('Try clearing your search or switching back to All Categories and All Statuses.')}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSelectedStatus('all');
                setSelectedMonth('all');
                setQuery('');
              }}
              className="mt-4 inline-flex min-h-[38px] items-center rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              {tr('Reset filters')}
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((item) => {
              const isSaved = savedIds.has(item.id);
              const verifiedDates = item.verificationStatus === 'verified';
              const hasExportableDate =
                verifiedDates && (isValidIsoDate(item.lastDate) || isValidIsoDate(item.examDate));
              const gcalUrl = hasExportableDate ? buildGoogleCalendarUrl(item) : null;
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {tr('notification-category:' + item.category)}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
                        <CalendarClock className="h-3 w-3" aria-hidden="true" />
                        {tr('notification-status:' + item.status)}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        {item.exam}
                      </h2>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {item.organizingBody} &bull; {tr('Last checked: {date}', { date: item.lastChecked })}
                      </p>
                    </div>

                    <RuleVerificationBadge
                      status={item.verificationStatus}
                      sourceUrl={item.officialLink}
                      verifiedOn={item.verifiedOn}
                      compact
                    />

                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {tr(item.notes)}
                    </p>

                    <div className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                      {hasExportableDate ? (
                        <span>
                          <strong>{tr('Last Date:')}</strong> {item.lastDate}
                          {item.examDate ? ` • ${tr('Exam: {date}', { date: item.examDate })}` : ''}
                        </span>
                      ) : (
                        <span>
                          <strong>{tr('Schedule:')}</strong> {tr(item.notificationTitle)} {tr('(confirm exact dates on official portal or set your cycle date in My Exams)')}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => toggleSaveExam(item)}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                        isSaved
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          {tr('Saved')}
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                          {tr('Save Exam')}
                        </>
                      )}
                    </button>

                    {hasExportableDate ? (
                      <>
                        <button
                          type="button"
                          onClick={() => downloadIcsFile(item)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          .ics
                        </button>

                        {gcalUrl ? (
                          <a
                            href={gcalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            GCal
                          </a>
                        ) : null}
                      </>
                    ) : (
                      <Link
                        to="/my-exams"
                        title={tr('No confirmed portal date yet — enter your cycle date in My Exams to export .ics')}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {tr('Set Date in My Exams')}
                      </Link>
                    )}

                    <a
                      href={item.officialLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      {tr('Verify on Official Site')}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>

                    <Link
                      to={item.kitPath}
                      className="ml-auto inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                    >
                      {tr('Photo Kit')}
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {tr('How to Use This Tracker & Why Exam Deadlines Are Easy to Miss')}
          </h2>
          <p>
            {tr('Indian recruitment cycles frequently overlap across TNPSC, UPSC, SSC, IBPS, SBI, RRB, and NTA portals, and closing windows can shift through corrigenda or extended fee dates. Instead of keeping scattered browser tabs open, save your target exams locally here, export an')} <code>.ics</code> {tr('calendar file for 3-day and 1-day alerts, and jump straight to the matching photo/signature kit before the final-day server rush.')}
          </p>
          <p>
            {tr('Every')} <code>.ics</code> {tr('file is generated inside your browser using standard iCalendar reminders with the official portal URL included inside the event description. Your saved exams and personal notes stay exclusively in your browser’s')} <code>localStorage</code>—{tr('nothing is synced to Formzilo servers.')}
          </p>
        </section>

        <PageVisualGuide
          visualGuide={{
            type: 'exam-tracker-flow',
            title: tr('Visual Workflow: Save Exam → Export .ics Reminder → Open Photo Kit'),
            subtitle: tr('Calendar .ics alerts work offline on your phone or laptop calendar even when your browser is closed.'),
          }}
        />

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{tr('Frequently Asked Questions')}</h2>
          <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
              {tr('How often is the exam list updated?')}
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {tr('Formzilo reviews major recurring Indian recruitment portals periodically and never marks a specific closing date as confirmed until it has been verified against an official notification PDF. Always confirm active dates on the linked official portal.')}
            </p>
          </details>
          <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
              {tr('Can I add an exam that is not listed here?')}
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {tr('Yes—use the')} <Link to="/my-exams" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/my-exams', 'My Exams')}</Link> {tr('workspace to track custom exam checklists and personal notes locally in your browser, and use')} <Link to="/custom-kb-resizer" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/custom-kb-resizer', 'Custom KB Resizer')}</Link> {tr('for any custom pixel or KB requirement.')}
            </p>
          </details>
          <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
              {tr('Do reminders work if I close the browser?')}
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {tr('Yes, once you download the')} <code>.ics</code> {tr('file or add it to Google Calendar, your device’s native calendar app handles the 3-day and 1-day alerts even when Formzilo is closed.')}
            </p>
          </details>
        </section>
      </div>
    </>
  );
}
