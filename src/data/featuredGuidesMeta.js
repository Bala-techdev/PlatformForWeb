/**
 * Lightweight homepage guide summary metadata so HomePage does not statically import
 * the full 211+ KB guides.json + calculatorGuides.js payloads (~78 KB gzipped saved).
 */
export const TOTAL_GUIDES_COUNT = 39;

export const FEATURED_HOME_GUIDES = [
  {
    slug: 'how-age-relaxation-works-in-government-exams',
    category: 'Eligibility & Calculators',
    readingTime: '8 min read',
    title: 'How Age Relaxation Works in Government Exams: A Practical Guide',
    summary:
      'Follow a practical method for reading exam age limits, notification cut-off dates, category relaxations, and birth-date eligibility windows.',
  },
  {
    slug: 'how-to-convert-cgpa-to-percentage-for-job-applications',
    category: 'Academic & Career',
    readingTime: '8 min read',
    title: 'How to Convert CGPA to Percentage for Job Applications',
    summary:
      'Choose the right 10-point or 4-point grading scale and university conversion formula, compute credit-weighted CGPA, and verify transcripts cleanly.',
  },
  {
    slug: 'how-to-plan-an-education-loan',
    category: 'Finance & Planning',
    readingTime: '8 min read',
    title: 'How to Plan an Education Loan: EMI, Moratorium & Prepayment Basics',
    summary:
      'Understand education loan moratorium interest rules, compare bank repayment schedules carefully, and prepare lender questions before applying today.',
  },
];
