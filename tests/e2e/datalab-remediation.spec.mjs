import { test, expect } from '@playwright/test';

async function visitDataLab(page) {
  await page.goto('/datalab/');
  await page.waitForLoadState('networkidle');
  const consentBtn = page.getByText('Essential Only', { exact: true });
  if (await consentBtn.isVisible().catch(() => false)) {
    await consentBtn.click();
  }
}

test('saves, applies across two datasets, undoes/redoes, renames, exports, validates import, and deletes presets without leaking raw data', async ({ page }) => {
  test.setTimeout(60000);
  await visitDataLab(page);

  // Dataset A with whitespace, blank row, and duplicate row.
  const datasetA = [
    'Name,Region,Score',
    '  Alpha253  ,North,90',
    'Alpha253,North,90',
    ' , , ',
    'Gamma253,South,75',
  ].join('\n');
  await page.locator('#dl-csv-paste').fill(datasetA);
  await page.getByRole('button', { name: 'Parse Data', exact: true }).click();
  await expect(page.getByText('Loaded 5 row(s).', { exact: true })).toBeVisible();

  // Save a custom reusable transformation preset (steps only).
  await page.getByLabel('New preset name').fill('Trim Dedupe 253');
  await page.getByRole('button', { name: 'Save Preset', exact: true }).click();
  await expect(page.getByText(/Saved preset "Trim Dedupe 253" \(steps only/)).toBeVisible();

  // Confirm stored preset JSON contains NO dataset markers.
  const rawStored = await page.evaluate(() => window.localStorage.getItem('formzilo.datalabPresets.v1'));
  expect(rawStored).toContain('Trim Dedupe 253');
  expect(rawStored).not.toContain('Alpha253');
  expect(rawStored).not.toContain('Gamma253');

  // Apply custom preset on Dataset A (5 rows -> 3 rows: header + Alpha253 + Gamma253).
  const card = page.locator('div', { hasText: 'Trim Dedupe 253' }).filter({ has: page.getByRole('button', { name: 'Apply', exact: true }) }).last();
  await card.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.getByText('Applied preset "Trim Dedupe 253" (3 row(s)).', { exact: true })).toBeVisible();

  // Undo -> back to 5 rows; Redo -> back to 3 rows.
  await page.getByRole('button', { name: /^Undo/ }).click();
  await expect(page.getByText(/5 rows/)).toBeVisible();
  await page.getByRole('button', { name: /^Redo/ }).click();
  await expect(page.getByText(/3 rows/)).toBeVisible();

  // Load Dataset B and reuse the exact same saved preset.
  const datasetB = [
    'Name,Region,Score',
    '  Beta253  ,West,88',
    'Beta253,West,88',
    'Delta253,East,64',
  ].join('\n');
  await page.locator('#dl-csv-paste').fill(datasetB);
  await page.getByRole('button', { name: 'Parse Data', exact: true }).click();
  await expect(page.getByText('Loaded 4 row(s).', { exact: true })).toBeVisible();

  await card.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.getByText('Applied preset "Trim Dedupe 253" (3 row(s)).', { exact: true })).toBeVisible();

  // Verify Export CSV download contains cleaned Dataset B bytes.
  const csvDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV', exact: true }).click();
  const csvDownload = await csvDownloadPromise;
  const csvStream = await csvDownload.createReadStream();
  const csvChunks = [];
  for await (const chunk of csvStream) csvChunks.push(chunk);
  const exportedCsv = Buffer.concat(csvChunks).toString('utf8');
  expect(exportedCsv).toContain('Beta253,West,88');
  expect(exportedCsv).toContain('Delta253,East,64');
  expect(exportedCsv.trim().split('\n')).toHaveLength(3);

  // Rename preset.
  await page.getByRole('button', { name: 'Rename Trim Dedupe 253' }).click();
  await page.getByLabel('Rename preset').fill('Renamed Clean 253');
  await page.getByRole('button', { name: 'Save Name', exact: true }).click();
  await expect(page.getByText('Renamed preset to "Renamed Clean 253".')).toBeVisible();

  // Export presets JSON and verify zero raw dataset markers leaked.
  const presetDownloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export Presets', exact: true }).click();
  const presetDownload = await presetDownloadPromise;
  const presetStream = await presetDownload.createReadStream();
  const presetChunks = [];
  for await (const chunk of presetStream) presetChunks.push(chunk);
  const exportedPresetJson = Buffer.concat(presetChunks).toString('utf8');
  expect(exportedPresetJson).toContain('Renamed Clean 253');
  expect(exportedPresetJson).not.toMatch(/Alpha253|Beta253|Gamma253|Delta253/);

  // Import invalid preset containing raw dataset field -> must reject with alert.
  await page.getByLabel('Import DataLab presets JSON').setInputFiles({
    name: 'bad-preset.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({
      schema: 'formzilo.datalab.presets',
      presets: [{ name: 'Bad', steps: ['trim'], rows: [['SecretCell']] }],
    })),
  });
  await expect(page.getByRole('alert')).toContainText(/raw dataset field/i);

  // Delete renamed preset and re-import the valid exported preset JSON.
  await page.getByRole('button', { name: 'Delete Renamed Clean 253' }).click();
  await expect(page.getByText('Deleted preset "Renamed Clean 253".', { exact: true })).toBeVisible();

  await page.getByLabel('Import DataLab presets JSON').setInputFiles({
    name: 'valid-presets.json',
    mimeType: 'application/json',
    buffer: Buffer.from(exportedPresetJson),
  });
  await expect(page.getByText('Imported 1 validated preset(s).', { exact: true })).toBeVisible();
  await expect(page.getByText('Renamed Clean 253', { exact: true })).toBeVisible();
});

