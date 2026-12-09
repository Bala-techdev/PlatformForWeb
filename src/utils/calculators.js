import { AGE_LIMITS } from '../data/calculators/age.js';
import { CGPA_FORMULAS, CGPA_LIMITS, CGPA_SCALES } from '../data/calculators/cgpa.js';
import { EDUCATION_LOAN_LIMITS } from '../data/calculators/educationLoan.js';
import { SALARY_DATA, SALARY_LIMITS } from '../data/calculators/salary.js';
import { SIP_LIMITS } from '../data/calculators/sip.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const isWithin = (value, limits) => value >= limits.min && value <= limits.max;

export function parseIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return null;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
    ? date
    : null;
}

function daysInMonth(year, monthIndex) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

function addYearsClamped(date, years) {
  const year = date.getUTCFullYear() + years;
  const month = date.getUTCMonth();
  return new Date(Date.UTC(year, month, Math.min(date.getUTCDate(), daysInMonth(year, month))));
}

function addDays(date, days) {
  return new Date(date.getTime() + days * DAY_MS);
}

function toIsoDate(date) {
  return date.toISOString().slice(0, 10);
}

export function calculateAgeEligibility({
  dateOfBirth,
  cutoffDate,
  lowerAge,
  upperAge,
  relaxationYears = 0,
}) {
  const birth = parseIsoDate(dateOfBirth);
  const cutoff = parseIsoDate(cutoffDate);
  const min = Number(lowerAge);
  const upper = Number(upperAge);
  const relaxation = Number(relaxationYears);
  const max = upper + relaxation;
  if (!birth || !cutoff || birth > cutoff) throw new RangeError('Enter valid dates; birth date cannot follow the cut-off.');
  if (!Number.isFinite(min) || !Number.isFinite(upper) || !Number.isFinite(relaxation) ||
    !isWithin(min, AGE_LIMITS.age) || !isWithin(upper, AGE_LIMITS.age) ||
    !isWithin(relaxation, AGE_LIMITS.relaxation) || max < min) {
    throw new RangeError('Age limits must be valid non-negative numbers, with the upper limit not below the lower limit.');
  }

  let years = cutoff.getUTCFullYear() - birth.getUTCFullYear();
  let months = cutoff.getUTCMonth() - birth.getUTCMonth();
  let days = cutoff.getUTCDate() - birth.getUTCDate();
  if (days < 0) {
    months -= 1;
    days += daysInMonth(cutoff.getUTCFullYear(), cutoff.getUTCMonth() - 1);
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const earliest = addDays(addYearsClamped(cutoff, -(Math.floor(max) + 1)), 1);
  const latest = addYearsClamped(cutoff, -Math.ceil(min));
  const isEligible = birth >= earliest && birth <= latest;
  const limitCrossingDate = addYearsClamped(birth, Math.floor(max) + 1);
  const remainingDays = Math.ceil((limitCrossingDate - cutoff) / DAY_MS);
  const remainingMonths = remainingDays > 0
    ? Math.max(
      0,
      (limitCrossingDate.getUTCFullYear() - cutoff.getUTCFullYear()) * 12 +
        limitCrossingDate.getUTCMonth() - cutoff.getUTCMonth() -
        (limitCrossingDate.getUTCDate() < cutoff.getUTCDate() ? 1 : 0)
    )
    : 0;

  return {
    age: { years, months, days },
    isEligible,
    relaxationYears: Number(relaxationYears),
    earliestEligibleDob: toIsoDate(earliest),
    latestEligibleDob: toIsoDate(latest),
    limitCrossingDate: toIsoDate(limitCrossingDate),
    remainingDays,
    remainingMonths,
  };
}

export function calculateCgpaConversion({
  value,
  direction = 'cgpa-to-percentage',
  scale = 10,
  formula = 'cbse',
  multiplier = 10,
  offset = CGPA_FORMULAS.vtu.offset,
  semesters = [],
}) {
  const numericScale = Number(scale);
  const numericValue = Number(value);
  const factor = Number(multiplier);
  const selectedOffset = Number(offset);
  if (!CGPA_SCALES.includes(numericScale)) throw new RangeError('Choose a supported grading scale.');
  if (!CGPA_FORMULAS[formula] || !Number.isFinite(factor) ||
    !isWithin(factor, CGPA_LIMITS.multiplier) || !Number.isFinite(selectedOffset)) {
    throw new RangeError('Formula values must be valid numbers.');
  }

  const weighted = semesters.reduce(
    (result, semester) => {
      const sgpa = Number(semester.sgpa);
      const credits = Number(semester.credits);
      if (!Number.isFinite(sgpa) || !isWithin(sgpa, { ...CGPA_LIMITS.value, max: numericScale }) ||
        !Number.isFinite(credits) || !isWithin(credits, CGPA_LIMITS.credits)) {
        throw new RangeError('Each semester needs an SGPA within the selected scale and positive credits.');
      }
      result.points += sgpa * credits;
      result.credits += credits;
      return result;
    },
    { points: 0, credits: 0 }
  );
  const cgpa = weighted.credits ? weighted.points / weighted.credits : null;
  const inputValue = cgpa === null ? numericValue : cgpa;
  if (!Number.isFinite(inputValue) ||
    (direction === 'cgpa-to-percentage' && !isWithin(inputValue, { ...CGPA_LIMITS.value, max: numericScale })) ||
    (direction === 'percentage-to-cgpa' && !isWithin(inputValue, CGPA_LIMITS.value)) ||
    !['cgpa-to-percentage', 'percentage-to-cgpa'].includes(direction)) {
    throw new RangeError('Enter a value within the selected scale.');
  }

  const toPercentage = (score) => {
    if (formula === 'cbse') return score * 9.5;
    if (formula === 'vtu') return (score - selectedOffset) * 10;
    return score * factor;
  };
  const toCgpa = (percentage) => {
    if (formula === 'cbse') return percentage / 9.5;
    if (formula === 'vtu') return percentage / 10 + selectedOffset;
    return percentage / factor;
  };
  const percentage = cgpa !== null
    ? toPercentage(inputValue)
    : direction === 'cgpa-to-percentage'
      ? toPercentage(inputValue)
      : inputValue;
  const convertedCgpa = cgpa !== null
    ? inputValue
    : direction === 'percentage-to-cgpa'
      ? toCgpa(inputValue)
      : inputValue;
  if (formula === 'vtu' && direction === 'cgpa-to-percentage' && percentage < 0) {
    throw new RangeError('This formula is not defined as a non-negative percentage below its offset.');
  }
  if (convertedCgpa > numericScale) {
    throw new RangeError('The selected formula produces a CGPA above the selected scale.');
  }

  return {
    cgpa: Number(convertedCgpa.toFixed(CGPA_LIMITS.cgpaDecimals)),
    percentage: Number((direction === 'percentage-to-cgpa' ? inputValue : percentage).toFixed(CGPA_LIMITS.percentageDecimals)),
    weightedCgpa: cgpa === null ? null : Number(cgpa.toFixed(CGPA_LIMITS.cgpaDecimals)),
    totalCredits: weighted.credits,
    semesterRows: semesters.map((semester, index) => ({
      semester: index + 1,
      sgpa: Number(semester.sgpa),
      credits: Number(semester.credits),
      creditPoints: Number((Number(semester.sgpa) * Number(semester.credits)).toFixed(CGPA_LIMITS.cgpaDecimals)),
    })),
  };
}

function createAmortization(balance, monthlyRate, months, extraPayment = 0) {
  if (balance <= 0 || months <= 0) return { emi: 0, rows: [], totalInterest: 0 };
  const emi = monthlyRate === 0
    ? balance / months
    : balance * monthlyRate * ((1 + monthlyRate) ** months) /
      (((1 + monthlyRate) ** months) - 1);
  let outstanding = balance;
  let totalInterest = 0;
  const rows = [];
  for (let month = 1; month <= months && outstanding > 0.005; month += 1) {
    const interest = outstanding * monthlyRate;
    const payment = Math.min(outstanding + interest, emi + extraPayment);
    const principal = payment - interest;
    outstanding = Math.max(0, outstanding - principal);
    totalInterest += interest;
    rows.push({
      month,
      payment: Number(payment.toFixed(2)),
      principal: Number(principal.toFixed(2)),
      interest: Number(interest.toFixed(2)),
      balance: Number(outstanding.toFixed(2)),
    });
  }
  return { emi: Number(emi.toFixed(2)), rows, totalInterest };
}

export function calculateEducationLoan({
  principal,
  annualRate,
  courseYears,
  moratoriumMonths,
  tenureYears,
  capitalizeInterest = false,
  processingFeePercent = 0,
  extraMonthlyPayment = 0,
}) {
  const amount = Number(principal);
  const annual = Number(annualRate);
  const course = Number(courseYears);
  const moratorium = Number(moratoriumMonths);
  const tenure = Number(tenureYears);
  const feePercent = Number(processingFeePercent);
  const extra = Number(extraMonthlyPayment);
  if (!Number.isFinite(amount) || !isWithin(amount, EDUCATION_LOAN_LIMITS.principal) ||
    !Number.isFinite(annual) || !isWithin(annual, EDUCATION_LOAN_LIMITS.annualRate) ||
    !Number.isFinite(course) || !isWithin(course, EDUCATION_LOAN_LIMITS.courseYears) ||
    !Number.isInteger(moratorium) || !isWithin(moratorium, EDUCATION_LOAN_LIMITS.moratoriumMonths) ||
    !Number.isFinite(tenure) || !isWithin(tenure, EDUCATION_LOAN_LIMITS.tenureYears) ||
    !Number.isFinite(feePercent) || !isWithin(feePercent, EDUCATION_LOAN_LIMITS.processingFeePercent) ||
    !Number.isFinite(extra) || !isWithin(extra, EDUCATION_LOAN_LIMITS.extraMonthlyPayment)) {
    throw new RangeError('Enter valid loan amount, rate, duration, tenure and fee values.');
  }

  const courseMonths = Math.round(course * 12);
  const deferMonths = courseMonths + moratorium;
  const monthlyRate = annual / 1200;
  const moratoriumInterest = amount * annual / 100 * deferMonths / 12;
  const openingBalance = amount + (capitalizeInterest ? moratoriumInterest : 0);
  const base = createAmortization(openingBalance, monthlyRate, Math.round(tenure * 12));
  const withExtra = createAmortization(openingBalance, monthlyRate, Math.round(tenure * 12), extra);
  const fee = amount * feePercent / 100;
  const totalInterest = moratoriumInterest + withExtra.totalInterest;
  const totalPaid = (capitalizeInterest ? 0 : moratoriumInterest) +
    withExtra.rows.reduce((sum, row) => sum + row.payment, 0) + fee;

  const moratoriumRows = Array.from({ length: deferMonths }, (_, index) => {
    const accrued = amount * annual / 100 / 12;
    const inCourse = index < courseMonths;
    return {
      month: index + 1,
      phase: inCourse ? 'Study period' : 'Post-course moratorium',
      payment: capitalizeInterest ? 0 : Number(accrued.toFixed(2)),
      principal: 0,
      interest: Number(accrued.toFixed(2)),
      balance: Number((amount + (capitalizeInterest ? accrued * (index + 1) : 0)).toFixed(2)),
    };
  });
  const repaymentRows = withExtra.rows.map((row, index) => ({
    ...row,
    month: deferMonths + index + 1,
    phase: 'Repayment',
  }));
  const savedInterest = Math.max(0, base.totalInterest - withExtra.totalInterest);
  return {
    emi: base.emi,
    monthlyPaymentWithPrepayment: withExtra.emi + extra,
    openingBalance: Number(openingBalance.toFixed(2)),
    moratoriumInterest: Number(moratoriumInterest.toFixed(2)),
    totalInterest: Number(totalInterest.toFixed(2)),
    processingFee: Number(fee.toFixed(2)),
    totalPayable: Number(totalPaid.toFixed(2)),
    monthsSaved: Math.max(0, base.rows.length - withExtra.rows.length),
    interestSaved: Number(savedInterest.toFixed(2)),
    schedule: [...moratoriumRows, ...repaymentRows],
    repaymentSchedule: withExtra.rows,
  };
}

export function calculateGovernmentSalary({
  basicPay,
  daPercent,
  cityClass,
  hraPercent,
  transportAllowance,
  npsPercent,
  otherDeductions,
  professionalTax,
  incomeTax,
}) {
  const basic = Number(basicPay);
  const daRate = Number(daPercent);
  const hraRate = Number(hraPercent);
  const ta = Number(transportAllowance);
  const npsRate = Number(npsPercent);
  const other = Number(otherDeductions);
  const profTax = Number(professionalTax);
  const income = Number(incomeTax);
  if ([basic, daRate, hraRate, ta, npsRate, other, profTax, income].some((value) => !Number.isFinite(value)) ||
    !SALARY_DATA.cityClasses.includes(cityClass) ||
    !isWithin(basic, SALARY_LIMITS.basicPay) ||
    [daRate, hraRate, npsRate].some((value) => !isWithin(value, SALARY_LIMITS.percentage)) ||
    !isWithin(ta, SALARY_LIMITS.monthlyAmount) ||
    !isWithin(other, SALARY_LIMITS.otherDeduction) ||
    !isWithin(profTax, SALARY_LIMITS.professionalTax) ||
    !isWithin(income, SALARY_LIMITS.incomeTax)) {
    throw new RangeError('Enter valid non-negative pay, percentage and deduction values.');
  }
  const da = basic * daRate / 100;
  const hra = basic * hraRate / 100;
  const gross = basic + da + hra + ta;
  const nps = (basic + da) * npsRate / 100;
  const deductions = nps + other + profTax + income;
  if (SALARY_LIMITS.preventNegativeNet && deductions > gross) {
    throw new RangeError('Total deductions cannot exceed gross pay.');
  }
  return {
    cityClass,
    basicPay: basic,
    da,
    hra,
    transportAllowance: ta,
    gross,
    nps,
    otherDeductions: other,
    professionalTax: profTax,
    incomeTax: income,
    totalDeductions: deductions,
    net: gross - deductions,
    annualGross: gross * 12,
    annualNet: (gross - deductions) * 12,
  };
}

export function calculateSip({
  monthlyInvestment,
  annualReturn,
  years,
  annualStepUp = 0,
  adjustForInflation = false,
  inflationRate = 5.5,
}) {
  const payment = Number(monthlyInvestment);
  const annual = Number(annualReturn);
  const duration = Number(years);
  const stepUp = Number(annualStepUp);
  const inflation = Number(inflationRate);
  if (!Number.isFinite(payment) || !isWithin(payment, SIP_LIMITS.monthlyInvestment) ||
    !Number.isFinite(annual) || annual < SIP_LIMITS.annualReturn.calculationMin || annual > SIP_LIMITS.annualReturn.max ||
    !Number.isInteger(duration) || !isWithin(duration, SIP_LIMITS.years) ||
    !Number.isFinite(stepUp) || !isWithin(stepUp, SIP_LIMITS.annualStepUp) ||
    (adjustForInflation && (!Number.isFinite(inflation) || !isWithin(inflation, SIP_LIMITS.inflationRate)))) {
    throw new RangeError('Enter valid monthly investment, return, duration and step-up values.');
  }
  const monthlyRate = annual / 1200;
  let balance = 0;
  let totalInvested = 0;
  const yearlyRows = [];
  let yearInvested = 0;
  for (let month = 1; month <= duration * 12; month += 1) {
    const year = Math.floor((month - 1) / 12);
    const contribution = payment * (1 + stepUp / 100) ** year;
    balance = (balance + contribution) * (1 + monthlyRate);
    totalInvested += contribution;
    yearInvested += contribution;
    if (month % 12 === 0) {
      yearlyRows.push({
        year: month / 12,
        invested: Number(totalInvested.toFixed(2)),
        yearContribution: Number(yearInvested.toFixed(2)),
        value: Number(balance.toFixed(2)),
        returns: Number((balance - totalInvested).toFixed(2)),
      });
      yearInvested = 0;
    }
  }
  const value = Number(balance.toFixed(2));
  return {
    totalInvested: Number(totalInvested.toFixed(2)),
    estimatedReturns: Number((value - totalInvested).toFixed(2)),
    maturityValue: value,
    inflationAdjustedValue: Number((adjustForInflation
      ? value / (1 + inflation / 100) ** duration
      : value).toFixed(2)),
    yearlyRows,
  };
}

export function formatIndianNumber(value, options = {}) {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
    ...options,
  }).format(Number(value) || 0);
}
