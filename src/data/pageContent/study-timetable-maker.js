export default {
  path: '/study-timetable-maker',
  intro:
    'Competitive exam aspirants and semester students often abandon rigid schedules because they ignore rest days, subject difficulty, and final-week revision buffers. Study Timetable Maker builds a realistic day-by-day and weekly study plan weighted by each subject’s priority and difficulty, reserves dedicated revision days right before your exam date, tracks completion checkboxes locally in your browser, and exports both a printable PDF and an .ics calendar file.',
  steps: [
    'Pick your Start Date, target Exam Date, Daily Study Hours (e.g. 4 hours), and Revision Buffer Days (e.g. 5 days).',
    'Toggle Rest Days (such as Sunday) so the planner avoids scheduling heavy new topics on break days.',
    'Add or edit Subjects with Priority (1–3) and Difficulty (1–3) weights—hours allocate proportionally.',
    'Check off completed daily blocks in your browser, or export Download PDF, Print, or Export .ICS Calendar.',
  ],
  whyRejected: [
    {
      reason: 'Study plans collapse in week two because zero rest days were reserved.',
      detail:
        'Leaving Sunday (or one day per week) as a rest/catch-up day prevents backlog guilt and keeps long-term momentum steady.',
    },
    {
      reason: 'All subjects get equal time even though one high-weightage subject is weak.',
      detail:
        'Setting Priority = 3 and Difficulty = 3 on weak core subjects automatically gives them a larger share of daily hours.',
    },
    {
      reason: 'New syllabus topics run right up to the night before the exam.',
      detail:
        'Setting Revision Days = 5–7 reserves the final stretch exclusively for mock tests and formula/note revision.',
    },
  ],
  beforeUpload: [
    'Confirm your exact exam date from the official notification or university timetable (TODO: confirm official exam dates on your commission portal).',
    'Set realistic daily study hours that fit around classes or work rather than aspirational 14-hour blocks.',
    'Back up your .ics or PDF schedule if you switch browsers, because checkboxes are stored in localStorage.',
  ],
  mistakes: [
    {
      mistake: 'Setting Revision Days higher than the total days available before the exam.',
      fix: 'Keep Revision Days smaller than the active study window so there is room for initial topic coverage.',
    },
    {
      mistake: 'Leaving every subject at Priority 1 and Difficulty 1.',
      fix: 'Differentiate high-weightage or difficult subjects (Priority 3, Difficulty 3) from lighter revision subjects.',
    },
  ],
  decisionTable: {
    title: 'Worked Examples: Hour Allocation by Priority & Difficulty',
    subtitle: 'How the weighted planner splits daily hours across subjects.',
    columns: ['Schedule Inputs', 'Subject Weights', 'Resulting Allocation'],
    rows: [
      ['30 days, 4 hrs/day, Sunday rest, 5 revision days', 'Aptitude (P3/D3), GS (P2/D2), Language (P2/D1)', '21 study days + 5 revision days; Aptitude gets largest daily block'],
      ['14 days, 6 hrs/day, No rest, 3 revision days', 'Maths (P3/D2), Physics (P2/D3)', '11 study days + 3 revision days (~3 hrs each per day)'],
      ['60 days, 3 hrs/day, Sun rest, 7 revision days', 'Core (P3/D3), Mock Review (P1/D1)', '45 study days + 7 revision days weighted toward Core'],
    ],
  },
  faqs: [
    {
      question: 'How does the timetable decide how many hours each subject gets?',
      answer:
        'Each subject’s weight combines its Priority (1–3) and Difficulty (1–3), and daily study hours are distributed proportionally across non-rest days.',
    },
    {
      question: 'Do my study checkboxes sync to an account?',
      answer:
        'No. Completion checkboxes are saved locally in your browser’s localStorage—nothing is uploaded to Formzilo servers.',
    },
    {
      question: 'What does the .ics calendar export include?',
      answer:
        'It generates standard iCalendar events for your study blocks so you can import them into Google Calendar, Apple Calendar, or Outlook.',
    },
    {
      question: 'Can I print the weekly timetable?',
      answer:
        'Yes. Click Print or Download PDF to save an A4-friendly copy of your full day-by-day schedule.',
    },
    {
      question: 'What happens if I change my exam date later?',
      answer:
        'The schedule recalculates immediately in your browser without losing your subject list.',
    },
  ],
  featuredGuides: [
    {
      to: '/blog/how-to-make-a-study-timetable-for-exams',
      label: 'How to Make a Study Timetable for Exams',
      description: 'Step-by-step guide to revision buffers and realistic daily blocks.',
    },
    {
      to: '/blog/set-exam-deadline-reminders',
      label: 'How to Set Exam Deadline Reminders',
      description: 'Pair your study plan with .ics application deadline alerts.',
    },
  ],
};
