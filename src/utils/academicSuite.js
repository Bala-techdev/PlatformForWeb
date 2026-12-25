/**
 * Formzilo V3 Level 11 — Academic, Attendance, Study Planning & Scenario Comparison Suite.
 * Reuses shared calculators.js and studentCalculators.js engines without inventing
 * unsupported university rules or guaranteeing financial returns.
 */
import {
  calculateAgeEligibility,
  calculateEducationLoan,
  calculateGovernmentSalary,
  calculateSip,
  parseIsoDate,
} from './calculators.js';
import { calculateAttendance } from './studentCalculators.js';

export function roundTo(value, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round((Number(value) + Number.EPSILON) * factor) / factor;
}

/**
 * Anna University regulation options.
 * Official conversion circulars vary by batch/regulation and must be verified on annauniv.edu.
 */
export const ANNA_UNIVERSITY_REGULATIONS = [
  {
    id: 'r2017',
    label: 'R2017 (Editable, confirm circular)',
    multiplier: 10,
    offset: 0,
    formulaText: 'percentage = CGPA × multiplier (editable)',
    officialSource: 'https://www.annauniv.edu/',
    verified: false,
    note: 'Confirm the applicable COE circular for your batch before entering converted percentages on official forms.',
  },
  {
    id: 'r2021',
    label: 'R2021 (Editable, confirm circular)',
    multiplier: 10,
    offset: 0,
    formulaText: 'percentage = CGPA × multiplier (editable)',
    officialSource: 'https://www.annauniv.edu/',
    verified: false,
    note: 'Confirm the applicable COE circular for your batch before entering converted percentages on official forms.',
  },
  {
    id: 'custom',
    label: 'Custom / Other Regulation',
    multiplier: 10,
    offset: 0,
    formulaText: 'percentage = (CGPA − offset) × multiplier',
    officialSource: 'https://www.annauniv.edu/',
    verified: false,
    note: 'Enter the exact multiplier and offset stated on your university transcript or official certificate.',
  },
];

/**
 * 1. CGPA Target Prediction
 * Computes required average SGPA over remaining credits to achieve targetCgpa.
 */
export function predictTargetCgpa({
  currentCgpa,
  completedCredits,
  remainingCredits,
  targetCgpa,
  scale = 10,
}) {
  const cur = Number(currentCgpa);
  const done = Number(completedCredits);
  const rem = Number(remainingCredits);
  const target = Number(targetCgpa);
  const maxScale = Number(scale);

  if (
    !Number.isFinite(cur) || cur < 0 || cur > maxScale ||
    !Number.isFinite(done) || done < 0 ||
    !Number.isFinite(rem) || rem <= 0 ||
    !Number.isFinite(target) || target < 0 || target > maxScale ||
    !Number.isFinite(maxScale) || maxScale <= 0
  ) {
    throw new RangeError('Enter valid CGPA values within the scale and positive remaining credits.');
  }

  const totalCredits = done + rem;
  const requiredPoints = target * totalCredits - cur * done;
  const requiredSgpa = requiredPoints / rem;
  const maxPossibleCgpa = (cur * done + maxScale * rem) / totalCredits;
  const minPossibleCgpa = (cur * done) / totalCredits;

  return {
    requiredSgpa: roundTo(requiredSgpa, 2),
    achievable: requiredSgpa >= 0 && requiredSgpa <= maxScale,
    status: requiredSgpa > maxScale ? 'unreachable' : requiredSgpa <= 0 ? 'already-reached' : 'achievable',
    maxPossibleCgpa: roundTo(maxPossibleCgpa, 2),
    minPossibleCgpa: roundTo(minPossibleCgpa, 2),
    totalCredits: roundTo(totalCredits, 2),
    formula: `((${target} × ${roundTo(totalCredits, 2)}) − (${cur} × ${done})) ÷ ${rem}`,
  };
}

/**
 * 2. Semester & Arrear Credit-Weighted GPA Planner
 */
