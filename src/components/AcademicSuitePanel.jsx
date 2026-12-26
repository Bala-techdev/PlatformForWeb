import { useMemo, useState } from 'react';
import { Calculator, CalendarDays, GraduationCap, TrendingUp } from 'lucide-react';
import {
  ANNA_UNIVERSITY_REGULATIONS,
  buildAttendanceRecoveryCalendar,
  calculateInternalExternalMarks,
  calculateProductiveStudyHours,
  calculateSubjectWiseAttendance,
  calculateWorkingDays,
  compareEducationLoanScenarios,
  compareSipScenarios,
  evaluatePlacementEligibility,
  predictTargetCgpa,
  planSemesterAndArrears,
  rescheduleMissedStudySessions,
} from '../utils/academicSuite.js';
import { formatIndianNumber } from '../utils/calculators.js';

const TABS = [
  { id: 'academics', label: 'CGPA & Marks', icon: GraduationCap },
  { id: 'attendance', label: 'Attendance & Recovery', icon: CalendarDays },
  { id: 'study', label: 'Study & Working Days', icon: Calculator },
  { id: 'scenarios', label: 'Loan & SIP Scenarios', icon: TrendingUp },
];

function SemesterPlanner({ cgpa, credits }) {
  const [courses, setCourses] = useState([{ credits: '', gradePoint: '' }]);
  const update = (index, key, value) => setCourses(previous =>
    previous.map((course, i) => i === index ? { ...course, [key]: value } : course));
  let result;
  let error;
  try {
    if (cgpa === '' || credits === '' || cgpa < 0 || cgpa > 10) throw new Error('Check your current CGPA (0–10) and completed credits.');
    if (courses.every(course => course.credits && course.gradePoint)) {
      result = planSemesterAndArrears({
        previousPoints: Number(cgpa) * Number(credits), previousCredits: credits, plannedCourses: courses,
      });
    }
  } catch (err) {
    error = err.message;
  }
  return (
    <fieldset className="space-y-2 text-sm">
      <legend className="font-semibold">Semester and arrears planner</legend>
      <p>Uses your current CGPA and completed credits above. Enter 0 for an arrear. This estimate excludes arrears from earned credits. Check your institution’s policy.</p>
      {courses.map((course, i) => (
        <div className="flex flex-wrap items-end gap-2" key={i}>
          {['credits', 'gradePoint'].map(key => (
            <label key={key}>Course {i+1} {key === 'credits' ? 'credits' : 'grade point (0–10)'}
              <input type="number" step="any" className="block min-h-11 w-28 rounded border dark:bg-slate-900"
                value={course[key]} onChange={e => update(i,key,e.target.value)} />
            </label>
          ))}
          {courses.length > 1 && <button type="button" className="min-h-11 underline" onClick={() => setCourses(courses.filter((_, j) => j !== i))}>Remove course {i+1}</button>}
        </div>
      ))}
      <button type="button" className="min-h-11 underline" onClick={() => setCourses([...courses,{ credits:'', gradePoint:'' }])}>Add course</button>
      {error && <p role="alert">{error}</p>}
      {result && <p role="status">Semester GPA {result.semesterCredits ? result.semesterGpa : 'unavailable'} · Arrears {result.arrearCount} · Updated CGPA {result.totalCredits ? result.updatedCgpa : 'unavailable'}</p>}
    </fieldset>
  );
}

