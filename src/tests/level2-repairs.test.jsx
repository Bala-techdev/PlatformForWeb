import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import JSZip from 'jszip';
import { createOutputZip } from '../utils/batchExport.js';
import { readBinaryBytes } from '../utils/validation.js';
import { splitCsvByColumn } from '../utils/datalab/csvEngine.js';
import { evaluatePhotoAgainstExam } from '../utils/photoChecker.js';
import { TypingTestTool } from '../components/TypingTestTool.jsx';
import { StudentCalcSuiteTool } from '../components/StudentCalcSuiteTool.jsx';

it('keeps distinct bytes for colliding, pre-suffixed and truncated paths', async () => {
  const zip = await createOutputZip();
  await expect(zip.finish()).rejects.toThrow(/No completed/);
  expect(() => zip.add('empty.pdf', new Uint8Array())).toThrow(/empty/);
  const names = ['A.csv', 'a-2.csv', 'A.csv', 'a.csv', 'தமிழ்.csv', 'हिन्दी.csv',
    ...['1', '2'].map(n => ('x'.repeat(40) + n).slice(0, 40) + '.xlsx')];
  const paths = names.map((name, i) => zip.add(name, Uint8Array.of(i, 255)));
  expect(new Set(paths.map(x => x.toLowerCase())).size).toBe(names.length);
  const archive = await JSZip.loadAsync(await readBinaryBytes(await zip.finish()), { checkCRC32: true });
  for (const [i, path] of paths.entries()) {
    expect(await archive.file(path).async('uint8array')).toEqual(Uint8Array.of(i, 255));
  }
});

it('splits reserved keys without losing headers or repeated rows', () => {
  const rows = [['key'], ['constructor'], ['__proto__'], ['constructor']];
  const groups = splitCsvByColumn(rows, 0);
  expect(groups.constructor).toEqual([rows[0], rows[1], rows[3]]);
  expect(groups.__proto__).toEqual([rows[0], rows[2]]);
});

it.each([[20479, false], [20480, true], [51200, true], [51201, false]])(
  'checks %i bytes before rounding for display', (bytes, expected) => {
    const metrics = { sizeKB: bytes / 1024 };
    const check = maxKB => evaluatePhotoAgainstExam(metrics, { slots: [{ minKB: 20, maxKB }] })
      .checks.find(c => c.id === 'kb');
    expect(check(50).pass).toBe(expected);
    expect(check(200).pass).toBe(bytes >= 20480);
    if (bytes === 51201) expect(check(50).detail).toContain('50.001');
  }
);

let root;
afterEach(async () => {
  if (root) await act(() => root.unmount());
  root = null;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
});

async function hydrate() {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const app = <MemoryRouter><StudentCalcSuiteTool calcType="countdown" /><TypingTestTool /></MemoryRouter>;
  const host = document.createElement('div');
  host.innerHTML = renderToString(app);
  expect(host.textContent).not.toContain('Saved exam');
  expect(host.querySelector('[title*="59 WPM"]')).toBeNull();
  const onRecoverableError = vi.fn();
  await act(() => { root = hydrateRoot(host, app, { onRecoverableError }); });
  expect(onRecoverableError).not.toHaveBeenCalled();
  return host;
}

it.each(['formzilo', 'examsnap'])('restores %s data only after hydration', async prefix => {
  const saved = JSON.stringify([{ id: 'a', title: 'Saved exam', date: '2030-01-01' }]);
  localStorage.setItem(prefix + '.countdowns.v1', saved);
  localStorage.setItem(prefix + '.typing.history.v1', JSON.stringify([{ id: 1, netWpm: 59, accuracy: 90 }]));
  const host = await hydrate();
  expect(host.textContent).toContain('Saved exam');
  expect(host.querySelector('[title*="59 WPM"]')).toBeTruthy();
  expect(localStorage.getItem('formzilo.countdowns.v1')).toBe(saved);
});

it('preserves an explicitly empty list and malformed storage on mount', async () => {
  localStorage.setItem('formzilo.countdowns.v1', '[]');
  localStorage.setItem('formzilo.typing.history.v1', '{');
  expect((await hydrate()).textContent).not.toContain('Target Exam (');
  expect(localStorage.getItem('formzilo.typing.history.v1')).toBe('{');
});

it('survives restricted storage even when the getter throws', async () => {
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => { throw new Error('blocked'); });
  expect((await hydrate()).textContent).toContain('Target Exam (');
});
