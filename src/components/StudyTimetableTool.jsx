import { useEffect, useMemo, useState } from 'react';
import { Calendar, Download, Plus, Printer, Trash2 } from 'lucide-react';
import { DocumentPrivacyBanner, DocumentToolErrorBoundary, ToolErrorAlert } from './DocumentToolShell.jsx';
import { exportTimetableIcs, generateStudyTimetable } from '../utils/studyPlanner.js';
import { calculateExamCountdown } from '../utils/studentCalculators.js';
import { convertPlainTextToPdf } from '../utils/wordToPdf.js';
import { triggerBlobDownload } from '../utils/download.js';
import { readCompatStorage, writeCompatStorage } from '../utils/localStorageCompat.js';

const PROGRESS_KEY = 'formzilo.studyplan.checks.v1';
const LEGACY_PROGRESS_KEY = 'examsnap.studyplan.checks.v1';
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Capture date inputs edited while the lazy route chunk is still hydrating so
// initial controlled state never overwrites a user-entered value back to today.
const preHydrationDates = { start: null, exam: null };
let preHydrationListener = null;
if (typeof document !== 'undefined') {
  const captureInput = (id, key) => {
    const el = document.getElementById(id);
    if (el && el.value !== el.defaultValue && ISO_DATE_RE.test(el.value)) {
      preHydrationDates[key] = el.value;
    }
  };
  captureInput('st-start', 'start');
  captureInput('st-exam', 'exam');
  preHydrationListener = (event) => {
    const target = event?.target;
    if (!target || !ISO_DATE_RE.test(target.value || '')) return;
    if (target.id === 'st-start') preHydrationDates.start = target.value;
    if (target.id === 'st-exam') preHydrationDates.exam = target.value;
  };
  document.addEventListener('input', preHydrationListener, true);
  document.addEventListener('change', preHydrationListener, true);
}

