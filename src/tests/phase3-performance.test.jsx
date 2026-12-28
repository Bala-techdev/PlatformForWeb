import { describe, expect, it, vi } from 'vitest';
import React from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { ConsentProvider } from '../context/ConsentContext.jsx';
import { compressImageOffscreenAsync, isOffscreenWorkerSupported } from '../utils/workerBridge.js';
import { runBatchResize } from '../utils/batchProcessor.js';
import { ImageEditorPanel, createInitialSlotState } from '../components/ImageEditorPanel.jsx';

describe('Phase 3 mobile performance, worker fallback & memory cleanup', () => {
  it('safely detects OffscreenCanvas support and falls back cleanly when unavailable', async () => {
    expect(isOffscreenWorkerSupported()).toBe(false);
    const dummyBlob = new Blob([new Uint8Array([1, 2, 3])], { type: 'image/jpeg' });
    const result = await compressImageOffscreenAsync(dummyBlob, { width: 100, height: 100 });
    expect(result).toBeNull();
  });

  it('isolates batch errors, revokes decoded URLs, and honors cancellation', async () => {
    const revokes = [];
    const updates = [];
    const controller = new AbortController();

    const items = [
      { id: '1', name: 'bad.jpg', file: new File([new Uint8Array([1])], 'bad.jpg') },
      { id: '2', name: 'good.jpg', file: new File([new Uint8Array([2])], 'good.jpg') },
      { id: '3', name: 'after-cancel.jpg', file: new File([new Uint8Array([3])], 'after-cancel.jpg') },
    ];

    await runBatchResize(
      items,
      { targetWidthPx: 200, targetHeightPx: 200, minKB: 5, maxKB: 50 },
      (id, patch) => {
        updates.push({ id, ...patch });
        if (id === '2' && patch.status === 'done') {
          controller.abort();
        }
      },
      {
        signal: controller.signal,
        decode: async (file) => {
          if (file.name === 'bad.jpg') throw new Error('Corrupted image');
          const revoke = vi.fn(() => revokes.push(file.name));
          return { previewUrl: `blob:${file.name}`, width: 400, height: 400, revoke };
        },
        process: async () => ({
          blob: new Blob([new Uint8Array(1024)], { type: 'image/jpeg' }),
          width: 200,
          height: 200,
          sizeBytes: 1024,
          actualKB: 1,
          inRange: true,
          message: 'OK',
          canvas: { width: 200, height: 200 },
        }),
      }
    );

    expect(updates.some((u) => u.id === '1' && u.status === 'error')).toBe(true);
    expect(updates.some((u) => u.id === '2' && u.status === 'done')).toBe(true);
    expect(updates.some((u) => u.id === '3' && u.status === 'done')).toBe(false);
    expect(revokes).toContain('good.jpg');
  });

  it('shows large-image memory warning and HEIC fallback link in ImageEditorPanel', async () => {
    const baseState = createInitialSlotState({ heightPx: 531 });
    const state = {
      ...baseState,
      source: {
        previewUrl: 'blob:test-large',
        width: 4000,
        height: 3000,
        fileName: 'large.jpg',
        fileSize: 6 * 1024 * 1024,
        detectedFormat: 'jpeg',
        revoke: () => {},
      },
      error: 'HEIC decoding failed in this browser.',
    };

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => {
      root.render(
        <HelmetProvider>
          <ThemeProvider>
            <ConsentProvider>
              <LanguageProvider>
                <MemoryRouter initialEntries={['/custom-kb-resizer']}>
                  <ImageEditorPanel
                    title="Test"
                    targetWidthPx={400}
                    targetHeightPx={500}
                    minKB={10}
                    maxKB={50}
                    state={state}
                    onStateChange={() => {}}
                  />
                </MemoryRouter>
              </LanguageProvider>
            </ConsentProvider>
          </ThemeProvider>
        </HelmetProvider>
      );
    });

    expect(container.textContent).toContain('Large image detected');
    expect(container.textContent).toContain('4,000×3,000 px');
    const heicLink = container.querySelector('a[href="/heic-to-jpg"]');
    expect(heicLink).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});
