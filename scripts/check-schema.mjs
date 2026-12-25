import {
  forEachPrerenderedPage,
  getSchemaTypes,
  normalizeText,
} from './lib/prerenderedPages.mjs';

const failures = [];
let routeCount = 0;
let typedSchemas = 0;

function requireVisible(page, schemaType, value, field) {
  if (!page.indexable || !page.selfCanonical) return;
  const expected = normalizeText(value);
  if (expected && !normalizeText(page.allText).includes(expected)) {
    failures.push(`${page.route}: ${schemaType}.${field} is not visible: "${value}"`);
  }
}

function inspectSchema(page, schema) {
  if (schema?.__parseError) {
    failures.push(`${page.route}: invalid JSON-LD (${schema.__parseError})`);
    return;
  }
  const types = getSchemaTypes(schema);
  if (!types.size) {
    failures.push(`${page.route}: JSON-LD has no @type`);
    return;
  }

  const visit = (value) => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== 'object') return;

    const type = Array.isArray(value['@type']) ? value['@type'].join(',') : value['@type'];
    if (type === 'WebApplication' || type === 'Article' || type === 'Organization' || type === 'WebSite') {
      if (value.name) requireVisible(page, type, value.name, 'name');
    }
    if (type === 'Article' && value.headline) {
      requireVisible(page, type, value.headline, 'headline');
    }
    if (type === 'FAQPage') {
      const entities = value.mainEntity || [];
      if (!entities.length) {
        failures.push(`${page.route}: FAQPage.mainEntity is empty`);
      }
      for (const entity of entities) {
        const qName = String(entity?.name || '').trim();
        const aText = String(entity?.acceptedAnswer?.text || '').trim();
        if (!qName) failures.push(`${page.route}: FAQPage Question.name is empty`);
        if (!aText) failures.push(`${page.route}: FAQPage acceptedAnswer.text is empty`);
        if (qName) requireVisible(page, 'FAQPage', qName, 'Question.name');
        if (aText) requireVisible(page, 'FAQPage', aText, 'Answer.text');
      }
    }
    if (type === 'HowTo') {
      if (value.name) requireVisible(page, type, value.name, 'name');
      for (const step of value.step || []) {
        requireVisible(page, 'HowTo', step.name, 'HowToStep.name');
        requireVisible(page, 'HowTo', step.text, 'HowToStep.text');
      }
    }
    if (type === 'BreadcrumbList') {
      for (const item of value.itemListElement || []) {
        requireVisible(page, type, item.name, 'ListItem.name');
      }
    }
    Object.values(value).forEach(visit);
  };
  visit(schema);
}

forEachPrerenderedPage((page) => {
  routeCount += 1;
  for (const schema of page.schemas) inspectSchema(page, schema);
  typedSchemas += page.schemas.filter((schema) => getSchemaTypes(schema).size > 0).length;
}, { includeMainText: false, includeAllText: true, includeEditorialText: false });
console.log(`Parsed ${typedSchemas} JSON-LD block(s) across ${routeCount} prerendered routes.`);
if (failures.length) {
  console.error(`Schema check FAILED with ${failures.length} issue(s):`);
  failures.forEach((failure) => console.error(`  - ${failure}`));
  process.exitCode = 1;
} else {
  console.log('Schema check PASSED.');
}