export function StudyTimetableTool() {
  const todayIso = new Date().toISOString().slice(0, 10);
  const defaultExam = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  })();

  const [hydrated, setHydrated] = useState(false);
  const [startDate, setStartDate] = useState(todayIso);
  const [examDate, setExamDate] = useState(defaultExam);
  const [dailyHours, setDailyHours] = useState(4);
  const [revisionDays, setRevisionDays] = useState(5);
  const [restDays, setRestDays] = useState([0]); // Sunday
  const [subjects, setSubjects] = useState([
    { name: 'Mathematics / Aptitude', priority: 3, difficulty: 3 },
    { name: 'General Studies', priority: 2, difficulty: 2 },
    { name: 'Language & Comprehension', priority: 2, difficulty: 1 },
  ]);

  const [checks, setChecks] = useState(null);
  const [exportError, setExportError] = useState('');
  useEffect(() => {
    if (preHydrationListener) {
      document.removeEventListener('input', preHydrationListener, true);
      document.removeEventListener('change', preHydrationListener, true);
      preHydrationListener = null;
    }
    if (preHydrationDates.start) {
      setStartDate(preHydrationDates.start);
      preHydrationDates.start = null;
    }
    if (preHydrationDates.exam) {
      setExamDate(preHydrationDates.exam);
      preHydrationDates.exam = null;
    }
    setHydrated(true);
    try {
      const value = JSON.parse(readCompatStorage(PROGRESS_KEY, LEGACY_PROGRESS_KEY));
      setChecks(value && typeof value === 'object' && !Array.isArray(value) ? value : {});
    } catch {
      setChecks({});
    }
  }, []);

  const { plan, error } = useMemo(() => {
    try {
      return {
        plan: generateStudyTimetable({
          startDate,
          examDate,
          dailyHours,
          restDays,
          revisionDays,
          subjects,
        }),
        error: '',
      };
    } catch (err) {
      return { plan: null, error: err instanceof Error ? err.message : 'Invalid schedule inputs.' };
    }
  }, [startDate, examDate, dailyHours, restDays, revisionDays, subjects]);

  const countdown = useMemo(() => calculateExamCountdown(examDate), [examDate]);

  // Keep custom subject names out of persistent progress keys.
  const [subjectIds, setSubjectIds] = useState(new Map());
  useEffect(() => {
    if (!plan) return;
    let current = true;
    const names = new Set(plan.days.flatMap(day => day.tasks.map(task => task.subject)));
    Promise.all([...names].map(async name => {
      const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(name));
      return [name, Array.from(new Uint8Array(bytes)).join('.')];
    })).then(entries => {
      if (current) setSubjectIds(new Map(entries));
    }).catch(() => {
      if (current) setExportError('Saved progress requires a browser with secure storage support.');
    });
    return () => { current = false; };
  }, [plan]);

  // Date/slot alone can point to another subject after editing the timetable.
  const taskKey = task => JSON.stringify([task.id, subjectIds.get(task.subject), task.mode, task.hours]);
  const toggleCheck = task => {
    const key = taskKey(task);
    const next = { ...checks };
    if (next[key]) delete next[key];
    else next[key] = true;
    writeCompatStorage(PROGRESS_KEY, JSON.stringify(next), LEGACY_PROGRESS_KEY);
    setChecks(next);
  };

  const handleExportPdf = async () => {
    if (!plan) return;
    const lines = plan.days
      .map(
        (d) =>
          `${d.date} (${d.weekdayName}) [${d.type.toUpperCase()}]: ${d.tasks
            .map((t) => `${t.subject} ${t.hours}h (${t.mode})`)
            .join(' | ')}`
      )
      .join('\n\n');
    const bytes = await convertPlainTextToPdf(`Formzilo Study Timetable (Exam: ${examDate})\n\n${lines}`, {
      pageSize: 'a4',
      marginPt: 46,
      fontSizePt: 10,
    });
    triggerBlobDownload(new Blob([bytes], { type: 'application/pdf' }), 'formzilo-study-timetable.pdf');
  };

  return (
    <DocumentToolErrorBoundary>
      <div
        data-study-timetable-ready={hydrated ? 'true' : 'false'}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
      >
        <DocumentPrivacyBanner />

        {countdown ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-xs font-semibold text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/30 dark:text-indigo-200">
            <span className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Exam Countdown: {countdown.isPast ? 'Date passed' : `${countdown.daysLeft} days left`} ({examDate})
            </span>
            {plan ? (
              <span>
                {plan.studyDays} study days • {plan.revisionDays} revision days • {plan.restDaysCount} rest days
              </span>
            ) : null}
          </div>
        ) : null}

        {/* Inputs */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="st-start" className="block text-xs font-semibold">Start Date</label>
            <input id="st-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950" />
          </div>
          <div>
            <label htmlFor="st-exam" className="block text-xs font-semibold">Exam Date</label>
            <input id="st-exam" type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950" />
          </div>
          <div>
            <label htmlFor="st-hours" className="block text-xs font-semibold">Daily Study Hours</label>
            <input id="st-hours" type="number" min={1} max={16} value={dailyHours} onChange={(e) => setDailyHours(Number(e.target.value) || 4)} className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950" />
          </div>
          <div>
            <label htmlFor="st-rev" className="block text-xs font-semibold">Final Revision Days</label>
            <input id="st-rev" type="number" min={0} max={60} value={revisionDays} onChange={(e) => setRevisionDays(Number(e.target.value) || 0)} className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950" />
          </div>
        </div>

        {/* Rest Day selector */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold">Weekly Rest Day(s):</span>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((dName, dayIdx) => {
            const active = restDays.includes(dayIdx);
            return (
              <button
                key={dName}
                type="button"
                onClick={() =>
                  setRestDays((prev) =>
                    prev.includes(dayIdx) ? prev.filter((x) => x !== dayIdx) : [...prev, dayIdx]
                  )
                }
                className={`min-h-[36px] rounded-lg border px-2.5 font-semibold ${
                  active ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900'
                }`}
              >
                {dName}
              </button>
            );
          })}
        </div>

        {/* Subjects */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold">Subjects (Priority 1-3 &amp; Difficulty 1-3)</span>
          {subjects.map((s, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2">
              <input
                type="text"
                aria-label={`Subject ${idx+1}`}
                value={s.name}
                onChange={(e) => setSubjects((p) => p.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))}
                className="col-span-6 min-h-[40px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <select
                aria-label="Priority"
                value={s.priority}
                onChange={(e) => setSubjects((p) => p.map((x, i) => (i === idx ? { ...x, priority: Number(e.target.value) } : x)))}
                className="col-span-2 min-h-[40px] rounded-xl border border-slate-300 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value={1}>P1 Low</option>
                <option value={2}>P2 Med</option>
                <option value={3}>P3 High</option>
              </select>
              <select
                aria-label="Difficulty"
                value={s.difficulty}
                onChange={(e) => setSubjects((p) => p.map((x, i) => (i === idx ? { ...x, difficulty: Number(e.target.value) } : x)))}
                className="col-span-3 min-h-[40px] rounded-xl border border-slate-300 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value={1}>Easy</option>
                <option value={2}>Moderate</option>
                <option value={3}>Hard</option>
              </select>
              <button type="button" onClick={() => setSubjects((p) => p.filter((_, i) => i !== idx))} className="col-span-1 flex items-center justify-center rounded-xl border border-rose-200 text-rose-600">
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setSubjects((p) => [...p, { name: `Subject ${p.length + 1}`, priority: 2, difficulty: 2 }])}
            className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-indigo-600"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add Subject
          </button>
        </div>

        <ToolErrorAlert error={error || exportError} />

        {plan ? (
          <div className="space-y-4">
            {/* Exports */}
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setExportError('');
                  handleExportPdf().catch(() => setExportError('Could not export the PDF. Retry or export the calendar.'));
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" aria-hidden="true" /> Download PDF Plan
              </button>
              <button
                type="button"
                onClick={() => {
                  const ics = exportTimetableIcs(plan);
                  triggerBlobDownload(new Blob([ics], { type: 'text/calendar;charset=utf-8' }), 'formzilo-study-plan.ics');
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" /> Export .ICS Calendar
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Printer className="h-4 w-4" aria-hidden="true" /> Print
              </button>
            </div>

            <p className="text-sm">Checking a task saves its date, subject fingerprint, activity and hours locally in personal mode. Older checks without a subject cannot be matched safely. Uncheck to remove it. Schedule settings reset on reload.</p>
            <div className="max-h-96 space-y-2 overflow-y-auto rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              {plan.days.map((day) => (
                <div
                  key={day.date}
                  className={`rounded-xl border p-3 text-xs ${
                    day.type === 'revision'
                      ? 'border-amber-200 bg-amber-50/50 dark:border-amber-900/60 dark:bg-amber-950/20'
                      : day.type === 'rest'
                        ? 'border-slate-200 bg-slate-50 opacity-75 dark:border-slate-800 dark:bg-slate-800/30'
                        : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>
                      Day {day.dayIndex} • {day.date} ({day.weekdayName})
                    </span>
                    <span className="uppercase text-[10px] text-indigo-600">{day.type}</span>
                  </div>
                  <div className="mt-2 space-y-1.5">
                    {day.tasks.map((task) => (
                      <label key={task.id} className="flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          disabled={!checks || !subjectIds.has(task.subject)}
                          checked={Boolean(checks?.[taskKey(task)])}
                          onChange={() => toggleCheck(task)}
                        />
                        <span className={checks?.[taskKey(task)] ? 'line-through opacity-60' : ''}>
                          <strong>{task.subject}</strong> — {task.mode} {task.hours > 0 ? `(${task.hours}h)` : ''}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </DocumentToolErrorBoundary>
  );
}
