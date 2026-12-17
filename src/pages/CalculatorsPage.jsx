import { Link } from 'react-router-dom';
import { StudentCalculatorsHub } from '../components/StudentCalculator.jsx';
import { STUDENT_TOOLS } from '../data/studentTools.js';

export default function CalculatorsPage() {
  const everydayCalcs = STUDENT_TOOLS.filter((t) => t.category === 'calculators');

  return (
    <div className="space-y-8">
      <StudentCalculatorsHub />

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Everyday Academic &amp; Planning Calculators
        </h2>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Alongside competitive exam age eligibility, CGPA conversion, education loan EMI, government salary estimation, and beginner SIP planning, Formzilo also provides fast everyday calculators for college students—all running 100% locally inside your browser with transparent formulas, worked examples, and downloadable PDF summaries.
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {everydayCalcs.map((calc) => (
            <Link
              key={calc.path}
              to={calc.path}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <p className="font-semibold text-slate-900 dark:text-white">{calc.name}</p>
              <p className="mt-1 text-slate-600 dark:text-slate-300">{calc.subtitle}</p>
            </Link>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Note: All calculator formulas execute inside your browser without uploading personal marks, birth dates, or financial inputs to any server. Each calculator displays the exact mathematical formula used, worked examples, and quick export or reset controls. Always verify final institutional rounding rules (such as 9.5 vs 10x CGPA multipliers), category-wise age relaxations, and bank loan terms in official notifications before submitting admission or recruitment forms.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            How Formzilo&apos;s Student Calculator Suite Works
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Whether you are checking if your date of birth qualifies on a TNPSC or UPSC crucial date, converting semester SGPA/CGPA to percentage for a job application, estimating monthly education loan EMIs after a study moratorium, or understanding how 7th CPC allowances and NPS deductions affect government in-hand pay, Formzilo keeps every equation visible and verifiable.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Planning an Education Loan</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Model study-period simple interest, test servicing vs. capitalizing moratorium interest, and see how a small extra monthly payment cuts total interest in the <Link to="/education-loan-emi-calculator" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">EMI Calculator</Link>.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Estimating Govt In-Hand Salary</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Compare Basic Pay, DA%, X/Y/Z city HRA%, and Transport Allowance against NPS and tax deductions in the <Link to="/government-salary-calculator" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">Government Salary Calculator</Link>.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Converting CGPA for Applications</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Select CBSE ×9.5, VTU (CGPA − 0.75) × 10, direct ×10, or a custom transcript rule and export a local summary PDF in the <Link to="/cgpa-to-percentage-calculator" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">CGPA Converter</Link>.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Frequently Asked Questions</h3>
          <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
              Are the formulas official?
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Each calculator uses standard published mathematical conventions (such as reducing-balance EMI, 7th CPC entry cells, and institutional CGPA rules) and cites reference links where applicable, but official notifications, university registrars, and bank sanction letters always take precedence.
            </p>
          </details>
          <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
              Can I export results?
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Yes. Each core calculator lets you copy a plain-text breakdown, print or save a local PDF summary, or share parameter links without storing anything on a server.
            </p>
          </details>
          <details className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <summary className="cursor-pointer text-sm font-semibold text-slate-900 dark:text-white">
              Do you store my financial or academic inputs?
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              No. All inputs and calculations stay exclusively in your browser memory or optional local browser storage—Formzilo never transmits your salary, loan, or marksheet inputs to any server.
            </p>
          </details>
        </div>
      </section>
    </div>
  );
}
