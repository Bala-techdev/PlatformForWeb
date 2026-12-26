import { useRef } from 'react';
import { trackTool } from '../utils/analytics.js';
import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { DiscoveryLink as Link } from './DiscoveryLink.jsx';
import { ArrowRight, BookOpen, Copy, Download, RotateCcw, Share2, Trash2 } from 'lucide-react';
import { SeoHead } from './SeoHead.jsx';
import { ToolPageLayout } from './ToolPageLayout.jsx';
import { PageVisualGuide } from './PageVisualDiagrams.jsx';
import { useLanguage } from '../hooks/useLanguage.js';
import { AGE_CATEGORIES, AGE_DEFAULTS, AGE_LIMITS, AGE_PRESETS } from '../data/calculators/age.js';
import { CGPA_DEFAULTS, CGPA_FORMULAS, CGPA_LIMITS, CGPA_SCALES } from '../data/calculators/cgpa.js';
import { EDUCATION_LOAN_DATA, EDUCATION_LOAN_LIMITS } from '../data/calculators/educationLoan.js';
import { SALARY_DATA, SALARY_LIMITS } from '../data/calculators/salary.js';
import { SIP_DATA, SIP_LIMITS } from '../data/calculators/sip.js';
import { CALCULATOR_TOOLS } from '../data/calculators/index.js';
import { calculatorUi } from '../data/calculators/ui.js';
import { CALCULATOR_EDITORIAL } from '../data/calculators/editorial.js';
import { SITE_ORIGIN } from '../config/siteConfig.js';
import { readCompatStorage, removeCompatStorage, writeCompatStorage } from '../utils/localStorageCompat.js';
import {
  calculateAgeEligibility,
  calculateCgpaConversion,
  calculateEducationLoan,
  calculateGovernmentSalary,
  calculateSip,
  formatIndianNumber,
} from '../utils/calculators.js';
import { triggerBlobDownload } from '../utils/download.js';

const TYPE_CONFIG = {
  'age-eligibility': {
    title: 'Exam Age Eligibility Calculator',
    seoTitle: 'Exam Age Eligibility Calculator Free – Cut-Off Date Check',
    description:
      'Check exact age in years, months, and days on any exam cut-off date free in your browser. No uploads, instant DOB eligibility window.',
    route: '/age-eligibility-calculator',
  },
  cgpa: {
    title: 'CGPA to Percentage Converter',
    description: 'Convert CGPA and percentage scores accurately with selectable 10-point or 4-point grading scales, university formulas, and credit weighting.',
    route: '/cgpa-to-percentage-calculator',
  },
  'education-loan': {
    title: 'Education Loan EMI Calculator',
    description: 'Calculate estimated monthly education loan EMI, simple moratorium interest, year-wise repayment schedules, and optional prepayment savings locally.',
    route: '/education-loan-emi-calculator',
  },
  'government-salary': {
    title: 'Government Job In-Hand Salary Calculator',
    description: 'Estimate 7th CPC government basic pay, DA and HRA city allowances, NPS employee contributions, deductions, and monthly net take-home pay locally.',
    route: '/government-salary-calculator',
  },
  sip: {
    title: 'Beginner SIP Calculator',
    description: 'Plan systematic monthly investments with annual step-up percentages, illustrative maturity totals, and optional inflation-adjusted estimates.',
    route: '/sip-calculator',
  },
};

const AGE_DEFAULT_PRESET = AGE_PRESETS.find((item) => item.id === AGE_DEFAULTS.presetId) || AGE_PRESETS[0];

const AGE_BASELINE_NOTE = 'Standard baseline rules shown — always confirm exact cut-off dates and post-specific limits in the active official notification.';

const AGE_BASELINE_ROWS = [
  { exam: 'UPSC CSE', window: '21–32 yrs' },
  { exam: 'SSC CGL', window: '18–30 yrs' },
  { exam: 'IBPS PO', window: '20–30 yrs' },
  { exam: 'RRB NTPC', window: '18–33 yrs' },
  { exam: 'TNPSC Group 4', window: '18–32 yrs' },
  { exam: 'NEET UG', window: 'Min 17 yrs, no upper limit' },
];

const AGE_RELAXATION_ROWS = [
  { category: 'OBC-NCL', relaxation: '+3 yrs' },
  { category: 'SC/ST', relaxation: '+5 yrs' },
  { category: 'PwBD Gen', relaxation: '+10 yrs' },
];

const AGE_SOURCE_LINKS = [
  { label: 'UPSC Official Portal', href: 'https://upsc.gov.in/' },
  { label: 'SSC Official Portal', href: 'https://ssc.gov.in/' },
  { label: 'IBPS Official Portal', href: 'https://www.ibps.in/' },
  { label: 'RRB Official Portal', href: 'https://www.rrbcdg.gov.in/' },
  { label: 'TNPSC Official Portal', href: 'https://www.tnpsc.gov.in/' },
  { label: 'NTA NEET Official Portal', href: 'https://neet.nta.nic.in/' },
];

const SALARY_REFERENCE_ROWS = ['1', '4', '6', '7', '10'].map((level) => {
  const entry = SALARY_DATA.payMatrix.find((item) => item.level === level);
  return { level, basic: entry?.basic ?? 0 };
});

const CGPA_SAMPLE = 7.5;

const CGPA_REFERENCE_ROWS = [
  { name: 'CBSE', formula: 'CGPA × 9.5', sample: CGPA_SAMPLE * CGPA_FORMULAS.cbse.multiplier },
  { name: 'Anna University / Standard 10-Point', formula: 'CGPA × 10', sample: CGPA_SAMPLE * CGPA_FORMULAS.simple.multiplier },
  { name: 'VTU', formula: '(CGPA − 0.75) × 10', sample: (CGPA_SAMPLE - CGPA_FORMULAS.vtu.offset) * CGPA_FORMULAS.vtu.multiplier },
  { name: 'Custom Multiplier', formula: 'CGPA × your multiplier', sample: CGPA_SAMPLE * CGPA_FORMULAS.custom.multiplier },
];

const DEFAULTS = {
  'age-eligibility': {
    dateOfBirth: '',
    cutoffDate: AGE_DEFAULTS.cutoffDate,
    presetId: AGE_DEFAULTS.presetId,
    category: AGE_DEFAULTS.category,
    lowerAge: AGE_DEFAULT_PRESET.lowerAge,
    upperAge: AGE_DEFAULT_PRESET.upperAge,
    customRelaxation: AGE_DEFAULTS.customRelaxation,
    extraRelaxation: AGE_DEFAULTS.extraRelaxation,
  },
  cgpa: { ...CGPA_DEFAULTS },
  'education-loan': {
    ...EDUCATION_LOAN_DATA.defaults,
  },
  'government-salary': {
    ...SALARY_DATA.defaults,
    basicPay: SALARY_DATA.payMatrix[0].basic,
    daPercent: SALARY_DATA.daPercent,
    hraPercent: SALARY_DATA.hraPercent[SALARY_DATA.defaults.cityClass],
    transportAllowance: SALARY_DATA.transportAllowance[SALARY_DATA.defaults.cityClass],
    npsPercent: SALARY_DATA.npsPercent,
    otherDeductions: SALARY_DATA.defaultOtherDeductions,
  },
  sip: {
    annualReturn: SIP_DATA.illustrativeAnnualReturn,
    ...SIP_DATA.defaults,
    inflationRate: SIP_DATA.illustrativeInflation,
  },
};

const FIELD_LABELS = {
  dateOfBirth: 'Date of birth',
  cutoffDate: 'Cut-off date',
  presetId: 'Exam preset',
  category: 'Category',
  lowerAge: 'Minimum age',
  upperAge: 'Maximum age',
  extraRelaxation: 'Extra relaxation',
  customRelaxation: 'Custom category relaxation',
  value: 'Conversion value',
  direction: 'Conversion direction',
  scale: 'Grading scale',
  formula: 'Formula',
  multiplier: 'Custom multiplier',
  semesters: 'Semester SGPA and credits',
  principal: 'Loan amount',
  annualRate: 'Annual interest rate',
  courseYears: 'Course duration',
  moratoriumMonths: 'Moratorium after course',
  tenureYears: 'Repayment tenure',
  capitalizeInterest: 'Moratorium interest handling',
  processingFeePercent: 'Processing fee',
  extraMonthlyPayment: 'Extra monthly payment',
  level: 'Pay level',
  basicPay: 'Basic pay',
  daPercent: 'DA',
  cityClass: 'City class',
  hraPercent: 'HRA',
  transportAllowance: 'Transport allowance',
  npsPercent: 'NPS',
  otherDeductions: 'Other deductions',
  professionalTax: 'Professional tax',
  incomeTax: 'Income tax withholding',
  salaryPreset: 'Post example',
  monthlyInvestment: 'Monthly contribution',
  annualReturn: 'Annual return assumption',
  years: 'Duration',
  annualStepUp: 'Annual step-up',
  inflationRate: 'Inflation assumption',
  adjustForInflation: 'Inflation adjustment',
};

const money = (value) => `₹${formatIndianNumber(value)}`;

function getMessages(language) {
  return calculatorUi[language] || calculatorUi.en;
}

