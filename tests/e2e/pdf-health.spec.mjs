import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {PDFDocument,degrees} from 'pdf-lib';
import JSZip from 'jszip';
import {imageFixture} from '../../src/tests/fixtures/smartFix.js';

async function open(page,path='pdf-health-checker') {
  await page.goto('/'+path+'/');
  await page.getByText('Essential Only',{exact:true}).click();
}
const file=(bytes,name='example.pdf')=>({name,mimeType:'application/pdf',buffer:Buffer.from(bytes)});
async function upload(page,input) {
  await page.waitForLoadState('networkidle');
  await page.locator('input[type=file]').first().setInputFiles(input);
}
const button=(page,name)=>page.getByRole('button',{name,exact:typeof name==='string'});
async function download(page,name) {
  const wait=page.waitForEvent('download');
  await button(page,name).click();
  return readFile(await (await wait).path());
}
async function fixture(page,kind='text',count=3) {
  const doc=await PDFDocument.create();
  if(kind==='mixed' || kind==='scan') {
    const png=await page.evaluate('('+imageFixture.toString()+')(1600,1400)');
    const image=await doc.embedPng(png);
    doc.addPage([400,350]).drawImage(image,{width:400,height:350,x:0,y:0});
    if(kind==='scan') return file(await doc.save());
    doc.addPage([170,500]);
    doc.addPage([400,300]).setRotation(degrees(90));
  }
  for(let i=0;i<count;i++) {
    doc.addPage([300,400]).drawText('Subject   Grade   87.25',{x:30,y:240,size:15});
  }
  const bytes=Buffer.from(await doc.save());
  return file(kind==='mixed'?Buffer.concat([bytes,Buffer.from('\n% /ByteRange [0 12]')]):bytes);
}
test('mixed scan, text, duplicate, blank, size, rotation and signature hints',async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await open(page);
  const input=await fixture(page,'mixed',2);
  await upload(page,input);
  for (const text of ['Possible visual duplicate','Possibly blank','Unusual page','Check orientation','Large embedded image','Possible digital signature','Text detected','No selectable text']) {
    await expect(page.getByText(text,{exact:false}).first()).toBeVisible();
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await button(page,'Clear document').click();
  await expect(page.getByText(/Possible digital signature/)).toHaveCount(0);
  await upload(page,file('%PDF-1.7\nbroken'));
  await expect(page.getByText(/Unreadable or malformed/)).toBeVisible();
});
test('protected PDF prompts, wrong password fails, authorized copy reopens',async({page})=>{
  await open(page);
  const encrypted='tests/e2e/fixtures/protected.pdf';
  await upload(page,encrypted);
  await expect(page.getByText(/Password protected/)).toBeVisible();
  await page.getByLabel(/Document password/).fill('synthetic-only');
  await button(page,'Open and check').click();
  await expect(page.getByText(/Protected document opened/)).toBeVisible();
  await page.goto('/unlock-pdf/');
  await upload(page,encrypted);
  await button(page,'Unlock PDF Locally').click();
  await expect(page.getByText(/Enter the current PDF password/)).toBeVisible();
  await page.locator('#unlock-pass').fill('wrong');
  await button(page,'Unlock PDF Locally').click();
  await expect(page.getByText(/Incorrect PDF password/)).toBeVisible();
  await expect(button(page,'Download Unlocked PDF')).toHaveCount(0);
  await page.locator('#unlock-pass').fill('synthetic-only');
  await button(page,'Unlock PDF Locally').click();
  const bytes=await download(page,'Download Unlocked PDF');
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
  await expect(page.locator('#unlock-pass')).toHaveValue('');
});
test('cancellation and page budget bound retained previews',async({page})=>{
  await open(page);
  const session=await page.context().newCDPSession(page);
  await session.send('Runtime.enable');
  const before=await session.send('Runtime.getHeapUsage');
  await upload(page,await fixture(page,'text',65));
  await button(page,'Cancel review').click();
  await expect(page.getByAltText(/Preview page/)).toHaveCount(0);
  await button(page,'Check pages').click();
  await expect(page.getByText(/Only 60 pages checked/)).toBeVisible();
  await expect(page.getByAltText(/Preview page/)).toHaveCount(60);
  const peak=await session.send('Runtime.getHeapUsage');
  expect(peak.usedSize-before.usedSize).toBeLessThan(128*1024*1024);
  await button(page,'Clear document').click();
  await expect(page.getByAltText(/Preview page/)).toHaveCount(0);
  await session.send('HeapProfiler.collectGarbage');
  const cleared=await session.send('Runtime.getHeapUsage');
  console.log('Main JS heap bytes before, after 60 previews, after clear and GC',before.usedSize,peak.usedSize,cleared.usedSize);
  expect(cleared.usedSize).toBeLessThan(before.usedSize+32*1024*1024);
});
test('duplicate review across files before merge preserves page count',async({page})=>{
  await open(page,'pdf-merger');
  const input=await fixture(page,'text',1);
  await upload(page,[input,{...input,name:'second.pdf'}]);
  await button(page,'Check pages').click();
  await expect(page.getByText(/Possible visual duplicate of File 1/)).toBeVisible();
  await page.getByLabel('Move second.pdf up').click();
  await button(page,/Merge 2 PDFs/).click();
  const bytes=await download(page,/Download Merged PDF/);
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(2);
});
test('selective page images and strict rejection of invalid ranges',async({page})=>{
  await open(page,'pdf-to-jpg');
  await upload(page,await fixture(page));
  await page.locator('#p2j-range').fill('1,9');
  await button(page,/Convert PDF to JPEG/).click();
  await expect(page.getByText(/Use page numbers/)).toBeVisible();
  await page.locator('#p2j-range').fill('1,3');
  await button(page,/Convert PDF to JPEG/).click();
  const zip=await JSZip.loadAsync(await download(page,'Download All as ZIP'));
  expect(Object.keys(zip.files)).toEqual(['page-001.jpg','page-003.jpg']);
  for(const entry of Object.values(zip.files)) expect((await entry.async('nodebuffer')).readUInt16BE(0)).toBe(0xffd8);
});
test('actual compressed marksheet bytes and readability preview',async({page})=>{
  await open(page,'compress-marksheet-pdf');
  await upload(page,await fixture(page,'scan'));
  await button(page,/^Compress PDF$/).click();
  await expect(page.getByText('Check the exported copy')).toBeVisible();
  await expect(page.getByText(/No selectable text/).first()).toBeVisible();
  await button(page,/Enlarge preview/).click();
  await expect(page.getByAltText('Detailed export page 1')).toBeVisible();
  const bytes=await download(page,'Download Compressed PDF');
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
  await expect(page.getByText(bytes.length.toLocaleString('en-US')+' bytes',{exact:false}).first()).toBeVisible();
});
test('scanner applies manual perspective to new PDF',async({page})=>{
  await open(page,'document-scanner');
  await upload(page,{name:'scan.png',mimeType:'image/png',buffer:Buffer.from((await page.evaluate(imageFixture)).split(',')[1],'base64')});
  await page.getByLabel('Correct perspective').check();
  await page.getByLabel('Page 1 corner 1 x').fill('20');
  await page.getByLabel('Page 1 corner 4 x').fill('10');
  const doc=await PDFDocument.load(await download(page,'Export 1-Page PDF'));
  expect(doc.getPage(0).getWidth()).toBe(288);
});

