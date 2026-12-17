export default {
  path: '/attendance-calculator',
  intro:
    'Most Indian colleges and universities enforce a minimum attendance threshold—commonly 75% (or 65%–80% depending on the department)—before issuing semester exam hall tickets. The College Attendance Percentage Calculator takes your attended classes, total classes held so far, and target percentage, then computes your current percentage and tells you either how many consecutive classes you must attend to reach your target or how many classes you can safely miss while staying above it.',
  steps: [
    'Enter Classes Attended (for example, 42) and Total Classes Held (for example, 60).',
    'Set your institution’s Target Attendance % (defaults to 75%, editable to 65%, 80%, or 85%).',
    'Read your live Current Attendance %, and check the exact "Must Attend" or "Can Safely Miss" count.',
    'Optionally download a plain-text PDF summary locally for your semester records.',
  ],
  whyRejected: [
    {
      reason: 'Students miscalculate how many consecutive classes are needed to recover from 70% to 75%.',
      detail:
        'Each attended class increases BOTH the numerator (attended) and denominator (total), so recovering 5% takes significantly more classes than missing 5%.',
    },
    {
      reason: 'Lab sessions or medical condonation rules are counted differently from theory lectures.',
      detail:
        'Some universities calculate attendance per subject rather than aggregate. Always check your college handbook for subject-wise vs. overall rules.',
    },
    {
      reason: 'Assuming 74.6% rounds up to 75% automatically.',
      detail:
        'ERP portals often apply strict >= 75.00% checks without rounding up. Aim for at least one extra attended class above the cutoff.',
    },
  ],
  beforeUpload: [
    'Check whether your college tracks aggregate attendance or separate per-subject attendance.',
    'Verify if medical leave or on-duty (OD) credits are added at the end of the semester.',
    'Keep a buffer of 1–2 classes above 75% so ERP rounding differences never block your hall ticket.',
  ],
  mistakes: [
    {
      mistake: 'Adding 5% of total classes to estimate how many lectures are needed to recover.',
      fix: 'Because total classes also rise with every lecture held, use the exact formula: required = ceil((target × total − 100 × attended) ÷ (100 − target)).',
    },
    {
      mistake: 'Entering upcoming scheduled classes in Total Classes Held instead of classes conducted so far.',
      fix: 'Enter only classes already held up to today so the recovery or bunk-margin count is accurate.',
    },
  ],
  decisionTable: {
    title: 'Worked Examples: 75% Attendance Recovery & Safe Margin',
    subtitle: 'Exact outputs computed using the standard attendance formula.',
    columns: ['Classes Attended / Held', 'Current %', 'To Reach / Stay at 75%'],
    rows: [
      ['42 / 60 classes', '70.00% (Below 75%)', 'Must attend 12 consecutive classes (54 / 72 = 75.00%)'],
      ['48 / 60 classes', '80.00% (Above 75%)', 'Can safely miss up to 4 classes (48 / 64 = 75.00%)'],
      ['34 / 50 classes', '68.00% (Below 75%)', 'Must attend 14 consecutive classes (48 / 64 = 75.00%)'],
    ],
  },
  faqs: [
    {
      question: 'How does the calculator compute how many classes I must attend?',
      answer:
        'It solves (attended + x) ÷ (total + x) >= target ÷ 100 for x, which accounts for total conducted classes increasing each time you attend.',
    },
    {
      question: 'Can I change the 75% target to 80% or 65%?',
      answer:
        'Yes. The Target % field is editable so you can match your specific university, autonomous college, or medical-condonation threshold.',
    },
    {
      question: 'Does this account for subject-wise attendance?',
      answer:
        'The calculator computes one set of counts at a time. Run it separately for each subject if your college enforces a 75% minimum per course.',
    },
    {
      question: 'Are my attendance numbers stored or sent to a server?',
      answer:
        'No. All calculations run strictly in your browser memory; nothing is uploaded or shared.',
    },
    {
      question: 'Why does missing 1 class hurt more than attending 1 class helps?',
      answer:
        'At 75%, you need 3 attended classes to offset 1 missed class (3 ÷ 4 = 75%), so recovery always takes three times as many classes as maintaining.',
    },
  ],
  featuredGuides: [
    {
      to: '/blog/how-to-calculate-attendance-percentage',
      label: 'How to Calculate Attendance Percentage (75% Rule)',
      description: 'Full breakdown of the recovery formula and ERP rounding tips.',
    },
    {
      to: '/blog/how-to-make-a-study-timetable-for-exams',
      label: 'How to Make a Study Timetable for Exams',
      description: 'Plan semester revision alongside regular class attendance.',
    },
  ],
};
