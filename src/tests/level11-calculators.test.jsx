import { describe, it, expect } from 'vitest';
import {
  ACADEMIC_SUITE_META,
  ANNA_UNIVERSITY_REGULATIONS,
  buildAttendanceRecoveryCalendar,
  calculateInternalExternalMarks,
  calculateProductiveStudyHours,
  calculateRevisionProgress,
  calculateSubjectWiseAttendance,
  calculateWorkingDays,
  compareEducationLoanScenarios,
  compareSipScenarios,
  evaluatePlacementEligibility,
  explainExamCutoffDate,
  explainSalaryComponents,
  planSemesterAndArrears,
  predictTargetCgpa,
  rescheduleMissedStudySessions,
} from '../utils/academicSuite.js';

describe('Level 11: Academic and Calculator Suite', () => {
  it('predicts CGPA target accurately and detects unreachable/already-reached targets', () => {
    const res = predictTargetCgpa({
      currentCgpa: 7.5,
      completedCredits: 100,
      remainingCredits: 50,
      targetCgpa: 8.0,
    });
    expect(res.requiredSgpa).toBe(9.0);
    expect(res.achievable).toBe(true);
    expect(res.status).toBe('achievable');

    const unreachable = predictTargetCgpa({
      currentCgpa: 6.0,
      completedCredits: 100,
      remainingCredits: 20,
      targetCgpa: 8.5,
    });
    expect(unreachable.achievable).toBe(false);
    expect(unreachable.status).toBe('unreachable');

    const met = predictTargetCgpa({
      currentCgpa: 9.0,
      completedCredits: 100,
      remainingCredits: 20,
      targetCgpa: 7.0,
    });
    expect(met.status).toBe('already-reached');
    expect(ANNA_UNIVERSITY_REGULATIONS.every((r) => r.verified === false && r.officialSource.includes('annauniv.edu'))).toBe(true);
  });

  it('plans semester GPA with arrears excluded from passed credits', () => {
    const plan = planSemesterAndArrears({
      previousPoints: 800,
      previousCredits: 100,
      plannedCourses: [
        { name: 'Maths', credits: 4, gradePoint: 9 },
        { name: 'Physics', credits: 3, gradePoint: 8 },
        { name: 'Arrear Paper', credits: 3, gradePoint: 0, isArrear: true },
      ],
    });
    expect(plan.arrearCount).toBe(1);
    expect(plan.passedCount).toBe(2);
    expect(plan.semesterCredits).toBe(7);
    expect(plan.semesterGpa).toBe(8.57);
    expect(plan.updatedCgpa).toBe(8.04);
  });

  it('calculates subject-wise attendance and recovery calendar accurately', () => {
    const sw = calculateSubjectWiseAttendance(
      [
        { name: 'CS', attended: 15, total: 20 },
        { name: 'Math', attended: 10, total: 20 },
      ],
      75
    );
    expect(sw.shortCount).toBe(1);
    expect(sw.overall.currentPct).toBe(62.5);
    expect(sw.overall.classesNeeded).toBe(20);

    const rec = buildAttendanceRecoveryCalendar({
      attended: 10,
      total: 20,
      targetPct: 75,
      classesPerWeek: 5,
      startDateIso: '2026-12-25',
    });
    expect(rec.classesNeeded).toBe(20);
    expect(rec.weeksNeeded).toBe(4);
    expect(rec.projectedDate).toBe('2027-01-22');
  });

  it('predicts required external marks and flags impossible targets', () => {
    const ok = calculateInternalExternalMarks({
      internalObtained: 32,
      internalMax: 40,
      externalMax: 60,
      targetTotalPercent: 70,
      externalObtained: 40,
    });
    expect(ok.requiredExternalMarks).toBe(38);
    expect(ok.achievable).toBe(true);
    expect(ok.actualTotalPercent).toBe(72);

    const impossible = calculateInternalExternalMarks({
      internalObtained: 10,
      internalMax: 40,
      externalMax: 60,
      targetTotalPercent: 80,
    });
    expect(impossible.achievable).toBe(false);
    expect(impossible.status).toBe('unreachable');
  });

  it('evaluates editable placement eligibility and explains exam cutoff dates incl. leap day', () => {
    const pass = evaluatePlacementEligibility({
      candidate: { cgpa: 7.5, activeArrears: 0, tenthPct: 80, twelfthPct: 78, gapYears: 0 },
      criteria: { minCgpa: 7.0, maxArrears: 0, minTenthPct: 60, minTwelfthPct: 60, maxGapYears: 1 },
    });
    expect(pass.eligible).toBe(true);

    const fail = evaluatePlacementEligibility({
      candidate: { cgpa: 6.5, activeArrears: 1, tenthPct: 80, twelfthPct: 78, gapYears: 0 },
      criteria: { minCgpa: 7.0, maxArrears: 0, minTenthPct: 60, minTwelfthPct: 60, maxGapYears: 1 },
    });
    expect(fail.eligible).toBe(false);
    expect(fail.failed).toEqual(['Minimum CGPA', 'Active Arrears']);

    const leap = explainExamCutoffDate({
      dateOfBirth: '2004-02-29',
      cutoffDate: '2026-07-01',
      lowerAge: 18,
      upperAge: 27,
    });
    expect(leap.isEligible).toBe(true);
    expect(leap.leapNote).toContain('29 Feb');
  });

  it('reschedules missed study sessions, tracks revision progress, productive hours, and working days', () => {
    const sched = rescheduleMissedStudySessions({ missedSessions: 7, remainingDays: 3, maxExtraPerDay: 2 });
    expect(sched.fitsInSchedule).toBe(false);
    expect(sched.overflowSessions).toBe(1);
    expect(sched.perDay.reduce((s, d) => s + d.extraSessions, 0)).toBe(6);

    const rev = calculateRevisionProgress([
      { name: 'Polity', targetPasses: 3, donePasses: 3 },
      { name: 'History', targetPasses: 3, donePasses: 0 },
    ]);
    expect(rev.percent).toBe(50);
    expect(rev.unrevisedCount).toBe(1);

    const prod = calculateProductiveStudyHours({ plannedHours: 6, breakMinutesPerHour: 10, focusPercent: 80 });
    expect(prod.netStudyHours).toBe(5);
    expect(prod.productiveHours).toBe(4);

    const wd = calculateWorkingDays({
      startIso: '2026-12-21',
      endIso: '2026-12-27',
      holidays: ['2026-12-25'],
    });
    expect(wd.totalCalendarDays).toBe(7);
    expect(wd.weekendCount).toBe(2);
    expect(wd.holidayWeekdayCount).toBe(1);
    expect(wd.workingDays).toBe(4);
  });

  it('compares loan scenarios, explains salary components, and compares SIP scenarios with disclaimers', () => {
    const loans = compareEducationLoanScenarios({
      principal: 1000000,
      annualRate: 10,
      courseYears: 4,
      moratoriumMonths: 6,
      tenureYears: 10,
    });
    expect(loans.length).toBe(3);
    expect(loans[1].totalInterest).toBeGreaterThan(loans[0].totalInterest);
    expect(loans[2].interestSaved).toBeGreaterThan(0);

    const salary = explainSalaryComponents({
      basicPay: 35400,
      daPercent: 53,
      cityClass: 'X',
      hraPercent: 27,
      transportAllowance: 3600,
      npsPercent: 10,
      otherDeductions: 0,
      professionalTax: 200,
      incomeTax: 0,
    });
    expect(salary.items.length).toBe(8);
    expect(salary.disclaimer.toLowerCase()).toContain('illustrative');

    const sips = compareSipScenarios({ monthlyInvestment: 5000, years: 10, rates: [8, 10, 12] });
    expect(sips.length).toBe(3);
    expect(sips[2].maturityValue).toBeGreaterThan(sips[1].maturityValue);
    expect(sips[1].maturityValue).toBeGreaterThan(sips[0].maturityValue);
    expect(ACADEMIC_SUITE_META.financialScenarios.illustrative).toBe(true);
  });
});
