import { afterEach, describe, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import JSZip from 'jszip';
import { createBatchZipBlob, runBatchResize } from '../utils/batchProcessor.js';
import { replacePhotoBackground } from '../utils/photoBackground.js';
import { buildChecklistPdf, loadPdfLib } from '../utils/pdfProcessor.js';
import {
  exportCustomPresetsJson,
  loadCustomPresets,
  parseImportedPresetsJson,
  persistCustomPresets,
  sanitizeCustomPreset,
} from '../utils/customPresets.js';
import { readBinaryBytes } from '../utils/validation.js';
import { ExamChecklistTool } from '../components/ExamChecklistTool.jsx';
import { PresetBuilderTool } from '../components/PresetBuilderTool.jsx';
import { LanguageProvider } from '../context/LanguageContext.jsx';
import presetsData from '../data/presets.json';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('Phase 3 Features Tests (Features 13–16)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    document.body.innerHTML = '';
  });

  it('13. Batch Image Resizer processes valid images, isolates failures, and builds a real JSZip archive', async () => {
    const items = [
      { id: '1', file: new File(['a'], 'photo1.jpg', { type: 'image/jpeg' }), name: 'photo1.jpg' },
      { id: '2', file: new File(['bad'], 'broken.txt', { type: 'text/plain' }), name: 'broken.txt' },
      { id: '3', file: new File(['b'], 'photo2.png', { type: 'image/png' }), name: 'photo2.png' },
    ];

    const stateMap = new Map(items.map((i) => [i.id, { ...i, status: 'pending', output: null }]));
    const progressEvents = [];

    const mockDecode = async (file) => {
      if (file.name === 'broken.txt') {
        throw new Error('Unsupported image format.');
      }
      return { previewUrl: `blob:${file.name}`, revoke: vi.fn() };
    };

    const mockProcess = async ({ targetWidthPx, targetHeightPx }) => {
      const bytes = new Uint8Array(25 * 1024);
      bytes[0] = 0xff;
      bytes[1] = 0xd8;
      bytes[2] = 0xff;
      return {
        blob: new Blob([bytes], { type: 'image/jpeg' }),
        width: targetWidthPx,
        height: targetHeightPx,
        sizeBytes: bytes.byteLength,
        actualKB: 25,
        inRange: true,
        message: 'Verified at 25 KB.',
      };
    };

    await runBatchResize(
      items,
      { targetWidthPx: 200, targetHeightPx: 230, minKB: 20, maxKB: 50 },
      (id, patch) => {
        progressEvents.push({ id, status: patch.status });
        stateMap.set(id, { ...stateMap.get(id), ...patch });
      },
      { decode: mockDecode, process: mockProcess }
    );

    expect(stateMap.get('1').status).toBe('done');
    expect(stateMap.get('1').output.outputFileName).toBe('photo1-200x230.jpg');
    expect(stateMap.get('2').status).toBe('error');
    expect(stateMap.get('2').error).toContain('Unsupported');
    expect(stateMap.get('3').status).toBe('done');
    expect(stateMap.get('3').output.outputFileName).toBe('photo2-200x230.jpg');
    expect(progressEvents.some((e) => e.status === 'processing')).toBe(true);

    // Export ZIP and verify with real JSZip.loadAsync
    const zipResult = await createBatchZipBlob(Array.from(stateMap.values()));
    expect(zipResult.fileCount).toBe(2);
    expect(zipResult.sizeBytes).toBeGreaterThan(0);

    const loadedZip = await JSZip.loadAsync(await readBinaryBytes(zipResult.blob));
    expect(Object.keys(loadedZip.files).sort()).toEqual([
      'photo1-200x230.jpg',
      'photo2-200x230.jpg',
    ]);
  });

  it('14. Photo Background Tools replaces outer backdrop, supports transparency, preserves original, and warns on complex backdrops', () => {
    // Build a 10x10 synthetic portrait:
    // Outer ring = uniform light-blue wall (210, 225, 240)
    // Subject ring (3..6, 3..6) = dark jacket/hair (45, 40, 35)
    // Enclosed center (4..5, 4..5) = shirt/eye highlight matching wall color (210, 225, 240)
    const w = 10;
    const h = 10;
    const data = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const idx = (y * w + x) * 4;
        const inSubject = x >= 3 && x <= 6 && y >= 3 && y <= 6;
        const inInnerHighlight = x >= 4 && x <= 5 && y >= 4 && y <= 5;
        if (inSubject && !inInnerHighlight) {
          data[idx] = 45;
          data[idx + 1] = 40;
          data[idx + 2] = 35;
        } else {
          data[idx] = 210;
          data[idx + 1] = 225;
          data[idx + 2] = 240;
        }
        data[idx + 3] = 255;
      }
    }
    const originalCopy = new Uint8ClampedArray(data);

    // Solid white replacement
    const whiteOut = replacePhotoBackground(
      { width: w, height: h, data },
      { tolerance: 30, featherStrength: 40, transparent: false, backgroundColor: '#FFFFFF' }
    );
    expect(data).toEqual(originalCopy); // original untouched
    // Top-left backdrop pixel became pure white
    expect(Array.from(whiteOut.imageData.data.slice(0, 4))).toEqual([255, 255, 255, 255]);
    // Enclosed interior pixel (4, 4) remained untouched (protected by border BFS)
    const centerIdx = (4 * w + 4) * 4;
    expect(Array.from(whiteOut.imageData.data.slice(centerIdx, centerIdx + 3))).toEqual([210, 225, 240]);
    expect(whiteOut.stats.confidence).toBe('high');

    // Transparent PNG mode
    const transparentOut = replacePhotoBackground(
      { width: w, height: h, data },
      { tolerance: 30, featherStrength: 0, transparent: true }
    );
    expect(transparentOut.imageData.data[3]).toBe(0); // outer backdrop alpha = 0
    expect(transparentOut.imageData.data[centerIdx + 3]).toBe(255); // interior preserved

    // Complex cluttered backdrop must lower confidence and emit honest warning
    const noisy = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i += 1) {
      noisy[i * 4] = (i * 53) % 255;
      noisy[i * 4 + 1] = (i * 97) % 255;
      noisy[i * 4 + 2] = (i * 151) % 255;
      noisy[i * 4 + 3] = 255;
    }
    const noisyOut = replacePhotoBackground({ width: w, height: h, data: noisy });
    expect(noisyOut.stats.confidence).toBe('low');
    expect(noisyOut.stats.warningMessage).toContain('Uneven or cluttered background');
  });

  it('15. Exam Document Checklist displays specs/unverified badges, tracks completion, and generates a real A4 PDF', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <HelmetProvider>
          <LanguageProvider>
            <MemoryRouter>
              <ExamChecklistTool />
            </MemoryRouter>
          </LanguageProvider>
        </HelmetProvider>
      );
    });

    // Default exam is TNPSC (prompts user to confirm in official notification)
    expect(container.textContent).toContain('Confirm in notice');
    expect(container.textContent).toContain('https://www.tnpsc.gov.in/');

    // Toggle first checklist checkbox
    const checkboxes = container.querySelectorAll('input[type="checkbox"]');
    expect(checkboxes.length).toBeGreaterThan(2);
    await act(async () => {
      checkboxes[0].click();
    });
    expect(container.textContent).toContain(`1 / ${checkboxes.length} Completed`);

    // Generate actual Checklist PDF via pdf-lib
    const tnpscPreset = presetsData.presets.find((p) => p.slug === 'tnpsc');
    const pdfRes = await buildChecklistPdf(tnpscPreset, [
      { id: '1', title: 'Passport Photo', detail: '276x354 px, 20-50 KB', checked: true, unverified: true },
      { id: '2', title: 'Signature', detail: '230x75 px, 10-20 KB', checked: false, unverified: true },
    ]);
    expect(pdfRes.verified).toBe(true);
    expect(pdfRes.pageCount).toBeGreaterThanOrEqual(1);
    expect(pdfRes.sizeBytes).toBeGreaterThan(500);

    const { PDFDocument } = await loadPdfLib();
    const parsed = await PDFDocument.load(await readBinaryBytes(pdfRes.blob));
    expect(parsed.getPageCount()).toBe(pdfRes.pageCount);

    await act(async () => {
      root.unmount();
    });
  });

  it('16. Custom Preset Builder saves/edits/deletes/imports/exports locally and rejects stored image data', async () => {
    // Reject data:image/ payloads
    const tampered = sanitizeCustomPreset({
      name: 'Sneaky Preset',
      widthPx: 300,
      heightPx: 400,
      minKB: 10,
      maxKB: 50,
      dpi: 200,
      outputFormat: 'JPG',
      photoData: 'data:image/jpeg;base64,/9j/4AAQ',
    });
    expect(tampered.valid).toBe(false);
    expect(tampered.error).toContain('cannot store image');

    // Strip extra non-config fields cleanly
    const clean = sanitizeCustomPreset({
      name: 'State Portal',
      widthPx: 250,
      heightPx: 320,
      minKB: 15,
      maxKB: 45,
      dpi: 200,
      outputFormat: 'JPG',
      requiresNameDate: true,
      backgroundRequirement: 'Plain White',
      previewUrl: 'ignored',
    });
    expect(clean.valid).toBe(true);
    expect(clean.preset.previewUrl).toBeUndefined();

    // Persist, load, export, and re-import
    persistCustomPresets([clean.preset]);
    const loaded = loadCustomPresets();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].name).toBe('State Portal');

    const exportedJson = exportCustomPresetsJson(loaded);
    const reimported = parseImportedPresetsJson(exportedJson);
    expect(reimported.valid).toBe(true);
    expect(reimported.presets[0].widthPx).toBe(250);

    // UI render test: create and delete a custom preset
    window.localStorage.clear();
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <HelmetProvider>
          <LanguageProvider>
            <MemoryRouter>
              <PresetBuilderTool />
            </MemoryRouter>
          </LanguageProvider>
        </HelmetProvider>
      );
    });

    const nameInput = container.querySelector('#pb-name');
    const formEl = container.querySelector('form');
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(nameInput, 'My Scholarship Preset');
      nameInput.dispatchEvent(new Event('input', { bubbles: true }));
    });

    await act(async () => {
      formEl.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    expect(container.textContent).toContain('My Scholarship Preset');
    expect(loadCustomPresets()).toHaveLength(1);

    // Delete via UI button
    const deleteBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent.includes('Delete')
    );
    await act(async () => {
      deleteBtn.click();
    });
    expect(loadCustomPresets()).toHaveLength(0);

    await act(async () => {
      root.unmount();
    });
  });
});
