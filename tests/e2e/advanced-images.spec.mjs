import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import JSZip from 'jszip';
import {PDFDocument} from 'pdf-lib';
import {readJpegDpiMetadata} from '../../src/utils/jpegDpi.js';

const fixture = name=>'tests/e2e/fixtures/'+name;
async function open(page,path) {
  await page.goto('/'+path+'/');
  await page.getByText('Essential Only',{exact:true}).click();
}
async function upload(page,file) {
  await page.locator('input[type=file]:not([capture])').first().setInputFiles(file);
}
async function synthetic(page) {
  const url = await page.evaluate(()=>{
    const c = document.createElement('canvas');
    c.width=600; c.height=800;
    const ctx=c.getContext('2d');
    const pixels=ctx.createImageData(600,800);
    let seed=111;
    for(let i=0;i<pixels.data.length;i+=4) {
      seed = Math.imul(1664525,seed)+1013904223|0;
      pixels.data.set([seed&255,seed>>8&255,seed>>16&255,255],i);
    }
    ctx.putImageData(pixels,0,0);
    ctx.clearRect(0,0,80,80);
    return c.toDataURL();
  });
  return {name:'private.png',mimeType:'image/png',buffer:Buffer.from(url.split(',')[1],'base64')};
}
async function download(page,button) {
  const pending=page.waitForEvent('download');
  await button.click();
  return readFile(await (await pending).path());
}
async function inspect(page,bytes) {
  return page.evaluate(async url=>{
    const img=new Image();
    img.src=url;
    await img.decode();
    const c=document.createElement('canvas');
    c.width=img.width;c.height=img.height;
    const ctx=c.getContext('2d');
    ctx.drawImage(img,0,0);
    const sample=y=>Array.from(ctx.getImageData(4,y,1,1).data);
    return [img.width,img.height,sample(4),sample(c.height-4)];
  },'data:image/png;base64,'+bytes.toString('base64'));
}
test('editor validates main and three alternatives, multiple exam crops and invalidation',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await open(page,'custom-kb-resizer');
  await page.locator('#custom-min-kb').fill('10.1');
  await page.locator('#custom-max-kb').fill('80.7');
  await upload(page,await synthetic(page));
  await page.getByText('Generate & Preview JPG',{exact:true}).first().click();
  await page.getByText(/Other JPEG qualities/).click();
  const buttons = page.getByRole('button',{name:/Download (formzilo-|\d+%)/});
  await expect(buttons).toHaveCount(4);
  const sizes=new Set();
  for (const button of await buttons.all()) {
    const bytes=await download(page,button);
    sizes.add(bytes.length);
    expect(bytes.length).toBeGreaterThanOrEqual(10.1*1024);
    expect(bytes.length).toBeLessThanOrEqual(80.7*1024);
    expect(readJpegDpiMetadata(bytes).validJpeg).toBe(true);
    expect((await inspect(page,bytes)).slice(0,2)).toEqual([413,531]);
  }
  expect(sizes.size).toBe(4);
  await page.getByText('One photo for multiple exams').click();
  // F4 safe mode pauses unverified multi-exam auto-presets until rules are verified.
  await expect(page.getByText(/Multi-exam auto-presets are paused in F4 safe mode/i)).toBeVisible();
  await expect(page.getByRole('group',{name:'Select upload presets'})).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.locator('#custom-max-kb').fill('1');
  await expect(buttons).toHaveCount(0);
});
for (const [path,input,format] of [
  ['heic-to-jpg','bands.heic','jpeg'],['bmp-to-jpg','bands.bmp','jpeg'],['webp-to-jpg','bands.webp','jpeg'],
  ['png-to-jpg',null,'jpeg'],['jpg-to-png','rotated.jpg','png'],['image-to-webp',null,'webp'],
]) test(path+' validates file signature, dimensions and decoded pixels',async({page})=>{
  await open(page,path);
  await upload(page,input?fixture(input):await synthetic(page));
  if (path==='png-to-jpg') await expect(page.getByAltText('JPG fill preview')).toBeVisible();
  await page.getByRole('button',{name:/Convert 1 Image/}).click();
  const bytes=await download(page,page.getByRole('button',{name:'Download',exact:true}));
  const [w,h,top,bottom]=await inspect(page,bytes);
  expect([w,h]).toEqual(!input?[600,800]:format==='png'?[48,64]:[64,48]);
  if(format==='jpeg') expect(bytes.readUInt16BE(0)).toBe(0xffd8);
  if(format==='png') {
    expect(bytes.readUInt32BE(0)).toBe(0x89504e47);
    expect(top[0]).toBeGreaterThan(180);
    expect(bottom[2]).toBeGreaterThan(160);
  }
  if(format==='webp') expect(bytes.toString('ascii',8,12)).toBe('WEBP');
  if(!input) expect(top[3]).toBe(format==='jpeg'?255:0);
  if(path==='png-to-jpg') expect(top[0]).toBeGreaterThan(245);
});
test('DPI privacy mode removes EXIF while preserving displayed orientation',async({page})=>{
  await open(page,'dpi-changer');
  await upload(page,fixture('rotated.jpg'));
  await page.getByText(/Remove personal metadata/).click();
  await page.getByText(/Update & Verify DPI/).click();
  const bytes=await download(page,page.getByText(/Download 300 DPI/));
  expect(bytes.includes('Exif')).toBe(false);
  expect(readJpegDpiMetadata(bytes).xDensity).toBe(300);
  expect((await inspect(page,bytes)).slice(0,2)).toEqual([48,64]);
});
test('print estimate and PDF pages',async({page})=>{
  await open(page,'passport-photo-sheet');
  await upload(page,fixture('rotated.jpg'));
  await page.getByLabel('₹ per sheet').fill('16');
  await page.getByLabel('₹ setup fee').fill('4');
  await expect(page.getByText(/₹20.00 total/)).toBeVisible();
  await page.getByText('Generate Print-Ready PDF').click();
  const pdf=await PDFDocument.load(await download(page,page.getByText(/Download Print Sheet PDF/)));
  expect(pdf.getPageCount()).toBe(1);
});

