import { readFileSync } from 'node:fs';
import { FEATURE_REGISTRY } from '../src/data/featureRegistry.js';
import { loadPrerenderedPages, SITE_URL } from './lib/prerenderedPages.mjs';
import { compareRoutes } from './lib/routeParity.mjs';

const baseline = JSON.parse(readFileSync(new URL('./lib/routeBaseline.json', import.meta.url), 'utf8'));
const pages = loadPrerenderedPages({ includeMainText: false, includeAllText: false, includeEditorialText: false });
const extras = Object.entries(baseline).filter(([, entry]) => entry.extra);
const issues = compareRoutes(baseline, FEATURE_REGISTRY, pages, SITE_URL);
console.log(`${FEATURE_REGISTRY.length} registered, ${extras.length} exceptions, ${pages.length} HTML routes`);
for (const [path, entry] of extras) console.log(`${entry.extra}: ${path}`);
if (issues.length) {
  console.error(issues.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Registry, locale, canonical and indexability parity passed.');
}
