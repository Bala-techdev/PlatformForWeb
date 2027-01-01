import { readFile } from 'node:fs/promises';
import JSZip from 'jszip';
import { PDFDocument } from 'pdf-lib';
import { test, expect } from '@playwright/test';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';

// Replay generated headers on all responses, including workers. Vite preview
// doesn't apply Pages _headers and page interception bypasses the SW.
let server, origin, denyPack;
const files = [];
const failures = [];
test.afterEach(() => {
  denyPack=false;
  expect(failures.splice(0)).toEqual([]);
});
test.beforeAll(async () => {
  const root = resolve('dist');
  const rules = readFileSync(root + '/_headers', 'utf8').trim().split(/\n\n+/).map(block => {
    const [path,...lines] = block.split('\n');
    const headers = Object.fromEntries(lines.map(line => {
      const split = line.indexOf(':');
      return [line.slice(0,split).trim(),line.slice(split+1).trim()];
    }));
    return {path,headers};
  });
  server = createServer((req,res)=>{
    const path = new URL(req.url, 'http://localhost').pathname;
    const file = resolve(root, '.' + path + (path.endsWith('/') ? 'index.html' : extname(path) ? '' : '/index.html'));
    const types = {'.html':'text/html; charset=utf-8','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
    for (const rule of rules) {
      const [prefix,suffix] = rule.path.split('*');
      if (suffix === undefined ? path === prefix : path.startsWith(prefix) && path.endsWith(suffix)) {
        for (const [name,value] of Object.entries(rule.headers)) res.setHeader(name,value);
      }
    }
    if (path.startsWith('/ocr/')) files.push(path);
    if (denyPack && path.endsWith('traineddata.gz')) return res.writeHead(503).end();
    if (!file.startsWith(root+sep) || req.method !== 'GET') return res.writeHead(403).end();
    try {
      const bytes = readFileSync(file);
      res.writeHead(200,{'Content-Type':types[extname(file)] || 'application/octet-stream'}).end(bytes);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  origin='http://127.0.0.1:'+server.address().port;
});
test.afterAll(()=>server.close());

async function fixture(page, text) {
  const base64=await page.evaluate(text=>{
    const canvas=document.createElement('canvas');
    canvas.width=1200; canvas.height=220;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='white';ctx.fillRect(0,0,1200,220);
    ctx.fillStyle='black';ctx.font='58px "Noto Sans Tamil", "Noto Sans Devanagari", sans-serif';
    ctx.fillText(text,55,132);
    return canvas.toDataURL().split(',')[1];
  },text);
  return {name:'sample.png',mimeType:'image/png',buffer:Buffer.from(base64,'base64')};
}
async function open(page,path) {
  files.length=0;
  page.on('pageerror',e=>failures.push(e.message.slice(0,180)));
  page.on('console',message=>{
    if (message.type()==='error' && /hydrat|minified react error/i.test(message.text())) {
      failures.push(message.text().slice(0,180));
    }
  });
  page.context().on('request',req=>{
    const url = new URL(req.url());
    if (url.protocol.startsWith('http') && (url.origin !== origin || req.method() !== 'GET')) {
      failures.push(req.method()+' '+url.origin);
    }
  });
  const response=await page.goto(origin+'/'+path+'/');
  expect(response.headers()['content-security-policy']).toContain("worker-src 'self'");
  expect(response.headers()['content-security-policy']).toContain("'wasm-unsafe-eval'");
  expect(response.headers()['content-security-policy']).not.toContain("'unsafe-eval'");
  await page.getByText('Essential Only',{exact:true}).click();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  expect(files).toEqual([]);
}
for (const [path,code,text,word] of [
  ['image-to-text','eng','LOCAL DOCUMENT TEST','DOCUMENT'],
  ['tamil-ocr','tam','தமிழ் மொழி வணக்கம்','தமிழ்'],
  ['hindi-ocr','hin','भारत देश नमस्ते','भारत'],
]) test(code+' cold, repeat and offline recognition',async({page,context})=>{
  await open(page,path);
  await expect(page.locator('#ocr-lang')).toHaveValue(code);
  const input=await fixture(page,text);
  for(const stage of ['cold','repeat','offline']){
    if(stage==='offline'){
      await page.evaluate(async()=> {
        const cache = await caches.open((await caches.keys()).find(k=>k.startsWith('formzilo-offline-')));
        if(!await cache.match(location.pathname)) throw new Error('OCR route not cached');
      });
      await context.setOffline(true);
      await page.reload();
    }
    await page.locator('input[type=file]').first().setInputFiles(input);
    await page.waitForFunction(()=>document.querySelector('#ocr-output')?.value || document.querySelector('[role=alert]'),null,{timeout:15000});
    console.log(code,stage,await page.locator('#ocr-output').inputValue());
    await expect(page.locator('#ocr-output')).toHaveValue(new RegExp(word));
    await expect(page.getByText(/OCR complete\./)).toBeVisible();
    await expect.poll(()=>page.workers().filter(worker=>worker.url().includes('/ocr/')).length).toBe(0);
    const assets=['session.js','tesseract.min.js','worker.min.js','core.wasm.js',code+'.traineddata.gz'];
    expect(files).toEqual(assets.map(file=>'/ocr/v7-1/'+file));
    if(stage==='cold') await page.locator('#ocr-output').fill('');
  }
});

test('cancel during startup, reject unavailable pack, retry and reuse',async({page,context})=>{
  await open(page,'image-to-text');
  const input=await fixture(page,'LOCAL DOCUMENT TEST');
  await page.locator('input[type=file]').first().setInputFiles(input);
  await page.getByRole('button',{name:'Cancel OCR'}).click();
  await expect(page.getByText('OCR cancelled.')).toBeVisible();
  await expect.poll(()=>page.workers().filter(worker=>worker.url().includes('/ocr/')).length).toBe(0);
  await page.selectOption('#ocr-lang','hin');
  denyPack=true;
  const retry=page.getByRole('button',{name:'Retry OCR'});
  await retry.click();
  await expect(page.getByText(/Could not load the local OCR/)).toBeVisible({timeout:10000});
  await expect(page.locator('#ocr-output')).toHaveValue('');
  denyPack=false;
  await context.setOffline(true);
  await retry.click();
  await expect(page.getByText(/unavailable offline/)).toBeVisible({timeout:10000});
  await context.setOffline(false);
  await page.selectOption('#ocr-lang','eng+hin');
  await retry.click();
  await expect(page.locator('#ocr-output')).toHaveValue(/DOCUMENT/,{timeout:10000});
});

for (const path of ['image-to-text','pdf-to-word']) test('scanned PDF in '+path,async({page})=>{
  await open(page,path);
  const png=await fixture(page,'LOCAL DOCUMENT TEST');
  const doc=await PDFDocument.create();
  const image=await doc.embedPng(png.buffer);
  doc.addPage([600,110]).drawImage(image,{x:0,y:0,width:600,height:110});
  await page.locator('input[type=file]').first().setInputFiles({
    name:'fixture.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save()),
  });
  if(path==='pdf-to-word') await page.getByRole('button',{name:'Run Local OCR'}).click();
  const output=page.locator(path==='pdf-to-word'?'textarea':'#ocr-output').first();
  await expect(output).toHaveValue(/DOCUMENT/,{timeout:12000});
});

test('first essential-only choice during PDF hydration preserves the OCR workspace', async ({page}) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  let requested;
  const waiting = new Promise(resolve => { requested = resolve; });
  await page.route('**/DocumentToolRoutePage-*.js', async route => {
    requested();
    await gate;
    await route.continue();
  });
  await page.goto(origin+'/pdf-to-word/', {waitUntil:'domcontentloaded'});
  await waiting;
  try {
    await page.getByText('Essential Only',{exact:true}).click();
    await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('formzilo.consent.v1')))).toMatchObject({
      decided:true, ads:false, analytics:false,
    });
  } finally {
    release();
  }
  await expect(page.getByText('Essential Only',{exact:true})).toBeHidden();
  await page.waitForLoadState('networkidle');
  await expect(page.locator('input[type=file]').first()).toBeAttached();
  expect(errors).toEqual([]);
});