test('photo checker and SSC keep live capture separate, signature slot remains usable',async({page})=>{
  await open(page,'photo-checker');
  await page.locator('#checker-exam-select').selectOption('ssc-cgl');
  await upload(page,fixture('rotated.jpg'));
  await expect(page.getByText('Checks Passed')).toBeVisible();
  await expect(page.getByText(/Open this photo in/)).toHaveCount(0);
  await page.goto('/ssc-photo-signature/');
  await expect(page.getByText(/Use live capture inside/)).toBeVisible();
  await page.getByRole('tab',{name:/signature/i}).first().click();
  // F4 safe mode requires manual official-notice values before opening the editor.
  await expect(page.getByRole('button',{name:'Apply Manual Requirements'})).toBeVisible();
  await page.getByLabel(/Width \(px\)/i).fill('140');
  await page.getByLabel(/Height \(px\)/i).fill('60');
  await page.getByLabel(/Min KB/i).fill('10');
  await page.getByLabel(/Max KB/i).fill('20');
  await page.getByRole('button',{name:'Apply Manual Requirements'}).click();
  await expect(page.locator('.image-editor')).toBeVisible();
});

test('camera denial, allowed stream and cleanup',async({page})=>{
  await open(page,'custom-kb-resizer');
  await page.evaluate(()=>{
    window.stopped=0;
    navigator.mediaDevices.getUserMedia=async()=>{throw new Error('denied');};
  });
  const openCamera=page.getByRole('button',{name:/Take Photo/});
  await openCamera.click();
  await expect(page.getByText(/Camera unavailable or permission denied/)).toBeVisible();
  await page.evaluate(()=>{
    navigator.mediaDevices.getUserMedia=async()=>{
      const stream=document.createElement('canvas').captureStream();
      for(const track of stream.getTracks()) {
        const stop=track.stop.bind(track);
        track.stop=()=>{stop();window.stopped++;};
      }
      return stream;
    };
  });
  await openCamera.click();
  await page.getByLabel('Close camera').click();
  expect(await page.evaluate(()=>window.stopped)).toBe(1);
});
test('long strip and photo-signature joiner produce readable JPEGs',async({page})=>{
  await open(page,'photo-name-date-strip');
  await upload(page,await synthetic(page));
  await page.locator('#stamp-candidate-name').fill('A VERY LONG SYNTHETIC NAME FOR A TEST');
  await page.locator('#stamp-date-text').fill('01-01-2025');
  await page.getByRole('button',{name:/Generate & Preview JPG/}).click();
  const stamped=await download(page,page.getByRole('button',{name:/Download .*formzilo-photo-name-date/}));
  expect((await inspect(page,stamped)).slice(0,2)).toEqual([276,354]);
  await page.goto('/photo-signature-joiner/');
  for (const input of await page.locator('input[type=file]').all()) await input.setInputFiles(fixture('rotated.jpg'));
  await page.getByText('Generate Combined Preview').click();
  const joined=await download(page,page.getByText('Download Combined JPG'));
  expect(readJpegDpiMetadata(joined).validJpeg).toBe(true);
  expect((await inspect(page,joined))[0]).toBeGreaterThan(0);
});
test('cleaner exports with synthetic non-biometric marks',async({page})=>{
  await open(page,'signature-cleaner');
  for(const [path,label] of [['signature-cleaner','Download Cleaned PNG'],['photo-background','Download PNG']]) {
    if (path !== 'signature-cleaner') {
      await page.goto('/'+path+'/');
      await page.waitForLoadState('networkidle');
    }
    const fileInput = page.locator('input[type=file]:not([capture])').first();
    await fileInput.waitFor({state:'attached'});
    await fileInput.setInputFiles(fixture('rotated.jpg'));
    const bytes=await download(page,page.getByRole('button',{name:new RegExp(label)}));
    expect(bytes.readUInt32BE(0)).toBe(0x89504e47);
    expect((await inspect(page,bytes))[0]).toBeGreaterThan(0);
  }
  await page.goto('/thumb-impression-cleaner/');
  await page.waitForLoadState('networkidle');
  await upload(page,await synthetic(page));
  await expect(page.getByText(/Missing ridges/)).toBeVisible();
  await page.getByRole('button',{name:/Resize & Verify JPG/}).click();
  const thumb=await download(page,page.getByRole('button',{name:/Download .*JPG/}));
  expect((await inspect(page,thumb)).slice(0,2)).toEqual([240,240]);
});
test('batch excludes out-of-range outputs',async({page})=>{
  await open(page,'batch-resizer');
  await page.locator('#batch-min-kb').fill('20');
  await page.locator('#batch-max-kb').fill('50');
  await upload(page,[await synthetic(page),{name:'rotated.jpg',mimeType:'image/jpeg',buffer:await readFile(fixture('rotated.jpg'))}]);
  await page.getByText(/Process Batch/).click();
  await expect(page.getByText(/1 done, 1 failed/)).toBeVisible();
  const zip=await JSZip.loadAsync(await download(page,page.getByText(/Download All as ZIP/)));
  expect(Object.values(zip.files)).toHaveLength(1);
});

