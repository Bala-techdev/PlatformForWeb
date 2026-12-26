import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {PDFDocument,decodePDFRawStream} from 'pdf-lib';
import JSZip from 'jszip';

test.use({viewport:{width:390,height:844},serviceWorkers:'block'});
const button=(page,name)=>page.getByRole('button',{name,exact:typeof name==='string'}).first();
const upload=(page,file)=>page.locator('input[type=file]').first().setInputFiles(file);
test.beforeEach(async({page})=>{
  const external=[];
  page.on('request',request=>{
    if (/^https?:/.test(request.url()) && new URL(request.url()).hostname!=='127.0.0.1') external.push(request.url());
  });
  page.externalRequests=external;
});
test.afterEach(async({page})=>expect(page.externalRequests).toEqual([]));
async function open(page,route) {
  await page.goto('/'+route+'/');
  await button(page,'Essential Only').click();
}
async function archive(page,name) {
  const [file]=await Promise.all([page.waitForEvent('download'),button(page,name).press('Enter')]);
  const zip=await JSZip.loadAsync(await readFile(await file.path()),{checkCRC32:true});
  const entries=Object.values(zip.files).filter(f=>!f.dir);
  expect(entries).toHaveLength(2);
  return entries;
}
test('21A failed legacy deletion is visible and retry removes both keys', async({page})=>{
  await open(page,'sign-pdf');
  await page.evaluate(()=>localStorage.setItem('examsnap.savedSignature.v1','synthetic'));
  await page.reload();
  const remove=button(page,'Delete saved signature');
  await expect(remove).toBeVisible();
  await page.evaluate(()=>{
    const original=Storage.prototype.removeItem;
    Storage.prototype.removeItem=function(key){
      if(key==='examsnap.savedSignature.v1') {
        Storage.prototype.removeItem=original;
        throw new Error('denied');
      }
      return original.call(this,key);
    };
  });
  await remove.press('Enter');
  await expect(page.getByText(/Could not delete the saved signature/)).toBeVisible();
  await remove.press('Enter');
  await expect(remove).toHaveCount(0);
  await page.reload();
  await expect(page.locator('canvas').first()).toBeVisible();
  expect(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.includes('savedSignature')))).toEqual([]);
});
for (const path of ['photo-checker','exam-photo-checker']) test('02B '+path+' invalid replacement, retry and transfer',async({page})=>{
  await page.addInitScript(()=>{
    window.previews=new Set();
    const create=URL.createObjectURL, revoke=URL.revokeObjectURL;
    URL.createObjectURL=blob=>{
      const url=create(blob);
      if(blob instanceof File) window.previews.add(url);
      return url;
    };
    URL.revokeObjectURL=url=>{window.previews.delete(url);revoke(url);};
  });
  await open(page,path);
  const select=page.locator('#checker-exam-select');
  await select.selectOption('tnpsc-group-4');
  const valid='tests/e2e/fixtures/rotated.jpg';
  await upload(page,valid);
  const fix=page.getByRole('link',{name:/Fix & Resize/});
  await expect(fix).toHaveAttribute('href',/tnpsc/);
  await select.selectOption('upsc');
  await expect(fix).toHaveAttribute('href',/upsc/);
  expect(await page.evaluate(()=>window.previews.size)).toBe(1);
  await upload(page,{name:'bad.jpg',mimeType:'image/jpeg',buffer:Buffer.from('not an image')});
  await expect(page.getByText(/Select a JPEG/)).toBeVisible();
  await expect(fix).toHaveCount(0);
  expect(await page.evaluate(()=>window.previews.size)).toBe(0);
  await upload(page,valid);
  await expect(fix).toHaveAttribute("href",/upsc/);
  const checkerUrl=await page.evaluate(()=>[...window.previews][0]);
  expect(checkerUrl).toBeTruthy();
  await button(page,'Use this file in Smart Fix').press('Enter');
  await expect(page.getByText('rotated.jpg',{exact:true}).first()).toBeVisible();
  await expect(page).toHaveURL(/smart-fix/);
  const smartUrl=await page.getByAltText('Original image').getAttribute('src');
  expect(smartUrl).not.toBe(checkerUrl);
  expect(await page.evaluate(()=>[...window.previews])).toEqual([smartUrl]);
});
test('11A semester planner recomputes earned credits and rejects impossible grades',async({page})=>{
  await open(page,'calculators');
  await page.getByLabel('Current CGPA',{exact:true}).fill('8');
  await page.getByLabel('Completed Credits',{exact:true}).fill('4');
  await page.getByLabel('Course 1 credits').fill('4');
  await page.getByLabel('Course 1 grade').fill('11');
  await expect(page.getByText(/Course 1 needs positive/)).toBeVisible();
  await page.getByLabel('Course 1 grade').fill('10');
  await button(page,'Add course').press('Enter');
  await page.getByLabel('Course 2 credits').fill('2');
  await page.getByLabel('Course 2 grade').fill('0');
  await expect(page.getByText('Semester GPA 10 · Arrears 1 · Updated CGPA 9')).toBeVisible();
});
test('14A cleaning options restore without source rows',async({page})=>{
  await open(page,'csv-cleaner');
  async function paste(){
    await page.locator('#messy-paste-input').fill('Name,Value\nPrivate258,2');
    await button(page,'Parse into Grid').click();
  }
  await paste();
  await page.getByText('Trim extra spaces',{exact:true}).click();
  await page.getByLabel('Recipe name').fill('Weekly');
  await button(page,'Save cleaning settings').click();
  await expect(button(page,'Weekly')).toBeVisible();
  expect(await page.evaluate(()=>localStorage.getItem('formzilo.cleaningRecipes.v1'))).not.toContain('Private258');
  await page.reload({waitUntil:'networkidle'});
  await paste();
  await button(page,'Weekly').press('Enter');
  await expect(page.getByLabel('Trim extra spaces')).not.toBeChecked();
});
for (const [path,file,type] of [
  ['heic-to-jpg','bands.heic','jpeg'],['webp-to-jpg','bands.webp','jpeg'],
  ['png-to-jpg',null,'jpeg'],['jpg-to-png','rotated.jpg','png'],
  ['image-to-webp',null,'webp'],['bmp-to-jpg','bands.bmp','jpeg'],
]) test(path+' recovers from invalid input and exports both same-name images',async({page})=>{
  await open(page,path);
  const buffer=file?await readFile('tests/e2e/fixtures/'+file):Buffer.from(await page.evaluate(()=>{
    const c=document.createElement('canvas'); c.width=64;c.height=48;
    return c.toDataURL().split(',')[1];
  }),'base64');
  const input={name:file||'blank.png',mimeType:'image/'+(file?.split('.')[1]||'png'),buffer};
  await upload(page,{...input,buffer:Buffer.from('bad')});
  const convert=button(page,/Convert 1 Image/);
  await convert.click();
  await expect(page.getByRole('alert').first()).toBeVisible();
  await expect(button(page,'Download All (ZIP)')).toHaveCount(0);
  await upload(page,[input,input]);
  await button(page,/Convert 2 Images/).press('Enter');
  for(const entry of await archive(page,'Download All (ZIP)')){
    const bytes=await entry.async('uint8array');
    expect(await page.evaluate(async data=>{
      const blob=new Blob([data]);
      const bitmap=await createImageBitmap(blob);
      const size=[bitmap.width,bitmap.height]; bitmap.close();return size;
    },bytes)).toEqual(type==='png'?[48,64]:[64,48]);
    expect(Buffer.from(bytes).toString('hex',0,2)).toBe({png:'8950',jpeg:'ffd8',webp:'5249'}[type]);
  }
});
for(const path of ['pdf-compressor','compress-pdf-to-50kb','compress-pdf-to-100kb','compress-aadhaar-pdf','compress-pan-card-pdf','compress-marksheet-pdf']){
  test(path+' same-name PDF outputs reopen and preserve page counts',async({page})=>{
    await open(page,path);
    await upload(page,{name:'bad.pdf',mimeType:'application/pdf',buffer:Buffer.from('bad')});
    await expect(page.getByText(/Please select only valid PDF/)).toBeVisible();
    const input=async count=>{
      const pdf=await PDFDocument.create();
      for(let i=0;i<count;i++) pdf.addPage([300,400]).drawText('Test 258',{x:20,y:200});
      return {name:'same.pdf',mimeType:'application/pdf',buffer:Buffer.from(await pdf.save())};
    };
    await upload(page,[await input(1),await input(2)]);
    await button(page,/Compress 2 PDFs/).press('Enter');
    const counts=[];
    for(const entry of await archive(page,'Download Batch ZIP')){
      const bytes=await entry.async('uint8array');
      expect(bytes.length).toBeLessThanOrEqual((path.includes('50kb')?50:100)*1024);
      counts.push((await PDFDocument.load(bytes)).getPageCount());
    }
    expect(counts.sort()).toEqual([1,2]);
  });
}
for(const path of ['datalab','split-sheet-by-column']) test(path+' split keeps collisions separate and includes every row',async({page})=>{
  await open(page,path);
  const lab=path==='datalab';
  const field=page.locator(lab?'#dl-csv-paste':'#messy-paste-input');
  await field.fill('Team,Value\nA/B,first\nA:B,second\nA/B,third');
  await button(page,lab?'Parse Data':'Parse into Grid').click();
  if(!lab) await page.getByLabel('Split export format').selectOption('csv');
  const entries=await archive(page,lab?'Split by Col (ZIP)':'Split ZIP');
  const values=[];
  for(const entry of entries) {
    const [header,...lines]=(await entry.async('string')).trim().replaceAll('"','').split(/\r?\n/);
    expect(header).toBe('Team,Value');
    expect(new Set(lines.map(line=>line.split(',')[0])).size).toBe(1);
    values.push(...lines);
  }
  expect(values.sort()).toEqual(['A/B,first','A/B,third','A:B,second']);
});
test('05A TNPSC editor takes the checker photo only once',async({page})=>{
  await open(page,'photo-checker');
  await page.locator('#checker-exam-select').selectOption('tnpsc-group-4');
  await upload(page,'tests/e2e/fixtures/rotated.jpg');
  await button(page,/Open this photo in/).press('Enter');
  await expect(page).toHaveURL(/tnpsc/);
  // F4 safe mode holds the transferred photo behind the manual requirements gate
  // until the user enters requirements from their active official notification.
  await expect(button(page,'Apply Manual Requirements')).toBeVisible();
  await page.getByLabel(/Width \(px\)/i).fill('200');
  await page.getByLabel(/Height \(px\)/i).fill('230');
  await page.getByLabel(/Min KB/i).fill('1');
  await page.getByLabel(/Max KB/i).fill('90');
  await page.getByLabel(/DPI/i).fill('300');
  await button(page,'Apply Manual Requirements').click();
  await expect(page.getByText(/Source: rotated.jpg/)).toBeVisible();
  await page.reload({waitUntil:'networkidle'});
  await expect(button(page,'Apply Manual Requirements')).toBeVisible();
  await page.getByLabel(/Width \(px\)/i).fill('200');
  await page.getByLabel(/Height \(px\)/i).fill('230');
  await page.getByLabel(/Min KB/i).fill('1');
  await page.getByLabel(/Max KB/i).fill('90');
  await page.getByLabel(/DPI/i).fill('300');
  await button(page,'Apply Manual Requirements').click();
  await expect(page.getByText(/Source: rotated.jpg/)).toHaveCount(0);
});
for(const route of ['qr-code-generator','wifi-qr-code-generator','upi-qr-code-generator']) test(route+' invalidates stale exports and recovers',async({page})=>{
  await open(page,route);
  const png=button(page,'PNG');
  if(route.startsWith('wifi')){
    await page.getByLabel('WiFi Password').fill('synthetic;258');
    await expect(png).toBeEnabled();
    await page.getByLabel('WiFi SSID').fill('');
    await expect(button(page,/Printable Guest/)).toBeDisabled();
    await expect(png).toBeDisabled();
    await page.getByLabel('WiFi SSID').fill('Test;258');
  } else if(route.startsWith('upi')){
    const amount=page.getByLabel('Amount INR');
    await amount.fill('10.555');
    await expect(page.getByText(/at most two decimal/)).toBeVisible();
    await expect(png).toBeDisabled();
    await amount.fill('10.55');
    await expect(page.getByText(/₹10.55/)).toBeVisible();
  } else {
    await page.locator('#qr-text').fill('');
    await expect(png).toBeDisabled();
    await page.locator('#qr-text').fill('https://example.org/'+ 'a'.repeat(400));
  }
  await expect(png).toBeEnabled();
  const [file]=await Promise.all([page.waitForEvent('download'),png.press('Enter')]);
  const bytes=await readFile(await file.path());
  expect(bytes.readUInt32BE(0)).toBe(0x89504e47);
  expect(bytes.readUInt32BE(16)).toBe(300);
  expect(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))).not.toMatch(/synthetic;258|10\.55|Test;258/);
});
test('T121 drawn mark is placed at the preview centre and can be erased',async({page})=>{
  await open(page,'sign-pdf');
  const input={name:'test.pdf',mimeType:'application/pdf',buffer:Buffer.from('bad')};
  await upload(page,input);
  await expect(page.getByText(/Could not open this PDF/)).toBeVisible();
  const pdf=await PDFDocument.create();
  pdf.addPage([600,800]);
  await upload(page,{...input,buffer:Buffer.from(await pdf.save())});
  await expect(page.getByAltText('PDF page 1')).toBeVisible();
  const pad=page.locator('canvas').first();
  await pad.scrollIntoViewIfNeeded();
  const {x,y}=await pad.boundingBox();
  await page.mouse.move(x+15,y+18);
  await page.mouse.down();
  await page.mouse.move(x+80,y+40);
  await page.mouse.up();
  const download=button(page,'Download Signed PDF');
  const [file]=await Promise.all([page.waitForEvent('download'),download.press('Enter')]);
  const signed=await PDFDocument.load(await readFile(await file.path()));
  const streams=signed.getPage(0).node.Contents().asArray();
  const operators=streams.map(ref=>Buffer.from(decodePDFRawStream(signed.context.lookup(ref)).decode()).toString()).join('\n');
  expect(operators).toMatch(/\/Image-\S+ Do/);
  const translate=operators.match(/1 0 0 1 ([\d.]+) ([\d.]+) cm/);
  expect(Number(translate[1])+600*.22/2).toBeCloseTo(600*.65);
  expect(Number(translate[2])+600*.22*120/420/2).toBeCloseTo(800*.22);
  await button(page,'Clear Pad').press('Enter');
  await expect(download).toBeDisabled();
  expect(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.includes('savedSignature')))).toEqual([]);
});
test('T111 zero denominator cannot export, corrected marks produce a readable PDF',async({page})=>{
  await open(page,'percentage-calculator');
  const total=page.getByLabel('Total Maximum Marks');
  await total.fill('0');
  await expect(page.getByText('Total marks must be > 0')).toBeVisible();
  const save=button(page,'Export PDF Summary');
  await expect(save).toHaveCount(0);
  await total.fill('600');
  await expect(page.getByText('75%',{exact:true}).first()).toBeVisible();
  const [file]=await Promise.all([page.waitForEvent('download'),save.press('Enter')]);
  expect((await PDFDocument.load(await readFile(await file.path()))).getPageCount()).toBe(1);
});
test('T112 unequal subject maxima determine the aggregate',async({page})=>{
  await open(page,'average-marks-calculator');
  const max=page.getByLabel('Maximum marks').first();
  await max.fill('0');
  await expect(page.getByText(/Enter marks from zero/)).toBeVisible();
  await max.fill('200');
  await max.press('Tab');
  await expect(page.getByText('340/500',{exact:true})).toBeVisible();
  await expect(page.getByText('68%',{exact:true})).toBeVisible();
});
test('T113 attendance recovery uses whole classes at the exact threshold',async({page})=>{
  await open(page,'attendance-calculator');
  const total=page.getByLabel('Total Classes Conducted');
  await total.fill('0');
  await expect(page.getByText(/Use whole class counts/)).toBeVisible();
  await page.getByLabel('Classes Attended').fill('7');
  await total.fill('10');
  await page.getByLabel('Required Target').fill('80');
  await total.press('Tab');
  await expect(page.getByText(/must attend 5 consecutive/)).toBeVisible();
});
test('T114 grade scale mismatch blocks misleading GPA and weighted retry works',async({page})=>{
  await open(page,'gpa-calculator');
  await button(page,'4-Point Scale').press('Enter');
  await expect(page.getByText(/Enter positive credits/)).toBeVisible();
  for(const [index,grade] of [4,3,2,1].entries()) await page.getByLabel('Grade point '+(index+1)).fill(String(grade));
  await expect(page.getByText('2.69 / 4.0 GPA',{exact:true})).toBeVisible();
});
test('T115 leap-day calendar differences work across month ends and invalid input',async({page})=>{
  await open(page,'date-difference-calculator');
  await page.waitForLoadState('networkidle');
  const start=page.getByLabel('Start Date',{exact:true});
  await expect(start).toBeVisible();
  await start.fill('');
  await expect(start).toHaveValue('');
  await expect(page.getByText('Enter both dates.')).toBeVisible();
  await start.fill('2024-01-31');
  await page.getByLabel('End Date',{exact:true}).fill('2024-03-01');
  await start.press('Tab');
  await expect(page.getByText('0 years, 1 months, 1 days')).toBeVisible();
  await expect(page.getByText('30 days',{exact:true})).toBeVisible();
});
test('T022 failed import leaves notes intact, exported JSON restores full notes without asserting authority',async({page})=>{
  await open(page,'my-exams');
  const restore=rows=>upload(page,{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({savedExams:rows}))});
  await restore([{exam:'Example',lastDate:'2028-04-05',dateVerified:true,officialLink:'data:text/plain,test'}]);
  await expect(page.getByText('User-entered date',{exact:true}).first()).toBeVisible();
  await expect(page.locator('a[href^="data:"]')).toHaveCount(0);
  const notes=page.getByPlaceholder(/Roll no/);
  const text='sample தமிழில் हिन्दी '.repeat(110);
  await notes.fill(text);
  await restore([{}]);
  await expect(page.getByText(/Invalid exam in backup/)).toBeVisible();
  await expect(notes).toHaveValue(text);
  const [file]=await Promise.all([page.waitForEvent('download'),button(page,'Export JSON Backup').press('Enter')]);
  const backup=await readFile(await file.path());
  expect(JSON.parse(backup).savedExams[0].notes).toBe(text);
  await notes.fill('new');
  await upload(page,{name:'restore.json',mimeType:'application/json',buffer:backup});
  await expect(notes).toHaveValue(text);
});
test('T116 countdown restores after hydration and removal survives reload',async({page})=>{
  await open(page,'countdown-to-exam');
  const date=page.getByLabel('Countdown date');
  await date.fill('');
  await expect(button(page,'Add Countdown')).toBeDisabled();
  await date.fill('2030-04-01');
  await page.getByLabel('Countdown title').fill('Sample258');
  await button(page,'Add Countdown').press('Enter');
  const remove=button(page,'Remove Sample258');
  await expect(remove).toBeVisible();
  await page.reload({waitUntil:'networkidle'});
  await remove.press('Enter');
  await expect(remove).toHaveCount(0);
  await page.reload({waitUntil:'networkidle'});
  await expect(remove).toHaveCount(0);
});
for(const path of ['study-timetable-maker','exam-study-planner']) test(path+' ties progress to subjects and exports beyond day 90', async({page})=>{
  await open(page,path);
  await expect(page.locator('[data-study-timetable-ready="true"]')).toBeVisible();
  const start=page.locator('#st-start'), end=page.locator('#st-exam');
  await start.fill('2027-01-01');
  await expect(start).toHaveValue('2027-01-01');
  await end.fill('2029-01-01');
  await expect(page.getByText(/up to 365 days/)).toBeVisible();
  await end.fill('2027-04-07');
  await expect(page.getByText(/^Day 96 • 2027-04-06\b/)).toBeVisible();
  const tick=page.getByRole('checkbox',{name:/Mathematics/}).first();
  await expect(tick).toBeEnabled();
  await tick.press('Space');
  await expect(tick).toBeChecked();
  const subject=page.getByLabel('Subject 1',{exact:true});
  await subject.fill('Synthetic258');
  const alternate=page.getByRole('checkbox',{name:/Synthetic258/}).first();
  await expect(alternate).toBeEnabled();
  await expect(alternate).not.toBeChecked();
  await alternate.check();
  expect(await page.evaluate(()=>localStorage.getItem('formzilo.studyplan.checks.v1'))).not.toContain('Synthetic258');
  await page.reload({waitUntil:'networkidle'});
  await expect(page.locator('[data-study-timetable-ready="true"]')).toBeVisible();
  await expect(subject).toHaveValue('Mathematics / Aptitude');
  await start.fill('2027-01-01');
  await expect(start).toHaveValue('2027-01-01');
  await end.fill('2027-04-07');
  await expect(end).toHaveValue('2027-04-07');
  await expect(page.getByText(/^Day 96 • 2027-04-06\b/)).toBeVisible();
  await expect(tick).toBeChecked();
  const [ics]=await Promise.all([page.waitForEvent('download'),button(page,'Export .ICS Calendar').press('Enter')]);
  expect(await readFile(await ics.path(),'utf8')).toContain('DTSTART;VALUE=DATE:20270406');
  const [pdf]=await Promise.all([page.waitForEvent('download'),button(page,'Download PDF Plan').press('Enter')]);
  const doc=await PDFDocument.load(await readFile(await pdf.path()));
  expect(doc.getPageCount()).toBeGreaterThan(1);
  const content=doc.getPages().flatMap(p=>{
    const streams=p.node.Contents();
    return (streams.asArray ? streams.asArray() : [streams]).map(ref=>Buffer.from(decodePDFRawStream(doc.context.lookup(ref)).decode()).toString());
  }).join('\n');
  expect(content).toContain('2027-04-06');
});

