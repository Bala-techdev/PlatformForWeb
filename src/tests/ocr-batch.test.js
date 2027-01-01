import { describe, expect, it, vi } from 'vitest';
import { createLocalOcr } from '../utils/localOcr.js';
import { runOcrBatch } from '../utils/ocrBatch.js';

vi.mock('../utils/localOcr.js', () => ({ createLocalOcr: vi.fn() }));

describe('OCR page accounting when a worker stops', () => {
  it('keeps ordering and a failed slot, and reuses the replacement worker', async () => {
    const first = {
      recognize: vi.fn().mockResolvedValueOnce({ data: { text: 'first' } }).mockRejectedValueOnce(new Error('decode failed')),
      terminate: vi.fn(),
    };
    const next = {
      recognize: vi.fn().mockResolvedValueOnce({ data: { text: '' } }).mockResolvedValueOnce({ data: { text: 'last' } }),
      terminate: vi.fn(),
    };
    createLocalOcr.mockReset().mockResolvedValueOnce(first).mockResolvedValueOnce(next);
    const files = Array.from({ length: 4 }, () => new Blob(['synthetic']));
    const entries = files.map((_, index) => ({ fileNumber: index + 1, pdf: false, pages: 1 }));
    const onProgress = vi.fn();
    const result = await runOcrBatch(files, entries, {
      lang: 'eng', signal: new AbortController().signal, onProgress,
    });
    expect(result.pages.map(({ fileNumber, pageNumber, status, text }) => [fileNumber, pageNumber, status, text])).toEqual([
      [1, 1, 'completed', 'first'],
      [2, 1, 'failed', undefined],
      [3, 1, 'skipped', ''],
      [4, 1, 'completed', 'last'],
    ]);
    expect(onProgress.mock.calls[0][0].map(page => page.status)).toEqual(['processing', 'queued', 'queued', 'queued']);
    expect(createLocalOcr).toHaveBeenCalledTimes(2);
    expect(first.terminate).toHaveBeenCalledOnce();
    expect(next.terminate).toHaveBeenCalledOnce();
  });
});