export function planSemesterAndArrears({
  previousPoints = 0,
  previousCredits = 0,
  plannedCourses = [],
  scale = 10,
}) {
  const prevPts = Number(previousPoints);
  const prevCred = Number(previousCredits);
  const maxScale = Number(scale);
  if (!Number.isFinite(prevPts) || prevPts < 0 || !Number.isFinite(prevCred) || prevCred < 0) {
    throw new RangeError('Previous credit points and credits must be non-negative numbers.');
  }

  let semesterCredits = 0;
  let semesterPoints = 0;
  let arrearCount = 0;
  let passedCount = 0;

  const rows = plannedCourses.map((course, idx) => {
    const credits = Number(course.credits);
    const gradePoint = Number(course.gradePoint);
    const isArrear = Boolean(course.isArrear) || gradePoint === 0;
    if (!Number.isFinite(credits) || credits <= 0 || !Number.isFinite(gradePoint) || gradePoint < 0 || gradePoint > maxScale) {
      throw new RangeError(`Course ${idx + 1} needs positive credits and a grade point within 0–${maxScale}.`);
    }
    if (isArrear) {
      arrearCount += 1;
    } else {
      passedCount += 1;
      semesterCredits += credits;
      semesterPoints += credits * gradePoint;
    }
    return {
      name: String(course.name || `Course ${idx + 1}`),
      credits,
      gradePoint: isArrear ? 0 : gradePoint,
      creditPoints: isArrear ? 0 : roundTo(credits * gradePoint, 2),
      isArrear,
    };
  });

  const semesterGpa = semesterCredits > 0 ? semesterPoints / semesterCredits : 0;
  const totalCredits = prevCred + semesterCredits;
  const updatedCgpa = totalCredits > 0 ? (prevPts + semesterPoints) / totalCredits : 0;

  return {
    rows,
    semesterGpa: roundTo(semesterGpa, 2),
    semesterCredits: roundTo(semesterCredits, 2),
    updatedCgpa: roundTo(updatedCgpa, 2),
    totalCredits: roundTo(totalCredits, 2),
    arrearCount,
    passedCount,
    note: 'Arrear/zero-grade subjects are excluded from passed credit totals per common university convention; confirm your institution’s exact arrear-GPA policy.',
  };
}

/**
 * 3. Subject-wise Attendance (reuses studentCalculators.calculateAttendance)
 */
export function calculateSubjectWiseAttendance(subjects = [], targetPct = 75) {
  const target = Math.max(1, Math.min(99, Number(targetPct) || 75));
  let totalAttended = 0;
  let totalHeld = 0;

  const rows = subjects.map((subj, idx) => {
    const attended = Math.max(0, Number(subj.attended) || 0);
    const total = Math.max(0, Number(subj.total) || 0);
    const clampedAtt = Math.min(attended, total);
    totalAttended += clampedAtt;
    totalHeld += total;
    const result = calculateAttendance({ attended: clampedAtt, total, targetPct: target });
    return {
      name: String(subj.name || `Subject ${idx + 1}`),
      attended: clampedAtt,
      total,
      ...result,
    };
  });

  const overall = calculateAttendance({ attended: totalAttended, total: totalHeld, targetPct: target });
  const shortSubjects = rows.filter((r) => r.status === 'short');

  return {
    targetPct: target,
    rows,
    overall: {
      attended: totalAttended,
      total: totalHeld,
      ...overall,
    },
    shortCount: shortSubjects.length,
  };
}

/**
 * 4. Attendance Recovery Calendar
 */
export function buildAttendanceRecoveryCalendar({
  attended = 0,
  total = 0,
  targetPct = 75,
  classesPerWeek = 5,
  startDateIso = '',
}) {
  const summary = calculateAttendance({ attended, total, targetPct });
  const perWeek = Math.max(1, Number(classesPerWeek) || 1);
  if (summary.status !== 'short' || summary.classesNeeded === 0) {
    return {
      ...summary,
      weeksNeeded: 0,
      daysNeeded: 0,
      projectedDate: startDateIso || null,
    };
  }
  const weeksNeeded = Math.ceil(summary.classesNeeded / perWeek);
  const daysNeeded = weeksNeeded * 7;
  let projectedDate = null;
  const start = parseIsoDate(startDateIso);
  if (start) {
    const target = new Date(start.getTime() + daysNeeded * 86400000);
    projectedDate = target.toISOString().slice(0, 10);
  }
  return {
    ...summary,
    weeksNeeded,
    daysNeeded,
    projectedDate,
  };
}

