import { describe, expect, it } from 'vitest';
import { FEATURE_BY_ID, FEATURE_REGISTRY } from '../data/featureRegistry.js';
import { compareRoutes } from '../../scripts/lib/routeParity.mjs';
import baseline from '../../scripts/lib/routeBaseline.json';

const origin = 'https://example.test';
const registry = [{ id: 'a', route: '/a' }];
const expected = { '/a': { id: 'a', index: true } };
const pages = ['', '/hi', '/ta'].map(prefix => ({
  route: prefix + '/a', canonicalHref: origin + '/a', indexable: !prefix,
}));

describe('registry contract', () => {
  it('keeps every ID mapped to its original route without registering aliases as new tools', () => {
    expect(FEATURE_BY_ID.size).toBe(171);
    expect(FEATURE_REGISTRY).toHaveLength(171);
    expect(Object.values(baseline).filter(row => row.extra)).toHaveLength(26);
    for (const [route, entry] of Object.entries(baseline)) {
      if (entry.id) expect(FEATURE_BY_ID.get(entry.id)?.route).toBe(route);
    }
    expect(FEATURE_BY_ID.get('formzilo-flow').capabilities.inputs).toEqual(['image', 'pdf']);
  });

  it('rejects a missing locale, wrong canonical, changed indexability or duplicate ID', () => {
    expect(compareRoutes(expected, registry, pages, origin)).toEqual([]);
    const changed = [{ ...pages[0], canonicalHref: origin + '/b' }, { ...pages[1], indexable: true }];
    expect(compareRoutes(expected, registry, changed, origin)).toEqual([
      'Canonical drift at /a: https://example.test/b', 'Missing HTML: /ta/a', 'Indexability drift at /hi/a',
    ]);
    expect(compareRoutes(expected, registry.concat(registry), pages, origin)).toContain('Missing or duplicate ID at /a');
  });
});
