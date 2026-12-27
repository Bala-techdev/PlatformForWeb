import { expect, test } from '@playwright/test';

test('Tamil 100 KB PDF pilot fits a mobile viewport and renders localized controls', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/ta/compress-pdf-to-100kb');

  await expect(page.getByRole('heading', { level: 1 })).toContainText('100 KB PDF சுருக்கி');
  await expect(page.getByRole('button', { name: 'PDF சுருக்கு' })).toBeVisible();
  await expect(page.getByText('இலக்கு கோப்பு அளவு', { exact: true })).toBeVisible();
  await expect(page.getByText(/தாய்மொழி மதிப்பாய்விற்காக நிலுவையில் உள்ளது/)).toBeVisible();

  const dimensions = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
    page: document.querySelector('.tool-page')?.scrollWidth,
    pageClient: document.querySelector('.tool-page')?.clientWidth,
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
  expect(dimensions.page).toBeLessThanOrEqual(dimensions.pageClient);
  const visibleText = await page.locator('body').innerText();
  for (const fallback of ['Compress PDF', 'Strong Mode', 'Light Mode', 'Target File Size Preset', 'Share this tool']) {
    expect(visibleText).not.toContain(fallback);
  }
});

test('Tamil validation and PDF review controls stay localized', async ({ page }) => {
  await page.goto('/ta/compress-pdf-to-100kb');
  const input = page.locator('input[type="file"]');
  await input.setInputFiles({ name: 'broken.pdf', mimeType: 'application/pdf', buffer: Buffer.from('not a PDF') });
  await expect(page.getByRole('alert')).toContainText('செல்லுபடியாகும் PDF கோப்புகளை மட்டும் தேர்ந்தெடுக்கவும்');

  await input.setInputFiles('public/samples/sample-kyc-2page.pdf');
  await page.getByRole('button', { name: 'பக்கங்களைச் சரிபார்க்கவும்' }).click();
  await expect(page.getByText(/காட்சிச் சரிபார்ப்புகள் மதிப்பீடுகள் மட்டுமே/)).toBeVisible({ timeout: 20000 });
  await expect(page.getByRole('button', { name: 'மீண்டும் சரிபார்க்கவும்' })).toBeVisible();
  const text = await page.locator('body').innerText();
  expect(text).not.toContain('Check pages');
  expect(text).not.toContain('Text detected');
  expect(text).not.toContain('Review this page before compression.');
});