/**
 * 5. Internal & External Marks Calculator + Required Marks Prediction
 */
export function calculateInternalExternalMarks({
  internalObtained,
  internalMax = 40,
  externalMax = 60,
  externalObtained = null,
  internalWeight = 40,
  externalWeight = 60,
  targetTotalPercent = 50,
}) {
  const intObt = Number(internalObtained);
  const intMax = Number(internalMax);
  const extMax = Number(externalMax);
  const intW = Number(internalWeight);
  const extW = Number(externalWeight);
  const target = Number(targetTotalPercent);

  if (
    !Number.isFinite(intObt) || intObt < 0 ||
    !Number.isFinite(intMax) || intMax <= 0 || intObt > intMax ||
    !Number.isFinite(extMax) || extMax <= 0 ||
    !Number.isFinite(intW) || intW < 0 ||
    !Number.isFinite(extW) || extW <= 0 ||
    !Number.isFinite(target) || target < 0 || target > 100
  ) {
    throw new RangeError('Enter valid non-negative marks within max bounds and positive weights.');
  }

  const totalWeight = intW + extW;
  const internalContribution = (intObt / intMax) * intW;
  const requiredTotalWeighted = (target / 100) * totalWeight;
  const requiredExternalWeighted = requiredTotalWeighted - internalContribution;
  const requiredExternalMarks = (requiredExternalWeighted / extW) * extMax;

  let actualTotalPercent = null;
  if (externalObtained !== null && externalObtained !== '' && Number.isFinite(Number(externalObtained))) {
    const extObt = Math.max(0, Math.min(extMax, Number(externalObtained)));
    const extContribution = (extObt / extMax) * extW;
    actualTotalPercent = roundTo(((internalContribution + extContribution) / totalWeight) * 100, 2);
  }

  return {
    internalContribution: roundTo(internalContribution, 2),
    requiredExternalMarks: roundTo(Math.max(0, requiredExternalMarks), 2),
    rawRequiredExternalMarks: roundTo(requiredExternalMarks, 2),
    achievable: requiredExternalMarks <= extMax,
    status:
      requiredExternalMarks > extMax
        ? 'unreachable'
        : requiredExternalMarks <= 0
          ? 'already-met'
          : 'achievable',
    actualTotalPercent,
    totalWeight: roundTo(totalWeight, 2),
  };
}

/**
 * 6. Placement Eligibility Checker (editable criteria)
 */
export function evaluatePlacementEligibility({
  candidate = {},
  criteria = {},
}) {
  const checks = [
    {
      id: 'cgpa',
      label: 'Minimum CGPA',
      actual: Number(candidate.cgpa) || 0,
      required: Number(criteria.minCgpa) || 0,
      passed: (Number(candidate.cgpa) || 0) >= (Number(criteria.minCgpa) || 0),
    },
    {
      id: 'arrears',
      label: 'Active Arrears',
      actual: Math.max(0, Number(candidate.activeArrears) || 0),
      required: Math.max(0, Number(criteria.maxArrears) || 0),
      passed: Math.max(0, Number(candidate.activeArrears) || 0) <= Math.max(0, Number(criteria.maxArrears) || 0),
    },
    {
      id: 'tenth',
      label: 'Class 10 Percentage',
      actual: Number(candidate.tenthPct) || 0,
      required: Number(criteria.minTenthPct) || 0,
      passed: (Number(candidate.tenthPct) || 0) >= (Number(criteria.minTenthPct) || 0),
    },
    {
      id: 'twelfth',
      label: 'Class 12 / Diploma Percentage',
      actual: Number(candidate.twelfthPct) || 0,
      required: Number(criteria.minTwelfthPct) || 0,
      passed: (Number(candidate.twelfthPct) || 0) >= (Number(criteria.minTwelfthPct) || 0),
    },
    {
      id: 'gap',
      label: 'Education Gap Years',
      actual: Math.max(0, Number(candidate.gapYears) || 0),
      required: Math.max(0, Number(criteria.maxGapYears) || 0),
      passed: Math.max(0, Number(candidate.gapYears) || 0) <= Math.max(0, Number(criteria.maxGapYears) || 0),
    },
  ];
  const eligible = checks.every((c) => c.passed);
  const failed = checks.filter((c) => !c.passed).map((c) => c.label);
  return {
    eligible,
    checks,
    failed,
    note: 'Editable self-check only. Each recruiter sets its own official eligibility policy.',
  };
}

