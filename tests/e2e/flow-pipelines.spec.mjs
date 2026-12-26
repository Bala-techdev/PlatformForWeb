import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import JSZip from 'jszip';
import {PDFDocument} from 'pdf-lib';
import {imageFixture,pdfFixture} from '../../src/tests/fixtures/smartFix.js';

async function setup(page) {
  await page.goto('/flow/');
  await page.getByText('Essential Only',{exact:true}).click();
  await page.getByRole('tab',{name:'Pipelines'}).click();
  const panel = page.locator('.flow-builder');
  const img = {name:'private.png',mimeType:'image/png',buffer:Buffer.from((await page.evaluate(imageFixture)).split(',')[1],'base64')};
  const pdf = {name:'marks.pdf',mimeType:'application/pdf',buffer:Buffer.from(await pdfFixture())};
  const download = async name=>{
    const wait = page.waitForEvent('download');
    await panel.getByRole('button',{name}).click();
    return readFile(await (await wait).path());
  };
  return {panel,img,pdf,download,upload:files=>page.getByLabel('Select image or PDF files for Formzilo Flow').setInputFiles(files)};
}

test('mixed queue isolates failures, retries, exports checked JPEGs and hands off locally',async({page})=>{
  await page.setViewportSize({width:360,height:800});
  const {panel,img,pdf,download,upload} = await setup(page);
  await panel.getByLabel('Starter recipe').selectOption('1');
  await upload([pdf,img]);
  await expect(panel.locator('article')).toHaveCount(2);
  await panel.getByText('Run pipeline').click();
  await expect(panel.getByText(/requires image input/)).toBeVisible();
  await expect(panel.getByText(/After · JPEG/)).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await panel.getByText(/Retry failed/).click();
  await expect(panel.getByText(/requires image input/)).toBeVisible();
  const archive = await JSZip.loadAsync(await download(/Download ZIP/));
  expect(Object.keys(archive.files)).toEqual(['flow-2.jpg']);
  const bytes = await archive.file('flow-2.jpg').async('nodebuffer');
  expect(bytes.length).toBeLessThanOrEqual(50*1024);
  expect(bytes.readUInt16BE(0)).toBe(0xffd8);
  expect(await page.evaluate(async data=>{
    const bitmap = await createImageBitmap(await (await fetch(data)).blob());
    return [bitmap.width,bitmap.height];
  },'data:image/jpeg;base64,'+bytes.toString('base64'))).toEqual([200,230]);
  await panel.getByText(/Continue in Smart Fix/).click();
  await expect(page.getByText('formzilo-checked.jpg',{exact:true})).toBeVisible();
  await page.getByText('Check unchanged copy').click();
  await page.getByText(/Continue in Flow/).click();
  await expect(panel.locator('article')).toHaveCount(1);
  await expect(panel.getByText('formzilo-checked.jpg')).toBeVisible();
});

test('receipt PDF, local settings, drag validation, undo and share without file data',async({page})=>{
  const {panel,img,download,upload} = await setup(page);
  await panel.getByLabel('Starter recipe').selectOption('5');
  await upload([img]);
  await expect(panel.locator('article')).toHaveCount(1);
  await panel.locator('li').last().dragTo(panel.locator('li').first());
  await expect(panel.getByRole('alert')).toBeVisible();
  await panel.getByText('Undo edit').click();
  await panel.getByText('Run pipeline').click();
  await expect(panel.getByText(/After · PDF/)).toBeVisible();
  expect((await PDFDocument.load(await download('Download file'))).getPageCount()).toBe(1);
  await panel.locator('summary').click();
  await panel.getByText('Save locally').click();
  const json = (await download('Export JSON')).toString();
  expect(json).not.toContain(img.name);
  await panel.getByText('Reset pipeline').click();
  await panel.getByText('Load',{exact:true}).click();
  await panel.getByText('Create share link').click();
  const url = await panel.getByLabel('Recipe link').inputValue();
  expect(decodeURIComponent(new URL(url).hash.slice(8))).toBe(json);
  await page.goto(url);
  await page.reload();
  await expect(panel.getByText(/Shared recipe loaded/)).toBeVisible();
  await expect(panel.locator('article')).toHaveCount(0);
});

test('all image starters run, imported settings stay inert, clearing releases results',async({page})=>{
  await page.setViewportSize({width:768,height:1024});
  const {panel,img,upload} = await setup(page);
  await upload([img]);
  await expect(panel.locator('article')).toHaveCount(1);
  for (const [index,format] of [[0,'PDF'],[2,'JPEG'],[4,'WEBP'],[6,'WEBP'],[7,'JPEG']]) {
    await panel.getByLabel('Starter recipe').selectOption(String(index));
    await panel.getByText('Run pipeline').click();
    await expect(panel.getByText(new RegExp('After · '+format))).toBeVisible();
  }
  await panel.locator('summary').click();
  const importSteps = steps=>panel.getByLabel('Import JSON').setInputFiles({
    name:'recipe.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({version:1,steps})),
  });
  await importSteps([{op:'eval'}]);
  await expect(panel.getByText(/Cannot import/)).toBeVisible();
  await importSteps([{op:'paper'}]);
  await expect(panel.getByText('Recipe imported.')).toBeVisible();
  await expect(panel.getByText('Download file')).toHaveCount(0);
  await page.getByText(/Clear Queue \(/).click();
  await page.getByText(/Confirm Clear All/).click();
  await expect(panel.locator('article')).toHaveCount(0);
});

test('cancellation discards pending work and retry preserves PDF page count',async({page})=>{
  const {panel,pdf,upload,download} = await setup(page);
  await panel.getByLabel('Starter recipe').selectOption('3');
  await upload([pdf,{...pdf,name:'second.pdf'}]);
  await expect(panel.locator('article')).toHaveCount(2);
  await panel.getByText('Run pipeline').click();
  await panel.getByText('Cancel pipeline').click();
  await expect(panel.getByText(/Retry failed/)).toBeEnabled();
  await panel.getByText(/Retry failed/).click();
  await expect(panel.getByText(/After · PDF/)).toHaveCount(2);
  const zip = await JSZip.loadAsync(await download(/Download ZIP/));
  for (const name of ['flow-1.pdf','flow-2.pdf']) {
    expect((await PDFDocument.load(await zip.file(name).async('nodebuffer'))).getPageCount()).toBe(2);
  }
});

test('scanner transfers a checked PDF without a download or automatic processing',async({page})=>{
  const {img,panel} = await setup(page);
  await page.goto('/document-scanner/');
  page.on('download',()=>{throw new Error('Unexpected scanner download');});
  await page.getByLabel('Add Pages (Upload)').setInputFiles(img);
  await page.getByText(/Send scanned PDF/).click();
  await expect(panel.getByText('formzilo-scanned-1pages.pdf')).toBeVisible();
  await expect(panel.getByText('Download file')).toHaveCount(0);
  await panel.getByText('Run pipeline').click();
  await expect(panel.getByText(/After · PDF/)).toBeVisible();
});