function readInitialState(type) {
  const defaults = DEFAULTS[type];
  if (typeof window === 'undefined') return defaults;
  let saved = {};
  try {
    saved = JSON.parse(
      readCompatStorage(`formzilo.calculator.${type}`, `examsnap.calculator.${type}`) || '{}'
    );
  } catch {
    saved = {};
  }
  const params = new URLSearchParams(window.location.search);
  const shared = {};
  for (const key of Object.keys(defaults)) {
    if (!params.has(key)) continue;
    const raw = params.get(key);
    try {
      shared[key] = Array.isArray(defaults[key]) ? JSON.parse(raw) : raw;
    } catch {
      shared[key] = defaults[key];
    }
  }
  return { ...defaults, ...saved, ...shared };
}

function InputField({
  id,
  label,
  value,
  onChange,
  type = 'number',
  min,
  max,
  step,
  options,
  hint,
  disabled = false,
}) {
  const classes =
    'mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-slate-100 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:disabled:bg-slate-800';
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-800 dark:text-slate-200">
        {label}
      </label>
      {options ? (
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={classes}
          disabled={disabled}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          type={type}
          value={value}
          onChange={(event) => onChange(type === 'checkbox' ? event.target.checked : event.target.value)}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          className={type === 'checkbox'
            ? 'mt-2 h-5 w-5 accent-indigo-600'
            : classes}
        />
      )}
      {hint ? <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{hint}</p> : null}
    </div>
  );
}

function RangeField({ id, label, value, onChange, min, max, step = 1, unit = '' }) {
  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <label htmlFor={`${id}-number`} className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {label}
        </label>
        <span className="text-sm font-semibold tabular-nums text-indigo-700 dark:text-indigo-300">
          {value}{unit}
        </span>
      </div>
      <input
        id={`${id}-range`}
        aria-label={`${label} slider`}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-3 min-h-[32px] w-full accent-indigo-600"
      />
      <input
        id={`${id}-number`}
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
      />
    </div>
  );
}

function CheckField({ id, label, checked, onChange }) {
  return (
    <label htmlFor={id} className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm text-slate-800 dark:text-slate-200">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-5 w-5 accent-indigo-600"
      />
      <span>{label}</span>
    </label>
  );
}

function Notice({ children, tone = 'amber' }) {
  const colors = tone === 'blue'
    ? 'border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200'
    : 'border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200';
  return <p className={`rounded-xl border px-4 py-3 text-sm leading-relaxed ${colors}`}>{children}</p>;
}

function ResultCards({ items }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <article key={item.label} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
          <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</h3>
          <p className="mt-1.5 break-words text-lg font-bold tabular-nums text-slate-900 dark:text-white">{item.value}</p>
        </article>
      ))}
    </div>
  );
}