test('04A localized keyboard search, back, favourites and history reset',async({page})=>{
  await page.goto('/');
  await button(page,'Essential Only').click();
  for(const [prefix,query,destination] of [
    ['/ta','தமிழ் படம் எழுத்து','/tamil-ocr'],
    ['/hi','पीडीएफ ५० केबी','/compress-pdf-to-50kb'],
    ['','pdf 200 kb','/pdf-compressor?target=200'],
  ]){
    await page.goto(prefix+'/',{waitUntil:'networkidle'});
    const home=page.url();
    const search=page.getByLabel('Search exams, tools, or guides',{exact:true});
    await page.keyboard.press('Control+k');
    await expect(search).toBeVisible();
    await search.press('Escape');
    await expect(search).toHaveCount(0);
    await page.keyboard.press('Control+k');
    await search.fill(query);
    await search.press('Enter');
    await expect.poll(()=>new URL(page.url()).pathname.replace(/\/$/,'')+new URL(page.url()).search).toBe(prefix+destination);
    await expect(page.locator('main h1').first()).toBeVisible();
    await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('formzilo.featureRecents.v1') || '[]')[0])).toBe(destination.split('?')[0]);
    await page.goBack();
    await expect(page).toHaveURL(home);
  }
  const favourite=button(page,/^Favourite /);
  await favourite.press('Enter');
  await button(page,'Clear local history').press('Enter');
  await page.reload({waitUntil:'networkidle'});
  await expect(favourite).toHaveAttribute('aria-pressed','true');
  await expect(button(page,'Clear local history')).toHaveCount(0);
});
