import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { OFFICIAL_DOMAINS, REVIEW_DAYS } from '../src/config/officialDomains.js';
import { evaluateRuleStatus, validateVerifiedRule } from '../src/utils/ruleVerification.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const rulesFilePath = path.join(rootDir, 'src/data/verifiedRules.json');

if (!fs.existsSync(rulesFilePath)) {
  console.error('Missing src/data/verifiedRules.json');
  process.exit(1);
}

const doc = JSON.parse(fs.readFileSync(rulesFilePath, 'utf8'));
const now = new Date();
const reviewDays = Number(doc.reviewCycleDays) || REVIEW_DAYS;
const openMonitorAlerts = Array.isArray(doc.openMonitorAlerts) ? doc.openMonitorAlerts : [];

const errors = [];
const downgraded = [];
let totalRules = 0;
let verifiedCount = 0;
let needsRecheckCount = 0;
let unverifiedCount = 0;

for (const [examSlug, examEntry] of Object.entries(doc.exams || {})) {
  for (const rule of examEntry.rules || []) {
    totalRules += 1;

    if (rule.status === 'verified') {
      const validation = validateVerifiedRule(rule, OFFICIAL_DOMAINS);
      if (!validation.valid) {
        errors.push(`[${examSlug}/${rule.ruleKey}] Invalid verified rule: ${validation.errors.join('; ')}`);
        continue;
      }

      const evaluation = evaluateRuleStatus({ ...rule, examSlug }, { now, reviewDays, openMonitorAlerts });
      if (evaluation.effectiveStatus === 'needs-recheck') {
        rule.status = 'needs-recheck';
        rule.changeLog = Array.isArray(rule.changeLog) ? rule.changeLog : [];
        rule.changeLog.push({
          date: now.toISOString().slice(0, 10),
          from: 'verified',
          to: 'needs-recheck',
          reason: evaluation.reason,
        });
        downgraded.push(`${examSlug}/${rule.ruleKey} (${evaluation.reason})`);
      }
    }

    if (rule.status === 'verified') verifiedCount += 1;
    else if (rule.status === 'needs-recheck') needsRecheckCount += 1;
    else unverifiedCount += 1;
  }
}

if (downgraded.length > 0) {
  doc.lastUpdated = now.toISOString().slice(0, 10);
  fs.writeFileSync(rulesFilePath, JSON.stringify(doc, null, 2) + '\n', 'utf8');
  console.log(`Downgraded ${downgraded.length} stale/alerted rule(s) to "needs-recheck":`);
  downgraded.forEach((d) => console.log(`  - ${d}`));
}

console.log(
  `Checked ${totalRules} rules across ${Object.keys(doc.exams || {}).length} exams ` +
    `(verified: ${verifiedCount}, needs-recheck: ${needsRecheckCount}, unverified: ${unverifiedCount}).`
);

if (errors.length > 0) {
  console.error(`Rule check FAILED (${errors.length} error(s)):`);
  errors.forEach((e) => console.error(`  FAIL  ${e}`));
  process.exit(1);
}

console.log('Rule check PASSED with 0 errors.');
