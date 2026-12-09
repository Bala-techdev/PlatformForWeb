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
    </div>
  );
}
