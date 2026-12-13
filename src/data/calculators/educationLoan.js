export const EDUCATION_LOAN_DATA = {
  source: 'Formzilo illustrative defaults; this is not a lender offer.',
  lastVerified: null,
  taxSource: 'https://www.incometax.gov.in/',
  taxLastVerified: null,
  repaymentFrequency: 'monthly',
  defaults: {
    principal: 1500000,
    annualRate: 10,
    courseYears: 4,
    moratoriumMonths: 12,
    tenureYears: 10,
    capitalizeInterest: false,
    processingFeePercent: 0,
    extraMonthlyPayment: 0,
  },
  note: 'The starting 10% rate and default tenure are illustrative starting values — replace them with your bank\'s sanction-letter terms.',
};

export const EDUCATION_LOAN_LIMITS = {
  principal: { min: 1, max: 100000000, step: 1000 },
  annualRate: { min: 0, max: 60, step: 0.01 },
  courseYears: { min: 1, max: 10, step: 0.5 },
  moratoriumMonths: { min: 0, max: 12, step: 1 },
  tenureYears: { min: 1, max: 40, step: 1 },
  processingFeePercent: { min: 0, max: 20, step: 0.01 },
  extraMonthlyPayment: { min: 0, max: 100000, step: 100 },
  source: 'Formzilo input bounds, not lender or regulatory limits.',
  lastVerified: null,
};
