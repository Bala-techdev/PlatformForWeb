import {
  loadPrerenderedPages,
  normalizeText,
} from './lib/prerenderedPages.mjs';
import { SEO_PAGE_MAP } from '../src/data/seoMap.js';

const isPrimaryPage = (page) =>
  page.indexable &&
  page.selfCanonical &&
  !page.route.startsWith('/ta/') &&
  !page.route.startsWith('/hi/') &&
  page.route !== '/ta' &&
  page.route !== '/hi';
const pages = loadPrerenderedPages({
  includeAllText: false,
  contentFilter: isPrimaryPage,
}).filter(isPrimaryPage);

function duplicateGroups(field) {
  const grouped = new Map();
  for (const page of pages) {
    const value = normalizeText(page[field]);
    if (!value) continue;
    const routes = grouped.get(value) || [];
    routes.push(page.route);
    grouped.set(value, routes);
  }
  return [...grouped.values()].filter((routes) => routes.length > 1);
}

function shingles(value, size = 5) {
  const tokens = normalizeText(value).split(/\s+/).filter(Boolean);
  const result = new Set();
  for (let index = 0; index <= tokens.length - size; index += 1) {
    result.add(tokens.slice(index, index + size).join(' '));
  }
  return result;
}

function jaccard(left, right) {
  if (!left.size || !right.size) return 0;
  let intersection = 0;
  for (const token of left) if (right.has(token)) intersection += 1;
  return intersection / (left.size + right.size - intersection);
}

function examNameFromH1(h1) {
  return h1.replace(/\s+photo\s*(?:&|and)\s*signature\s*resizer\s*$/i, '').trim();
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const duplicateTitles = duplicateGroups('title');
const duplicateDescriptions = duplicateGroups('description');
const duplicateH1s = duplicateGroups('h1');
const prepared = pages.map((page) => ({
  ...page,
  comparisonText: page.editorialText || page.text,
  shingles: shingles(page.editorialText || page.text),
}));
const similarityPairs = [];
const examNameOnlyPairs = [];
const routesByPath = new Map(pages.map((page) => [page.route, page]));
const mapFailures = [];
const primaryKeywordOwners = new Map();
for (const record of SEO_PAGE_MAP) {
  const page = routesByPath.get(record.path);
  if (!page) mapFailures.push(`${record.path}: no indexable self-canonical prerendered route`);
  else {
    if (page.title !== record.title) mapFailures.push(`${record.path}: SEO map title differs from rendered title`);
    if (page.description !== record.description) mapFailures.push(`${record.path}: SEO map description differs from rendered description`);
    if (page.h1 !== record.h1) mapFailures.push(`${record.path}: SEO map H1 differs from rendered H1`);
  }
  if (record.secondaryKeywords.length < 3 || record.secondaryKeywords.length > 5) {
    mapFailures.push(`${record.path}: expected 3–5 secondary keyword phrases`);
  }
  if (!record.uniqueContentFields.length) mapFailures.push(`${record.path}: unique content fields are missing`);
  const keyword = normalizeText(record.primaryKeyword);
  const owner = primaryKeywordOwners.get(keyword);
  if (owner) mapFailures.push(`${record.path}: primary keyword duplicates ${owner}`);
  else primaryKeywordOwners.set(keyword, record.path);
}

for (let leftIndex = 0; leftIndex < prepared.length; leftIndex += 1) {
  const left = prepared[leftIndex];
  for (let rightIndex = leftIndex + 1; rightIndex < prepared.length; rightIndex += 1) {
    const right = prepared[rightIndex];
    const similarity = jaccard(left.shingles, right.shingles);
    if (similarity >= 0.7) {
      similarityPairs.push({ left: left.route, right: right.route, similarity });
    }

    const leftExam = examNameFromH1(left.h1);
    const rightExam = examNameFromH1(right.h1);
    if (!leftExam || !rightExam || normalizeText(leftExam) === normalizeText(rightExam)) continue;
    const leftNormalized = normalizeText(left.comparisonText).replace(
      new RegExp(`\\b${escapeRegExp(normalizeText(leftExam))}\\b`, 'g'),
      'exam'
    );
    const rightNormalized = normalizeText(right.comparisonText).replace(
      new RegExp(`\\b${escapeRegExp(normalizeText(rightExam))}\\b`, 'g'),
      'exam'
    );
    const commonSimilarity = jaccard(shingles(leftNormalized), shingles(rightNormalized));
    if (commonSimilarity >= 0.7) {
      examNameOnlyPairs.push({
        left: left.route,
        right: right.route,
        similarity: commonSimilarity,
        names: `${leftExam} / ${rightExam}`,
      });
    }
  }
}

function printGroups(label, groups) {
  console.log(`${label}: ${groups.length}`);
  for (const group of groups) {
    console.log(`  - ${group.join(' | ')}`);
  }
}

console.log(`Compared ${pages.length} indexable, self-canonical, non-localized routes.`);
printGroups('Duplicate titles', duplicateTitles);
printGroups('Duplicate descriptions', duplicateDescriptions);
printGroups('Duplicate H1s', duplicateH1s);
console.log(`Visible-text shingle pairs ≥70%: ${similarityPairs.length}`);
for (const pair of similarityPairs) {
  console.log(`  - ${(pair.similarity * 100).toFixed(1)}% ${pair.left} ↔ ${pair.right}`);
}
console.log(`Pages differing primarily by exam name: ${examNameOnlyPairs.length}`);
for (const pair of examNameOnlyPairs) {
  console.log(`  - ${(pair.similarity * 100).toFixed(1)}% ${pair.left} ↔ ${pair.right} (${pair.names})`);
}
console.log(`SEO map issues: ${mapFailures.length}`);
mapFailures.forEach((issue) => console.error(`  - ${issue}`));

const errors =
  duplicateTitles.length +
  duplicateDescriptions.length +
  duplicateH1s.length +
  similarityPairs.length +
  examNameOnlyPairs.length +
  mapFailures.length;
if (errors) {
  console.error(`Duplicate check FAILED with ${errors} unresolved duplicate signal(s).`);
  process.exitCode = 1;
} else {
  console.log('Duplicate check PASSED.');
}
