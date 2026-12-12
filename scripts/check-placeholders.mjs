import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

if (!fs.existsSync(distDir)) {
  console.error('dist/ directory not found. Run `npm run build` first.');
  process.exit(1);
}

function collectHtmlFiles(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectHtmlFiles(full, files);
    } else if (entry.isFile() && entry.name === 'index.html') {
      files.push(full);
    }
  }
  return files;
}

function stripNonVisible(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const PLACEHOLDER_PATTERNS = [
  { name: 'Bracketed [Insert ...]', regex: /\[Insert\b[^\]]*\]/i },
  { name: 'Bracketed [Coming soon]', regex: /\[Coming\s+soon\]/i },
  { name: 'TODO marker', regex: /\bTODO\s*:/i },
  { name: 'Lorem ipsum', regex: /\bLorem\s+ipsum\b/i },
  { name: 'Unresolved template {{...}}', regex: /\{\{[^}]+\}\}/ },
  { name: 'TBD marker', regex: /\bTBD\b/ },
];

const htmlFiles = collectHtmlFiles(distDir);
const failures = [];
let checkedCount = 0;

for (const filePath of htmlFiles) {
  const html = fs.readFileSync(filePath, 'utf8');
  if (/<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html)) {
    continue;
  }
  checkedCount += 1;
  const rel = path.relative(distDir, filePath);
  const routePath =
    rel === 'index.html' ? '/' : `/${rel.replace(/\/index\.html$/, '').replace(/\\/g, '/')}`;

  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const visibleText = stripNonVisible(bodyMatch ? bodyMatch[1] : html);

  for (const pattern of PLACEHOLDER_PATTERNS) {
    const match = visibleText.match(pattern.regex);
    if (match) {
      failures.push(`[${routePath}] Found ${pattern.name}: "${match[0]}"`);
    }
  }
}

console.log(`Checked ${checkedCount} indexable pre-rendered HTML pages for placeholders.`);
if (failures.length > 0) {
  console.error(`Placeholder check FAILED (${failures.length} issue(s)):`);
  failures.forEach((f) => console.error(`  FAIL  ${f}`));
  process.exit(1);
}
console.log('Placeholder check PASSED with 0 issues.');
