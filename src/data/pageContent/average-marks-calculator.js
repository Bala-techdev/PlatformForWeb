export default {
  path: '/average-marks-calculator',
  intro:
    'College admission forms, scholarship portals, and job applications frequently ask for both your aggregate percentage across all subjects and your average marks per subject—sometimes with different maximum marks per paper (e.g., 100 for theory, 50 for practicals). Average Marks Calculator lets you enter each subject’s obtained marks and maximum marks, computes Total Obtained, Total Maximum, Overall Percentage, Average Score, Highest, and Lowest marks, and lets you download a local PDF summary.',
  steps: [
    'Edit the default subject rows or click + Add Subject to match your marksheet papers.',
    'Enter Obtained Marks and Maximum Marks for each subject (supports 50, 75, 100, or custom totals).',
    'Read the live Total Marks, Overall Percentage, Mean Score, Highest Subject, and Lowest Subject cards.',
    'Click Download PDF Summary to save a local record of your breakdown.',
  ],
  whyRejected: [
    {
      reason: 'Averaging subject percentages directly when papers have different maximum marks.',
      detail:
        'If Theory is out of 100 and Practical is out of 50, a simple mean of percentages distorts the true aggregate. Formzilo sums Total Obtained ÷ Total Maximum × 100.',
    },
    {
      reason: 'Including optional/additional subjects that the application form excludes.',
      detail:
        'Check whether your target university counts "Best of 4 / Best of 5" or all mandatory subjects, and add only the applicable rows.',
    },
    {
      reason: 'Rounding intermediate subject marks before summing.',
      detail:
        'Enter exact marks from your marksheet so the final aggregate percentage matches official rounding.',
    },
  ],
  beforeUpload: [
    'Check your application instructions for whether internal/practical papers or "Best of 5" rules apply.',
    'Verify each paper’s Maximum Marks (50 vs. 100 vs. 150) directly from your marksheet.',
    'Keep a copy of the PDF summary for quick reference while filling multiple forms.',
  ],
  mistakes: [
    {
      mistake: 'Leaving Maximum Marks at 100 for a 50-mark practical paper.',
      fix: 'Update the Max column to 50 so the aggregate denominator stays accurate.',
    },
    {
      mistake: 'Using Average Marks when the form asks for credit-weighted CGPA.',
      fix: 'Use Formzilo’s CGPA to Percentage Calculator if your transcript reports SGPA/CGPA and credits.',
    },
  ],
  decisionTable: {
    title: 'Worked Examples: Aggregate Percentage & Mean Marks',
    subtitle: 'Sample marksheets showing equal and mixed maximum-mark papers.',
    columns: ['Subject Marks Entered', 'Total Obtained / Max', 'Computed Result'],
    rows: [
      ['88/100, 82/100, 79/100, 91/100', '340 / 400', '85.00% overall • Mean 85.00 • High 91 • Low 79'],
      ['76/100, 84/100, 45/50 (Practical)', '205 / 250', '82.00% overall • Mean 68.33 marks • High 84 • Low 45'],
      ['92/100, 89/100, 95/100, 86/100, 88/100', '450 / 500', '90.00% overall • Mean 90.00 • High 95 • Low 86'],
    ],
  },
  faqs: [
    {
      question: 'How does it handle subjects with different maximum marks (like 100 and 50)?',
      answer:
        'Overall Percentage divides Total Obtained Marks by Total Maximum Marks across all rows, rather than taking an unweighted average of individual percentages.',
    },
    {
      question: 'Can I add more than 4 subjects (such as 5, 6, or 8 papers)?',
      answer:
        'Yes. Click + Add Subject to add as many rows as your marksheet has, or remove unused rows anytime.',
    },
    {
      question: 'How do I calculate "Best of 5" percentage?',
      answer:
        'Remove the lowest-scoring optional subject row (or enter only your top 5 eligible subjects) to see the exact Best-of-5 aggregate.',
    },
    {
      question: 'Are my exam marks uploaded or saved to a server?',
      answer:
        'No. All calculations and optional PDF exports run 100% locally in your browser memory.',
    },
    {
      question: 'What if I need to convert CGPA instead of raw marks?',
      answer:
        'Use the CGPA to Percentage Calculator for CBSE ×9.5, VTU, Anna University, or custom university formulas.',
    },
  ],
  featuredGuides: [
    {
      to: '/blog/how-to-convert-cgpa-to-percentage-for-job-applications',
      label: 'How to Convert CGPA to Percentage for Job Applications',
      description: 'Compare raw marks percentage vs. university CGPA conversion rules.',
    },
    {
      to: '/blog/how-to-calculate-attendance-percentage',
      label: 'How to Calculate Attendance Percentage',
      description: 'Check semester attendance eligibility alongside exam marks.',
    },
  ],
};
