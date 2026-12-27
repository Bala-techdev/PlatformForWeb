import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function collectHtmlFiles(dir, files = []) {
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

export function stripNonVisible(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const PLACEHOLDER_PATTERNS = [
  { name: 'Bracketed [Insert ...]', regex: /\[Insert\b[^\]]*\]/i },
  { name: 'Bracketed [Coming soon]', regex: /\[Coming\s+soon\]/i },
  { name: 'TODO marker', regex: /\bTODO\s*:/i },
  { name: 'Lorem ipsum', regex: /\bLorem\s+ipsum\b/i },
  { name: 'Unresolved template {{...}}', regex: /\{\{[^}]+\}\}/ },
  { name: 'TBD marker', regex: /\bTBD\b/ },
];

export function checkPlaceholderHtmlFiles(distDir) {
  if (!fs.existsSync(distDir)) throw new Error('dist/ directory not found. Run `npm run build` first.');
  const failures = [];
  const htmlFiles = collectHtmlFiles(distDir);

  for (const filePath of htmlFiles) {
    const html = fs.readFileSync(filePath, 'utf8');
    const rel = path.relative(distDir, filePath);
    const routePath =
      rel === 'index.html' ? '/' : `/${rel.replace(/\/index\.html$/, '').replace(/\\/g, '/')}`;

    const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    const visibleText = stripNonVisible(bodyMatch ? bodyMatch[1] : html);

    for (const pattern of PLACEHOLDER_PATTERNS) {
      const match = visibleText.match(pattern.regex);
      if (match) failures.push(`[${routePath}] Found ${pattern.name}: "${match[0]}"`);
    }
  }

  return { checkedCount: htmlFiles.length, failures };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const distDir = path.resolve(__dirname, '..', 'dist');
  try {
    const { checkedCount, failures } = checkPlaceholderHtmlFiles(distDir);
    console.log(`Checked ${checkedCount} pre-rendered HTML pages, including noindex routes, for placeholders.`);
    if (failures.length > 0) {
      console.error(`Placeholder check FAILED (${failures.length} issue(s)):`);
      failures.forEach((failure) => console.error(`  FAIL  ${failure}`));
      process.exitCode = 1;
    } else {
      console.log('Placeholder check PASSED with 0 issues.');
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
