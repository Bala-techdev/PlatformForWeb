import { describe, expect, it } from 'vitest';
import {
  formatBytesToKb,
  formatDateToDdMmYyyy,
  isValidDdMmYyyy,
  validateExamPreset,
  validateImageFile,
  validateImageFileWithContent,
  validatePdfFile,
} from '../utils/validation.js';
import { sanitizeFilename } from '../utils/download.js';
import presetsData from '../data/presets.json';
import translations from '../data/translations.json';

const REQUIRED_PORTAL_SLUGS = [
  'tnpsc',
  'upsc',
  'ssc-cgl',
  'ssc-chsl',
  'ssc-gd',
  'ibps-po',
  'ibps-clerk',
  'rrb-ntpc',
  'rrb-group-d',
  'neet-ug',
  'jee-main',
  'india-post-gds',
  'pan-nsdl',
  'pan-utiitsl',
  'passport-seva',
  'tnea',
  'us-ds-160',
  'uk-passport',
  'schengen-visa',
  'canada-ircc',
];

function makeBinaryFile(bytes, name, type) {
  return new File([new Uint8Array(bytes)], name, { type });
}

describe('Phase 0 & Phase 1 Validation and Preset Data', () => {
  it('1. validates genuine JPEG upload via MIME and magic bytes', async () => {
    const jpegFile = makeBinaryFile([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10], 'photo.jpg', 'image/jpeg');
    expect(validateImageFile(jpegFile).valid).toBe(true);
    const contentCheck = await validateImageFileWithContent(jpegFile);
    expect(contentCheck).toEqual({ valid: true, detectedFormat: 'jpeg' });
  });

  it('2. validates genuine PNG upload via MIME and magic bytes', async () => {
    const pngFile = makeBinaryFile(
      [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00],
      'sign.png',
      'image/png'
    );
    const contentCheck = await validateImageFileWithContent(pngFile);
    expect(contentCheck).toEqual({ valid: true, detectedFormat: 'png' });
  });

  it('3. validates genuine WebP upload via MIME and magic bytes', async () => {
    const webpFile = makeBinaryFile(
      [0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50],
      'thumb.webp',
      'image/webp'
    );
    const contentCheck = await validateImageFileWithContent(webpFile);
    expect(contentCheck).toEqual({ valid: true, detectedFormat: 'webp' });
  });

  it('4. rejects unsupported files and spoofed extensions', async () => {
    const textFile = new File(['plain text'], 'notes.txt', { type: 'text/plain' });
    const spoofedJpg = new File(['%PDF-1.4 fake jpg'], 'spoofed.jpg', { type: 'image/jpeg' });
    const emptyPng = new File([], 'empty.png', { type: 'image/png' });

    expect(validateImageFile(textFile).valid).toBe(false);
    expect(validateImageFile(emptyPng).valid).toBe(false);
    const spoofedCheck = await validateImageFileWithContent(spoofedJpg);
    expect(spoofedCheck.valid).toBe(false);
    expect(spoofedCheck.detectedFormat).toBe('pdf');
    expect(spoofedCheck.error).toContain('PDF');
  });

  it('validates PDF files, filenames, byte formatting, and DD-MM-YYYY dates', () => {
    const validPdf = new File(['%PDF-1.4'], 'cert.pdf', { type: 'application/pdf' });
    const invalidImg = new File(['img'], 'cert.jpg', { type: 'image/jpeg' });

    expect(validatePdfFile(validPdf).valid).toBe(true);
    expect(validatePdfFile(invalidImg).valid).toBe(false);
    expect(sanitizeFilename('my photo:2026?.jpg')).toBe('my-photo-2026-.jpg');
    expect(formatBytesToKb(20480)).toBe('20 KB');
    expect(formatDateToDdMmYyyy('2026-12-07')).toBe('07-12-2026');
    expect(isValidDdMmYyyy('07-12-2026')).toBe(true);
    expect(isValidDdMmYyyy('31-02-2026')).toBe(false);
  });

  it('contains all 16 required portal presets and passes strict metadata validation', () => {
    const slugs = presetsData.presets.map((p) => p.slug);
    expect(slugs).toEqual(expect.arrayContaining(REQUIRED_PORTAL_SLUGS));
    expect(Object.keys(translations)).toEqual(['en', 'ta', 'hi']);

    presetsData.presets.forEach((preset) => {
      const check = validateExamPreset(preset);
      expect(check, `Preset ${preset.slug} failed: ${check.errors.join(', ')}`).toEqual({
        valid: true,
        errors: [],
      });
    });
  });
});
