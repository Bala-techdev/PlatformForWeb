import { DiscoveryLink as Link } from '../components/DiscoveryLink.jsx';
import { AcademicSuitePanel } from '../components/AcademicSuitePanel.jsx';
import { StudentCalculatorsHub } from '../components/StudentCalculator.jsx';
import { STUDENT_TOOLS } from '../data/studentTools.js';
import { useCopy } from '../locales/useCopy.js';

export default function CalculatorsPage() {
  const tr = useCopy();
  const everydayCalcs = STUDENT_TOOLS.filter((t) => t.category === 'calculators');

  return (
    <div className="space-y-8">
      <StudentCalculatorsHub />

      <AcademicSuitePanel />

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {tr('Everyday Academic & Planning Calculators')}
        </h2>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {tr('Alongside competitive exam age eligibility, CGPA conversion, education loan EMI, government salary estimation, and beginner SIP planning, Formzilo also provides fast everyday calculators for college students—all running 100% locally inside your browser with transparent formulas, worked examples, and downloadable PDF summaries.')}
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {everydayCalcs.map((calc) => (
            <Link
              key={calc.path}
              to={calc.path}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <p className="font-semibold text-slate-900 dark:text-white">{tr.route(calc.path, calc.name)}</p>
              <p className="mt-1 text-slate-600 dark:text-slate-300">{tr.hint({ route: calc.path, shortDescription: calc.subtitle })}</p>
            </Link>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {tr('Note: All calculator formulas execute inside your browser without uploading personal marks, birth dates, or financial inputs to any server. Each calculator displays the exact mathematical formula used, worked examples, and quick export or reset controls. Always verify final institutional rounding rules (such as 9.5 vs 10x CGPA multipliers), category-wise age relaxations, and bank loan terms in official notifications before submitting admission or recruitment forms.')}
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {tr("How Formzilo's Student Calculator Suite Works")}
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {tr('Whether you are checking if your date of birth qualifies on a TNPSC or UPSC crucial date, converting semester SGPA/CGPA to percentage for a job application, estimating monthly education loan EMIs after a study moratorium, or understanding how 7th CPC allowances and NPS deductions affect government in-hand pay, Formzilo keeps every equation visible and verifiable.')}
          </p>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {tr('How to choose the right calculator: use')} <Link to="/age-eligibility-calculator" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/age-eligibility-calculator', 'Age Eligibility Calculator')}</Link> {tr('when you need category relaxations against a notification cut-off date, and')} <Link to="/date-difference-calculator" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/date-difference-calculator', 'Date Difference Calculator')}</Link> {tr('for general experience or notice-period day counts. Pick')} <Link to="/cgpa-to-percentage-calculator" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/cgpa-to-percentage-calculator', 'CGPA to Percentage')}</Link> {tr('when your transcript lists credit-weighted grade points, or')} <Link to="/average-marks-calculator" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/average-marks-calculator', 'Average Marks Calculator')}</Link> {tr('when entering raw paper marks out of 50 or 100. For financial planning, compare')} <Link to="/education-loan-emi-calculator" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/education-loan-emi-calculator', 'Education Loan EMI')}</Link>, <Link to="/government-salary-calculator" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/government-salary-calculator', 'Government Salary')}</Link>, {tr('and')} <Link to="/sip-calculator" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/sip-calculator', 'Beginner SIP')}</Link> {tr('illustrations—all computed locally with zero server storage.')}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {[
            {
              to: '/blog/how-to-calculate-age-for-government-exams',
              title: 'How to Calculate Age for Govt Exams',
              desc: 'Understand crucial dates, inclusive birth-date windows, and relaxation rules.',
            },
            {
              to: '/blog/how-to-convert-cgpa-to-percentage-for-job-applications',
              title: 'Convert CGPA to Percentage Accurately',
              desc: 'Compare CBSE ×9.5, VTU, Anna University, and custom transcript rules.',
            },
            {
              to: '/blog/how-to-plan-an-education-loan',
              title: 'How to Plan an Education Loan',
              desc: 'See how moratorium simple interest and tenure affect total repayment.',
            },
          ].map((g) => (
            <Link
              key={g.to}
              to={g.to}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">{g.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{g.desc}</p>
            </Link>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{tr('Planning an Education Loan')}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {tr('Model study-period simple interest, test servicing vs. capitalizing moratorium interest, and see how a small extra monthly payment cuts total interest in the')} <Link to="/education-loan-emi-calculator" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/education-loan-emi-calculator', 'EMI Calculator')}</Link>.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{tr('Estimating Govt In-Hand Salary')}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {tr('Compare Basic Pay, DA%, X/Y/Z city HRA%, and Transport Allowance against NPS and tax deductions in the')} <Link to="/government-salary-calculator" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/government-salary-calculator', 'Government Salary Calculator')}</Link>.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{tr('Converting CGPA for Applications')}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {tr('Select CBSE ×9.5, VTU (CGPA − 0.75) × 10, direct ×10, or a custom transcript rule and export a local summary PDF in the')} <Link to="/cgpa-to-percentage-calculator" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">{tr.route('/cgpa-to-percentage-calculator', 'CGPA Converter')}</Link>.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{tr('Frequently Asked Questions')}</h3>
          <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
              {tr('Are the formulas official?')}
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {tr('Each calculator uses standard published mathematical conventions (such as reducing-balance EMI, 7th CPC entry cells, and institutional CGPA rules) and cites reference links where applicable, but official notifications, university registrars, and bank sanction letters always take precedence.')}
            </p>
          </details>
          <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
              {tr('Can I export results?')}
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {tr('Yes. Each core calculator lets you copy a plain-text breakdown, print or save a local PDF summary, or share parameter links without storing anything on a server.')}
            </p>
          </details>
          <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
              {tr('Do you store my financial or academic inputs?')}
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {tr('No. All inputs and calculations stay exclusively in your browser memory or optional local browser storage—Formzilo never transmits your salary, loan, or marksheet inputs to any server.')}
            </p>
          </details>
        </div>
      </section>
    </div>
  );
}