test('numbering exclusions and purpose watermark survive file re-open',async({page})=>{
  await open(page,'add-page-numbers-pdf');
  const source=await fixture(page,'text',3);
  await upload(page,source);
  await page.getByPlaceholder('2, 4-6').fill('2');
  await button(page,'Add Page Numbers').click();
  const numbered=await download(page,'Download Numbered PDF');
  const doc=await PDFDocument.load(numbered);
  expect(doc.getPageCount()).toBe(3);
  expect(doc.getPage(0).node.Contents().size()).toBeGreaterThan(doc.getPage(1).node.Contents().size());
  await page.goto('/watermark-pdf/');
  await upload(page,file(numbered));
  await page.getByLabel('Watermark purpose').selectOption('DRAFT');
  await button(page,'Add Watermark to PDF').click();
  expect((await PDFDocument.load(await download(page,'Download Watermarked PDF'))).getPageCount()).toBe(3);
});
test('PDF to DOCX flags a scan, editable text round-trips and table rows can be reviewed',async({page})=>{
  await open(page,'pdf-to-word');
  await upload(page,await fixture(page,'mixed',1));
  await expect(page.getByText(/Review page 1/).first()).toBeVisible();
  const bytes=await download(page,'Download Editable DOCX');
  const zip=await JSZip.loadAsync(bytes);
  expect(await zip.file('word/document.xml').async('string')).toContain('Subject');
  await page.goto('/word-to-pdf/');
  await upload(page,{name:'test.docx',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',buffer:bytes});
  await expect(page.getByText(/DOCX layout can shift/)).toBeVisible();
  await button(page,'Convert DOCX to PDF').click();
  const output=await download(page,/Download PDF \(/);
  expect((await PDFDocument.load(output)).getPageCount()).toBeGreaterThan(0);
  await page.goto('/pdf-table-to-excel/');
  await upload(page,await fixture(page));
  await expect(page.getByText(/extracted rows before exporting/)).toBeVisible();
});
test('signing does not persist drawn marks and identity pages warn',async({page})=>{
  await open(page,'sign-pdf');
  await upload(page,await fixture(page));
  await expect(page.getByAltText('PDF page 1')).toBeVisible();
  const canvas=page.locator('canvas').first();
  await canvas.scrollIntoViewIfNeeded();
  const box=await canvas.boundingBox();
  await page.mouse.move(box.x+20,box.y+15);
  await page.mouse.down();
  await page.mouse.move(box.x+50,box.y+40);
  await page.mouse.up();
  const signed=await download(page,'Download Signed PDF');
  expect((await PDFDocument.load(signed)).getPageCount()).toBe(3);
  expect(await page.evaluate(()=>localStorage.getItem('formzilo.savedSignature.v1'))).toBeNull();
  await button(page,'Clear Pad').click();
  await expect(button(page,'Download Signed PDF')).toBeDisabled();
  for(const path of ['compress-aadhaar-pdf','compress-pan-card-pdf']) {
    await page.goto('/'+path+'/');
    await expect(page.getByText(/Identity document privacy/)).toBeVisible();
  }
});
test('correct opening password does not override document restrictions',async({page})=>{
  await open(page,'unlock-pdf');
  await upload(page,'tests/e2e/fixtures/restricted.pdf');
  await page.locator('#unlock-pass').fill('synthetic-only');
  await button(page,'Unlock PDF Locally').click();
  await expect(page.getByText(/insufficient permissions/)).toBeVisible();
  await expect(button(page,'Download Unlocked PDF')).toHaveCount(0);
});
