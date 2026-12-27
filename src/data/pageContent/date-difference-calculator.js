export default {
  path: '/date-difference-calculator',
  intro:
    'Whether you are checking how many days remain until a competitive exam, verifying service experience between an appointment date and a notification cut-off date, or counting days in an internship or notice period, manual calendar math often misses leap years and 30/31-day month boundaries. Date Difference Calculator computes exact years, months, remaining days, total weeks, and total calendar days between any two dates locally in your browser.',
  steps: [
    'Select the Start Date using the calendar picker or YYYY-MM-DD input.',
    'Select the End Date (for example, an exam cut-off or project deadline).',
    'Optionally check "Include End Date (+1 day)" if both the start and end dates count inclusively.',
    'Read the exact Years/Months/Days breakdown, total days, and weeks, or click Download PDF Summary.',
  ],
  whyRejected: [
    {
      reason: 'Off-by-one errors on inclusive notice-period or experience-certificate counts.',
      detail:
        'If a form asks for total days inclusive of both joining and relieving dates, toggling "Include End Date (+1 day)" adds the final boundary day cleanly.',
    },
    {
      reason: 'Dividing total days by 365 gives inaccurate years and months.',
      detail:
        'Leap years (like 2024 and 2028) and alternating 28/30/31-day months shift naive division. Calendar-aware difference preserves exact year-month-day boundaries.',
    },
    {
      reason: 'Confusing age-on-cutoff rules with general date gaps.',
      detail:
        'For government exam age eligibility and OBC/SC/ST/PwBD relaxations, use the dedicated Age Eligibility Calculator.',
    },
  ],
  beforeUpload: [
    'Confirm whether your target form counts the end date inclusively or exclusively.',
    'Check the active official notification or exam portal for the applicable cut-off date. This calculator compares dates but does not determine exam eligibility.',
    'Double-check YYYY-MM-DD formatting when typing dates manually.',
  ],
  mistakes: [
    {
      mistake: 'Using a 30-day-per-month approximation for work experience certificates.',
      fix: 'Use exact calendar date difference so months with 28, 29, or 31 days are handled accurately.',
    },
    {
      mistake: 'Entering the End Date earlier than the Start Date without noticing.',
      fix: 'Ensure End Date is on or after Start Date (or verify the swapped span displayed).',
    },
  ],
  decisionTable: {
    title: 'Worked Examples: Calendar Date Differences',
    subtitle: 'Exact spans computed by the browser date-difference engine.',
    columns: ['Start Date -> End Date', 'Include End Date', 'Exact Result'],
    rows: [
      ['2024-01-01 -> 2024-12-31 (Leap Year)', 'Off (exclusive)', '11 months, 30 days (365 days)'],
      ['2024-01-01 -> 2024-12-31 (Leap Year)', 'On (+1 inclusive)', '1 year, 0 months, 0 days (366 days)'],
      ['2026-08-01 -> 2027-05-15', 'Off', '9 months, 14 days (287 days / 41 weeks)'],
    ],
  },
  faqs: [
    {
      question: 'Does the calculator handle leap years like 2024 and 2028?',
      answer:
        'Yes. Standard Gregorian calendar arithmetic is used, so February 29 is counted automatically in leap years.',
    },
    {
      question: 'When should I turn on "Include End Date (+1 day)"?',
      answer:
        'Enable it when both the first day and last day are counted—such as leave applications, internship duration, or inclusive service certificates.',
    },
    {
      question: 'Can I use this to check UPSC or SSC age eligibility?',
      answer:
        'For age limits and category relaxations, use our dedicated Age Eligibility Calculator, which also checks upper/lower age windows.',
    },
    {
      question: 'Are my dates uploaded or stored on a server?',
      answer:
        'No. All date math runs locally in your browser memory with zero network calls.',
    },
    {
      question: 'Can I download the date calculation as a PDF?',
      answer:
        'Yes. Click Download PDF Summary to save a local plain-text calculation record.',
    },
  ],
  featuredGuides: [
    {
      to: '/blog/how-to-calculate-age-for-government-exams',
      label: 'How to Calculate Age for Government Exams',
      description: 'Understand crucial cut-off dates and date-of-birth reckoning.',
    },
    {
      to: '/blog/set-exam-deadline-reminders',
      label: 'How to Set Exam Deadline Reminders',
      description: 'Turn upcoming target dates into offline .ics calendar reminders.',
    },
  ],
};
