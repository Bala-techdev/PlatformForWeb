// Compare independent snapshots. Never infer the expected contract from the build under test.
export function compareRoutes(baseline, registry, pages, origin) {
  const issues = [];
  const ids = new Set();
  const byPath = new Map();
  for (const { id, route } of registry) {
    if (!id || ids.has(id)) issues.push(`Missing or duplicate ID at ${route}`);
    if (byPath.has(route)) issues.push(`Duplicate registry route ${route}`);
    ids.add(id);
    byPath.set(route, id);
  }
  const built = new Map(pages.map(page => [page.route, page]));
  if (built.size !== pages.length) issues.push('Duplicate HTML routes');
  for (const [path, entry] of Object.entries(baseline)) {
    if (entry.id !== byPath.get(path)) issues.push(`Registry drift at ${path}: expected ${entry.id || entry.extra}`);
    byPath.delete(path);
    for (const prefix of ['', '/ta', '/hi']) {
      const route = prefix ? prefix + (path === '/' ? '' : path) : path;
      const page = built.get(route);
      if (!page) {
        issues.push(`Missing HTML: ${route}`);
        continue;
      }
      built.delete(route);
      const localized = route === '/ta/compress-pdf-to-100kb';
      const canonical = localized ? route : entry.canonical || path;
      if (page.canonicalHref !== origin + canonical) issues.push(`Canonical drift at ${route}: ${page.canonicalHref}`);
      if (page.indexable !== (prefix ? localized : entry.index)) issues.push(`Indexability drift at ${route}`);
    }
  }
  for (const route of byPath.keys()) issues.push(`Unexpected registry entry: ${route}`);
  for (const route of built.keys()) issues.push(`Unexpected HTML: ${route}`);
  return issues;
}
