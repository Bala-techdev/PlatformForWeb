import { afterEach, describe, expect, it, vi } from 'vitest';
import JSZip from 'jszip';
import { buildOutputZip } from '../utils/batchExport.js';
import { inspectWorkspaceFile, MAX_IMAGE_BYTES } from '../utils/fileInspection.js';
import { readBinaryBytes } from '../utils/validation.js';
import { formatBytesCompact, computeTargetDimensions } from '../utils/fileMetrics.js';
import { createLocalWorkspace, runLocalTask } from '../utils/localTask.js';
import { runFlowBatchQueue } from '../utils/flow/batchFlowEngine.js';
import { processFlowImage } from '../utils/flow/imageFlowEngine.js';
import { runFlowPdfOperation } from '../utils/flow/pdfFlowEngine.js';
import { numericPreferences } from '../hooks/useNumericPreferences.js';

afterEach(() => vi.unstubAllGlobals());

describe('local file inspection', () => {
  it('bounds reads, detects mislabeled files and distinguishes rejection reasons', async () => {
    const file = new File(['%PDF-1.7'], 'wrong.jpg');
    expect(await inspectWorkspaceFile(file)).toMatchObject({ valid: true, kind: 'pdf', code: 'ok', mismatchWarning: expect.any(String) });
    expect((await inspectWorkspaceFile(new File(['%PDF'], 'bad.pdf'))).code).toBe('unsupported');
    expect((await inspectWorkspaceFile(new File([], 'empty.jpg'))).code).toBe('empty');
    expect((await inspectWorkspaceFile(null)).code).toBe('invalid');
    const slice = vi.fn(() => new Blob(['GIF89a']));
    expect((await inspectWorkspaceFile({ slice, size: MAX_IMAGE_BYTES + 1 })).code).toBe('oversize');
    expect(slice).toHaveBeenCalledWith(0, 32);
    slice.mockImplementation(() => { throw new Error(); });
    expect((await inspectWorkspaceFile({ slice, size: 100 })).code).toBe('unreadable');
  });

  it('retains units and aspect fit', () => {
    expect([0, 1024, 1048576].map(formatBytesCompact)).toEqual(['0 B', '1.0 KB', '1.00 MB']);
    expect(computeTargetDimensions({ naturalWidth: 10, naturalHeight: 20, targetWidth: 8, targetHeight: 10 }))
      .toEqual({ width: 5, height: 10 });
  });

  it('stores only finite approved numbers', () => {
    const schema = { width: { min: 1, initial: 10 }, kb: { min: 0, initial: 5 } };
    expect(numericPreferences(schema, { width: Infinity, kb: 0, filename: 'private', draft: new Blob() }))
      .toEqual({ width: 10, kb: 0 });
    expect(numericPreferences(schema, { width: {}, kb: -1 })).toEqual({ width: 10, kb: 5 });
  });
});

describe('local processing', () => {
  it('reports monotone progress, preserves output, and ignores late callbacks', async () => {
    const seen = [];
    const blob = new Blob(['result']);
    let late;
    const result = await runLocalTask(({ onProgress }) => {
      late = onProgress;
      [20, 5, NaN, 101].forEach(onProgress);
      return blob;
    }, { onProgress: value => seen.push(value) });
    late(100);
    expect(seen).toEqual([20, 99]);
    expect(result).toEqual({ status: 'done', output: blob, progress: 100, error: '' });
  });

  it('rejects late results, supports retry, and releases only owned URLs once', async () => {
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', { createObjectURL: () => 'blob:owned', revokeObjectURL });
    const owner = createLocalWorkspace();
    const lifetime = owner.signal;
    const url = owner.preview(new Blob());
    const first = owner.begin('file');
    const pending = runLocalTask(() => 'stale', first);
    const retry = owner.begin('file');
    owner.finish('file', first);
    expect(await pending).toMatchObject({ status: 'cancelled' });
    expect(await runLocalTask(() => 'new', retry)).toMatchObject({ output: 'new' });
    owner.release('blob:unowned');
    owner.reset();
    owner.release(url);
    owner.reset();
    expect(lifetime.aborted && retry.signal.aborted).toBe(true);
    expect(revokeObjectURL).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith(url);
    expect(owner.signal.aborted).toBe(false);
  });

  it('aborts both real adapters before decoding, without network access', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const controller = new AbortController();
    controller.abort();
    const input = new File(['synthetic'], 'sample');
    for (const process of [ctx => processFlowImage(input, ctx), ctx => runFlowPdfOperation([input], ctx)]) {
      await expect(process(controller)).rejects.toThrow(/cancelled/);
      expect((await runLocalTask(process, controller)).status).toBe('cancelled');
    }
    expect((await runLocalTask(ctx => runFlowPdfOperation([], ctx))).error).toMatch(/at least one PDF/);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('propagates cancellation to active workers and skips queued work', async () => {
    const batch = new AbortController();
    const items = [1, 2].map(id => ({ id, controller: new AbortController() }));
    const process = vi.fn(() => { batch.abort(); return 'stale'; });
    const results = await runFlowBatchQueue(items, process, { signal: batch.signal, concurrency: 1 });
    expect(process).toHaveBeenCalledTimes(1);
    expect(results[0].status).toBe('cancelled');
    expect(results[0].output).toBeUndefined();
  });

  it('keeps both byte streams when normalized ZIP names collide', async () => {
    const names = ['A B.csv', 'A-B.csv', 'A/B.csv', 'A?B.csv'];
    const zip = await buildOutputZip(names.map(filename => ({ filename, blob: new Blob([filename]) })));
    const archive = await JSZip.loadAsync(await readBinaryBytes(zip));
    expect(await Promise.all(Object.values(archive.files).map(file => file.async('string')))).toEqual(names);
    await expect(buildOutputZip([])).rejects.toThrow(/No completed/);
  });
});