/**
 * 7. Exam Cutoff Date Explanation (wraps calculateAgeEligibility)
 */
export function explainExamCutoffDate(params) {
  const result = calculateAgeEligibility(params);
  const leapNote = String(params.dateOfBirth || '').endsWith('-02-29')
    ? 'Leap-day DOB (29 Feb) is clamped to 28 Feb in non-leap years.'
    : null;
  return {
    ...result,
    leapNote,
    summary: result.isEligible
      ? `Eligible on ${params.cutoffDate}: age is ${result.age.years}y ${result.age.months}m ${result.age.days}d (within DOB window ${result.earliestEligibleDob} to ${result.latestEligibleDob}).`
      : `Outside age window on ${params.cutoffDate}: age is ${result.age.years}y ${result.age.months}m ${result.age.days}d (allowed DOB window ${result.earliestEligibleDob} to ${result.latestEligibleDob}).`,
  };
}

/**
 * 8. Missed Study Session Rescheduler
 */
export function rescheduleMissedStudySessions({
  missedSessions = 0,
  remainingDays = 0,
  maxExtraPerDay = 2,
}) {
  const missed = Math.max(0, Math.floor(Number(missedSessions) || 0));
  const days = Math.max(0, Math.floor(Number(remainingDays) || 0));
  const cap = Math.max(1, Math.floor(Number(maxExtraPerDay) || 1));

  if (missed === 0) {
    return { perDay: [], overflowSessions: 0, fitsInSchedule: true, totalCapacity: days * cap };
  }
  if (days === 0) {
    return { perDay: [], overflowSessions: missed, fitsInSchedule: false, totalCapacity: 0 };
  }
  const totalCapacity = days * cap;
  const schedulable = Math.min(missed, totalCapacity);
  const base = Math.floor(schedulable / days);
  const rem = schedulable % days;
  const perDay = Array.from({ length: days }, (_, i) => ({
    day: i + 1,
    extraSessions: base + (i < rem ? 1 : 0),
  })).filter((d) => d.extraSessions > 0);

  return {
    perDay,
    overflowSessions: missed - schedulable,
    fitsInSchedule: missed <= totalCapacity,
    totalCapacity,
  };
}

/**
 * 9. Revision Progress Tracker
 */
export function calculateRevisionProgress(topics = []) {
  if (!Array.isArray(topics) || topics.length === 0) {
    return { totalTopics: 0, completedPasses: 0, targetPasses: 0, percent: 0, unrevisedCount: 0 };
  }
  let completedPasses = 0;
  let targetPasses = 0;
  let unrevisedCount = 0;

  for (const t of topics) {
    const target = Math.max(1, Number(t.targetPasses) || 3);
    const done = Math.max(0, Math.min(target, Number(t.donePasses) || 0));
    completedPasses += done;
    targetPasses += target;
    if (done === 0) unrevisedCount += 1;
  }

  return {
    totalTopics: topics.length,
    completedPasses,
    targetPasses,
    percent: targetPasses > 0 ? roundTo((completedPasses / targetPasses) * 100, 1) : 0,
    unrevisedCount,
  };
}

/**
 * 10. Productive Study Hours
 */
export function calculateProductiveStudyHours({
  plannedHours = 0,
  breakMinutesPerHour = 10,
  focusPercent = 85,
}) {
  const planned = Math.max(0, Number(plannedHours) || 0);
  const breakMin = Math.max(0, Math.min(50, Number(breakMinutesPerHour) || 0));
  const focus = Math.max(10, Math.min(100, Number(focusPercent) || 0));

  const studyMinutesRaw = planned * (60 - breakMin);
  const breakHoursTotal = (planned * breakMin) / 60;
  const productiveHours = (studyMinutesRaw / 60) * (focus / 100);

  return {
    plannedHours: roundTo(planned, 2),
    breakHours: roundTo(breakHoursTotal, 2),
    netStudyHours: roundTo(studyMinutesRaw / 60, 2),
    productiveHours: roundTo(productiveHours, 2),
    efficiencyPercent: planned > 0 ? roundTo((productiveHours / planned) * 100, 1) : 0,
  };
}

