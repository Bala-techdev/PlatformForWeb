import { describe, expect, it } from 'vitest';
import {
  calculateAgeEligibility,
  calculateCgpaConversion,
  calculateEducationLoan,
  calculateGovernmentSalary,
  calculateSip,
} from '../utils/calculators.js';

describe('student calculator formulas', () => {
  it('calculates exact age and inclusive whole-year birth-date bounds', () => {
    const result = calculateAgeEligibility({
      dateOfBirth: '1998-03-15',
      cutoffDate: '2026-08-01',
      lowerAge: 18,
      upperAge: 30,
    });
    expect(result.age).toEqual({ years: 28, months: 4, days: 17 });
    expect(result.isEligible).toBe(true);
    expect(result.earliestEligibleDob).toBe('1995-08-02');
    expect(result.latestEligibleDob).toBe('2008-08-01');
    expect(result.remainingMonths).toBe(31);

    const leapDob = calculateAgeEligibility({
      dateOfBirth: '2000-02-29',
      cutoffDate: '2026-02-28',
      lowerAge: 18,
      upperAge: 30,
    });
    expect(leapDob.age).toEqual({ years: 25, months: 11, days: 30 });
    expect(leapDob.isEligible).toBe(true);
  });

  it('uses the selected CGPA formula and credit-weighted semester average', () => {
    expect(calculateCgpaConversion({ value: 7.8, formula: 'cbse' }).percentage).toBe(74.1);
    expect(calculateCgpaConversion({ value: 7.8, formula: 'simple' }).percentage).toBe(78);
    expect(calculateCgpaConversion({ value: 7.8, formula: 'vtu' }).percentage).toBe(70.5);
    expect(calculateCgpaConversion({
      value: 74.1,
      direction: 'percentage-to-cgpa',
      formula: 'cbse',
    }).cgpa).toBe(7.8);
    expect(calculateCgpaConversion({
      value: 70.5,
      direction: 'percentage-to-cgpa',
      formula: 'vtu',
    }).cgpa).toBe(7.8);
    const weighted = calculateCgpaConversion({
      value: 0,
      formula: 'simple',
      semesters: [
        { sgpa: 8, credits: 20 },
        { sgpa: 7, credits: 24 },
      ],
    });
    expect(weighted.cgpa).toBe(7.4545);
    expect(weighted.percentage).toBe(74.55);
  });

  it('calculates simple moratorium interest and zero-rate amortization', () => {
    const capitalized = calculateEducationLoan({
      principal: 1000000,
      annualRate: 8,
      courseYears: 2,
      moratoriumMonths: 6,
      tenureYears: 10,
      capitalizeInterest: true,
    });
    expect(capitalized.moratoriumInterest).toBe(200000);
    expect(capitalized.openingBalance).toBe(1200000);

    const zeroRate = calculateEducationLoan({
      principal: 120000,
      annualRate: 0,
      courseYears: 1,
      moratoriumMonths: 0,
      tenureYears: 10,
    });
    expect(zeroRate.emi).toBe(1000);
    expect(zeroRate.totalInterest).toBe(0);
    expect(zeroRate.repaymentSchedule).toHaveLength(120);
  });

  it('calculates monthly government salary components from explicit inputs', () => {
    const result = calculateGovernmentSalary({
      basicPay: 30000,
      daPercent: 10,
      cityClass: 'Y',
      hraPercent: 8,
      transportAllowance: 1000,
      npsPercent: 10,
      otherDeductions: 500,
      professionalTax: 0,
      incomeTax: 0,
    });
    expect(result.gross).toBe(36400);
    expect(result.nps).toBe(3300);
    expect(result.net).toBe(32600);
    expect(() => calculateGovernmentSalary({
      basicPay: 30000,
      daPercent: 0,
      cityClass: 'Y',
      hraPercent: 0,
      transportAllowance: 0,
      npsPercent: 0,
      otherDeductions: 30001,
      professionalTax: 0,
      incomeTax: 0,
    })).toThrow(RangeError);
  });

  it('uses beginning-of-month SIP contributions and handles zero returns', () => {
    const result = calculateSip({
      monthlyInvestment: 5000,
      annualReturn: 12,
      years: 1,
    });
    expect(result.totalInvested).toBe(60000);
    expect(result.maturityValue).toBe(64046.64);
    expect(result.estimatedReturns).toBe(4046.64);

    const noReturn = calculateSip({
      monthlyInvestment: 5000,
      annualReturn: 0,
      years: 1,
    });
    expect(noReturn.maturityValue).toBe(60000);
  });
});