test('cancels an in-flight worker task, terminates the worker, preserves previous data, and supports safe retry', async ({ page }) => {
  await page.addInitScript(() => {
    const NativeWorker = window.Worker;
    window.__datalabWorkerStats = { terminated: 0, calls: 0 };
    window.Worker = class DelayedOnceWorker extends NativeWorker {
      constructor(...args) {
        super(...args);
        this.__callIndex = ++window.__datalabWorkerStats.calls;
      }
      postMessage(msg) {
        if (this.__callIndex === 1) {
          // Hold the first request open so the user can deterministically click Cancel.
          this.__holdTimer = setTimeout(() => {
            try {
              super.postMessage(msg);
            } catch {
              // Ignored if terminated.
            }
          }, 5000);
          return;
        }
        super.postMessage(msg);
      }
      terminate() {
        window.__datalabWorkerStats.terminated += 1;
        clearTimeout(this.__holdTimer);
        super.terminate();
      }
    };
  });

  await visitDataLab(page);
  await page.locator('#dl-csv-paste').fill('Name,Score\nWillCancel,99\nWillCancel,99');
  await page.getByRole('button', { name: 'Parse Data', exact: true }).click();

  // Processing banner & Cancel button are visible immediately.
  const cancelBtn = page.getByRole('button', { name: 'Cancel', exact: true });
  await expect(cancelBtn).toBeVisible();
  await cancelBtn.click();

  // Previous sample dataset remains intact; worker was terminated; Retry is offered.
  await expect(page.getByText('Cancelled: Parse CSV/TSV. Previous dataset preserved.', { exact: true })).toBeVisible();
  await expect(page.locator('body')).toContainText('Electronics');
  const statsAfterCancel = await page.evaluate(() => window.__datalabWorkerStats);
  expect(statsAfterCancel.terminated).toBeGreaterThanOrEqual(1);

  // Safe Retry runs the second request cleanly.
  await page.getByRole('button', { name: 'Retry', exact: true }).click();
  await expect(page.getByText('Loaded 3 row(s).', { exact: true })).toBeVisible();
  await expect(page.locator('body')).toContainText('WillCancel');
});

test('has no horizontal overflow on a 360x800 mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await visitDataLab(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});