const markers = ['APPLE', 'BRAVO', 'CHARLIE', 'DELTA', 'EAGLE', 'FOREST', 'GARDEN', 'HARBOR', 'ISLAND', 'JUNGLE', 'KITTEN'];

async function scannedPdf(page, words) {
  const doc=await PDFDocument.create();
  for (const word of words) {
    const input=await fixture(page,word ? `AUDIT MARKER ${word}` : '');
    const image=await doc.embedPng(input.buffer);
    doc.addPage([600,110]).drawImage(image,{x:0,y:0,width:600,height:110});
  }
  return {name:'scans.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())};
}

async function downloadContent(page, kind, label) {
  const [download]=await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button',{name:label || `Download .${kind}`,exact:true}).click(),
  ]);
  const raw=await readFile(await download.path());
  const content=kind==='docx' ? await (await JSZip.loadAsync(raw)).file('word/document.xml').async('string') : raw.toString('utf8');
  return {content, name:download.suggestedFilename()};
}

function verifyOrder(content, words) {
  const observed=[...content.matchAll(/AUDIT MARKER ([A-Z]+)/g)].map(match=>match[1]);
  expect(observed).toEqual(words);
}

for (const [kind,width] of [['images',1366],['images',390],['PDF',1366],['PDF',390]]) {
  test(`OCR integrity ${kind} at ${width}px: reject 11, recognize and export all 10 in order`,async({page})=>{
    test.setTimeout(65000);
    await page.setViewportSize({width,height:width===390 ? 844 : 900});
    await open(page,'image-to-text');
    const picker=page.locator('input[type=file]').first();
    const build=async words=>kind==='PDF' ? scannedPdf(page,words) :
      Promise.all(words.map(word=>fixture(page,`AUDIT MARKER ${word}`)));
    await picker.setInputFiles(await build(markers));
    await expect(page.getByRole('alert')).toContainText(kind==='PDF' ? 'This PDF has 11 pages. The limit is 10 pages per PDF.' : 'Select at most 10 files.');
    await expect(page.getByRole('status')).toContainText('Accepted files: 0');
    await expect(page.locator('#ocr-output')).toHaveValue('');
    await expect(page.getByRole('button',{name:'Download .txt'})).toBeDisabled();
    expect(files).toEqual([]);
    const accepted=markers.slice(0,10);
    const started=performance.now();
    await picker.setInputFiles(await build(accepted));
    await expect(page.getByRole('status')).toContainText('Completed: 10',{timeout:35000});
    const extracted=await page.locator('#ocr-output').inputValue();
    verifyOrder(extracted,accepted);
    expect(extracted).toContain(kind==='PDF' ? 'File 1, page 10' : 'File 10, page 1');
    for(const format of ['txt','docx']){
      const downloaded=await downloadContent(page,format);
      expect(downloaded.name).toBe(`extracted-text.${format}`);
      verifyOrder(downloaded.content,accepted);
      if(format==='txt') expect(downloaded.content).toBe(extracted);
    }
    await expect.poll(()=>page.workers().filter(worker=>worker.url().includes('/ocr/')).length).toBe(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    console.log(`${kind} at ${width}px: TXT and DOCX verified after ${Math.round(performance.now()-started)}ms`);
  });
}

test('OCR invalid mixed selection and drag/drop preserve the previous result',async({page})=>{
  await open(page,'image-to-text');
  const picker=page.locator('input[type=file]').first();
  const valid=await fixture(page,'AUDIT MARKER APPLE');
  await picker.setInputFiles(valid);
  await expect(page.locator('#ocr-output')).toHaveValue(/APPLE/);
  const original=await page.locator('#ocr-output').inputValue();
  await picker.setInputFiles([
    valid,
    {name:'unsupported.txt',mimeType:'text/plain',buffer:Buffer.from('unsupported')},
    {name:'empty.png',mimeType:'image/png',buffer:Buffer.alloc(0)},
    {name:'corrupt.png',mimeType:'image/png',buffer:Buffer.from('corrupt')},
    {name:'corrupt.pdf',mimeType:'application/pdf',buffer:Buffer.from('corrupt')},
  ]);
  const alert=page.getByRole('alert');
  for(const reason of ['Unsupported file type','This file is empty','Could not decode this image','Could not read this PDF']){
    await expect(alert).toContainText(reason);
  }
  await expect(page.locator('#ocr-output')).toHaveValue(original);
  expect((await downloadContent(page,'txt')).content).toBe(original);
  const transfer=await page.evaluateHandle(()=>{
    const transfer=new DataTransfer();
    for(let i=0;i<12;i+=1) transfer.items.add(new File(['a'],'duplicate.png',{type:'image/png'}));
    return transfer;
  });
  await page.locator('.ocr-select').dispatchEvent('drop',{dataTransfer:transfer});
  await expect(alert).toContainText('Select at most 10 files.');
  await expect(page.locator('#ocr-output')).toHaveValue(original);
  await page.getByRole('button',{name:'Reset OCR'}).click();
  await expect(page.locator('#ocr-output')).toHaveValue('');
  await picker.setInputFiles(valid);
  await expect(page.locator('#ocr-output')).toHaveValue(original);
});

for(const path of ['image-to-text','pdf-to-word']) test(`OCR partial output marks the blank middle page in ${path}`,async({page})=>{
  await open(page,path);
  await page.locator('input[type=file]').first().setInputFiles(await scannedPdf(page,['APPLE','','JUNGLE']));
  const word=path==='pdf-to-word';
  if(word) await page.getByRole('button',{name:'Run Local OCR'}).click();
  const confirm=page.getByRole('checkbox',{name:'I understand that this OCR export will be incomplete.'});
  await expect(confirm).toBeVisible({timeout:20000});
  const label=word ? 'Download Editable DOCX' : 'Download .docx';
  await expect(page.getByRole('button',{name:label,exact:true})).toBeDisabled();
  await confirm.check();
  const downloaded=await downloadContent(page,'docx',label);
  expect(downloaded.name).toMatch(/-partial\.docx$/);
  expect(downloaded.content).toContain('Partial OCR result.');
  expect(downloaded.content).toMatch(/page 2|Page 2/);
  expect(downloaded.content).toContain('No readable text.');
  verifyOrder(downloaded.content,['APPLE','JUNGLE']);
  if(!word){
    const plain=await downloadContent(page,'txt');
    expect(plain.name).toBe('extracted-text-partial.txt');
    expect(plain.content).toContain('File 1, page 2');
    verifyOrder(plain.content,['APPLE','JUNGLE']);
  }
});

test('OCR cancellation during page processing accounts for the rest and cleans up before retry',async({page})=>{
  await open(page,'image-to-text');
  const inputs=await Promise.all(markers.slice(0,10).map(word=>fixture(page,`AUDIT MARKER ${word}`)));
  await page.locator('input[type=file]').first().setInputFiles(inputs);
  await expect(page.getByText(/^Completed: [1-9]$/)).toBeVisible();
  await page.getByRole('button',{name:'Cancel OCR'}).click();
  const status=page.getByRole('status');
  await expect(status).toContainText('OCR cancelled.');
  await expect(status).toContainText(/Cancelled: [1-9]/);
  await expect.poll(()=>page.workers().filter(worker=>worker.url().includes('/ocr/')).length).toBe(0);
  await page.getByRole('button',{name:'Retry OCR'}).click();
  await expect(status).toContainText('Completed: 10',{timeout:20000});
  verifyOrder((await downloadContent(page,'txt')).content,markers.slice(0,10));
});
