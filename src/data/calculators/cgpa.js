export const CGPA_SCALES = [10, 4, 5, 7];

export const CGPA_DEFAULTS = {
  value: 7.5,
  direction: 'cgpa-to-percentage',
  scale: 10,
  formula: 'cbse',
  multiplier: 10,
  semesters: [{ sgpa: '', credits: '' }],
  source: 'Formzilo illustrative starting values; confirm institutional rules.',
  lastVerified: null,
};

export const CGPA_LIMITS = {
  value: { min: 0, max: 100, step: 0.01 },
  multiplier: { min: 0.01, max: 100, step: 0.01 },
  credits: { min: 0.01, max: 1000, step: 0.5 },
  cgpaDecimals: 4,
  percentageDecimals: 2,
  source: 'Formzilo input bounds; grading rules must be confirmed with the institution.',
  lastVerified: null,
};

export const CGPA_FORMULAS = {
  cbse: {
    label: 'CBSE (CGPA × 9.5)',
    multiplier: 9.5,
    equations: { 'cgpa-to-percentage': 'percentage = CGPA × 9.5', 'percentage-to-cgpa': 'CGPA = percentage ÷ 9.5' },
    source: 'https://www.cbse.gov.in/',
    lastVerified: null,
  },
  simple: {
    label: 'Simple multiplier (CGPA × 10)',
    multiplier: 10,
    equations: { 'cgpa-to-percentage': 'percentage = CGPA × 10', 'percentage-to-cgpa': 'CGPA = percentage ÷ 10' },
    source: 'User-selected illustrative formula',
    lastVerified: null,
  },
  vtu: {
    label: 'VTU style ((CGPA − 0.75) × 10)',
    multiplier: 10,
    offset: 0.75,
    equations: { 'cgpa-to-percentage': 'percentage = (CGPA − 0.75) × 10', 'percentage-to-cgpa': 'CGPA = (percentage ÷ 10) + 0.75' },
    source: 'https://vtu.ac.in/',
    lastVerified: null,
  },
  custom: {
    label: 'Custom multiplier',
    multiplier: 10,
    source: 'User supplied',
    lastVerified: null,
  },
};