function DataTable({ caption, columns, rows, single = false }) {
  if (!rows.length) return null;
  const table = (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-left text-xs sm:text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {columns.map((column) => <th key={column.key} scope="col" className="px-3 py-2.5 font-semibold">{column.label}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {rows.map((row, index) => (
            <tr key={row.id || index}>
              {columns.map((column) => (
                <td key={column.key} className="px-3 py-2.5 text-slate-700 dark:text-slate-300">
                  {column.render ? column.render(row[column.key], row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  if (single) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
        <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">{caption}</h2>
        {table}
      </section>
    );
  }
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
      <h2 className="mb-3 text-base font-bold text-slate-900 dark:text-white">{caption}</h2>
      <details className="md:hidden">
        <summary className="flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-indigo-700 dark:text-indigo-300">
          {caption}
        </summary>
        {table}
      </details>
      <div className="hidden md:block">{table}</div>
    </section>
  );
}

function BarChart({ items, label }) {
  const max = Math.max(1, ...items.map((item) => (Number(item.value) || 0) + (Number(item.secondaryValue) || 0)));
  const chartItems = items.slice(-10);
  return (
    <svg role="img" aria-label={label} viewBox="0 0 360 170" className="h-44 w-full">
      <title>{label}</title>
      <line x1="25" y1="140" x2="345" y2="140" stroke="currentColor" opacity=".3" />
      {chartItems.map((item, index) => {
        const width = Math.min(28, 260 / chartItems.length);
        const gap = (300 - width * chartItems.length) / (chartItems.length + 1);
        const baseHeight = Math.max(0, ((Number(item.value) || 0) / max) * 112);
        const secondaryHeight = Math.max(0, ((Number(item.secondaryValue) || 0) / max) * 112);
        const x = 30 + gap + index * (width + gap);
        const y = 140 - baseHeight - secondaryHeight;
        return (
          <g key={`${item.label}-${index}`}>
            <rect x={x} y={140 - baseHeight} width={width} height={Math.max(1, baseHeight)} rx="2" fill={index === chartItems.length - 1 ? '#4f46e5' : '#818cf8'} />
            {secondaryHeight ? <rect x={x} y={y} width={width} height={secondaryHeight} rx="2" fill="#10b981" /> : null}
            <text x={x + width / 2} y="158" textAnchor="middle" fontSize="9" fill="currentColor">{String(item.label).slice(0, 7)}</text>
          </g>
        );
      })}
    </svg>
  );
}

function LineChart({ items, label }) {
  const sampled = items.length > 24 ? items.filter((_, index) => index % Math.ceil(items.length / 24) === 0 || index === items.length - 1) : items;
  const max = Math.max(1, ...sampled.map((item) => Number(item.value) || 0));
  const points = sampled.map((item, index) => {
    const x = 20 + (index / Math.max(1, sampled.length - 1)) * 320;
    const y = 135 - ((Number(item.value) || 0) / max) * 110;
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg role="img" aria-label={label} viewBox="0 0 360 160" className="h-44 w-full">
      <title>{label}</title>
      <line x1="20" y1="140" x2="340" y2="140" stroke="currentColor" opacity=".3" />
      <polyline points={points} fill="none" stroke="#4f46e5" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      {sampled.length ? <circle cx={340} cy={135 - ((Number(sampled.at(-1).value) || 0) / max) * 110} r="4" fill="#4f46e5" /> : null}
    </svg>
  );
}

function DonutChart({ items, label }) {
  const total = items.reduce((sum, item) => sum + Math.max(0, Number(item.value) || 0), 0);
  const circumference = 2 * Math.PI * 45;
  let offset = 0;
  const colors = ['#4f46e5', '#10b981', '#f59e0b', '#0ea5e9'];
  return (
    <svg role="img" aria-label={label} viewBox="0 0 160 160" className="mx-auto h-40 w-40">
      <title>{label}</title>
      <circle cx="80" cy="80" r="45" fill="none" stroke="#e2e8f0" strokeWidth="22" />
      {items.map((item, index) => {
        const length = total ? (Math.max(0, Number(item.value) || 0) / total) * circumference : 0;
        const circle = (
          <circle
            key={item.label}
            cx="80"
            cy="80"
            r="45"
            fill="none"
            stroke={colors[index % colors.length]}
            strokeWidth="22"
            strokeDasharray={`${length} ${circumference - length}`}
            strokeDashoffset={-offset}
            transform="rotate(-90 80 80)"
          />
        );
        offset += length;
        return circle;
      })}
      <text x="80" y="77" textAnchor="middle" fontSize="11" fill="currentColor">Total</text>
      <text x="80" y="94" textAnchor="middle" fontSize="10" fill="currentColor">{items.length} values</text>
    </svg>
  );
}

function AgeTimeline({ age, lower, upper, label }) {
  const span = Math.max(1, upper - lower);
  const position = Math.max(0, Math.min(100, ((age - lower) / span) * 100));
  return (
    <svg role="img" aria-label={label} viewBox="0 0 360 90" className="h-24 w-full">
      <title>{label}</title>
      <rect x="25" y="34" width="310" height="18" rx="9" fill="#cbd5e1" />
      <rect x="25" y="34" width="310" height="18" rx="9" fill="#10b981" opacity=".8" />
      <circle cx={25 + 310 * position / 100} cy="43" r="11" fill="#4f46e5" stroke="white" strokeWidth="3" />
      <text x="25" y="75" fontSize="11" fill="currentColor">Min {lower}</text>
      <text x="335" y="75" textAnchor="end" fontSize="11" fill="currentColor">Max {upper}</text>
    </svg>
  );
}

function ChartCard({ title, children, description }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
      <h2 className="text-base font-bold text-slate-900 dark:text-white">{title}</h2>
      <div className="mt-3 text-slate-700 dark:text-slate-200">{children}</div>
      <p className="sr-only">{description}</p>
    </section>
  );
}

function buildResult(type, state) {
  if (type === 'age-eligibility') {
    if (!state.dateOfBirth) return { result: null, error: '' };
    const preset = AGE_PRESETS.find((item) => item.id === state.presetId);
    const categoryRelaxation = state.category === 'custom'
      ? Number(state.customRelaxation)
      : Number(preset?.relaxations[state.category] || 0);
    return {
      result: calculateAgeEligibility({
        dateOfBirth: state.dateOfBirth,
        cutoffDate: state.cutoffDate,
        lowerAge: state.lowerAge,
        upperAge: state.upperAge,
        relaxationYears: categoryRelaxation + Number(state.extraRelaxation || 0),
      }),
      error: '',
    };
  }
  if (type === 'cgpa') {
    const hasAnySemester = state.semesters.some((item) => item.sgpa !== '' || item.credits !== '');
    if (hasAnySemester && state.semesters.some((item) => item.sgpa === '' || item.credits === '')) {
      throw new RangeError('Complete both SGPA and credits for every semester, or leave the optional rows blank.');
    }
    return {
      result: calculateCgpaConversion({
        value: state.value,
        direction: state.direction,
        scale: state.scale,
        formula: state.formula,
        multiplier: state.multiplier,
        offset: CGPA_FORMULAS.vtu.offset,
        semesters: hasAnySemester ? state.semesters : [],
      }),
      error: '',
    };
  }
  if (type === 'education-loan') {
    return {
      result: calculateEducationLoan({
        principal: state.principal,
        annualRate: state.annualRate,
        courseYears: state.courseYears,
        moratoriumMonths: state.moratoriumMonths,
        tenureYears: state.tenureYears,
        capitalizeInterest: state.capitalizeInterest,
        processingFeePercent: state.processingFeePercent,
        extraMonthlyPayment: state.extraMonthlyPayment,
      }),
      error: '',
    };
  }
  if (type === 'government-salary') {
    return {
      result: calculateGovernmentSalary({
        basicPay: state.basicPay,
        daPercent: state.daPercent,
        cityClass: state.cityClass,
        hraPercent: state.hraPercent,
        transportAllowance: state.transportAllowance,
        npsPercent: state.npsPercent,
        otherDeductions: state.otherDeductions,
        professionalTax: state.professionalTax,
        incomeTax: state.incomeTax,
      }),
      error: '',
    };
  }
  return {
    result: calculateSip(state),
    error: '',
  };
}

function getSummary(type, result, state, m) {
  if (!result) return [];
  if (type === 'age-eligibility') {
    const verdict = result.isEligible ? m.eligible : m.notEligible;
    const remaining = result.remainingDays > 0
      ? `${result.remainingMonths} months, ${result.remainingDays} days`
      : `Limit crossed on ${result.limitCrossingDate}`;
    return [
      { label: m.ageVerdict, value: verdict },
      { label: m.exactAge, value: `${result.age.years} years, ${result.age.months} months, ${result.age.days} days` },
      { label: m.ageRelaxation, value: `${result.relaxationYears} years` },
      { label: m.earliestDob, value: result.earliestEligibleDob },
      { label: m.latestDob, value: result.latestEligibleDob },
      { label: m.timeRemaining, value: remaining },
    ];
  }
  if (type === 'cgpa') {
    return [
      { label: m.cgpa, value: result.cgpa },
      { label: m.percentage, value: `${result.percentage}%` },
      ...(result.weightedCgpa === null ? [] : [{ label: m.semesterList, value: `${result.totalCredits} ${m.credits}` }]),
    ];
  }
  if (type === 'education-loan') {
    return [
      { label: m.emi, value: money(result.emi) },
      { label: m.totalInterest, value: money(result.totalInterest) },
      { label: m.totalPayable, value: money(result.totalPayable) },
      { label: m.moratoriumInterest, value: money(result.moratoriumInterest) },
      { label: m.repaymentBalance, value: money(result.openingBalance) },
      { label: m.interestSaved, value: money(result.interestSaved) },
      { label: m.monthsSaved, value: `${result.monthsSaved} ${m.month}` },
    ];
  }
  if (type === 'government-salary') {
    return [
      { label: m.gross, value: money(result.gross) },
      { label: m.net, value: money(result.net) },
      { label: m.annualGross, value: money(result.annualGross) },
      { label: m.annualNet, value: money(result.annualNet) },
      { label: m.hra, value: money(result.hra) },
      { label: m.nps, value: money(result.nps) },
    ];
  }
  return [
    { label: m.invested, value: money(result.totalInvested) },
    { label: m.returns, value: money(result.estimatedReturns) },
    { label: m.maturity, value: money(result.maturityValue) },
    ...(state.adjustForInflation ? [{ label: m.realValue, value: money(result.inflationAdjustedValue) }] : []),
  ];
}

function getTableData(type, result, state, m) {
  if (!result) return null;
  if (type === 'age-eligibility') {
    return {
      columns: [{ key: 'label', label: 'Item' }, { key: 'value', label: 'Value' }],
      rows: [
        { label: m.dateOfBirth, value: state.dateOfBirth },
        { label: m.cutoffDate, value: state.cutoffDate },
        { label: m.exactAge, value: `${result.age.years}y ${result.age.months}m ${result.age.days}d` },
        { label: m.earliestDob, value: result.earliestEligibleDob },
        { label: m.latestDob, value: result.latestEligibleDob },
        { label: m.ageRelaxation, value: `${result.relaxationYears} years` },
      ],
    };
  }
  if (type === 'cgpa') {
    const rows = [{
      semester: 'Overall',
      sgpa: result.cgpa,
      credits: result.totalCredits || '—',
      creditPoints: `${result.percentage}%`,
    }];
    return {
      columns: [
        { key: 'semester', label: m.semester },
        { key: 'sgpa', label: m.cgpa },
        { key: 'credits', label: m.credits },
        { key: 'creditPoints', label: m.percentage },
      ],
      rows: [...result.semesterRows.map((row) => ({
        semester: `${m.semester} ${row.semester}`,
        sgpa: row.sgpa,
        credits: row.credits,
        creditPoints: row.creditPoints,
      })), ...rows],
    };
  }
  if (type === 'government-salary') {
    const values = [
      [m.basicPay, result.basicPay],
      [m.da, result.da],
      [m.hra, result.hra],
      [m.transport, result.transportAllowance],
      [m.gross, result.gross],
      [m.nps, result.nps],
      [m.deductions, result.otherDeductions],
      [m.professionalTax, result.professionalTax],
      [m.incomeTax, result.incomeTax],
      [m.net, result.net],
      [m.annualGross, result.annualGross],
      [m.annualNet, result.annualNet],
    ];
    return {
      columns: [{ key: 'component', label: 'Component' }, { key: 'amount', label: 'Amount' }],
      rows: values.map(([component, amount]) => ({ component, amount: money(amount) })),
    };
  }
  if (type === 'sip') {
    return {
      columns: [
        { key: 'year', label: m.year },
        { key: 'yearContribution', label: 'Contribution this year' },
        { key: 'invested', label: m.invested },
        { key: 'value', label: m.maturity },
        { key: 'returns', label: m.returns },
      ],
      rows: result.yearlyRows.map((row) => ({
        ...row,
        yearContribution: money(row.yearContribution),
        invested: money(row.invested),
        value: money(row.value),
        returns: money(row.returns),
      })),
    };
  }
  return {
    columns: [
      { key: 'item', label: 'Loan schedule summary' },
      { key: 'amount', label: 'Amount' },
    ],
    rows: [
      { item: m.repaymentBalance, amount: money(result.openingBalance) },
      { item: m.emi, amount: money(result.emi) },
      { item: m.moratoriumInterest, amount: money(result.moratoriumInterest) },
      { item: m.totalInterest, amount: money(result.totalInterest) },
      { item: m.totalPayable, amount: money(result.totalPayable) },
      { item: m.interestSaved, amount: money(result.interestSaved) },
      { item: m.monthsSaved, amount: String(result.monthsSaved) },
    ],
  };
}

function CalculatorForm({ type, state, setValue, m }) {
  if (type === 'age-eligibility') {
    const preset = AGE_PRESETS.find((item) => item.id === state.presetId);
    const relaxation = state.category === 'custom'
      ? Number(state.customRelaxation)
      : Number(preset?.relaxations[state.category] || 0);
    return (
      <>
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            id="age-preset"
            label={m.preset}
            value={state.presetId}
            onChange={(value) => {
              const next = AGE_PRESETS.find((item) => item.id === value);
              setValue({
                presetId: value,
                lowerAge: next?.lowerAge ?? 18,
                upperAge: next?.upperAge ?? AGE_LIMITS.age.max,
                category: 'general',
              });
            }}
            options={[
              ...AGE_PRESETS.map((item) => ({ value: item.id, label: item.label })),
              { value: 'custom', label: m.customPreset },
            ]}
          />
          <InputField
            id="age-category"
            label={m.category}
            value={state.category}
            onChange={(value) => setValue({ category: value })}
            options={AGE_CATEGORIES.map((item) => ({ value: item.id, label: item.label }))}
          />
          <InputField
            id="age-dob"
            label={m.dateOfBirth}
            type="date"
            value={state.dateOfBirth}
            onChange={(value) => setValue({ dateOfBirth: value })}
            max={state.cutoffDate}
          />
          <InputField
            id="age-cutoff"
            label={m.cutoffDate}
            type="date"
            value={state.cutoffDate}
            onChange={(value) => setValue({ cutoffDate: value })}
          />
          <InputField
            id="age-lower"
            label={m.lowerAge}
            value={state.lowerAge}
            onChange={(value) => setValue({ lowerAge: value })}
            min={AGE_LIMITS.age.min}
            max={AGE_LIMITS.age.max}
            step={AGE_LIMITS.age.step}
          />
          <InputField
            id="age-upper"
            label={m.upperAge}
            value={state.upperAge}
            onChange={(value) => setValue({ upperAge: value })}
            min={AGE_LIMITS.age.min}
            max={AGE_LIMITS.age.max}
            step={AGE_LIMITS.age.step}
          />
          {state.category === 'custom' ? (
            <InputField
              id="age-custom-relaxation"
                label={m.customRelaxation}
              value={state.customRelaxation}
              onChange={(value) => setValue({ customRelaxation: value })}
              min={AGE_LIMITS.relaxation.min}
              max={AGE_LIMITS.relaxation.max}
              step={AGE_LIMITS.relaxation.step}
            />
          ) : null}
          <InputField
            id="age-extra"
            label={m.relaxation}
            value={state.extraRelaxation}
            onChange={(value) => setValue({ extraRelaxation: value })}
            min={AGE_LIMITS.relaxation.min}
            max={AGE_LIMITS.relaxation.max}
            step={AGE_LIMITS.relaxation.step}
          />
        </div>
        {preset ? (
          <Notice>{AGE_BASELINE_NOTE} {preset.label} values are pre-filled as a starting point; <a href={preset.source} target="_blank" rel="noreferrer" className="font-semibold underline">check the official source</a>. Base category relaxation currently entered: {relaxation} years.</Notice>
        ) : <Notice>{AGE_BASELINE_NOTE}</Notice>}
      </>
    );
  }

  if (type === 'cgpa') {
    const formula = CGPA_FORMULAS[state.formula];
    const hasSemesters = state.semesters.some((item) => item.sgpa !== '' || item.credits !== '');
    const equation = formula?.equations?.[state.direction] || (
      state.direction === 'cgpa-to-percentage'
        ? `percentage = CGPA × ${state.multiplier}`
        : `CGPA = percentage ÷ ${state.multiplier}`
    );
    return (
      <>
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            id="cgpa-direction"
            label={m.direction}
            value={state.direction}
            onChange={(value) => setValue({ direction: value })}
            disabled={hasSemesters}
            options={[
              { value: 'cgpa-to-percentage', label: m.cgpaToPercent },
              { value: 'percentage-to-cgpa', label: m.percentToCgpa },
            ]}
          />
          <InputField
            id="cgpa-scale"
            label={m.scale}
            value={state.scale}
            onChange={(value) => setValue({ scale: value })}
            options={CGPA_SCALES.map((scale) => ({ value: scale, label: `${scale}-point` }))}
          />
          <InputField
            id="cgpa-formula"
            label={m.formula}
            value={state.formula}
            onChange={(value) => setValue({ formula: value })}
            options={Object.entries(CGPA_FORMULAS).map(([key, item]) => ({ value: key, label: item.label }))}
          />
          <InputField
            id="cgpa-value"
            label={state.direction === 'cgpa-to-percentage' ? m.cgpa : m.percentage}
            value={state.value}
            onChange={(value) => setValue({ value })}
            min={CGPA_LIMITS.value.min}
            max={state.direction === 'cgpa-to-percentage' ? state.scale : CGPA_LIMITS.value.max}
            step={CGPA_LIMITS.value.step}
            disabled={hasSemesters}
          />
          {state.formula === 'custom' ? (
            <InputField
              id="cgpa-multiplier"
              label={m.customMultiplier}
              value={state.multiplier}
              onChange={(value) => setValue({ multiplier: value })}
              min={CGPA_LIMITS.multiplier.min}
              max={CGPA_LIMITS.multiplier.max}
              step={CGPA_LIMITS.multiplier.step}
            />
          ) : null}
        </div>
        <Notice tone="blue">{m.formulaNotice} Selected equation: {equation}.</Notice>
        <section className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold text-slate-900 dark:text-white">{m.semesterList}</h3>
            <button type="button" onClick={() => setValue({ direction: 'cgpa-to-percentage', semesters: [...state.semesters, { sgpa: '', credits: '' }] })} className="min-h-[44px] rounded-lg border border-slate-300 px-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-slate-700 dark:text-indigo-300 dark:hover:bg-slate-800">{m.addSemester}</button>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">Weighted CGPA = sum(SGPA × credits) ÷ sum(credits). Leave every row blank to convert a single CGPA or percentage. When semester entries are complete, they determine the converted CGPA.</p>
          {state.semesters.map((semester, index) => (
            <div key={index} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <InputField id={`sgpa-${index}`} label={`${m.semester} ${index + 1} — ${m.sgpa}`} value={semester.sgpa} onChange={(value) => setValue({ direction: 'cgpa-to-percentage', semesters: state.semesters.map((row, rowIndex) => rowIndex === index ? { ...row, sgpa: value } : row) })} min={CGPA_LIMITS.value.min} max={state.scale} step={CGPA_LIMITS.value.step} />
              <InputField id={`credits-${index}`} label={m.credits} value={semester.credits} onChange={(value) => setValue({ direction: 'cgpa-to-percentage', semesters: state.semesters.map((row, rowIndex) => rowIndex === index ? { ...row, credits: value } : row) })} min={CGPA_LIMITS.credits.min} max={CGPA_LIMITS.credits.max} step={CGPA_LIMITS.credits.step} />
              <button type="button" disabled={state.semesters.length === 1} onClick={() => setValue({ semesters: state.semesters.filter((_, rowIndex) => rowIndex !== index) })} className="min-h-[44px] rounded-lg px-3 text-sm font-semibold text-rose-700 disabled:opacity-40 dark:text-rose-300">{m.remove}</button>
            </div>
          ))}
          {hasSemesters && formula ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Conversion rule reference:{' '}
              <a
                href={formula.source}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                {formula.label || 'Issuing Institution Guidelines'}
              </a>
              . Always confirm the active formula with your issuing university or board.
            </p>
          ) : null}
        </section>
      </>
    );
  }

  if (type === 'education-loan') {
    return (
      <>
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField id="loan-principal" label={m.loanAmount} value={state.principal} onChange={(value) => setValue({ principal: value })} min={EDUCATION_LOAN_LIMITS.principal.min} max={EDUCATION_LOAN_LIMITS.principal.max} step={EDUCATION_LOAN_LIMITS.principal.step} />
          <InputField id="loan-rate" label={m.annualRate} value={state.annualRate} onChange={(value) => setValue({ annualRate: value })} min={EDUCATION_LOAN_LIMITS.annualRate.min} max={EDUCATION_LOAN_LIMITS.annualRate.max} step={EDUCATION_LOAN_LIMITS.annualRate.step} />
          <InputField id="loan-course-years" label={m.courseYears} value={state.courseYears} onChange={(value) => setValue({ courseYears: value })} min={EDUCATION_LOAN_LIMITS.courseYears.min} max={EDUCATION_LOAN_LIMITS.courseYears.max} step={EDUCATION_LOAN_LIMITS.courseYears.step} />
          <InputField id="loan-moratorium" label={m.moratorium} value={state.moratoriumMonths} onChange={(value) => setValue({ moratoriumMonths: value })} min={EDUCATION_LOAN_LIMITS.moratoriumMonths.min} max={EDUCATION_LOAN_LIMITS.moratoriumMonths.max} step={EDUCATION_LOAN_LIMITS.moratoriumMonths.step} />
          <InputField id="loan-tenure" label={m.tenure} value={state.tenureYears} onChange={(value) => setValue({ tenureYears: value })} min={EDUCATION_LOAN_LIMITS.tenureYears.min} max={EDUCATION_LOAN_LIMITS.tenureYears.max} step={EDUCATION_LOAN_LIMITS.tenureYears.step} />
          <InputField id="loan-mode" label={m.interestOption} value={state.capitalizeInterest ? 'capitalize' : 'pay'} onChange={(value) => setValue({ capitalizeInterest: value === 'capitalize' })} options={[{ value: 'pay', label: m.payInterest }, { value: 'capitalize', label: m.capitalize }]} />
          <InputField id="loan-fee" label={m.processingFee} value={state.processingFeePercent} onChange={(value) => setValue({ processingFeePercent: value })} min={EDUCATION_LOAN_LIMITS.processingFeePercent.min} max={EDUCATION_LOAN_LIMITS.processingFeePercent.max} step={EDUCATION_LOAN_LIMITS.processingFeePercent.step} />
          <RangeField id="loan-extra" label={m.extraPayment} value={state.extraMonthlyPayment} onChange={(value) => setValue({ extraMonthlyPayment: value })} min={EDUCATION_LOAN_LIMITS.extraMonthlyPayment.min} max={EDUCATION_LOAN_LIMITS.extraMonthlyPayment.max} step={EDUCATION_LOAN_LIMITS.extraMonthlyPayment.step} unit=" ₹" />
        </div>
        <Notice>{m.loanDisclaimer} {EDUCATION_LOAN_DATA.note}</Notice>
        <Notice tone="blue">{m.taxNotice} <a href={EDUCATION_LOAN_DATA.taxSource} target="_blank" rel="noreferrer" className="font-semibold underline">Check current Income Tax rules</a>.</Notice>
      </>
    );
  }

  if (type === 'government-salary') {
    const levelOptions = SALARY_DATA.payMatrix.map((item) => ({ value: item.level, label: `Level ${item.level} — ${money(item.basic)} (7th CPC Entry)` }));
    return (
      <>
        <div className="grid gap-4 sm:grid-cols-2">
          <InputField id="salary-preset" label={m.salaryPreset} value={state.salaryPreset} onChange={(value) => {
            const example = SALARY_DATA.examples.find((item) => item.id === value);
            const matrix = SALARY_DATA.payMatrix.find((item) => item.level === example?.level);
            setValue({ salaryPreset: value, ...(matrix ? { level: matrix.level, basicPay: matrix.basic, manualBasic: false } : {}) });
          }} options={[{ value: '', label: m.custom }, ...SALARY_DATA.examples.map((item) => ({ value: item.id, label: item.label }))]} />
          <InputField id="salary-level" label={m.payLevel} value={state.level} onChange={(value) => {
            const matrix = SALARY_DATA.payMatrix.find((item) => item.level === value);
            setValue({ level: value, basicPay: matrix?.basic ?? state.basicPay, salaryPreset: '' });
          }} options={levelOptions} disabled={state.manualBasic} />
          <CheckField id="salary-manual" label={m.manualBasic} checked={state.manualBasic} onChange={(value) => setValue({ manualBasic: value, salaryPreset: '' })} />
          <InputField id="salary-basic" label={m.basicPay} value={state.basicPay} onChange={(value) => setValue({ basicPay: value })} min={SALARY_LIMITS.basicPay.min} max={SALARY_LIMITS.basicPay.max} step={SALARY_LIMITS.basicPay.step} disabled={!state.manualBasic} hint={state.manualBasic ? 'Enter the basic pay stated for the role.' : m.usePayMatrix} />
          <InputField id="salary-da" label={m.da} value={state.daPercent} onChange={(value) => setValue({ daPercent: value })} min={SALARY_LIMITS.percentage.min} max={SALARY_LIMITS.percentage.max} step={SALARY_LIMITS.percentage.step} />
          <InputField id="salary-city" label={m.cityClass} value={state.cityClass} onChange={(value) => setValue({ cityClass: value, hraPercent: SALARY_DATA.hraPercent[value], transportAllowance: SALARY_DATA.transportAllowance[value] })} options={SALARY_DATA.cityClasses.map((value) => ({ value, label: value }))} />
          <InputField id="salary-hra" label={m.hra} value={state.hraPercent} onChange={(value) => setValue({ hraPercent: value })} min={SALARY_LIMITS.percentage.min} max={SALARY_LIMITS.percentage.max} step={SALARY_LIMITS.percentage.step} />
          <InputField id="salary-ta" label={m.transport} value={state.transportAllowance} onChange={(value) => setValue({ transportAllowance: value })} min={SALARY_LIMITS.monthlyAmount.min} max={SALARY_LIMITS.monthlyAmount.max} step={SALARY_LIMITS.monthlyAmount.step} />
          <InputField id="salary-nps" label={m.nps} value={state.npsPercent} onChange={(value) => setValue({ npsPercent: value })} min={SALARY_LIMITS.percentage.min} max={SALARY_LIMITS.percentage.max} step={SALARY_LIMITS.percentage.step} />
          <InputField id="salary-deductions" label={m.deductions} value={state.otherDeductions} onChange={(value) => setValue({ otherDeductions: value })} min={SALARY_LIMITS.otherDeduction.min} max={SALARY_LIMITS.otherDeduction.max} step={SALARY_LIMITS.otherDeduction.step} />
          <InputField id="salary-prof-tax" label={m.professionalTax} value={state.professionalTax} onChange={(value) => setValue({ professionalTax: value })} min={SALARY_LIMITS.professionalTax.min} max={SALARY_LIMITS.professionalTax.max} step={SALARY_LIMITS.professionalTax.step} />
          <InputField id="salary-income-tax" label={m.incomeTax} value={state.incomeTax} onChange={(value) => setValue({ incomeTax: value })} min={SALARY_LIMITS.incomeTax.min} max={SALARY_LIMITS.incomeTax.max} step={SALARY_LIMITS.incomeTax.step} />
        </div>
        <Notice>{m.salaryNotice}</Notice>
      </>
    );
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <InputField id="sip-amount" label={m.sipAmount} value={state.monthlyInvestment} onChange={(value) => setValue({ monthlyInvestment: value })} min={SIP_LIMITS.monthlyInvestment.min} max={SIP_LIMITS.monthlyInvestment.max} step={SIP_LIMITS.monthlyInvestment.step} />
        <RangeField id="sip-return" label={m.expectedReturn} value={state.annualReturn} onChange={(value) => setValue({ annualReturn: value })} min={SIP_LIMITS.annualReturn.min} max={SIP_LIMITS.annualReturn.max} step={SIP_LIMITS.annualReturn.step} unit="%" />
        <RangeField id="sip-years" label={m.duration} value={state.years} onChange={(value) => setValue({ years: value })} min={SIP_LIMITS.years.min} max={SIP_LIMITS.years.max} step={SIP_LIMITS.years.step} unit={` ${m.year}`} />
        <InputField id="sip-stepup" label={m.stepUp} value={state.annualStepUp} onChange={(value) => setValue({ annualStepUp: value })} min={SIP_LIMITS.annualStepUp.min} max={SIP_LIMITS.annualStepUp.max} step={SIP_LIMITS.annualStepUp.step} />
        <CheckField id="sip-inflation-toggle" label={m.inflationToggle} checked={state.adjustForInflation} onChange={(value) => setValue({ adjustForInflation: value })} />
        {state.adjustForInflation ? <InputField id="sip-inflation-rate" label={m.inflation} value={state.inflationRate} onChange={(value) => setValue({ inflationRate: value })} min={SIP_LIMITS.inflationRate.min} max={SIP_LIMITS.inflationRate.max} step={SIP_LIMITS.inflationRate.step} /> : null}
      </div>
      <Notice>{m.sipDisclaimer} {SIP_DATA.note} Assumed inflation default: {SIP_DATA.illustrativeInflation}% (illustrative baseline; adjust anytime to compare scenarios).</Notice>
    </>
  );
}

function LoanSchedule({ rows, m }) {
  const years = new Map();
  rows.forEach((row) => {
    const year = Math.ceil(row.month / 12);
    if (!years.has(year)) years.set(year, []);
    years.get(year).push(row);
  });
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5">
      <h2 className="text-base font-bold text-slate-900 dark:text-white">Month-by-month amortization schedule</h2>
      <div className="mt-3 space-y-2">
        {[...years.entries()].map(([year, yearRows]) => (
          <details key={year} className="rounded-xl border border-slate-200 dark:border-slate-800">
            <summary className="flex min-h-[44px] cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
              <span>{m.year} {year} — {yearRows.length} {m.month}{yearRows.length === 1 ? '' : 's'}</span>
              <span className="text-xs text-slate-500">{money(yearRows.at(-1).balance)} balance</span>
            </summary>
            <DataTable
              caption={`${m.year} ${year} schedule`}
              single
              columns={[
                { key: 'month', label: m.month },
                { key: 'phase', label: 'Phase' },
                { key: 'payment', label: m.payment, render: money },
                { key: 'principal', label: m.principal, render: money },
                { key: 'interest', label: m.interest, render: money },
                { key: 'balance', label: m.balance, render: money },
              ]}
              rows={yearRows}
            />
          </details>
        ))}
      </div>
    </section>
  );
}

function CalculatorVisuals({ type, state, result, m }) {
  if (!result) return null;
  if (type === 'age-eligibility') {
    const years = result.age.years + result.age.months / 12 + result.age.days / 365.25;
    const max = Number(state.upperAge) + result.relaxationYears;
    return (
      <ChartCard title={m.chart} description={`Age ${result.age.years} years, ${result.age.months} months, ${result.age.days} days, compared with limits ${state.lowerAge} to ${max}.`}>
        <AgeTimeline age={years} lower={Number(state.lowerAge)} upper={max} label={`Age timeline: minimum ${state.lowerAge}, current age ${years.toFixed(2)}, upper limit ${max}`} />
        <p className="sr-only">{m.exactAge}: {result.age.years} years, {result.age.months} months, {result.age.days} days. {m.ageVerdict}: {result.isEligible ? m.eligible : m.notEligible}.</p>
      </ChartCard>
    );
  }
  if (type === 'cgpa') {
    const items = result.semesterRows.length
      ? result.semesterRows.map((row) => ({ label: `S${row.semester}`, value: row.sgpa }))
      : [{ label: m.cgpa, value: result.cgpa }, { label: m.percentage, value: result.percentage }];
    return (
      <ChartCard title={m.chart} description={`CGPA ${result.cgpa}; percentage ${result.percentage}.`}>
        <BarChart items={items} label={`Semester grades and conversion result: ${items.map((item) => `${item.label} ${item.value}`).join(', ')}`} />
        <ul className="mt-3 flex flex-wrap gap-3 text-xs">
          {items.map((item) => <li key={item.label} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-indigo-600" />{item.label}: {item.value}</li>)}
        </ul>
      </ChartCard>
    );
  }
  if (type === 'education-loan') {
    const repaymentLine = result.schedule.map((row) => ({ label: `${row.month}`, value: row.balance }));
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Principal and interest" description={`Principal ${money(state.principal)}; total interest ${money(result.totalInterest)}.`}>
          <DonutChart items={[{ label: m.principal, value: state.principal }, { label: m.interest, value: result.totalInterest }]} label={`Principal ${money(state.principal)} and estimated interest ${money(result.totalInterest)}`} />
          <p className="mt-2 text-center text-xs">{m.principal}: {money(state.principal)} · {m.interest}: {money(result.totalInterest)}</p>
        </ChartCard>
        <ChartCard title="Outstanding balance through repayment" description={`Repayment starts at ${money(result.openingBalance)} and ends at ${money(result.repaymentSchedule.at(-1)?.balance || 0)}.`}>
          <LineChart items={repaymentLine} label={`Loan balance trend from ${money(result.openingBalance)} to ${money(result.repaymentSchedule.at(-1)?.balance || 0)}`} />
          <p className="sr-only">The accessible amortization table below lists each monthly balance.</p>
        </ChartCard>
      </div>
    );
  }
  if (type === 'government-salary') {
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Monthly salary components" description={`Basic ${money(result.basicPay)}, DA ${money(result.da)}, HRA ${money(result.hra)}, transport ${money(result.transportAllowance)}.`}>
          <DonutChart items={[
            { label: m.basicPay, value: result.basicPay },
            { label: m.da, value: result.da },
            { label: m.hra, value: result.hra },
            { label: m.transport, value: result.transportAllowance },
          ]} label={`Salary components: basic ${money(result.basicPay)}, DA ${money(result.da)}, HRA ${money(result.hra)}, transport ${money(result.transportAllowance)}`} />
          <ul className="mt-3 grid gap-1 text-xs sm:grid-cols-2">
            {[[m.basicPay, result.basicPay], [m.da, result.da], [m.hra, result.hra], [m.transport, result.transportAllowance]].map(([label, amount]) => <li key={label}>{label}: {money(amount)}</li>)}
          </ul>
        </ChartCard>
        <ChartCard title="Gross and in-hand comparison" description={`Gross ${money(result.gross)}; net in-hand estimate ${money(result.net)}.`}>
          <BarChart items={[{ label: m.gross, value: result.gross }, { label: m.net, value: result.net }]} label={`Gross salary ${money(result.gross)} compared with net salary ${money(result.net)}`} />
        </ChartCard>
      </div>
    );
  }
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ChartCard title="Invested amount and illustrative value by year" description="Yearly contributions, total invested, and estimated value are listed in the detailed table.">
        <BarChart items={result.yearlyRows.map((row) => ({ label: `Y${row.year}`, value: row.invested, secondaryValue: row.returns }))} label="Stacked bars show cumulative contributions and illustrative returns by year; exact values appear in the data table" />
        <ul className="mt-2 flex gap-4 text-xs"><li><span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-indigo-600" />{m.invested}</li><li><span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-emerald-500" />{m.returns}</li></ul>
      </ChartCard>
      <ChartCard title="Contributions and illustrative returns" description={`Total invested ${money(result.totalInvested)}; illustrative returns ${money(result.estimatedReturns)}.`}>
        <DonutChart items={[{ label: m.invested, value: result.totalInvested }, { label: m.returns, value: Math.max(0, result.estimatedReturns) }]} label={`Total contributed ${money(result.totalInvested)} and illustrative returns ${money(result.estimatedReturns)}`} />
        <p className="mt-2 text-center text-xs">{m.invested}: {money(result.totalInvested)} · {m.returns}: {money(result.estimatedReturns)}</p>
      </ChartCard>
    </div>
  );
}

export function StudentCalculator({ type }) {
  const config = TYPE_CONFIG[type];
  const editorial = CALCULATOR_EDITORIAL[type];
  const { language } = useLanguage();
  const m = getMessages(language);
  const location = useLocation();
  const [state, setState] = useState(() => DEFAULTS[type]);
  const [restoredType, setRestoredType] = useState(null);

  // Shared URL values and saved inputs can change the entire results panel.
  // Restore them after hydration and never persist the temporary defaults.
  useEffect(() => {
    setState(readInitialState(type));
    setRestoredType(type);
  }, [type]);

  const [actionMessage, setActionMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const started = useRef(null);
  const setValue = (partial) => {
    if (started.current !== type) trackTool('tool_started', window.location.pathname);
    started.current = type;
    setState((previous) => ({ ...previous, ...partial }));
  };
  const calculation = useMemo(() => {
    try {
      return buildResult(type, state);
    } catch (error) {
      return { result: null, error: error instanceof Error ? error.message : 'Calculation could not be completed.' };
    }
  }, [type, state]);
  const result = calculation.result;
  const summary = getSummary(type, result, state, m);
  const tableData = getTableData(type, result, state, m);

  useEffect(() => {
    if (restoredType !== type) return;
    writeCompatStorage(
      `formzilo.calculator.${type}`,
      JSON.stringify(state),
      `examsnap.calculator.${type}`
    );
  }, [state, type, restoredType]);

  const reset = () => {
    setState(DEFAULTS[type]);
    setActionMessage('');
    if (typeof window !== 'undefined') {
      removeCompatStorage(`formzilo.calculator.${type}`, `examsnap.calculator.${type}`);
      window.history.replaceState({}, '', location.pathname);
    }
  };

  const share = async () => {
    const params = new URLSearchParams();
    Object.entries(state).forEach(([key, value]) => {
      params.set(key, Array.isArray(value) ? JSON.stringify(value) : String(value));
    });
    const url = `${window.location.origin}${location.pathname}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setActionMessage(m.shareCopied);
    } catch (error) {
      setActionMessage(`${m.copyFailed} ${url}`);
      console.error('Unable to copy the calculator share link.', error);
    }
  };

  const copyResult = async () => {
    if (!result) return;
    const text = [
      config.title,
      ...summary.map((item) => `${item.label}: ${item.value}`),
      'Inputs are illustrative. Verify official rules and rates.',
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setActionMessage(m.copied);
    } catch (error) {
      setActionMessage(m.copyFailed);
      console.error('Unable to copy calculator result.', error);
    }
  };

  const downloadPdf = async () => {
    if (!result) return;
    setBusy(true);
    setActionMessage('');
    try {
      const { PDFDocument, StandardFonts } = await import('pdf-lib');
      const pdf = await PDFDocument.create();
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
      const fontSize = 9;
      const pageWidth = 595.28;
      const pageHeight = 841.89;
      let page = pdf.addPage([pageWidth, pageHeight]);
      let y = pageHeight - 48;
      const safe = (text) => String(text).replace(/₹/g, 'INR ').replace(/[^\x20-\x7e]/g, ' ');
      const addText = (text, { title = false } = {}) => {
        const face = title ? bold : font;
        const size = title ? 15 : fontSize;
        const words = safe(text).split(/\s+/);
        let line = '';
        for (const word of words) {
          const next = line ? `${line} ${word}` : word;
          if (face.widthOfTextAtSize(next, size) > pageWidth - 96 && line) {
            if (y < 48) {
              page = pdf.addPage([pageWidth, pageHeight]);
              y = pageHeight - 48;
            }
            page.drawText(line, { x: 48, y, size, font: face });
            y -= size + 5;
            line = word;
          } else {
            line = next;
          }
        }
        if (line) {
          if (y < 48) {
            page = pdf.addPage([pageWidth, pageHeight]);
            y = pageHeight - 48;
          }
          page.drawText(line, { x: 48, y, size, font: face });
          y -= size + 7;
        }
      };
      addText(config.title, { title: true });
      addText(`Generated locally on ${new Date().toISOString().slice(0, 10)}`);
      addText('Inputs');
      Object.entries(state).forEach(([key, value]) => {
        const shownValue = Array.isArray(value)
          ? value.map((item) => `${item.sgpa || '-'} SGPA / ${item.credits || '-'} credits`).join('; ')
          : String(value);
        addText(`${FIELD_LABELS[key] || key}: ${shownValue}`);
      });
      addText('Results');
      summary.forEach((item) => addText(`${item.label}: ${item.value}`));
      if (tableData) {
        addText('Detailed calculation table');
        tableData.rows.forEach((row) => {
          addText(tableData.columns.map((column) => `${column.label}: ${row[column.key]}`).join(' | '));
        });
      }
      if (type === 'education-loan') {
        addText('Full monthly repayment schedule');
        result.schedule.forEach((row) => {
          addText(`${row.phase}, month ${row.month}: payment ${money(row.payment)}, principal ${money(row.principal)}, interest ${money(row.interest)}, balance ${money(row.balance)}`);
        });
      }
      addText(type === 'sip' ? m.sipDisclaimer : 'Illustration only. Verify source rules, assumptions, and official documents.');
      const bytes = await pdf.save();
      triggerBlobDownload(new Blob([bytes], { type: 'application/pdf' }), `${type}-calculation.pdf`);
      setActionMessage('PDF downloaded.');
    } catch (error) {
      setActionMessage(`PDF export failed: ${error instanceof Error ? error.message : 'unknown error'}`);
      console.error('Unable to generate calculator PDF.', error);
    } finally {
      setBusy(false);
    }
  };

  const clearSaved = () => {
    try {
      removeCompatStorage(`formzilo.calculator.${type}`, `examsnap.calculator.${type}`);
      setActionMessage(m.clearSaved);
    } catch (error) {
      setActionMessage(`Could not clear saved inputs: ${error instanceof Error ? error.message : 'storage unavailable'}`);
      console.error('Unable to clear saved calculator inputs.', error);
    }
  };

  if (!config || !editorial) return null;

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: config.title,
      url: `${SITE_ORIGIN}${config.route}`,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires a modern browser with JavaScript enabled',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      description: config.description,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: editorial.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Student Calculators', item: `${SITE_ORIGIN}/calculators` },
        { '@type': 'ListItem', position: 3, name: config.title, item: `${SITE_ORIGIN}${config.route}` },
      ],
    },
  ];

  const tableColumns = tableData?.columns || [];
  const chartAge = result && type === 'age-eligibility'
    ? result.age.years + result.age.months / 12 + result.age.days / 365.25
    : 0;
  const showAgeChart = type === 'age-eligibility' && result;
  const selectedPreset = type === 'age-eligibility' ? AGE_PRESETS.find((item) => item.id === state.presetId) : null;
  const notes = type === 'age-eligibility'
    ? m.ageDisclaimer
    : type === 'education-loan'
      ? m.loanDisclaimer
      : type === 'government-salary'
        ? m.salaryNotice
        : type === 'sip'
          ? m.sipDisclaimer
          : m.formulaNotice;

  return (
    <>
      <SeoHead title={config.seoTitle || `${config.title} | Formzilo`} description={config.description} path={config.route} structuredData={structuredData} />
      <ToolPageLayout
        toolId={`calculator-${type}`}
        canonicalPath={config.route}
        backTo="/calculators"
        backLabel={m.studentCalculators}
        badgeCategory={m.studentCalculators}
        title={config.title}
        subtitle={config.description}
        lastVerified={editorial.lastVerified}
        relatedToolLinks={CALCULATOR_TOOLS.filter((item) => item.id !== type).slice(0, 3).map((item) => ({
          to: item.path,
          label: item.title,
          description: item.description,
        }))}
      >
        <div className="calculator-workspace space-y-6">
          <div className="calculator-panels">
            <section className="calculator-form rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
              <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">{m.inputs}</h2>
              <div className="space-y-4">
                <CalculatorForm type={type} state={state} setValue={setValue} m={m} />
              </div>
              {calculation.error ? (
                <p role="alert" className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">{calculation.error}</p>
              ) : null}
              <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                <button type="button" onClick={copyResult} disabled={!result} className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">
                  <Copy className="h-4 w-4" aria-hidden="true" />{m.copy}
                </button>
                <button type="button" onClick={share} className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800">
                  <Share2 className="h-4 w-4" aria-hidden="true" />{m.share}
                </button>
                <button type="button" onClick={downloadPdf} disabled={!result || busy} className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800">
                  <Download className="h-4 w-4" aria-hidden="true" />{busy ? 'Preparing PDF…' : m.download}
                </button>
                <button type="button" onClick={reset} className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />{m.reset}
                </button>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <p>{m.savedLocally} Share links include the values you choose to share.</p>
                <button type="button" onClick={clearSaved} className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2 font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800">
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />{m.clearSaved}
                </button>
              </div>
              {actionMessage ? <p role="status" aria-live="polite" className="mt-2 break-all text-sm text-indigo-700 dark:text-indigo-300">{actionMessage}</p> : null}
            </section>

            {result ? (
              <section className="calculator-summary space-y-4 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-900 dark:bg-indigo-950/30 sm:p-6">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">{m.results}</h2>
                  <ResultCards items={summary} />
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">{notes}</p>
                  {selectedPreset && !selectedPreset.verified ? <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">{AGE_BASELINE_NOTE}</p> : null}
              </section>
            ) : (
              <Notice tone="blue">{calculation.error || m.noData}</Notice>
            )}
          </div>
          {result ? (
            <>
            {type === 'age-eligibility' ? (
                <ChartCard title={m.chart} description={`${m.exactAge}: ${chartAge.toFixed(2)} years`}>
                  <AgeTimeline age={chartAge} lower={Number(state.lowerAge)} upper={Number(state.upperAge) + result.relaxationYears} label={`Age timeline from ${state.lowerAge} to ${Number(state.upperAge) + result.relaxationYears} years, user age ${chartAge.toFixed(2)} years`} />
                  <p className="sr-only">{m.ageVerdict}: {result.isEligible ? m.eligible : m.notEligible}. {m.exactAge}: {result.age.years} years, {result.age.months} months, {result.age.days} days.</p>
                </ChartCard>
              ) : null}
              {type !== 'age-eligibility' ? <CalculatorVisuals type={type} state={state} result={result} m={m} /> : null}
              {type !== 'education-loan' && tableData ? <DataTable caption={m.dataTable} columns={tableColumns} rows={tableData.rows} single={type === 'government-salary' || type === 'cgpa' || type === 'sip'} /> : null}
              {type === 'education-loan' ? <DataTable caption={m.dataTable} columns={tableColumns} rows={tableData.rows} single /> : null}
              {type === 'education-loan' ? <LoanSchedule rows={result.schedule} m={m} /> : null}
            </>
          ) : null}

          <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-white">
              <BookOpen className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              {m.guide}
            </h2>
            {editorial.sections.map((section) => (
              <article key={section.heading} className="space-y-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{section.heading}</h3>
                {section.paragraphs.map((paragraph, index) => <p key={index} className="text-sm leading-7 text-slate-700 dark:text-slate-300">{paragraph}</p>)}
              </article>
            ))}
            {type === 'cgpa' ? (
              <PageVisualGuide
                visualGuide={{
                  type: 'cgpa-formula-comparison',
                  title: 'Visual Comparison: CGPA × 9.5 vs (CGPA − 0.75) × 10 vs Direct × 10',
                  subtitle: 'Different Indian boards and universities subtract an offset or use a 9.5/10 multiplier. Always match the formula on your transcript or application notice.',
                }}
              />
            ) : null}
            {type === 'age-eligibility' ? (
              <PageVisualGuide
                visualGuide={{
                  type: 'age-cutoff-timeline',
                  title: 'Visual Timeline: How Age Is Reckoned on a Notification Cut-Off Date',
                  subtitle: 'Your exact years, months, and days are measured from your Matriculation Date of Birth up to the notice’s crucial date (for example, 1 August).',
                }}
              />
            ) : null}
            {type === 'age-eligibility' ? (
              <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Baseline Exam Age &amp; Relaxation Reference</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Standard baseline windows for common presets and typical Central Government category relaxations. These are starting points only; always confirm the exact cut-off date, post-specific limit, and permitted relaxations in the active official notification.
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[440px] border-collapse text-left text-xs sm:text-sm">
                    <caption className="sr-only">Baseline exam age eligibility reference</caption>
                    <thead>
                      <tr className="border-b border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                        <th scope="col" className="px-3 py-2.5 font-semibold">Exam preset</th>
                        <th scope="col" className="px-3 py-2.5 font-semibold">Standard baseline age window</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {AGE_BASELINE_ROWS.map((row) => (
                        <tr key={row.exam}>
                          <th scope="row" className="px-3 py-2.5 font-medium text-slate-800 dark:text-slate-200">{row.exam}</th>
                          <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">{row.window}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[440px] border-collapse text-left text-xs sm:text-sm">
                    <caption className="sr-only">Typical Central Government age relaxations</caption>
                    <thead>
                      <tr className="border-b border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                        <th scope="col" className="px-3 py-2.5 font-semibold">Category</th>
                        <th scope="col" className="px-3 py-2.5 font-semibold">Typical Central Government relaxation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {AGE_RELAXATION_ROWS.map((row) => (
                        <tr key={row.category}>
                          <th scope="row" className="px-3 py-2.5 font-medium text-slate-800 dark:text-slate-200">{row.category}</th>
                          <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">{row.relaxation}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Relaxations can vary by post and may require a valid certificate. Some authorities do not allow relaxations to be combined. Edit the calculator inputs to mirror your specific recruitment notice.
                </p>
              </div>
            ) : null}
            {type === 'government-salary' ? (
              <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">7th CPC Entry Pay &amp; HRA City Class Reference</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Standard 7th CPC entry cells and HRA percentages by city class. DA, HRA, transport allowance, and deductions stay editable in the calculator above.
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[420px] border-collapse text-left text-xs sm:text-sm">
                    <caption className="sr-only">7th CPC entry pay and HRA city class reference</caption>
                    <thead>
                      <tr className="border-b border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                        <th scope="col" className="px-3 py-2.5 font-semibold">Pay level (entry basic pay)</th>
                        <th scope="col" className="px-3 py-2.5 font-semibold">X city HRA</th>
                        <th scope="col" className="px-3 py-2.5 font-semibold">Y city HRA</th>
                        <th scope="col" className="px-3 py-2.5 font-semibold">Z city HRA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {SALARY_REFERENCE_ROWS.map((row) => (
                        <tr key={row.level}>
                          <th scope="row" className="px-3 py-2.5 font-medium text-slate-800 dark:text-slate-200">Level {row.level} ({money(row.basic)})</th>
                          <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">{SALARY_DATA.hraPercent.X}%</td>
                          <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">{SALARY_DATA.hraPercent.Y}%</td>
                          <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">{SALARY_DATA.hraPercent.Z}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  HRA is a percentage of basic pay. City classification and current DA/HRA orders are set by the applicable authority; confirm them with the <a href={SALARY_DATA.source} target="_blank" rel="noreferrer" className="font-semibold text-indigo-700 underline dark:text-indigo-300">Department of Expenditure</a> before relying on the estimate.
                </p>
              </div>
            ) : null}
            {type === 'cgpa' ? (
              <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">University &amp; Board CGPA Formula Reference</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    Common Indian conversion formulas compared at a sample CGPA of {CGPA_SAMPLE}. Pick the formula that matches your marksheet, then confirm the exact rule with your university or board.
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[420px] border-collapse text-left text-xs sm:text-sm">
                    <caption className="sr-only">University and board CGPA conversion formula reference at {CGPA_SAMPLE} CGPA</caption>
                    <thead>
                      <tr className="border-b border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                        <th scope="col" className="px-3 py-2.5 font-semibold">Board / university</th>
                        <th scope="col" className="px-3 py-2.5 font-semibold">Conversion formula</th>
                        <th scope="col" className="px-3 py-2.5 font-semibold">Sample at {CGPA_SAMPLE} CGPA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {CGPA_REFERENCE_ROWS.map((row) => (
                        <tr key={row.name}>
                          <th scope="row" className="px-3 py-2.5 font-medium text-slate-800 dark:text-slate-200">{row.name}</th>
                          <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">{row.formula}</td>
                          <td className="px-3 py-2.5 font-semibold tabular-nums text-slate-800 dark:text-slate-200">{row.sample.toFixed(2)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Custom Multiplier follows the multiplier you enter; the sample above uses the default 10× value. Some universities apply credit weighting, offsets, or grade-band rules, so always check your official marksheet or conversion certificate.
                </p>
              </div>
            ) : null}
            <p className="text-xs text-slate-500 dark:text-slate-400">Last verified on {editorial.lastVerified}. Formula and educational copy reviewed; third-party exam, pay, rate, and tax rules remain subject to the source authorities.</p>
            <p className="rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-800 dark:text-slate-300">{notes}</p>
            {type === 'cgpa' ? (
              <>
                <PageVisualGuide
                  visualGuide={{
                    type: 'cgpa-formula-comparison',
                    title: 'Visual Comparison: CGPA × 9.5 vs (CGPA − 0.75) × 10 vs Direct × 10',
                    subtitle: 'Different Indian boards and universities subtract an offset or use a 9.5/10 multiplier. Always match the formula on your transcript or application notice.',
                  }}
                />
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">Common University &amp; Board Conversion Formulas</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      Reference overview of widely used Indian conversion rules. Always verify the active circular or back-of-marksheet instruction issued by your university or board.
                    </p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400">
                          <th className="py-2 pr-3 font-semibold">Board / University</th>
                          <th className="py-2 pr-3 font-semibold">Formula</th>
                          <th className="py-2 font-semibold">8.0 CGPA Example</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/80 text-slate-700 dark:divide-slate-700/70 dark:text-slate-300">
                        <tr>
                          <td className="py-2 pr-3 font-medium">CBSE Class 10 / 12</td>
                          <td className="py-2 pr-3 font-mono">CGPA × 9.5</td>
                          <td className="py-2">76.00%</td>
                        </tr>
                        <tr>
                          <td className="py-2 pr-3 font-medium">VTU (2015 / 2018 Scheme)</td>
                          <td className="py-2 pr-3 font-mono">(CGPA − 0.75) × 10</td>
                          <td className="py-2">72.50%</td>
                        </tr>
                        <tr>
                          <td className="py-2 pr-3 font-medium">Anna University / Direct 10-Point</td>
                          <td className="py-2 pr-3 font-mono">CGPA × 10</td>
                          <td className="py-2">80.00%</td>
                        </tr>
                        <tr>
                          <td className="py-2 pr-3 font-medium">UGC / AICTE / Custom Scale</td>
                          <td className="py-2 pr-3 font-mono">As stated on transcript</td>
                          <td className="py-2">Use Custom Formula mode above</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            ) : null}
            {type === 'age-eligibility' ? (
              <p className="text-xs">
                Check the current official source list before relying on age limits:{' '}
                {AGE_SOURCE_LINKS.map((link) => (
                  <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="mr-3 inline-flex min-h-[36px] items-center font-semibold text-indigo-700 underline dark:text-indigo-300">
                    {link.label}
                  </a>
                ))}
              </p>
            ) : null}
            {type === 'cgpa' ? <p className="text-xs">Formula sources are available from <a className="font-semibold text-indigo-700 underline dark:text-indigo-300" href={CGPA_FORMULAS.cbse.source} target="_blank" rel="noreferrer">CBSE</a> and <a className="font-semibold text-indigo-700 underline dark:text-indigo-300" href={CGPA_FORMULAS.vtu.source} target="_blank" rel="noreferrer">VTU</a>. Verify the applicable rule with the institution.</p> : null}
            {type === 'education-loan' ? (
              <>
                <PageVisualGuide
                  visualGuide={{
                    type: 'education-loan-breakdown',
                    title: 'Visual Breakdown: Moratorium Simple Interest vs. Repayment EMI',
                    subtitle: 'See how paying simple interest during the study and moratorium window keeps your opening repayment balance lower than capitalizing it.',
                  }}
                />
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Illustrative Loan Scenario Comparison</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[460px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400">
                          <th className="py-2 pr-3 font-semibold">Scenario</th>
                          <th className="py-2 pr-3 font-semibold">Principal / Tenure / Rate</th>
                          <th className="py-2 pr-3 font-semibold">Approx. Repayment EMI (No Cap.)</th>
                          <th className="py-2 font-semibold">Key Takeaway</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/80 text-slate-700 dark:divide-slate-700/70 dark:text-slate-300">
                        <tr>
                          <td className="py-2 pr-3 font-medium">Loan A</td>
                          <td className="py-2 pr-3">₹10,00,000 • 10 yr • 10% p.a.</td>
                          <td className="py-2 pr-3">₹13,215 / mo</td>
                          <td className="py-2">Shorter tenure keeps total interest lower</td>
                        </tr>
                        <tr>
                          <td className="py-2 pr-3 font-medium">Loan B</td>
                          <td className="py-2 pr-3">₹15,00,000 • 12 yr • 9.5% p.a.</td>
                          <td className="py-2 pr-3">₹17,570 / mo</td>
                          <td className="py-2">Lower rate helps, but longer tenure adds interest</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            ) : null}
            {type === 'government-salary' ? (
              <>
                <PageVisualGuide
                  visualGuide={{
                    type: 'salary-waterfall',
                    title: 'Visual Breakdown: Gross Pay to Net In-Hand Waterfall',
                    subtitle: 'Basic Pay plus DA, HRA, and Transport Allowance equals Gross Salary; subtracting NPS and deductions gives your estimated monthly in-hand credit.',
                  }}
                />
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">How to Read Your Payslip &amp; Central vs. State Pay Matrix</h3>
                  <div className="grid gap-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:grid-cols-2">
                    <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                      <p className="font-semibold text-slate-900 dark:text-white">Payslip Earnings Side</p>
                      <p className="mt-1">Maps to Basic Pay (Pay Matrix Cell), Dearness Allowance (DA % of Basic), House Rent Allowance (HRA % by X/Y/Z city class), and Transport Allowance (TA).</p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                      <p className="font-semibold text-slate-900 dark:text-white">Central (7th CPC) vs. State Scales</p>
                      <p className="mt-1">Central ministries follow 7th CPC Pay Levels 1–18, whereas State PSC posts may use state-specific pay bands and DA circulars. Enter your custom Basic Pay and DA% above to model either.</p>
                    </div>
                  </div>
                </div>
              </>
            ) : null}
            {type === 'sip' ? (
              <>
                <PageVisualGuide
                  visualGuide={{
                    type: 'sip-growth-curve',
                    title: 'Visual Comparison: Flat SIP vs. 10% Annual Step-Up (15 Years)',
                    subtitle: 'Increasing your monthly contribution by 10% each year can noticeably raise total invested capital and potential compounding over long horizons.',
                  }}
                />
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Worked Step-Up &amp; Inflation Comparison (15 Years, 12% Assumed p.a.)</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[460px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400">
                          <th className="py-2 pr-3 font-semibold">Plan Type</th>
                          <th className="py-2 pr-3 font-semibold">Total Invested</th>
                          <th className="py-2 pr-3 font-semibold">Illustrative Future Value</th>
                          <th className="py-2 font-semibold">At 5.5% Inflation (Today&apos;s Value)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/80 text-slate-700 dark:divide-slate-700/70 dark:text-slate-300">
                        <tr>
                          <td className="py-2 pr-3 font-medium">Flat ₹5,000 / mo</td>
                          <td className="py-2 pr-3">₹9,00,000</td>
                          <td className="py-2 pr-3">~₹25,22,880</td>
                          <td className="py-2">~₹11,30,100</td>
                        </tr>
                        <tr>
                          <td className="py-2 pr-3 font-medium">₹5,000 / mo + 10% Annual Step-Up</td>
                          <td className="py-2 pr-3">₹19,06,349</td>
                          <td className="py-2 pr-3">~₹40,79,800</td>
                          <td className="py-2">~₹18,27,500</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            ) : null}
            <div className="space-y-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{m.faq}</h3>
              {editorial.faqs.map((faq) => (
                <details key={faq.question} className="rounded-xl border border-slate-200 px-4 dark:border-slate-800">
                  <summary className="flex min-h-[48px] cursor-pointer items-center text-sm font-semibold text-slate-900 dark:text-white">{faq.question}</summary>
                  <p className="pb-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
          <Link to="/calculators" className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
            {m.studentCalculators}<ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </ToolPageLayout>
    </>
  );
}

export function StudentCalculatorsHub() {
  const { language } = useLanguage();
  const m = getMessages(language);
  const hubSchemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: m.hubTitle,
      url: `${SITE_ORIGIN}/calculators`,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      description: m.hubDescription,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: m.studentCalculators, item: `${SITE_ORIGIN}/calculators` },
      ],
    },
  ];
  return (
    <>
      <SeoHead
        title="Student Calculators | Formzilo"
        description="Browser-local calculators for exam age eligibility, CGPA conversion, education loan EMI, government salary estimates, and SIP illustrations."
        path="/calculators"
        structuredData={hubSchemas}
      />
      <div className="space-y-6">
        <header className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-6 dark:border-indigo-900 dark:bg-indigo-950/30 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">Formzilo • Browser-local utilities</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{m.hubTitle}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-700 dark:text-slate-300">{m.hubDescription}</p>
        </header>
        <nav aria-label="Calculator groups" className="flex flex-wrap gap-3 text-sm font-semibold text-indigo-700 dark:text-indigo-300">
          <Link className="inline-flex min-h-[44px] items-center" to="/attendance-calculator">School attendance</Link>
          <Link className="inline-flex min-h-[44px] items-center" to="/gpa-calculator">Semester GPA</Link>
          <Link className="inline-flex min-h-[44px] items-center" to="/education-loan-emi-calculator">Education loan EMI</Link>
        </nav>
        <section aria-label={m.studentCalculators} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {CALCULATOR_TOOLS.map((tool) => (
            <article key={tool.id} className="flex min-h-48 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">{tool.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{tool.description}</p>
              <Link to={tool.path} className="mt-4 inline-flex min-h-[44px] items-center justify-between rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
                <span>{m.openCalculator}</span><ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </section>
        <Notice tone="blue">{m.savedLocally} Calculator results are estimates. Check official exam notices, institutional formulas, government orders, lender terms, and financial product documents.</Notice>
      </div>
    </>
  );
}
