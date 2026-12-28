import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { checkPlaceholderHtmlFiles } from '../../scripts/check-placeholders.mjs';

describe('AdSense visible placeholder regression', () => {
  let fixtureDir;

  afterEach(() => {
    if (fixtureDir) rmSync(fixtureDir, { recursive: true, force: true });
    fixtureDir = undefined;
  });

  it('checks noindex route HTML and ignores placeholders hidden in scripts', () => {
    fixtureDir = mkdtempSync(join(tmpdir(), 'formzilo-placeholder-check-'));
    const noindexRoute = join(fixtureDir, 'hi', 'typing-test');
    mkdirSync(noindexRoute, { recursive: true });
    writeFileSync(
      join(noindexRoute, 'index.html'),
      '<html><head><meta name="robots" content="noindex, follow"></head><body><p>TODO: visible developer note</p><script>const note = "TODO: hidden source text";</script></body></html>',
    );

    const result = checkPlaceholderHtmlFiles(fixtureDir);

    expect(result.checkedCount).toBe(1);
    expect(result.failures).toEqual(['[/hi/typing-test] Found TODO marker: "TODO:"']);
  });
});
