import { useMemo, useState } from 'react';
import { ArrowLeftRight, ExternalLink } from 'lucide-react';
import { EXAMS } from '../data/exams.js';
import verifiedRules from '../data/verifiedRules.json';
import ruleChanges from '../data/ruleChanges.json';
import { buildExamRequirementRecord, compareExamRequirements, validateExamRequirementRecord } from '../utils/examRequirementSchema.js';
import { useCopy } from '../locales/useCopy.js';

export function ExamRequirementComparison({ defaultA = 'tnpsc', defaultB = 'upsc' }) {
  const tr = useCopy();
  const [slugA, setSlugA] = useState(defaultA);
  const [slugB, setSlugB] = useState(defaultB);

  const recordsBySlug = useMemo(() => {
    const map = {};
    for (const exam of EXAMS) {
      map[exam.slug] = buildExamRequirementRecord(exam, verifiedRules, ruleChanges);
    }
    return map;
  }, []);

  const recA = recordsBySlug[slugA] || recordsBySlug[EXAMS[0]?.slug];
  const recB = recordsBySlug[slugB] || recordsBySlug[EXAMS[1]?.slug] || recA;
  const safeToCompare = [recA, recB].every(record => validateExamRequirementRecord(record).valid);
  const rows = safeToCompare
    ? compareExamRequirements(recA, recB, { safeMode: true, verifiedRulesDoc: verifiedRules })
    : [];

  return (
    <section
      id="compare-kits"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center gap-2">
        <ArrowLeftRight className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {tr('Compare Exam & Application Kit Requirements')}
        </h2>
      </div>
      {!safeToCompare && <p role="alert">{tr('One of these records failed a data consistency check. Compare the official notifications before using these settings.')}</p>}
      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        {tr('Side-by-side comparison generated directly from Formzilo preset records. Always confirm active limits on the linked official portal.')}
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
          {tr('First Exam / Portal')}
          <select
            value={slugA}
            onChange={(e) => setSlugA(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {EXAMS.map((exam) => (
              <option key={exam.slug} value={exam.slug}>
                {exam.name} ({exam.category})
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
          {tr('Second Exam / Portal')}
          <select
            value={slugB}
            onChange={(e) => setSlugB(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            {EXAMS.map((exam) => (
              <option key={exam.slug} value={exam.slug}>
                {exam.name} ({exam.category})
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
          <thead className="bg-slate-50 text-slate-700 dark:bg-slate-800/70 dark:text-slate-200">
            <tr>
              <th className="px-3 py-2.5 font-semibold">{tr('Requirement')}</th>
              <th className="px-3 py-2.5 font-semibold">{recA?.examination}</th>
              <th className="px-3 py-2.5 font-semibold">{recB?.examination}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {rows.map((row) => (
              <tr key={row.label}>
                <td className="px-3 py-2.5 font-medium text-slate-700 dark:text-slate-300">{tr('comparison-row:' + row.label)}</td>
                <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">
                  {row.label === 'Official URL' && row.a.startsWith('http') ? (
                    <a href={row.a} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-indigo-600 hover:underline dark:text-indigo-400">
                      {row.a}
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  ) : row.a}
                </td>
                <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">
                  {row.label === 'Official URL' && row.b.startsWith('http') ? (
                    <a href={row.b} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-indigo-600 hover:underline dark:text-indigo-400">
                      {row.b}
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  ) : row.b}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
