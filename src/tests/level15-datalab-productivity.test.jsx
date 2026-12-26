import { describe, it, expect, beforeEach } from 'vitest';
import {
  DATALAB_LIMITS,
  DATALAB_PRESETS,
  applyCsvTransformRecipe,
  createHistoryStack,
  deleteDataLabPreset,
  detectValueType,
  explainRegexPattern,
  loadDataLabPresets,
  profileDataColumns,
  pushHistory,
  redoHistory,
  runCancellableTask,
  saveDataLabPreset,
  undoHistory,
} from '../utils/datalab/productivity.js';
import { testRegexSafe, validateSqlBasic } from '../utils/datalab/devToolsEngine.js';
import { parseXmlSafe } from '../utils/datalab/xmlYamlEngine.js';
import { parseCsvRfc4180, serializeCsv } from '../utils/datalab/csvEngine.js';
import { parseJsonWithLocation } from '../utils/datalab/jsonEngine.js';

describe('Level 15: DataLab Productivity', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('blocks ReDoS nested quantifiers, oversized inputs, and unsafe XML DOCTYPE/ENTITY declarations', () => {
    const redos = testRegexSafe('(a+)+$', '', 'aaaaaaaaaaaaaaaaaaaaaaaaa!');
    expect(redos.valid).toBe(false);
    expect(redos.error.toLowerCase()).toContain('safety guard');

    const tooLong = testRegexSafe('a', 'g', 'x'.repeat(DATALAB_LIMITS.maxRegexInputChars + 1));
    expect(tooLong.valid).toBe(false);

    const explained = explainRegexPattern('^\\d{2,4}-[a-z]+$');
    expect(explained.some((e) => e.token === '^')).toBe(true);
    expect(explained.some((e) => e.token === '\\d')).toBe(true);

    const xxe = parseXmlSafe('<!DOCTYPE foo [<!ENTITY xxe "boom">]><root>&xxe;</root>');
    expect(xxe.valid).toBe(false);
    expect(xxe.error.toLowerCase()).toContain('doctype');

    const badJson = parseJsonWithLocation('{"a": 1, }');
    expect(badJson.valid).toBe(false);

    const badSql = validateSqlBasic('SELECT * FROM users WHERE name = \'unclosed');
    expect(badSql.valid).toBe(false);
  });

  it('detects data types and profiles columns incl. missing %, duplicates, Unicode, and numeric ranges', () => {
    expect(detectValueType('42')).toBe('integer');
    expect(detectValueType('3.14')).toBe('number');
    expect(detectValueType('2026-12-25')).toBe('date');
    expect(detectValueType('a@b.org')).toBe('email');
    expect(detectValueType('https://formzilo.in')).toBe('url');
    expect(detectValueType('true')).toBe('boolean');

    const rows = [
      ['Name', 'Score', 'Email'],
      ['தமிழ் User', '90', 'a@example.org'],
      ['हिन्दी User', '80', 'a@example.org'],
      ['Empty', '', 'b@example.org'],
      ['Bad', '100', ''],
    ];
    const profiles = profileDataColumns(rows, true);
    expect(profiles[1].inferredType).toBe('integer');
    expect(profiles[1].missingCount).toBe(1);
    expect(profiles[1].min).toBe(80);
    expect(profiles[1].max).toBe(100);
    expect(profiles[2].duplicateCount).toBe(1);
    expect(profiles[2].inferredType).toBe('email');
  });

  it('handles Unicode CSV escaping, large 2,000-row datasets, reusable transforms, and undo/redo', () => {
    const csv = serializeCsv([
      ['Label', 'Note'],
      ['தமிழ்', 'Contains "quotes", comma\nand newline'],
    ]);
    const parsed = parseCsvRfc4180(csv);
    expect(parsed.rows[1][0]).toBe('தமிழ்');
    expect(parsed.rows[1][1]).toBe('Contains "quotes", comma\nand newline');

    const big = [['Name', 'Amount']];
    for (let i = 0; i < 2000; i += 1) {
      big.push([`  Row ${i % 100}  `, String(i)]);
    }
    big.push(['', '']);
    const transformed = applyCsvTransformRecipe(big, DATALAB_PRESETS[0].steps, { hasHeader: true });
    expect(transformed.length).toBeLessThan(big.length);
    expect(transformed[1][0]).not.toMatch(/^\s|\s$/);

    let stack = createHistoryStack('v1');
    stack = pushHistory(stack, 'v2');
    stack = undoHistory(stack);
    expect(stack.present).toBe('v1');
    stack = redoHistory(stack);
    expect(stack.present).toBe('v2');
  });

  it('supports local workspace presets and effective cancellation/timeout guards', async () => {
    const saved = saveDataLabPreset('Trim Only', ['trim']);
    expect(saved.ok).toBe(true);
    expect(loadDataLabPresets().some((p) => p.name === 'Trim Only')).toBe(true);
    deleteDataLabPreset(saved.entry.id);
    expect(loadDataLabPresets().some((p) => p.name === 'Trim Only')).toBe(false);

    const controller = new AbortController();
    controller.abort();
    const cancelled = await runCancellableTask(() => 'should-not-run', { signal: controller.signal });
    expect(cancelled.status).toBe('cancelled');

    const timedOut = await runCancellableTask(
      () => new Promise((resolve) => setTimeout(() => resolve('late'), 200)),
      { timeoutMs: 25 }
    );
    expect(timedOut.status).toBe('error');
    expect(timedOut.error.toLowerCase()).toContain('timed out');
  });
});