/**
 * 11. Working Days Calculator (weekdays minus custom holidays)
 */
export function calculateWorkingDays({
  startIso,
  endIso,
  holidays = [],
  includeEnd = true,
  weekendDays = [0, 6],
}) {
  const start = parseIsoDate(startIso);
  const end = parseIsoDate(endIso);
  if (!start || !end || start > end) {
    throw new RangeError('Enter valid dates where the start date is not after the end date.');
  }
  const holidaySet = new Set(
    (Array.isArray(holidays) ? holidays : [])
      .map((h) => String(h || '').trim())
      .filter((h) => Boolean(parseIsoDate(h)))
  );
  const weekendSet = new Set(weekendDays);

  let workingDays = 0;
  let weekendCount = 0;
  let holidayWeekdayCount = 0;
  let totalCalendarDays = 0;

  const limit = includeEnd ? end.getTime() : end.getTime() - 86400000;
  for (let t = start.getTime(); t <= limit; t += 86400000) {
    const d = new Date(t);
    totalCalendarDays += 1;
    const dow = d.getUTCDay();
    const iso = d.toISOString().slice(0, 10);
    if (weekendSet.has(dow)) {
      weekendCount += 1;
    } else if (holidaySet.has(iso)) {
      holidayWeekdayCount += 1;
    } else {
      workingDays += 1;
    }
  }

  return {
    workingDays,
    weekendCount,
    holidayWeekdayCount,
    totalCalendarDays,
  };
}

/**
 * 12. Education Loan Repayment Scenario Comparison (reuses calculateEducationLoan)
 */
export function compareEducationLoanScenarios(baseParams, scenarios = []) {
  const list =
    scenarios.length > 0
      ? scenarios
      : [
          { id: 'serviced', label: 'Pay simple interest in study period', capitalizeInterest: false, extraMonthlyPayment: 0 },
          { id: 'capitalized', label: 'Capitalize moratorium interest', capitalizeInterest: true, extraMonthlyPayment: 0 },
          { id: 'prepay', label: 'Capitalized + extra ₹2,000/mo', capitalizeInterest: true, extraMonthlyPayment: 2000 },
        ];
  return list.map((s) => {
    const result = calculateEducationLoan({ ...baseParams, ...s });
    return {
      id: s.id,
      label: s.label,
      emi: result.emi,
      totalInterest: result.totalInterest,
      totalPayable: result.totalPayable,
      monthsSaved: result.monthsSaved,
      interestSaved: result.interestSaved,
    };
  });
}

/**
 * 13. Salary Allowance & Deduction Explanations (wraps calculateGovernmentSalary)
 */
export function explainSalaryComponents(params) {
  const res = calculateGovernmentSalary(params);
  const pct = (amount) => (res.gross > 0 ? roundTo((amount / res.gross) * 100, 1) : 0);
  return {
    ...res,
    items: [
      { key: 'basicPay', label: 'Basic Pay', type: 'earning', amount: res.basicPay, shareOfGrossPct: pct(res.basicPay), note: 'Core pay-matrix cell value.' },
      { key: 'da', label: 'Dearness Allowance (DA)', type: 'earning', amount: res.da, shareOfGrossPct: pct(res.da), note: 'Editable % of Basic Pay; verify current government notification.' },
      { key: 'hra', label: 'House Rent Allowance (HRA)', type: 'earning', amount: res.hra, shareOfGrossPct: pct(res.hra), note: `City class ${res.cityClass} percentage of Basic Pay.` },
      { key: 'transportAllowance', label: 'Transport Allowance (TA)', type: 'earning', amount: res.transportAllowance, shareOfGrossPct: pct(res.transportAllowance), note: 'Flat monthly allowance entered by user.' },
      { key: 'nps', label: 'NPS Contribution', type: 'deduction', amount: res.nps, shareOfGrossPct: pct(res.nps), note: 'Calculated on (Basic + DA).' },
      { key: 'professionalTax', label: 'Professional Tax', type: 'deduction', amount: res.professionalTax, shareOfGrossPct: pct(res.professionalTax), note: 'State-specific monthly slab.' },
      { key: 'incomeTax', label: 'Income Tax (TDS)', type: 'deduction', amount: res.incomeTax, shareOfGrossPct: pct(res.incomeTax), note: 'User-entered illustrative estimate.' },
      { key: 'otherDeductions', label: 'Other Deductions', type: 'deduction', amount: res.otherDeductions, shareOfGrossPct: pct(res.otherDeductions), note: 'CGHS, insurance, etc.' },
    ],
    disclaimer: 'Illustrative payroll estimate only — actual salary slips depend on official notifications and employer deductions.',
  };
}