test('paste and one-time signature slot transfer',async({page})=>{
  await open(page,'signature-cleaner');
  const file=await synthetic(page);
  await page.evaluate(async url=>{
    const data=new DataTransfer();
    data.items.add(new File([await (await fetch(url)).blob()],'test.png',{type:'image/png'}));
    window.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data}));
  },'data:image/png;base64,'+file.buffer.toString('base64'));
  await page.getByText(/Send cleaned PNG/).click();
  await expect(page.getByText(/cleaned-signature.png/)).toBeVisible();
  await expect(page.getByText('Generate Combined Preview')).toBeDisabled();
  await page.reload();
  await expect(page.getByText(/cleaned-signature.png/)).toHaveCount(0);
});

test('TNPSC signature starter enforces safe-mode gating and manual byte/pixel export',async({page})=>{
  await open(page,'tnpsc-signature-resizer');
  await expect(page.getByText(/Last verified:\s*2026-12-08/i)).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Apply Manual Requirements'})).toBeVisible();
  await expect(page.getByLabel(/Width \(px\)/i)).toHaveValue('');
  await expect(page.getByLabel(/Height \(px\)/i)).toHaveValue('');
  await page.getByLabel(/Width \(px\)/i).fill('230');
  await page.getByLabel(/Height \(px\)/i).fill('75');
  await page.getByLabel(/Min KB/i).fill('10');
  await page.getByLabel(/Max KB/i).fill('20');
  await page.getByRole('button',{name:'Apply Manual Requirements'}).click();
  await upload(page,await synthetic(page));
  await page.getByRole('button',{name:/Generate & Preview JPG/}).click();
  const bytes=await download(page,page.getByRole('button',{name:/Download tnpsc-signature\.jpg/}));
  expect((await inspect(page,bytes)).slice(0,2)).toEqual([230,75]);
  expect(bytes.length).toBeGreaterThanOrEqual(10240);
  expect(bytes.length).toBeLessThanOrEqual(20480);
});

test('preset builder shares selected configuration only',async({page})=>{
  await open(page,'preset-builder');
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text;}}}));
  await page.locator('#pb-name').fill('Synthetic preset');
  await page.getByText('Save Preset Locally').click();
  await page.getByText('Use Preset',{exact:true}).click();
  await page.locator('.image-editor input[type=file]:not([capture])').setInputFiles(await synthetic(page));
  await expect(page.getByText(/private.png/).first()).toBeVisible();
  await page.getByText('Share URL',{exact:true}).click();
  const url=new URL(await page.evaluate(()=>window.copied));
  const data=JSON.parse(Buffer.from(url.searchParams.get('preset'),'base64url').toString());
  expect(Object.keys(data).sort()).toEqual(['backgroundRequirement','dpi','heightPx','maxKB','minKB','name','outputFormat','requiresNameDate','widthPx']);
  expect(data.name).toBe('Synthetic preset');
});

test('PNG density patch retains alpha and exact dimensions',async({page})=>{
  await open(page,'dpi-changer');
  await upload(page,await synthetic(page));
  await page.getByText(/Update & Verify DPI/).click();
  const bytes=await download(page,page.getByText(/Download 300 DPI PNG/));
  const [width,height,pixel]=await inspect(page,bytes);
  expect([width,height,pixel[3]]).toEqual([600,800,0]);
  expect(bytes.includes('pHYs')).toBe(true);
});
