import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  DATALAB_PRESET_SCHEMA,
  DATALAB_PRESETS_KEY,
  MAX_PRESET_IMPORT_BYTES,
  deleteDataLabPreset,
  exportDataLabPresetsJson,
  importDataLabPresetsJson,
  loadDataLabPresets,
  renameDataLabPreset,
  runDataLabWorkerTask,
  saveDataLabPreset,
  validatePresetEntry,
} from '../utils/datalab/productivity.js';

describe('Level 25.3: DataLab Integration Remediation', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('validates reusable presets and rejects raw dataset fields, invalid steps, and unknown schemas', () => {
    expect(validatePresetEntry({ name: 'Monthly', steps: ['trim', 'removeDuplicates', 'trim'] })).toEqual({
      valid: true,
      entry: expect.objectContaining({
        name: 'Monthly',
        steps: ['trim', 'removeDuplicates'],
      }),
    });

    const withDataset = validatePresetEntry({
      name: 'Leaked',
      steps: ['trim'],
      rows: [['SecretUser', '12345']],
    });
    expect(withDataset.valid).toBe(false);
    expect(withDataset.error.toLowerCase()).toContain('raw dataset');

    const withBadStep = validatePresetEntry({ name: 'Evil', steps: ['evalCode'] });
    expect(withBadStep.valid).toBe(false);
    expect(withBadStep.error.toLowerCase()).toContain('unsupported');

    const emptyName = validatePresetEntry({ name: '   ', steps: ['trim'] });
    expect(emptyName.valid).toBe(false);
  });

  it('supports saving, renaming, deleting, exporting, and importing presets without storing raw data', () => {
    const saved = saveDataLabPreset('Alpha Recipe', ['trim', 'removeEmptyRows', 'removeDuplicates']);
    expect(saved.ok).toBe(true);

    const renamed = renameDataLabPreset(saved.entry.id, 'Clean Monthly');
    expect(renamed.ok).toBe(true);
    expect(loadDataLabPresets().some((p) => p.name === 'Clean Monthly')).toBe(true);

    // Built-in presets are protected.
    expect(renameDataLabPreset('clean-csv', 'Hacked').ok).toBe(false);
    expect(deleteDataLabPreset('clean-csv').ok).toBe(false);

    // Export contains schema + step names only.
    const exported = exportDataLabPresetsJson();
    const parsedExport = JSON.parse(exported);
    expect(parsedExport.schema).toBe(DATALAB_PRESET_SCHEMA);
    expect(parsedExport.presets).toHaveLength(1);
    expect(Object.keys(parsedExport.presets[0]).sort()).toEqual(['id', 'name', 'steps']);

    // Reject oversized import and dataset-bearing import.
    expect(importDataLabPresetsJson('x'.repeat(MAX_PRESET_IMPORT_BYTES + 10)).ok).toBe(false);
    expect(
      importDataLabPresetsJson(
        JSON.stringify({ schema: DATALAB_PRESET_SCHEMA, presets: [{ name: 'Bad', steps: ['trim'], csv: 'a,b\n1,2' }] })
      ).ok
    ).toBe(false);
    expect(importDataLabPresetsJson('{"schema":"other.app","presets":[{"name":"X","steps":["trim"]}]}').ok).toBe(false);

    // Clear and re-import valid bundle.
    window.localStorage.removeItem(DATALAB_PRESETS_KEY);
    const reimported = importDataLabPresetsJson(exported);
    expect(reimported.ok).toBe(true);
    expect(reimported.importedCount).toBe(1);
    expect(loadDataLabPresets().some((p) => p.name === 'Clean Monthly')).toBe(true);

    const deleted = deleteDataLabPreset(reimported.presets.find((p) => !p.builtin).id);
    expect(deleted.ok).toBe(true);
    expect(loadDataLabPresets().some((p) => p.name === 'Clean Monthly')).toBe(false);
  });

  it('terminates the active worker immediately on abort and prevents stale messages from committing', async () => {
    let terminated = false;
    let postedMessage = null;
    const fakeWorker = {
      onmessage: null,
      onerror: null,
      postMessage(msg) {
        postedMessage = msg;
      },
      terminate() {
        terminated = true;
      },
    };

    const controller = new AbortController();
    const pending = runDataLabWorkerTask(
      'applyRecipe',
      { rows: [['Name'], ['A']], steps: ['trim'], hasHeader: true },
      { signal: controller.signal, workerFactory: () => fakeWorker, timeoutMs: 5000 }
    );

    expect(postedMessage).toBeTruthy();
    controller.abort();
    // Simulate a late stale result arriving after abort.
    fakeWorker.onmessage?.({ data: { id: postedMessage.id, ok: true, result: { rows: [['STALE']] } } });

    const outcome = await pending;
    expect(terminated).toBe(true);
    expect(outcome.status).toBe('cancelled');
    expect(outcome.value).toBeNull();
  });

  it('handles worker timeout cleanly by terminating the worker', async () => {
    const terminate = vi.fn();
    const fakeWorker = {
      onmessage: null,
      onerror: null,
      postMessage() {},
      terminate,
    };

    const outcome = await runDataLabWorkerTask(
      'parseCsv',
      { text: 'a,b\n1,2' },
      { workerFactory: () => fakeWorker, timeoutMs: 30 }
    );
    expect(terminate).toHaveBeenCalledTimes(1);
    expect(outcome.status).toBe('error');
    expect(outcome.error.toLowerCase()).toContain('timed out');
  });

  it('runs inline fallback cleanly when Worker is unavailable (jsdom/SSR)', async () => {
    const res = await runDataLabWorkerTask('applyRecipe', {
      rows: [
        ['Name', 'Code'],
        ['  Alpha  ', '1'],
        ['', ''],
        ['Alpha', '1'],
      ],
      steps: ['trim', 'removeEmptyRows', 'removeDuplicates'],
      hasHeader: true,
    });
    expect(res.status).toBe('done');
    expect(res.value.rows).toEqual([
      ['Name', 'Code'],
      ['Alpha', '1'],
    ]);
  });
});
