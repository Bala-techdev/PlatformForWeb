import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { fileURLToPath } from 'node:url';
import { OFFICIAL_DOMAINS, REVIEW_DAYS, isAllowlistedOfficialUrl } from '../src/config/officialDomains.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const rulesPath = path.join(rootDir, 'src/data/verifiedRules.json');
const changesPath = path.join(rootDir, 'src/data/ruleChanges.json');

const doc = JSON.parse(fs.readFileSync(rulesPath, 'utf8'));
const changesDoc = fs.existsSync(changesPath)
  ? JSON.parse(fs.readFileSync(changesPath, 'utf8'))
  : { lastUpdated: '', changes: [] };

const rl = readline.createInterface({ input, output });

try {
  const examSlugs = Object.keys(doc.exams || {});
  console.log('\nAvailable exams:', examSlugs.join(', '));
  const examSlug = (await rl.question('Exam slug to verify (e.g. tnpsc): ')).trim();
  const exam = doc.exams?.[examSlug];
  if (!exam) {
    console.error(`Unknown exam slug "${examSlug}".`);
    process.exit(1);
  }

  console.log('\nRules for', exam.name);
  exam.rules.forEach((r, idx) => {
    console.log(`  ${idx + 1}. ${r.ruleKey} [${r.status}] — ${r.label} (${r.value} ${r.unit})`);
  });

  const ruleInput = (await rl.question('Rule key or number: ')).trim();
  const rule =
    exam.rules[Number(ruleInput) - 1] || exam.rules.find((r) => r.ruleKey === ruleInput);
  if (!rule) {
    console.error(`Rule "${ruleInput}" not found.`);
    process.exit(1);
  }

  const newValue = (await rl.question(`Value [${rule.value}]: `)).trim() || rule.value;
  const sourceUrl = (await rl.question(`Official sourceUrl [${rule.sourceUrl}]: `)).trim() || rule.sourceUrl;
  if (!isAllowlistedOfficialUrl(sourceUrl, OFFICIAL_DOMAINS)) {
    console.error(`ERROR: "${sourceUrl}" is not on OFFICIAL_DOMAINS allowlist.`);
    process.exit(1);
  }

  const sourceDocTitle = (await rl.question('Source document title: ')).trim();
  const notificationNo = (await rl.question('Notification number (if applicable): ')).trim();
  const notificationYear = Number((await rl.question(`Notification year [${rule.notificationYear}]: `)).trim()) || rule.notificationYear;
  const evidenceType = ((await rl.question('Evidence type (official-page / official-pdf) [official-pdf]: ')).trim() || 'official-pdf');
  const pageOrSection = (await rl.question('Section / Page number: ')).trim();
  const verifiedBy = (await rl.question('Verified by (your name): ')).trim();
  const archivedNote = (await rl.question('Short verification note / excerpt: ')).trim();

  const today = new Date().toISOString().slice(0, 10);
  const nextReview = new Date(Date.now() + REVIEW_DAYS * 86400000).toISOString().slice(0, 10);
  const hashInput = `${sourceUrl}|${sourceDocTitle}|${notificationNo}|${pageOrSection}|${newValue}|${archivedNote}`;
  const contentHash = crypto.createHash('sha256').update(hashInput).digest('hex');

  const prevStatus = rule.status;
  const prevValue = rule.value;

  rule.value = newValue;
  rule.sourceUrl = sourceUrl;
  rule.sourceDocTitle = sourceDocTitle;
  rule.notificationNo = notificationNo;
  rule.notificationYear = notificationYear;
  rule.retrievedOn = today;
  rule.verifiedBy = verifiedBy;
  rule.verifiedOn = today;
  rule.nextReviewOn = nextReview;
  rule.status = 'verified';
  rule.evidence = {
    type: evidenceType === 'official-page' ? 'official-page' : 'official-pdf',
    pageOrSection,
    contentHash,
    archivedNote,
  };
  rule.changeLog = Array.isArray(rule.changeLog) ? rule.changeLog : [];
  rule.changeLog.push({
    date: today,
    from: prevStatus,
    to: 'verified',
    previousValue: prevValue,
    newValue,
    sourceUrl,
    verifiedBy,
    contentHash,
  });

  doc.lastUpdated = today;
  fs.writeFileSync(rulesPath, JSON.stringify(doc, null, 2) + '\n', 'utf8');

  changesDoc.lastUpdated = today;
  changesDoc.changes.unshift({
    id: `${examSlug}-${rule.ruleKey}-${today}`,
    date: today,
    examSlug,
    examName: exam.name,
    ruleKey: rule.ruleKey,
    previousStatus: prevStatus,
    newStatus: 'verified',
    summary: `Verified ${rule.label}: ${newValue} ${rule.unit} (${sourceDocTitle || notificationNo})`,
    sourceUrl,
    verifiedBy,
  });
  fs.writeFileSync(changesPath, JSON.stringify(changesDoc, null, 2) + '\n', 'utf8');

  console.log(`\nMarked ${examSlug}/${rule.ruleKey} as verified (hash: ${contentHash.slice(0, 12)}...).`);
} finally {
  rl.close();
}
