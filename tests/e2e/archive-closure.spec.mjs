import {test,expect} from '@playwright/test';
import JSZip from 'jszip';
import * as XLSX from 'xlsx';
import {readFile} from 'node:fs/promises';

test.use({viewport:{width:390,height:844},serviceWorkers:'block'});
const press=(page,name)=>page.getByRole('button',{name,exact:true}).first().press('Enter');
async function download(page,name){
  const [file]=await Promise.all([page.waitForEvent('download'),press(page,name)]);
  return readFile(await file.path());
}

test('T075 empty retry and colliding XLSX exports preserve identifiers',async({page})=>{
  await page.goto('/split-sheet-by-column/');
  await press(page,'Essential Only');
  await press(page,'Parse into Grid');
  await expect(page.getByText(/Paste some messy text/)).toBeVisible();
  await page.locator('#messy-paste-input').fill('Team,Code\nA/B,001\nA:B,002\nA/B,003');
  await press(page,'Parse into Grid');
  await page.getByLabel('Split export format').selectOption('xlsx');
  const zip=await JSZip.loadAsync(await download(page,'Split ZIP'),{checkCRC32:true});
  expect(Object.keys(zip.files)).toHaveLength(2);
  const rows=[];
  for(const file of Object.values(zip.files)){
    const wb=XLSX.read(await file.async('nodebuffer'));
    const [header,...body]=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1});
    expect(header).toEqual(['Team','Code']);
    expect(new Set(body.map(row=>row[0])).size).toBe(1);
    rows.push(...body.map(row=>row.join(',')));
  }
  expect(rows.sort()).toEqual(['A/B,001','A/B,003','A:B,002']);
});
test('T002 keyboard cancellation, retry and actual chart exports',async({page})=>{
  await page.addInitScript(()=>{
    let hold=true;
    window.Worker=class extends Worker {
      postMessage(...args){
        if(hold){hold=false;return;}
        super.postMessage(...args);
      }
    };
  });
  await page.goto('/datalab/');
  await press(page,'Essential Only');
  await page.locator('#dl-csv-paste').fill('Name,Score\nAlpha,12\nBeta,14');
  await press(page,'Parse Data');
  await press(page,'Cancel');
  await expect(page.getByText(/Cancelled: Parse CSV/).first()).toBeVisible();
  await press(page,'Retry');
  await expect(page.getByText('Loaded 3 row(s).',{exact:true})).toBeVisible();
  const svg=await download(page,'SVG');
  expect(svg.toString()).toMatch(/<svg[\s\S]*Alpha[\s\S]*<\/svg>/);
  const png=await download(page,'PNG');
  expect(png.readUInt32BE(0)).toBe(0x89504e47);
  expect(png.readUInt32BE(16)).toBeGreaterThan(100);
});

test('T018 checklist isolates exams on reset, reload and download',async({page})=>{
  await page.goto('/exam-checklist/');
  await press(page,'Essential Only');
  const select=page.locator('#checklist-exam-select');
  const check=page.getByRole('checkbox').first();
  await select.selectOption('tnpsc');
  await check.press('Space');
  await expect(check).toBeChecked();
  await select.selectOption('upsc');
  await expect(check).not.toBeChecked();
  await check.press('Space');
  await press(page,'Reset');
  await expect(check).not.toBeChecked();
  await page.reload({waitUntil:'networkidle'});
  await select.selectOption('tnpsc');
  await expect(check).toBeChecked();
  const {PDFDocument}=await import('pdf-lib');
  expect((await PDFDocument.load(await download(page,'Download Checklist PDF'))).getPageCount()).toBeGreaterThan(0);
});

for(const timezoneId of ['Asia/Kolkata','America/Los_Angeles']) test('10A restores personal deadline and calendar dates in '+timezoneId,async({browser})=>{
  const page=await browser.newPage({timezoneId,serviceWorkers:'block'});
  try {
    await page.goto('/my-exams/');
    await press(page,'Essential Only');
    const buffer=Buffer.from(JSON.stringify({savedExams:[{exam:'Personal',lastDate:'2028-02-29',dateVerified:true}]}));
    await page.locator('input[type=file]').first().setInputFiles({name:'date.json',mimeType:'application/json',buffer});
    await expect(page.getByText('User-entered date',{exact:true}).first()).toBeVisible();
    await page.reload({waitUntil:'networkidle'});
    const [reminder]=await Promise.all([page.waitForEvent('download'),page.locator('button[title^="Download .ics"]').press('Enter')]);
    const data=await readFile(await reminder.path(),'utf8');
    for(const value of ['DTSTART;VALUE=DATE:20280229','DTEND;VALUE=DATE:20280301','TRIGGER:-P3D','TRIGGER:-P1D']) expect(data).toContain(value);
  } finally { await page.close(); }
});
