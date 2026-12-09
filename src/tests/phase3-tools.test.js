import { describe, it, expect } from 'vitest';
import {
  computeLaplacianVariance,
  computeBrightnessContrast,
  computeBackgroundUniformity,
  evaluatePhotoAgainstExam,
} from '../utils/photoChecker.js';
import { applyScanFilterToImageData } from '../utils/documentScanner.js';

describe('Phase 3: Smart Photo Checker & Document Scanner Core Logic', () => {
  it('computes blurriness (Laplacian variance) higher on sharp edges than flat images', () => {
    const flat = new Float32Array(20 * 20).fill(128);
    expect(computeLaplacianVariance(flat, 20, 20)).toBe(0);

    const sharp = new Float32Array(20 * 20).fill(50);
    for (let y = 5; y < 15; y += 1) {
      for (let x = 5; x < 15; x += 1) {
        sharp[y * 20 + x] = 220;
      }
    }
    expect(computeLaplacianVariance(sharp, 20, 20)).toBeGreaterThan(500);
  });

  it('computes brightness/contrast and light background uniformity', () => {
    const rgba = new Uint8ClampedArray(10 * 10 * 4);
    for (let i = 0; i < rgba.length; i += 4) {
      rgba[i] = 240;
      rgba[i + 1] = 240;
      rgba[i + 2] = 240;
      rgba[i + 3] = 255;
    }
    const bc = computeBrightnessContrast(rgba);
    expect(bc.meanBrightness).toBe(240);
    const bg = computeBackgroundUniformity(rgba, 10, 10);
    expect(bg.isLightBackground).toBe(true);
    expect(bg.shadowRisk).toBe(false);
  });

  it('evaluates photo metrics against exam slot rules and flags failures cleanly', () => {
    const exam = {
      slots: [
        { documentType: 'photo', widthPx: 276, heightPx: 354, minKB: 20, maxKB: 50, outputFormat: 'JPG' },
      ],
    };
    const report = evaluatePhotoAgainstExam(
      {
        isJpeg: true,
        sizeKB: 35,
        width: 276,
        height: 354,
        laplacianVariance: 120,
        meanBrightness: 145,
        contrastStdDev: 45,
        isLightBackground: true,
        shadowRisk: false,
        meanBorderBrightness: 230,
        borderStdDev: 8,
        faceDetected: true,
        centerOffsetRatio: 0.08,
      },
      exam
    );
    expect(report.overallPass).toBe(true);
    expect(report.passedCount).toBe(7);
  });

  it('applies B/W scan filter deterministically to ImageData', () => {
    const imgData = {
      data: new Uint8ClampedArray([
        200, 200, 200, 255, // light paper -> 255
        40, 40, 40, 255,    // dark ink -> 0
      ]),
    };
    applyScanFilterToImageData(imgData, 'bw');
    expect(imgData.data[0]).toBe(255);
    expect(imgData.data[4]).toBe(0);
  });
});
