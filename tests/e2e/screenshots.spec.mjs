import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { name: 'mobile-360', width: 360, height: 800 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'desktop-1440', width: 1440, height: 900 },
];

const PAGES = [
  { name: 'home', path: '/' },
  { name: 'all-tools', path: '/all-tools' },
  { name: 'exam-tnpsc', path: '/tnpsc-photo-resizer' },
  { name: 'tool-resizer', path: '/custom-kb-resizer' },
  { name: 'calculator-age', path: '/age-eligibility-calculator' },
  { name: 'blog-post', path: '/blog/how-we-verify-exam-rules' },
];

for (const vp of VIEWPORTS) {
  for (const pg of PAGES) {
    for (const theme of ['light', 'dark']) {
      test(`${pg.name} (${vp.name}, ${theme}) renders without horizontal overflow`, async ({ page }) => {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.addInitScript((mode) => {
          window.localStorage.setItem('examsnap-theme', mode);
        }, theme);
        await page.goto(pg.path, { waitUntil: 'networkidle' });
        await expect(page.locator('h1').first()).toBeVisible();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
        );
        expect(overflow).toBe(false);
        await page.screenshot({
          path: `test-results/screenshots/${pg.name}-${vp.name}-${theme}.png`,
          fullPage: false,
        });
      });
    }
  }
}