export function AcademicSuitePanel() {
  const [tab, setTab] = useState('academics');

  // CGPA target & Anna University regulation
  const [auReg, setAuReg] = useState('r2021');
  const [curCgpa, setCurCgpa] = useState(7.8);
  const [doneCred, setDoneCred] = useState(100);
  const [remCred, setRemCred] = useState(40);
  const [targetCgpa, setTargetCgpa] = useState(8.2);

  // Internal/External marks
  const [intObt, setIntObt] = useState(32);
  const [intMax, setIntMax] = useState(40);
  const [extMax, setExtMax] = useState(60);
  const [targetPct, setTargetPct] = useState(70);

  // Placement criteria
  const [minCgpa, setMinCgpa] = useState(7.0);
  const [activeArrears, setActiveArrears] = useState(0);

  // Attendance
  const [attTarget, setAttTarget] = useState(75);
  const [attDone, setAttDone] = useState(28);
  const [attTotal, setAttTotal] = useState(42);
  const [classesPerWeek, setClassesPerWeek] = useState(5);

  // Study & working days
  const [missedSessions, setMissedSessions] = useState(6);
  const [remDays, setRemDays] = useState(5);
  const [plannedHours, setPlannedHours] = useState(6);
  const [startIso, setStartIso] = useState('2026-12-26');
  const [endIso, setEndIso] = useState('2027-01-15');

  // Scenarios
  const [sipMonthly, setSipMonthly] = useState(5000);
  const [sipYears, setSipYears] = useState(10);
  const [loanAmount, setLoanAmount] = useState(1000000);
  const [loanRate, setLoanRate] = useState(10);

  const selectedReg = ANNA_UNIVERSITY_REGULATIONS.find((r) => r.id === auReg) || ANNA_UNIVERSITY_REGULATIONS[0];

  const cgpaPred = useMemo(() => {
    try {
      return predictTargetCgpa({
        currentCgpa: curCgpa,
        completedCredits: doneCred,
        remainingCredits: remCred,
        targetCgpa,
      });
    } catch (e) {
      return { error: e.message };
    }
  }, [curCgpa, doneCred, remCred, targetCgpa]);

  const marksPred = useMemo(() => {
    try {
      return calculateInternalExternalMarks({
        internalObtained: intObt,
        internalMax: intMax,
        externalMax: extMax,
        targetTotalPercent: targetPct,
      });
    } catch (e) {
      return { error: e.message };
    }
  }, [intObt, intMax, extMax, targetPct]);

  const placement = useMemo(
    () =>
      evaluatePlacementEligibility({
        candidate: { cgpa: curCgpa, activeArrears, tenthPct: 80, twelfthPct: 78, gapYears: 0 },
        criteria: { minCgpa, maxArrears: 0, minTenthPct: 60, minTwelfthPct: 60, maxGapYears: 1 },
      }),
    [curCgpa, activeArrears, minCgpa]
  );

  const attSummary = useMemo(
    () =>
      calculateSubjectWiseAttendance(
        [{ name: 'Selected Subject', attended: attDone, total: attTotal }],
        attTarget
      ),
    [attDone, attTotal, attTarget]
  );

  const recovery = useMemo(
    () =>
      buildAttendanceRecoveryCalendar({
        attended: attDone,
        total: attTotal,
        targetPct: attTarget,
        classesPerWeek,
        startDateIso: startIso,
      }),
    [attDone, attTotal, attTarget, classesPerWeek, startIso]
  );

  const rescheduled = useMemo(
    () => rescheduleMissedStudySessions({ missedSessions, remainingDays: remDays, maxExtraPerDay: 2 }),
    [missedSessions, remDays]
  );

  const studyEff = useMemo(
    () => calculateProductiveStudyHours({ plannedHours, breakMinutesPerHour: 10, focusPercent: 85 }),
    [plannedHours]
  );

  const workDays = useMemo(() => {
    try {
      return calculateWorkingDays({ startIso, endIso });
    } catch (e) {
      return { error: e.message };
    }
  }, [startIso, endIso]);

  const loanCompare = useMemo(() => {
    try {
      return compareEducationLoanScenarios({
        principal: loanAmount,
        annualRate: loanRate,
        courseYears: 4,
        moratoriumMonths: 6,
        tenureYears: 10,
      });
    } catch (e) {
      return { error: e.message };
    }
  }, [loanAmount, loanRate]);

  const sipCompare = useMemo(() => {
    try {
      return compareSipScenarios({ monthlyInvestment: sipMonthly, years: sipYears });
    } catch (e) {
      return { error: e.message };
    }
  }, [sipMonthly, sipYears]);

  return (
    <section
      aria-labelledby="level11-academic-suite-heading"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5"
    >
      <div className="space-y-1">
        <h2 id="level11-academic-suite-heading" className="text-lg font-bold text-slate-900 dark:text-white">
          Advanced Academic &amp; Scenario Planners
        </h2>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          Target CGPA prediction, Anna University editable regulation helper, internal/external marks prediction, placement self-check, attendance recovery, study rescheduling, working-day count, and side-by-side loan/SIP scenarios. All financial figures are illustrative only.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Academic planner categories">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
              tab === id
                ? 'border-indigo-600 bg-indigo-600 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'academics' ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3 dark:border-slate-800 dark:bg-slate-800/30">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">CGPA Target Predictor</h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="block">Current CGPA
                <input type="number" step="0.01" value={curCgpa} onChange={(e) => setCurCgpa(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
              </label>
              <label className="block">Target CGPA
                <input type="number" step="0.01" value={targetCgpa} onChange={(e) => setTargetCgpa(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
              </label>
              <label className="block">Completed Credits
                <input type="number" value={doneCred} onChange={(e) => setDoneCred(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
              </label>
              <label className="block">Remaining Credits
                <input type="number" value={remCred} onChange={(e) => setRemCred(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
              </label>
            </div>
            {cgpaPred.error ? (
              <p className="text-xs text-rose-600">{cgpaPred.error}</p>
            ) : (
              <p className="text-xs text-slate-700 dark:text-slate-200">
                Required average SGPA: <strong>{cgpaPred.requiredSgpa}</strong> ({cgpaPred.status}) &middot; Max possible: <strong>{cgpaPred.maxPossibleCgpa}</strong>
              </p>
            )}
            <SemesterPlanner cgpa={curCgpa} credits={doneCred} />
            <div className="border-t border-slate-200 pt-2 text-[11px] dark:border-slate-700 space-y-1">
              <label className="block font-medium text-slate-700 dark:text-slate-200">
                Anna University Regulation (confirm official circular)
                <select value={auReg} onChange={(e) => setAuReg(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900">
                  {ANNA_UNIVERSITY_REGULATIONS.map((reg) => (
                    <option key={reg.id} value={reg.id}>{reg.label}</option>
                  ))}
                </select>
              </label>
              <p className="text-slate-500 dark:text-slate-400">{selectedReg.note}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3 dark:border-slate-800 dark:bg-slate-800/30">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Internal / External Marks &amp; Placement Check</h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="block">Internal Obtained
                <input type="number" value={intObt} onChange={(e) => setIntObt(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
              </label>
              <label className="block">Internal Max
                <input type="number" value={intMax} onChange={(e) => setIntMax(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
              </label>
              <label className="block">External Max
                <input type="number" value={extMax} onChange={(e) => setExtMax(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
              </label>
              <label className="block">Target Total %
                <input type="number" value={targetPct} onChange={(e) => setTargetPct(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
              </label>
            </div>
            {marksPred.error ? (
              <p className="text-xs text-rose-600">{marksPred.error}</p>
            ) : (
              <p className="text-xs text-slate-700 dark:text-slate-200">
                Required external marks: <strong>{marksPred.requiredExternalMarks}/{extMax}</strong> ({marksPred.status})
              </p>
            )}
            <div className="border-t border-slate-200 pt-2 grid grid-cols-2 gap-2 text-xs dark:border-slate-700">
              <label className="block">Min CGPA Criteria
                <input type="number" step="0.1" value={minCgpa} onChange={(e) => setMinCgpa(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
              </label>
              <label className="block">Active Arrears
                <input type="number" min="0" value={activeArrears} onChange={(e) => setActiveArrears(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
              </label>
              <p className="col-span-2 text-[11px] text-slate-600 dark:text-slate-300">
                Placement self-check: <strong>{placement.eligible ? 'Meets entered criteria' : `Missing: ${placement.failed.join(', ')}`}</strong>
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {tab === 'attendance' ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3 dark:border-slate-800 dark:bg-slate-800/30">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Attendance Recovery Calendar</h3>
          <div className="grid gap-2 sm:grid-cols-4 text-xs">
            <label className="block">Attended
              <input type="number" min="0" value={attDone} onChange={(e) => setAttDone(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
            </label>
            <label className="block">Total Held
              <input type="number" min="0" value={attTotal} onChange={(e) => setAttTotal(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
            </label>
            <label className="block">Target %
              <input type="number" min="1" max="99" value={attTarget} onChange={(e) => setAttTarget(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
            </label>
            <label className="block">Classes / Week
              <input type="number" min="1" value={classesPerWeek} onChange={(e) => setClassesPerWeek(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-900" />
            </label>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-200">
            Current: <strong>{attSummary.overall.currentPct}%</strong> &middot;{' '}
            {recovery.status === 'short'
              ? <>Attend next <strong>{recovery.classesNeeded}</strong> classes (~<strong>{recovery.weeksNeeded}</strong> weeks{recovery.projectedDate ? `, est. ${recovery.projectedDate}` : ''}).</>
              : <>Safe — you can miss up to <strong>{recovery.classesCanMiss}</strong> classes while staying at {attTarget}%.</>}
          </p>
        </div>
      ) : null}

      {tab === 'study' ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2 text-xs dark:border-slate-800 dark:bg-slate-800/30">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Missed Session Rescheduler &amp; Focus Hours</h3>
            <div className="grid grid-cols-3 gap-2">
              <label className="block">Missed
                <input type="number" min="0" value={missedSessions} onChange={(e) => setMissedSessions(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
              </label>
              <label className="block">Days Left
                <input type="number" min="0" value={remDays} onChange={(e) => setRemDays(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
              </label>
              <label className="block">Planned Hrs
                <input type="number" min="0" value={plannedHours} onChange={(e) => setPlannedHours(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
              </label>
            </div>
            <p className="text-slate-700 dark:text-slate-200">
              {rescheduled.fitsInSchedule ? 'Fits within daily cap (2 extra/day).' : `Overflow: ${rescheduled.overflowSessions} session(s) exceed capacity.`} Productive study estimate: <strong>{studyEff.productiveHours} hrs</strong> ({studyEff.efficiencyPercent}% efficiency).
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2 text-xs dark:border-slate-800 dark:bg-slate-800/30">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Working Days Calculator</h3>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">Start Date
                <input type="date" value={startIso} onChange={(e) => setStartIso(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
              </label>
              <label className="block">End Date
                <input type="date" value={endIso} onChange={(e) => setEndIso(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
              </label>
            </div>
            {workDays.error ? (
              <p className="text-rose-600">{workDays.error}</p>
            ) : (
              <p className="text-slate-700 dark:text-slate-200">
                Weekdays: <strong>{workDays.workingDays}</strong> of {workDays.totalCalendarDays} calendar days ({workDays.weekendCount} weekend days excluded).
              </p>
            )}
          </div>
        </div>
      ) : null}

      {tab === 'scenarios' ? (
        <div className="grid gap-4 lg:grid-cols-2 text-xs">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2 dark:border-slate-800 dark:bg-slate-800/30">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Education Loan Scenarios (Illustrative)</h3>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">Principal (₹)
                <input type="number" value={loanAmount} onChange={(e) => setLoanAmount(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
              </label>
              <label className="block">Annual Rate %
                <input type="number" step="0.1" value={loanRate} onChange={(e) => setLoanRate(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
              </label>
            </div>
            {loanCompare.error ? (
              <p className="text-rose-600">{loanCompare.error}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead><tr className="border-b border-slate-200 dark:border-slate-700"><th className="py-1 pr-2">Scenario</th><th className="py-1 pr-2">EMI</th><th className="py-1">Total Interest</th></tr></thead>
                  <tbody>
                    {loanCompare.map((row) => (
                      <tr key={row.id} className="border-b border-slate-100 dark:border-slate-800">
                        <td className="py-1 pr-2">{row.label}</td>
                        <td className="py-1 pr-2">₹{formatIndianNumber(row.emi)}</td>
                        <td className="py-1">₹{formatIndianNumber(row.totalInterest)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2 dark:border-slate-800 dark:bg-slate-800/30">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">SIP Scenario Comparison (Illustrative — Not Guaranteed)</h3>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">Monthly SIP (₹)
                <input type="number" value={sipMonthly} onChange={(e) => setSipMonthly(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
              </label>
              <label className="block">Years
                <input type="number" min="1" max="40" value={sipYears} onChange={(e) => setSipYears(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 dark:border-slate-700 dark:bg-slate-900" />
              </label>
            </div>
            {sipCompare.error ? (
              <p className="text-rose-600">{sipCompare.error}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead><tr className="border-b border-slate-200 dark:border-slate-700"><th className="py-1 pr-2">Assumed Rate</th><th className="py-1 pr-2">Invested</th><th className="py-1">Illustrative Value</th></tr></thead>
                  <tbody>
                    {sipCompare.map((row) => (
                      <tr key={row.annualReturn} className="border-b border-slate-100 dark:border-slate-800">
                        <td className="py-1 pr-2">{row.annualReturn}% p.a.</td>
                        <td className="py-1 pr-2">₹{formatIndianNumber(row.totalInvested)}</td>
                        <td className="py-1">₹{formatIndianNumber(row.maturityValue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}
