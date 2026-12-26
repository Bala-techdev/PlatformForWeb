import { useActiveWork } from '../hooks/useActiveWork.js';
import { useMemo, useState } from 'react';
import { CalendarClock, Download, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { DocumentPrivacyBanner, DocumentToolErrorBoundary } from './DocumentToolShell.jsx';
import {
  calculateAttendance,
  calculateAverageMarks,
  calculateDateDifference,
  calculateExamCountdown,
  calculatePercentage,
  calculateSemesterGpa,
} from '../utils/studentCalculators.js';
import { convertPlainTextToPdf } from '../utils/wordToPdf.js';
import { triggerBlobDownload } from '../utils/download.js';
import { useSavedList } from '../hooks/useSavedList.js';

const COUNTDOWNS = {
  key: 'formzilo.countdowns.v1',
  legacy: 'examsnap.countdowns.v1',
  initial: [{ id: '1', title: 'Target Exam', date: '2027-05-15' }],
  valid: item => typeof item?.title === 'string' && typeof item.date === 'string' && !!calculateExamCountdown(item.date),
};

export function StudentCalcSuiteTool({ calcType = 'percentage' }) {
  // Percentage
  const [pctMode, setPctMode] = useState('marks-to-pct');
  const [pctA, setPctA] = useState(450);
  const [pctB, setPctB] = useState(500);

  // Average Marks
  const [subjects, setSubjects] = useState([
    { name: 'Mathematics', obtained: 88, max: 100 },
    { name: 'Physics', obtained: 82, max: 100 },
    { name: 'Chemistry', obtained: 79, max: 100 },
    { name: 'English', obtained: 91, max: 100 },
  ]);

  // Attendance
  const [attended, setAttended] = useState(42);
  const [totalClasses, setTotalClasses] = useState(60);
  const [targetPct, setTargetPct] = useState(75);

  // Semester GPA
  const [gpaScale, setGpaScale] = useState(10);
  const [courses, setCourses] = useState([
    { name: 'Course 1', credits: 4, gradePoint: 9 },
    { name: 'Course 2', credits: 3, gradePoint: 8 },
    { name: 'Course 3', credits: 4, gradePoint: 10 },
    { name: 'Lab 1', credits: 2, gradePoint: 9 },
  ]);

  // Date Diff
  const todayIso = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState(todayIso);
  const [endDate, setEndDate] = useState('2027-05-15');
  const [includeEnd, setIncludeEnd] = useState(false);

  // Countdown
  const [countdowns, setCountdowns, restored] = useSavedList(COUNTDOWNS, calcType === 'countdown');
  const [newExamTitle, setNewExamTitle] = useState('');
  const [newExamDate, setNewExamDate] = useState('2027-06-01');
  const [calcEdited, setCalcEdited] = useState(false);
  useActiveWork(
    `student-calc-${calcType}`,
    Boolean(calcEdited || newExamTitle.trim()),
    'calculator-input'
  );

  const pctResult = useMemo(() => calculatePercentage({ mode: pctMode, a: pctA, b: pctB }), [pctMode, pctA, pctB]);
  const avgResult = useMemo(() => calculateAverageMarks(subjects), [subjects]);
  const attResult = useMemo(() => calculateAttendance({ attended, total: totalClasses, targetPct }), [attended, totalClasses, targetPct]);
  const gpaResult = useMemo(() => calculateSemesterGpa(courses, gpaScale), [courses, gpaScale]);
  const diffResult = useMemo(() => calculateDateDifference(startDate, endDate, includeEnd), [startDate, endDate, includeEnd]);

  const invalidMarks = !subjects.length || subjects.some(({ obtained, max }) =>
    obtained === '' || !(Number(max) > 0) || obtained < 0 || Number(obtained) > Number(max));
  const invalidAttendance = attended === '' || !Number.isInteger(Number(attended)) || attended < 0 ||
    !Number.isInteger(Number(totalClasses)) || totalClasses <= 0 || Number(attended) > Number(totalClasses) ||
    targetPct < 1 || targetPct > 99;
  const invalidGpa = !courses.length || courses.some(({credits, gradePoint}) =>
    credits <= 0 || gradePoint === '' || gradePoint < 0 || gradePoint > gpaScale);

  const handleExportPdf = async (summaryText) => {
    const bytes = await convertPlainTextToPdf(summaryText, { pageSize: 'a4', marginPt: 54 });
    triggerBlobDownload(new Blob([bytes], { type: 'application/pdf' }), `formzilo-${calcType}.pdf`);
  };

  return (
    <DocumentToolErrorBoundary>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6" onInput={() => setCalcEdited(true)}>
        <DocumentPrivacyBanner />

        {calcType === 'percentage' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'marks-to-pct', label: 'Marks to %' },
                { id: 'percent-of', label: 'X% of Y' },
                { id: 'increase-decrease', label: '+/- % Change' },
                { id: 'pct-change', label: '% Difference' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPctMode(m.id)}
                  className={`min-h-[42px] rounded-xl border px-3 text-xs font-semibold ${
                    pctMode === m.id
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="calc-pct-first" className="block text-xs font-semibold">
                  {pctMode === 'marks-to-pct' ? 'Marks Obtained' : pctMode === 'percent-of' ? 'Percentage (%)' : 'Initial / Base Value'}
                </label>
                <input id="calc-pct-first"
                  type="number"
                  value={pctA}
                  onChange={(e) => setPctA(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label htmlFor="calc-pct-second" className="block text-xs font-semibold">
                  {pctMode === 'marks-to-pct' ? 'Total Maximum Marks' : pctMode === 'increase-decrease' ? 'Percentage (+/- %)' : pctMode === 'pct-change' ? 'New Value' : 'Base Number'}
                </label>
                <input id="calc-pct-second"
                  type="number"
                  value={pctB}
                  onChange={(e) => setPctB(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </div>
            {pctA === '' || pctB === '' || pctResult.result === null ? <p role="alert">{pctResult.result === null ? pctResult.formula : 'Enter both values.'}</p> : (<>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-900 dark:bg-indigo-950/30">
              <div className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">
                {pctResult.result}{pctMode === 'marks-to-pct' || pctMode === 'pct-change' ? '%' : ''}
              </div>
              <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                Formula: <code>{pctResult.formula}</code>
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleExportPdf(`${pctResult.label}\n\nFormula: ${pctResult.formula}`)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white"
            >
              <Download className="h-4 w-4" aria-hidden="true" /> Export PDF Summary
            </button>
            </>)}
          </div>
        ) : null}

        {calcType === 'average' ? (
          <div className="calculator-panels">
            <div className="workspace-panel space-y-2">
              <div className="subject-row text-xs font-semibold">
                <span>Subject</span><span>Obtained</span><span>Maximum</span>
              </div>
              {subjects.map((sub, idx) => (
                <div key={idx} className="subject-row">
                  <input
                    type="text"
                    aria-label={`Subject ${idx + 1}`}
                    value={sub.name}
                    onChange={(e) =>
                      setSubjects((prev) => prev.map((s, i) => (i === idx ? { ...s, name: e.target.value } : s)))
                    }
                    className="col-span-5 min-h-[42px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    type="number"
                    aria-label="Obtained marks"
                    value={sub.obtained}
                    onChange={(e) =>
                      setSubjects((prev) => prev.map((s, i) => (i === idx ? { ...s, obtained: e.target.value } : s)))
                    }
                    className="col-span-3 min-h-[42px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                  <input
                    type="number"
                    aria-label="Maximum marks"
                    value={sub.max}
                    onChange={(e) =>
                      setSubjects((prev) => prev.map((s, i) => (i === idx ? { ...s, max: e.target.value } : s)))
                    }
                    className="col-span-3 min-h-[42px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-950"
                  />
                  <button
                    type="button"
                    aria-label="Remove subject"
                    onClick={() => setSubjects((prev) => prev.filter((_, i) => i !== idx))}
                    className="col-span-1 flex items-center justify-center rounded-xl border border-rose-200 text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setSubjects((prev) => [...prev, { name: `Subject ${prev.length + 1}`, obtained: 80, max: 100 }])}
                className="inline-flex min-h-[38px] items-center gap-1 text-xs font-semibold text-indigo-600"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add Subject
              </button>
            </div>
            {invalidMarks ? <p role="alert">Enter marks from zero to the positive maximum for each subject.</p> : (<>
            <div aria-live="polite" className="calculator-summary grid grid-cols-2 gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-900 dark:bg-indigo-950/30">
              <div><div className="text-lg font-bold text-indigo-700 dark:text-indigo-300">{avgResult.totalObtained}/{avgResult.totalMax}</div><div className="text-[11px]">Total Marks</div></div>
              <div><div className="text-lg font-bold text-indigo-700 dark:text-indigo-300">{avgResult.overallPercent}%</div><div className="text-[11px]">Aggregate %</div></div>
              <div><div className="text-lg font-bold text-indigo-700 dark:text-indigo-300">{avgResult.averageObtained}</div><div className="text-[11px]">Mean Score</div></div>
              <div><div className="text-lg font-bold text-indigo-700 dark:text-indigo-300">{avgResult.highest} / {avgResult.lowest}</div><div className="text-[11px]">High / Low</div></div>
            </div>
            </>)}
          </div>
        ) : null}

        {calcType === 'attendance' ? (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="calc-attended" className="block text-xs font-semibold">Classes Attended</label>
                <input id="calc-attended" type="number" min={0} value={attended} onChange={(e) => setAttended(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950" />
              </div>
              <div>
                <label htmlFor="calc-held" className="block text-xs font-semibold">Total Classes Conducted</label>
                <input id="calc-held" type="number" min={1} value={totalClasses} onChange={(e) => setTotalClasses(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950" />
              </div>
              <div>
                <label htmlFor="calc-target" className="block text-xs font-semibold">Required Target (%)</label>
                <input id="calc-target" type="number" min={1} max={99} value={targetPct} onChange={(e) => setTargetPct(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950" />
              </div>
            </div>
            {invalidAttendance ? <p role="alert">Use whole class counts with a positive total, attendance no greater than the total and a target from 1 to 99 percent.</p> : (<>
            <div className={`rounded-xl border p-4 ${attResult.status === 'safe' ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/30' : 'border-amber-200 bg-amber-50/70 dark:border-amber-900 dark:bg-amber-950/30'}`}>
              <div className="text-2xl font-bold">{attResult.currentPct}% Current Attendance</div>
              <p className="mt-1 text-sm">
                {attResult.status === 'safe'
                  ? `You can safely miss up to ${attResult.classesCanMiss} upcoming class(es) and still stay >= ${targetPct}%.`
                  : `You must attend ${attResult.classesNeeded} consecutive class(es) without missing to reach ${targetPct}%.`}
              </p>
            </div>
            </>)}
          </div>
        ) : null}

        {calcType === 'gpa' ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-xs">
              <span className="font-semibold">Grading Scale:</span>
              {[10, 4].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setGpaScale(s)}
                  className={`min-h-[38px] rounded-xl border px-3 font-semibold ${gpaScale === s ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900'}`}
                >
                  {s}-Point Scale
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {courses.map((c, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2">
                  <input aria-label={`Course name ${idx + 1}`} type="text" value={c.name} onChange={(e) => setCourses((p) => p.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))} className="col-span-5 min-h-[40px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
                  <input aria-label={`Credits ${idx + 1}`} type="number" step={0.5} value={c.credits} onChange={(e) => setCourses((p) => p.map((x, i) => (i === idx ? { ...x, credits: e.target.value } : x)))} className="col-span-3 min-h-[40px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
                  <input aria-label={`Grade point ${idx + 1}`} type="number" step={0.5} max={gpaScale} value={c.gradePoint} onChange={(e) => setCourses((p) => p.map((x, i) => (i === idx ? { ...x, gradePoint: e.target.value } : x)))} className="col-span-3 min-h-[40px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
                  <button aria-label={`Remove course ${idx + 1}`} type="button" onClick={() => setCourses((p) => p.filter((_, i) => i !== idx))} className="col-span-1 flex items-center justify-center rounded-xl border border-rose-200 text-rose-600"><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /></button>
                </div>
              ))}
              <button type="button" onClick={() => setCourses((p) => [...p, { name: `Course ${p.length + 1}`, credits: 3, gradePoint: Math.min(8, gpaScale) }])} className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-indigo-600">
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add Course
              </button>
            </div>
            {invalidGpa ? <p role="alert">Enter positive credits and grade points between 0 and {gpaScale} for each course.</p> : (<>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-900 dark:bg-indigo-950/30">
              <div className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">
                {gpaResult.gpa} / {gpaScale}.0 GPA
              </div>
              <p className="mt-1 text-xs">Total Credits: {gpaResult.totalCredits} • Formula: sum(credits &times; grade) / sum(credits)</p>
            </div>
            </>)}
          </div>
        ) : null}

        {calcType === 'date-diff' ? (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="calc-start" className="block text-xs font-semibold">Start Date</label>
                <input id="calc-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950" />
              </div>
              <div>
                <label htmlFor="calc-end" className="block text-xs font-semibold">End Date</label>
                <input id="calc-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950" />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium">
              <input type="checkbox" checked={includeEnd} onChange={(e) => setIncludeEnd(e.target.checked)} />
              <span>Include end day (+1 day)</span>
            </label>
            {diffResult ? (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-900 dark:bg-indigo-950/30">
                <div className="text-xl font-bold text-indigo-700 dark:text-indigo-300">
                  {diffResult.years} years, {diffResult.months} months, {diffResult.days} days
                </div>
                <p className="mt-1 text-xs">
                  Total: <strong>{diffResult.totalDays} days</strong> ({diffResult.weeks} weeks and {diffResult.remainderDays} days)
                </p>
              </div>
            ) : <p role="alert">Enter both dates.</p>}
          </div>
        ) : null}

        {calcType === 'countdown' ? (
          <div className="space-y-4">
            <div className="grid gap-2.5 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Exam name (e.g. TNPSC Group 2)"
                aria-label="Countdown title"
                value={newExamTitle}
                onChange={(e) => setNewExamTitle(e.target.value)}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                type="date"
                aria-label="Countdown date"
                value={newExamDate}
                onChange={(e) => setNewExamDate(e.target.value)}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <button
                type="button"
                disabled={!restored || !newExamDate}
                onClick={() => {
                  if (!newExamDate) return;
                  setCountdowns((p) => [
                    ...p,
                    { id: String(Date.now()), title: newExamTitle.trim() || 'Exam Date', date: newExamDate },
                  ]);
                  setNewExamTitle('');
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" aria-hidden="true" /> Add Countdown
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {countdowns.map((item) => {
                const cd = restored ? calculateExamCountdown(item.date) : null;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        <CalendarClock className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                        <span>{item.title} ({item.date})</span>
                      </div>
                      <div className="mt-1 text-2xl font-bold text-indigo-700 dark:text-indigo-300">
                        {!cd ? '…' : cd.isPast
                          ? `${Math.abs(cd.daysLeft)} days ago`
                          : cd?.isToday
                            ? 'Exam Day Today!'
                            : `${cd?.daysLeft ?? 0} days left`}
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${item.title}`}
                      onClick={() => setCountdowns((p) => p.filter((x) => x.id !== item.id))}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              setPctA(450);
              setPctB(500);
              setAttended(42);
              setTotalClasses(60);
              setTargetPct(75);
            }}
            className="inline-flex min-h-[38px] items-center gap-1 text-xs font-semibold text-slate-500 hover:text-indigo-600"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset Defaults
          </button>
        </div>
      </div>
    </DocumentToolErrorBoundary>
  );
}
