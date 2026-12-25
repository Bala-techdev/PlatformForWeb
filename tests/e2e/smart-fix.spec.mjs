import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
import { imageFixture, pdfFixture } from '../../src/tests/fixtures/smartFix.js';
import { readJpegDpiMetadata } from '../../src/utils/jpegDpi.js';

test.beforeEach(async ({ page }) => {
  await page.goto('/smart-fix/');
  await page.getByText('Essential Only', { exact: true }).click();
});

test('checks downloaded JPEG bytes and invalidates a stale copy', async ({ page }) => {
  const url = await page.evaluate(imageFixture);
  await page.locator('main input[type=file]').setInputFiles({
    name: 'misnamed.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(url.split(',')[1], 'base64'),
  });
  const instruction = page.locator('#sf-request');
  await instruction.fill('Photograph must be JPG and 200 x 230 pixels. Maximum 50 KB. 300 DPI');
  const apply = page.getByRole('button', { name: 'Apply fixes and check' });
  await expect(apply).toBeDisabled();
  await page.locator('.sf-check input').check();
  await apply.click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download checked copy' }).click();
  const bytes = await readFile(await (await download).path());
  expect(readJpegDpiMetadata(bytes)).toMatchObject({ pixelWidth: 200, pixelHeight: 230, xDensity: 300, yDensity: 300 });
  expect(bytes.length).toBeLessThanOrEqual(51200);
  await instruction.fill('JPEG maximum 0.1 KB');
  await expect(page.getByRole('button', { name: /Download .*copy/ })).toHaveCount(0);
  await page.locator('.sf-check input').check();
  await apply.click();
  await expect(page.getByRole('button', { name: 'Download non-matching copy' })).toBeVisible();
});

test('checks PDF page count, preserves original bytes and refuses a bad replacement', async ({ page }) => {
  const original = Buffer.from(await pdfFixture());
  const upload = page.locator('main input[type=file]');
  await upload.setInputFiles({ name: 'two.pdf', mimeType: 'application/pdf', buffer: original });
  await page.locator('#sf-request').fill('PDF should not exceed 500 KB. 2 pages.');
  await page.getByRole('button', { name: 'Check unchanged copy' }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download checked copy' }).click();
  const bytes = await readFile(await (await download).path());
  expect(bytes.equals(original)).toBe(true);
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(2);
  await upload.setInputFiles({ name: 'bad.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-invalid') });
  await expect(page.getByRole('button', { name: 'Retry inspection' })).toBeVisible();
  await expect(page.locator('#sf-report')).toHaveCount(0);
});
