export const SIP_DATA = {
  source: 'Formzilo scenario assumptions; no external source for the default values.',
  lastVerified: null,
  investorEducationSource: 'https://investor.sebi.gov.in/',
  illustrativeAnnualReturn: 10,
  illustrativeInflation: 5.5,
  defaults: {
    monthlyInvestment: 5000,
    years: 10,
    annualStepUp: 0,
    adjustForInflation: false,
  },
  note: 'Return and inflation rates are illustrative inputs, not forecasts or guarantees.',
};

export const SIP_LIMITS = {
  monthlyInvestment: { min: 1, max: 100000000, step: 100 },
  annualReturn: { min: 1, max: 30, calculationMin: 0, step: 0.1 },
  years: { min: 1, max: 40, step: 1 },
  annualStepUp: { min: 0, max: 50, step: 0.5 },
  inflationRate: { min: 0, max: 30, step: 0.1 },
  source: 'Formzilo input bounds for illustrative scenarios, not investment guidance.',
  lastVerified: null,
};