/**
 * 14. SIP Scenario Comparison (reuses calculateSip)
 */
export function compareSipScenarios({
  monthlyInvestment,
  years,
  annualStepUp = 0,
  adjustForInflation = false,
  inflationRate = 5.5,
  rates = [8, 10, 12],
}) {
  return rates.map((rate) => {
    const res = calculateSip({
      monthlyInvestment,
      annualReturn: rate,
      years,
      annualStepUp,
      adjustForInflation,
      inflationRate,
    });
    return {
      annualReturn: rate,
      totalInvested: res.totalInvested,
      estimatedReturns: res.estimatedReturns,
      maturityValue: res.maturityValue,
      inflationAdjustedValue: res.inflationAdjustedValue,
    };
  });
}

/**
 * Structured metadata for every Level 11 calculator (formula, assumptions, worked example, edge cases, limitations).
 */
export const ACADEMIC_SUITE_META = {
  cgpaTarget: {
    title: 'CGPA Target Predictor',
    formula: 'Required SGPA = (Target × (Completed + Remaining) − Current × Completed) ÷ Remaining',
    rounding: '2 decimal places',
    edgeCases: 'Detects unreachable targets (> scale) and already-reached targets (≤ 0).',
    limitations: 'Assumes uniform credit weighting on the same grading scale; confirm institutional rules.',
    sourceUrl: 'https://www.annauniv.edu/',
  },
  attendanceRecovery: {
    title: 'Subject Attendance & Recovery Calendar',
    formula: 'Needed = ceil((target × total − attended) ÷ (1 − target))',
    rounding: 'Whole classes / whole weeks rounded up',
    edgeCases: 'Clamps attended ≤ total; returns 0 classes needed when already at/above target.',
    limitations: 'Does not automatically fetch institutional holidays or condonation policies.',
  },
  internalExternal: {
    title: 'Internal / External Marks Predictor',
    formula: 'Required Ext = (((Target% ÷ 100) × (W_int + W_ext) − (Int ÷ IntMax) × W_int) ÷ W_ext) × ExtMax',
    rounding: '2 decimal places',
    edgeCases: 'Flags targets exceeding max external marks as unreachable.',
    limitations: 'Does not enforce separate minimum-external pass cutoffs unless checked manually.',
  },
  placement: {
    title: 'Placement Eligibility Self-Check',
    formula: 'All editable criteria must evaluate true (CGPA ≥ min, arrears ≤ max, 10th/12th ≥ min, gap ≤ max)',
    rounding: 'Exact numeric comparison',
    edgeCases: 'Allows zero arrears and zero gap-year caps.',
    limitations: 'Self-check only; recruiters enforce their own official eligibility rules.',
  },
  workingDays: {
    title: 'Working Days & Study Planner',
    formula: 'Count dates in [start, end] not in weekend set and not in custom holiday set',
    rounding: 'Whole days',
    edgeCases: 'Leap-year safe UTC iteration; validates start ≤ end.',
    limitations: 'Only excludes holidays you enter manually.',
  },
  financialScenarios: {
    title: 'Loan & SIP Scenario Comparisons',
    formula: 'Reuses reducing-balance EMI and monthly compounded SIP formulas across parallel inputs',
    rounding: '2 decimal places (₹)',
    edgeCases: 'Supports 0% interest/return rates and optional inflation discounting.',
    limitations: 'Illustrative estimates only — never guaranteed returns, lender offers, or payroll decisions.',
    sourceUrl: 'https://investor.sebi.gov.in/',
    illustrative: true,
  },
};
