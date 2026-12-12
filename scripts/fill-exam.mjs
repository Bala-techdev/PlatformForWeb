import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { OFFICIAL_DOMAINS, isAllowlistedOfficialUrl } from '../src/config/officialDomains.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const examsDir = path.join(rootDir, 'src', 'data', 'exams');

const argSlug = process.argv[2]?.trim();
const rl = readline.createInterface({ input, output });

try {
  const available = fs
    .readdirSync(examsDir)
    .filter((f) => f.endsWith('.js') && f !== 'index.js')
    .map((f) => f.replace(/\.js$/, ''));

  const slug =
    argSlug ||
    (await rl.question(`Exam slug to fill (${available.slice(0, 8).join(', ')}...): `)).trim();

  if (!available.includes(slug)) {
    console.error(`Unknown exam slug "${slug}". Available: ${available.join(', ')}`);
    process.exit(1);
  }

  const targetPath = path.join(examsDir, `${slug}.js`);
  const mod = await import(`${pathToFileURL(targetPath).href}?t=${Date.now()}`);
  const data = structuredClone(mod.default);
  const today = new Date().toISOString().slice(0, 10);

  console.log(`\nFilling exam data for: ${data.name} (${slug})`);
  console.log('Leave blank to keep current value. URLs must be on OFFICIAL_DOMAINS.\n');

  const askUrl = async (label, current) => {
    const val = (await rl.question(`${label} [${current || 'none'}]: `)).trim() || current || '';
    if (val && !isAllowlistedOfficialUrl(val, OFFICIAL_DOMAINS)) {
      throw new Error(`URL "${val}" is not on OFFICIAL_DOMAINS allowlist.`);
    }
    return val;
  };

  const sourceUrl = await askUrl('Primary Official Source URL', data.officialWebsite?.value || data.officialWebsite?.source);
  const body = (await rl.question(`Conducting Body [${data.conductingBody?.value || ''}]: `)).trim();
  const mode = (await rl.question(`Exam Mode (e.g. CBT / OMR) [${data.mode?.value || ''}]: `)).trim();
  const frequency = (await rl.question(`Frequency [${data.frequency?.value || ''}]: `)).trim();
  const level = (await rl.question(`Exam Level [${data.examLevel?.value || ''}]: `)).trim();
  const minAgeRaw = (await rl.question(`Min Age [${data.eligibility?.age?.min ?? ''}]: `)).trim();
  const maxAgeRaw = (await rl.question(`Max Age [${data.eligibility?.age?.max ?? ''}]: `)).trim();
  const edu = (await rl.question(`Education Eligibility Summary [${data.eligibility?.education?.value || ''}]: `)).trim();
  const markVerified = ((await rl.question('Mark filled fields as verified today? (y/N): ')).trim().toLowerCase() === 'y');
  const nextStatus = markVerified ? 'verified' : 'unverified';
  const nextVerifiedOn = markVerified ? today : null;

  if (body) data.conductingBody = { value: body, source: sourceUrl, verifiedOn: nextVerifiedOn, status: nextStatus };
  if (sourceUrl) data.officialWebsite = { value: sourceUrl, source: sourceUrl, verifiedOn: nextVerifiedOn, status: nextStatus };
  if (mode) data.mode = { value: mode, source: sourceUrl, verifiedOn: nextVerifiedOn, status: nextStatus };
  if (frequency) data.frequency = { value: frequency, source: sourceUrl, verifiedOn: nextVerifiedOn, status: nextStatus };
  if (level) data.examLevel = { value: level, source: sourceUrl, verifiedOn: nextVerifiedOn, status: nextStatus };
  if (minAgeRaw || maxAgeRaw || edu) {
    data.eligibility = {
      age: {
        min: minAgeRaw ? Number(minAgeRaw) : data.eligibility?.age?.min ?? null,
        max: maxAgeRaw ? Number(maxAgeRaw) : data.eligibility?.age?.max ?? null,
        relaxationsSummary: data.eligibility?.age?.relaxationsSummary || null,
        source: sourceUrl,
        verifiedOn: nextVerifiedOn,
        status: nextStatus,
      },
      education: {
        value: edu || data.eligibility?.education?.value || null,
        source: sourceUrl,
        verifiedOn: nextVerifiedOn,
        status: nextStatus,
      },
    };
  }

  fs.writeFileSync(targetPath, `export default ${JSON.stringify(data, null, 2)};\n`);
  console.log(`\nUpdated ${path.relative(rootDir, targetPath)} cleanly.`);
} finally {
  rl.close();
}
