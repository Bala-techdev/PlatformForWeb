import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const vite = await createServer({
  root: rootDir,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
});
const { EXAMS } = await vite.ssrLoadModule('/src/data/exams.js');
await vite.close();

const verifiedRulesPath = path.join(rootDir, 'src/data/verifiedRules.json');
const ruleChangesPath = path.join(rootDir, 'src/data/ruleChanges.json');
const queueDocPath = path.join(rootDir, 'docs/VERIFICATION_QUEUE.md');

const today = new Date().toISOString().slice(0, 10);

function buildRuleRecord({ key, label, value, unit, sourceUrl, notificationYear }) {
  return {
    ruleKey: key,
    label,
    value,
    unit,
    sourceUrl: sourceUrl || '',
    sourceDocTitle: '',
    notificationNo: '',
    notificationYear: notificationYear || new Date().getFullYear(),
    retrievedOn: '',
    verifiedBy: '',
    verifiedOn: '',
    nextReviewOn: '',
    status: 'unverified',
    evidence: {
      type: 'official-page',
      pageOrSection: '',
      contentHash: '',
      archivedNote: '',
    },
    changeLog: [],
  };
}

const examsMap = {};
const mdLines = [
  '# Formzilo Rule Verification Queue',
  '',
  `Generated: ${today}`,
  '',
  'Every rule below is currently seeded as `unverified`. Never mark a rule `verified` without checking the live official notification PDF or official portal page on an allowlisted domain (`src/config/officialDomains.js`).',
  '',
  'Use `npm run verify:rule` to interactively record verification evidence, `contentHash`, and `changeLog` entries.',
  '',
  '## Checklist by Exam & Portal',
  '',
];

for (const exam of EXAMS) {
  const rules = [];
  for (const slot of exam.slots || []) {
    rules.push(
      buildRuleRecord({
        key: `${slot.id}-dimensions`,
        label: `${slot.label} — Dimensions`,
        value: `${slot.widthPx}x${slot.heightPx}`,
        unit: 'px',
        sourceUrl: exam.officialSourceUrl,
        notificationYear: exam.notificationYear,
      }),
      buildRuleRecord({
        key: `${slot.id}-file-size`,
        label: `${slot.label} — File Size`,
        value: `${slot.minKB}-${slot.maxKB}`,
        unit: 'KB',
        sourceUrl: exam.officialSourceUrl,
        notificationYear: exam.notificationYear,
      }),
      buildRuleRecord({
        key: `${slot.id}-dpi-format`,
        label: `${slot.label} — DPI & Format`,
        value: `${slot.dpi} DPI ${slot.outputFormat || 'JPG'}`,
        unit: 'metadata',
        sourceUrl: exam.officialSourceUrl,
        notificationYear: exam.notificationYear,
      })
    );
  }

  // Standard recruitment rule placeholders (age, fee, dates) for exam verification
  if (exam.category === 'Exam') {
    rules.push(
      buildRuleRecord({
        key: 'age-limit',
        label: `${exam.name} — Age Limit`,
        value: 'Check active notification',
        unit: 'years',
        sourceUrl: exam.officialSourceUrl,
        notificationYear: exam.notificationYear,
      }),
      buildRuleRecord({
        key: 'application-fee',
        label: `${exam.name} — Application Fee`,
        value: 'Check active notification',
        unit: 'INR',
        sourceUrl: exam.officialSourceUrl,
        notificationYear: exam.notificationYear,
      }),
      buildRuleRecord({
        key: 'important-dates',
        label: `${exam.name} — Application & Exam Dates`,
        value: 'Check active notification',
        unit: 'dates',
        sourceUrl: exam.officialSourceUrl,
        notificationYear: exam.notificationYear,
      })
    );
  }

  examsMap[exam.slug] = {
    slug: exam.slug,
    name: exam.name,
    fullName: exam.fullName,
    sourceId: exam.slug,
    suggestedOfficialSite: exam.officialSourceUrl || 'confirm',
    rules,
  };

  mdLines.push(`### ${exam.name} (\`${exam.slug}\`)`);
  mdLines.push(`- **Official site to check:** ${exam.officialSourceUrl || 'N/A'} *(confirm)*`);
  mdLines.push(`- **Fields to fill:** \`sourceUrl\`, \`sourceDocTitle\`, \`notificationNo\`, \`notificationYear\`, \`evidence.type\`, \`evidence.pageOrSection\`, \`evidence.contentHash\`, \`verifiedBy\`, \`verifiedOn\``);
  for (const r of rules) {
    mdLines.push(`  - [ ] \`${r.ruleKey}\` (${r.label}): current \`${r.value} ${r.unit}\` — status: \`${r.status}\``);
  }
  mdLines.push('');
}

const verifiedRulesPayload = {
  schemaVersion: 1,
  reviewCycleDays: 90,
  lastUpdated: today,
  openMonitorAlerts: [],
  exams: examsMap,
};

fs.writeFileSync(verifiedRulesPath, JSON.stringify(verifiedRulesPayload, null, 2) + '\n', 'utf8');

if (!fs.existsSync(ruleChangesPath)) {
  const initialChanges = {
    lastUpdated: today,
    changes: [
      {
        id: 'init-schema-2026-12-09',
        date: today,
        examSlug: 'all',
        examName: 'All Exams',
        ruleKey: 'schema-init',
        previousStatus: 'legacy',
        newStatus: 'unverified',
        summary: 'Seeded all exam rules under the structured verification schema with evidence tracking.',
        sourceUrl: '',
        verifiedBy: 'System Seed',
      },
    ],
  };
  fs.writeFileSync(ruleChangesPath, JSON.stringify(initialChanges, null, 2) + '\n', 'utf8');
}

fs.writeFileSync(queueDocPath, mdLines.join('\n'), 'utf8');
console.log(`Seeded ${Object.keys(examsMap).length} exams into src/data/verifiedRules.json and docs/VERIFICATION_QUEUE.md.`);
