import {test, expect} from '@playwright/test';
import {PDFDocument} from 'pdf-lib';

async function visit(page, path) {
  await page.goto('/'+path+'/');
  await page.waitForLoadState('networkidle');
}
async function start(page) {
  await visit(page,'flow');
  await page.getByText('Browsing Centre',{exact:true}).first().click();
  await page.getByRole('button',{name:/New Customer Session/}).click();
  await expect(page.getByText(/Customer session · Temporary drafts/)).toBeVisible();
}
const fullName = page => page.getByLabel('Full Name',{exact:true}).first();
const end = page => page.getByRole('button',{name:'End Session',exact:true}).first();

test.beforeEach(async ({page})=>{
  await page.goto('/');
  await page.getByText('Essential Only',{exact:true}).click();
});

test('personal draft remains private, two customers cannot restore each other',async({page,context})=>{
  test.setTimeout(90000);
  await visit(page,'resume-maker');
  await fullName(page).fill('Synthetic25');
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem('formzilo.resumes.v1'))).toContain('Synthetic25');
  await page.evaluate(()=>{
    localStorage.setItem('other.example','keep');
    sessionStorage.setItem('unrelated','keep');
    localStorage.setItem('formzilo.theme','dark');
  });
  await start(page);
  await visit(page,'resume-maker');
  await expect(fullName(page)).not.toHaveValue('Synthetic25');
  await fullName(page).fill('Alpha251');
  await page.getByPlaceholder(/Version label/).fill('Alpha251');
  await page.getByRole('button',{name:'Save',exact:true}).first().click();
  await expect(page.getByText('Local Resume Versions (1)')).toBeVisible();

  // Leave the draft mounted in another tab while processing documents.
  const second = await context.newPage();
  const fields = [
    ['my-exams',/ARUN KUMAR/],
    ['wifi-qr-code-generator',/WiFi Name/],
    ['upi-qr-code-generator',/Payee Name/],
    ['image-to-text',/Recognized English/],
    ['word-document-formatter',/Paste your essay/],
    ['csv-to-excel',/Name \| Amount/],
  ];
  for(const [route,placeholder] of fields){
    await visit(second,route);
    await second.getByPlaceholder(placeholder).first().fill('Alpha251');
  }
  await visit(second,'sign-pdf');
  const doc=await PDFDocument.create();
  doc.addPage().drawText('Alpha251',{x:20,y:200});
  await second.locator('input[type=file]').first().setInputFiles({
    name:'Alpha251.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save()),
  });
  await expect(second.getByAltText('PDF page 1')).toBeVisible();
  await end(second).click();
  await expect(second.getByText(/Shared device · Personal drafts hidden/)).toBeVisible();
  await expect(page.getByText(/Shared device · Personal drafts hidden/)).toBeVisible();
  await expect(fullName(page)).not.toHaveValue('Alpha251');
  await second.goBack();
  await second.waitForLoadState('networkidle');
  await expect(second.getByPlaceholder(/Name \| Amount/).first()).not.toHaveValue('Alpha251');
  await second.goForward();
  await start(page);
  await visit(page,'resume-maker');
  await expect(page.getByText('Local Resume Versions (0)')).toBeVisible();
  await fullName(page).fill('Beta251');
  await page.reload();
  await page.waitForLoadState('networkidle');
  await expect(fullName(page)).not.toHaveValue(/Alpha251|Beta251|Synthetic25/);
  for(const [route,placeholder] of fields){
    await visit(second,route);
    await expect(second.getByPlaceholder(placeholder).first()).not.toHaveValue('Alpha251');
  }
  await visit(second,'sign-pdf');
  await expect(second.getByAltText('PDF page 1')).toHaveCount(0);
  await second.goBack();
  await second.goForward();
  for(const tab of [page,second]){
    await expect(tab.locator('body')).not.toContainText('Alpha251');
    expect(await tab.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))).not.toMatch(/Alpha251|Beta251/);
  }
  expect(await page.evaluate(()=>[localStorage['other.example'],sessionStorage.unrelated,localStorage['formzilo.theme']])).toEqual(['keep','keep','dark']);
  expect(await page.evaluate(()=>localStorage['formzilo.resumes.v1'])).toContain('Synthetic25');
});

test('failed storage commit blocks handoff',async({page})=>{
  await start(page);
  await page.evaluate(()=>{
    const set=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){
      if(key==='formzilo.sharedDevice.v1') throw new Error('Unavailable');
      return set.call(this,key,value);
    };
  });
  await end(page).click();
  await expect(page.getByRole('alert')).toContainText('Do not hand over');
  await expect(page.getByRole('button',{name:/New Customer/})).toHaveCount(0);
});

test('a new document retires Flow previews and pending callbacks',async({page})=>{
  await start(page);
  await visit(page,'flow');
  const png=await page.evaluate(()=>{
    const canvas=document.createElement('canvas');
    return canvas.toDataURL().split(',')[1];
  });
  await page.locator('input[type=file]').first().setInputFiles({
    name:'Alpha251.png',mimeType:'image/png',buffer:Buffer.from(png,'base64'),
  });
  const image=page.getByAltText('Original Alpha251.png');
  await expect(image).toBeVisible();
  const url=await image.getAttribute('src');
  expect(url).toMatch(/^blob:/);
  await page.evaluate(()=>{
    setTimeout(()=>sessionStorage.setItem('late-result','Alpha251'),1500);
  });
  await end(page).click();
  await expect(page.getByText(/Shared device · Personal drafts hidden/)).toBeVisible();
  await page.waitForTimeout(1700);
  expect(await page.evaluate(()=>sessionStorage.getItem('late-result'))).toBeNull();
  expect(await page.evaluate(async url=>{
    try { return (await fetch(url)).ok; } catch { return false; }
  },url)).toBe(false);
  await expect(page.locator('body')).not.toContainText('Alpha251');
});

test('inactivity ends the session outside Flow without erasing preferences',async({page})=>{
  await start(page);
  await page.clock.install();
  await visit(page,'my-exams');
  await page.getByPlaceholder(/ARUN KUMAR/).fill('Alpha251');
  await page.clock.fastForward(9 * 60 * 1000);
  await expect(page.getByPlaceholder(/ARUN KUMAR/)).toHaveValue('Alpha251');
  await page.clock.fastForward(61 * 1000);
  await expect(page.getByText(/Shared device · Personal drafts hidden/)).toBeVisible();
  expect(await page.evaluate(()=>localStorage.getItem('formzilo.consent.v1'))).toContain('decided');
  await visit(page,'my-exams');
  await expect(page.getByPlaceholder(/ARUN KUMAR/)).not.toHaveValue('Alpha251');
});
